import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module.js';
import { AllExceptionsFilter } from './../src/common/filters/all-exceptions.filter.js';
import { SESSION_COOKIE_NAME } from './../src/modules/auth/types.js';
import { PrismaService } from './../src/prisma/prisma.service.js';

/**
 * Testes de segurança automatizados (não é um scanner: são asserções sobre
 * comportamentos que já deveriam valer e que uma regressão pode quebrar sem
 * ninguém notar).
 *
 * O alvo aqui é o backend, não o domínio de produção. Rodar contra produção
 * com dados reais testaria também a infraestrutura do Railway e poderia
 * consumir crédito da OpenAI (transcrição, ADR-021) — sem ganho de cobertura.
 *
 * Cada bloco ataca uma classe de falha:
 * - cabeçalhos HTTP (ADR-094): presentes inclusive nas respostas de erro;
 * - autenticação (ADR-040): JWT adulterado, `alg: none`, expirado, forjado;
 * - autorização (IDOR): uma conta não lê nem apaga dados de outra;
 * - injeção: string maliciosa é dado, não comando (Prisma parametriza);
 * - SSRF (ADR-018): encurtador recusa alvos internos;
 * - limites: corpo grande demais é recusado antes de chegar à aplicação.
 *
 * Precisa de um Postgres real em DATABASE_URL, como os demais e2e.
 */
describe('Segurança (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let jwtService: JwtService;

  beforeEach(async () => {
    // A suíte faz ~40 requisições; o ThrottlerGuard global (ADR-016) está em
    // 60/min por IP e o supertest usa sempre o mesmo IP. Sem isso, um 429 no
    // meio faria o teste falhar por motivo errado. A factory do
    // ThrottlerModule.forRootAsync relê o env a cada compile(), então o valor
    // alto fica restrito a esta app de teste.
    process.env.RATE_LIMIT_MAX = '1000';

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalFilters(new AllExceptionsFilter());
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    app.use(cookieParser());
    await app.init();

    prisma = moduleFixture.get(PrismaService);
    jwtService = moduleFixture.get(JwtService);
  });

  afterEach(async () => {
    await prisma.user.deleteMany({ where: { googleId: { startsWith: 'e2e-sec-' } } });
    await prisma.shortLink.deleteMany({ where: { originalUrl: { startsWith: 'https://e2e-sec.' } } });
    await app.close();
    delete process.env.RATE_LIMIT_MAX;
  });

  async function createSession(label: string): Promise<{ userId: number; cookie: string }> {
    const user = await prisma.user.create({
      data: {
        googleId: `e2e-sec-${label}-${Date.now()}-${Math.random()}`,
        email: `e2e-sec-${label}-${Date.now()}@example.com`,
        name: `E2E Sec ${label}`,
      },
    });
    const token = jwtService.sign({ sub: user.id });
    return { userId: user.id, cookie: `${SESSION_COOKIE_NAME}=${token}` };
  }

  function base64url(value: unknown): string {
    return Buffer.from(JSON.stringify(value)).toString('base64url');
  }

  describe('cabeçalhos de segurança (ADR-094)', () => {
    it('envia os 6 cabeçalhos numa resposta de sucesso', async () => {
      const response = await request(app.getHttpServer()).get('/api/v1/health').expect(200);

      expect(response.headers['strict-transport-security']).toBe('max-age=300');
      expect(response.headers['x-content-type-options']).toBe('nosniff');
      expect(response.headers['x-frame-options']).toBe('DENY');
      expect(response.headers['referrer-policy']).toBe('no-referrer');
      expect(response.headers['permissions-policy']).toBe('camera=(), microphone=(), geolocation=()');
      expect(response.headers['content-security-policy']).toBe(
        "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
      );
    });

    // ADR-095: o Express manda "X-Powered-By: Express" por padrão. Não é falha,
    // mas entrega a stack de graça para fingerprinting. O middleware remove.
    it('não vaza o X-Powered-By do Express', async () => {
      const response = await request(app.getHttpServer()).get('/api/v1/health').expect(200);

      expect(response.headers['x-powered-by']).toBeUndefined();
    });

    // O motivo de ser middleware e não interceptor (ADR-094): as respostas de
    // erro são justamente as que um atacante provoca de propósito. Se os
    // cabeçalhos sumirem num 401, é sinal de que algo mudou de camada.
    it('envia os cabeçalhos também em 401, 404 e 400', async () => {
      const unauthorized = await request(app.getHttpServer()).get('/api/v1/auth/me').expect(401);
      const notFound = await request(app.getHttpServer()).get('/api/v1/rota-inexistente').expect(404);
      const badRequest = await request(app.getHttpServer()).post('/api/v1/links').send({}).expect(400);

      for (const response of [unauthorized, notFound, badRequest]) {
        expect(response.headers['x-content-type-options']).toBe('nosniff');
        expect(response.headers['x-frame-options']).toBe('DENY');
        expect(response.headers['content-security-policy']).toContain("default-src 'none'");
      }
    });

    // Trava de regressão deliberada: HSTS com max-age alto é irreversível do
    // lado do visitante. Com um ano, um certificado quebrado tira o site do ar
    // para quem já visitou, sem como desfazer. Este teste falha DE PROPÓSITO se
    // alguém subir o valor sem revisar a decisão — nesse caso, atualize junto
    // com docs/adr/094-cabecalhos-de-seguranca-http.md.
    it('mantém o HSTS em 5 minutos (subir só com TLS confirmado)', async () => {
      const response = await request(app.getHttpServer()).get('/api/v1/health').expect(200);

      const header = String(response.headers['strict-transport-security']);
      const maxAge = Number(/max-age=(\d+)/.exec(header)?.[1]);

      expect(Number.isFinite(maxAge)).toBe(true);
      expect(maxAge).toBeLessThanOrEqual(300);
      expect(header).not.toContain('includeSubDomains');
    });
  });

  describe('autenticação (ADR-040)', () => {
    const protectedRoutes = [
      { method: 'get', path: '/api/v1/sync/favorites' },
      { method: 'post', path: '/api/v1/sync/favorites' },
      { method: 'delete', path: '/api/v1/sync/favorites/pdf%2Fcomprimir' },
      { method: 'get', path: '/api/v1/sync/history' },
      { method: 'post', path: '/api/v1/sync/history' },
      { method: 'delete', path: '/api/v1/sync/history' },
      { method: 'post', path: '/api/v1/sync/migrate' },
    ] as const;

    it('exige sessão em todas as rotas de sync', async () => {
      for (const route of protectedRoutes) {
        await request(app.getHttpServer())
          [route.method](route.path)
          .send({ toolId: 'pdf/comprimir' })
          .expect(401);
      }
    });

    it('recusa cookie que não é um JWT', async () => {
      await request(app.getHttpServer())
        .get('/api/v1/sync/favorites')
        .set('Cookie', `${SESSION_COOKIE_NAME}=not-a-jwt`)
        .expect(401);
    });

    // Assinatura conferida com o segredo real: um token forjado com outro
    // segredo tem que ser recusado, senão qualquer um com o código-fonte em
    // mãos inventa uma sessão.
    it('recusa token assinado com segredo errado', async () => {
      const { userId } = await createSession('segredo');
      const forged = jwtService.sign({ sub: userId }, { secret: 'segredo-do-atacante' });

      await request(app.getHttpServer())
        .get('/api/v1/sync/favorites')
        .set('Cookie', `${SESSION_COOKIE_NAME}=${forged}`)
        .expect(401);
    });

    // Ataque clássico: trocar o header para `alg: none` e remover a assinatura.
    // Se a biblioteca aceitasse, o payload passaria sem verificação nenhuma.
    it('recusa token com alg: none', async () => {
      const noneToken = `${base64url({ alg: 'none', typ: 'JWT' })}.${base64url({ sub: 1 })}.`;

      await request(app.getHttpServer())
        .get('/api/v1/sync/favorites')
        .set('Cookie', `${SESSION_COOKIE_NAME}=${noneToken}`)
        .expect(401);
    });

    it('recusa token com payload adulterado e assinatura original', async () => {
      const { cookie } = await createSession('adulterado');
      const token = cookie.slice(`${SESSION_COOKIE_NAME}=`.length);
      const [header, payload, signature] = token.split('.');
      const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { sub: number };

      const tampered = `${header}.${base64url({ sub: decoded.sub + 1 })}.${signature}`;

      await request(app.getHttpServer())
        .get('/api/v1/sync/favorites')
        .set('Cookie', `${SESSION_COOKIE_NAME}=${tampered}`)
        .expect(401);
    });

    it('recusa token expirado', async () => {
      const { userId } = await createSession('expirado');
      const expired = jwtService.sign({ sub: userId }, { expiresIn: '-10s' });

      await request(app.getHttpServer())
        .get('/api/v1/sync/favorites')
        .set('Cookie', `${SESSION_COOKIE_NAME}=${expired}`)
        .expect(401);
    });

    // O guard consulta o banco em vez de confiar só no payload: token válido de
    // conta já excluída não pode continuar valendo até expirar (30 dias).
    it('recusa token válido de conta já excluída', async () => {
      const { userId, cookie } = await createSession('excluido');
      await prisma.user.delete({ where: { id: userId } });

      await request(app.getHttpServer()).get('/api/v1/sync/favorites').set('Cookie', cookie).expect(401);
    });

    it('não vaza stack trace nem detalhe interno no 401', async () => {
      const response = await request(app.getHttpServer()).get('/api/v1/sync/favorites').expect(401);

      expect(response.body).not.toHaveProperty('stack');
      expect(JSON.stringify(response.body)).not.toContain('at ');
      expect(response.body.statusCode).toBe(401);
    });
  });

  describe('autorização entre contas (IDOR)', () => {
    it('uma conta não enxerga os favoritos de outra', async () => {
      const alice = await createSession('alice-leitura');
      const bob = await createSession('bob-leitura');

      await request(app.getHttpServer())
        .post('/api/v1/sync/favorites')
        .set('Cookie', alice.cookie)
        .send({ toolId: 'pdf/comprimir' })
        .expect(204);

      const bobFavorites = await request(app.getHttpServer())
        .get('/api/v1/sync/favorites')
        .set('Cookie', bob.cookie)
        .expect(200);

      expect(bobFavorites.body).toEqual([]);
    });

    // A rota responde 204 de qualquer forma (não confirma existência), então a
    // asserção real é: o favorito da Alice continua lá depois da tentativa.
    it('uma conta não apaga o favorito de outra', async () => {
      const alice = await createSession('alice-escrita');
      const bob = await createSession('bob-escrita');

      await request(app.getHttpServer())
        .post('/api/v1/sync/favorites')
        .set('Cookie', alice.cookie)
        .send({ toolId: 'pdf/comprimir' })
        .expect(204);

      await request(app.getHttpServer())
        .delete(`/api/v1/sync/favorites/${encodeURIComponent('pdf/comprimir')}`)
        .set('Cookie', bob.cookie)
        .expect(204);

      const aliceFavorites = await request(app.getHttpServer())
        .get('/api/v1/sync/favorites')
        .set('Cookie', alice.cookie)
        .expect(200);

      expect(aliceFavorites.body).toEqual(['pdf/comprimir']);
    });

    // Mass assignment: o dono do registro vem SEMPRE do token (req.user.id),
    // nunca do corpo. `forbidNonWhitelisted` tem que recusar o campo extra em
    // vez de ignorá-lo silenciosamente.
    it('recusa userId no corpo (não dá para forjar o dono do registro)', async () => {
      const alice = await createSession('alice-mass');
      const bob = await createSession('bob-mass');

      const response = await request(app.getHttpServer())
        .post('/api/v1/sync/favorites')
        .set('Cookie', bob.cookie)
        .send({ toolId: 'pdf/comprimir', userId: alice.userId })
        .expect(400);

      expect(response.body.statusCode).toBe(400);

      const aliceFavorites = await request(app.getHttpServer())
        .get('/api/v1/sync/favorites')
        .set('Cookie', alice.cookie)
        .expect(200);

      expect(aliceFavorites.body).toEqual([]);
    });
  });

  describe('injeção de dados', () => {
    // O Prisma usa consulta parametrizada: a string vai como VALOR. Se algum
    // dia isso virar interpolação de SQL (o `$queryRaw` mal feito), este teste
    // quebra — ou pior, a tabela some.
    it('trata payload de SQL injection como texto literal', async () => {
      const { cookie } = await createSession('sqli');
      const payload = `'; DROP TABLE "Favorite"; --`;

      await request(app.getHttpServer())
        .post('/api/v1/sync/favorites')
        .set('Cookie', cookie)
        .send({ toolId: payload })
        .expect(204);

      const listed = await request(app.getHttpServer()).get('/api/v1/sync/favorites').set('Cookie', cookie).expect(200);

      expect(listed.body).toEqual([payload]);

      // A tabela continua existindo: um favorite normal ainda grava.
      await request(app.getHttpServer())
        .post('/api/v1/sync/favorites')
        .set('Cookie', cookie)
        .send({ toolId: 'pdf/juntar' })
        .expect(204);
    });

    it('recusa URL com esquema perigoso (javascript:)', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/links')
        .send({ url: 'javascript:alert(document.cookie)' })
        .expect(400);
    });

    it('recusa campo extra no corpo de /links', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/links')
        .send({ url: 'https://example.com/', active: false })
        .expect(400);
    });

    // O body-parser tem limite de 100 kb. Sem ele, um POST gigante vira
    // consumo de memória antes de qualquer validação de regra de negócio.
    it('recusa corpo grande demais antes de chegar à aplicação', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/links')
        .send({ url: `https://example.com/${'a'.repeat(200_000)}` })
        .expect(413);
    });
  });

  describe('SSRF no encurtador (ADR-018)', () => {
    const blockedTargets = [
      'http://127.0.0.1/',
      'http://127.1.1.1/',
      'http://10.1.2.3/',
      'http://172.20.0.1/',
      'http://192.168.0.10/',
      'http://169.254.169.254/latest/meta-data/',
      'http://0.0.0.0/',
      'http://localhost:3000/',
      // ADR-095: subdomínio .localhost resolve para o loopback (RFC 6761). Um
      // pentest automatizado encurtou http://admin.localhost/ (-> ::1) porque
      // a checagem antiga só cobria o nome exato "localhost".
      'http://admin.localhost/',
      'http://[::1]/',
      'http://[::ffff:127.0.0.1]/',
      'http://[fd00::1]/',
      'http://[fe80::1]/',
    ];

    it('recusa todos os alvos internos conhecidos', async () => {
      for (const url of blockedTargets) {
        const response = await request(app.getHttpServer()).post('/api/v1/links').send({ url });

        // 400 é o esperado; se o IsUrl recusar antes da checagem de SSRF,
        // também é 400 — o importante é não virar 201 (link criado). O
        // próprio toBe(400) já garante que não é 201.
        expect(response.status).toBe(400);
      }
    });

    it('usa a mensagem de alvo interno para IP privado e metadata de cloud', async () => {
      for (const url of ['http://127.0.0.1/', 'http://169.254.169.254/latest/meta-data/']) {
        const response = await request(app.getHttpServer()).post('/api/v1/links').send({ url }).expect(400);

        expect(response.body.message).toBe('Não é possível encurtar links para endereços internos/privados.');
      }
    });

    // https://banco.com.br@golpe.com abre golpe.com — o trecho antes do "@" é
    // usuário, não o site (ADR-091).
    it('recusa URL com usuário/senha embutidos', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/links')
        .send({ url: 'https://banco.com.br@golpe.example.com/' })
        .expect(400);

      expect(response.body.message).toContain('não são aceitos');
    });

    it('aceita URL pública e redireciona com 302 para o destino original', async () => {
      const created = await request(app.getHttpServer())
        .post('/api/v1/links')
        .send({ url: 'https://e2e-sec.example.com/pagina' })
        .expect(201);

      const redirect = await request(app.getHttpServer()).get(`/api/v1/links/${created.body.code}`).expect(302);

      expect(redirect.headers.location).toBe('https://e2e-sec.example.com/pagina');
    });

    // Open redirect por path traversal: o código é opaco, não um caminho. Se
    // isso voltasse 200, daria para transformar a API em trampolim para rotas
    // internas (inclusive autenticadas).
    it('não aceita path traversal no lugar do código', async () => {
      await request(app.getHttpServer()).get('/api/v1/links/%2e%2e%2fauth%2fme').expect(404);
    });

    it('devolve 404 para código inexistente sem vazar detalhes', async () => {
      const response = await request(app.getHttpServer()).get('/api/v1/links/naoexiste1').expect(404);

      expect(response.body.message).toBe('Link não encontrado.');
      expect(response.body).not.toHaveProperty('stack');
    });
  });
});
