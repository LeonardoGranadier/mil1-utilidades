import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module.js';
import { AllExceptionsFilter } from './../src/common/filters/all-exceptions.filter.js';
import { PrismaService } from './../src/prisma/prisma.service.js';

// Precisa de um Postgres real acessível em DATABASE_URL — mesmo padrão do
// resto do projeto (ver README/DEPLOY). O login em si não é testado aqui
// (exigiria uma conta Google real e um navegador) — cria o usuário direto
// via Prisma, como o AuthService/GoogleStrategy faria depois do callback
// do Google, e assina o cookie com o mesmo JwtService da aplicação
// (ADR-040) para exercitar tudo dali pra frente: sessão, sincronização de
// favoritos/histórico, e exclusão de conta (cascata).
describe('Auth + Sync (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let jwtService: JwtService;

  beforeEach(async () => {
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
    await prisma.user.deleteMany({ where: { googleId: { startsWith: 'e2e-test-' } } });
    await app.close();
  });

  async function createSessionCookie(): Promise<{ userId: number; cookie: string }> {
    const user = await prisma.user.create({
      data: { googleId: `e2e-test-${Date.now()}-${Math.random()}`, email: `e2e-${Date.now()}@example.com`, name: 'E2E Test User' },
    });
    const token = jwtService.sign({ sub: user.id });
    return { userId: user.id, cookie: `mil1_session=${token}` };
  }

  it('rejects /auth/me without a session cookie', () => {
    return request(app.getHttpServer()).get('/api/v1/auth/me').expect(401);
  });

  it('redirects /auth/google to the Google consent screen', async () => {
    const response = await request(app.getHttpServer()).get('/api/v1/auth/google').expect(302);
    expect(response.headers.location).toContain('accounts.google.com');
  });

  it('returns the current user for a valid session cookie', async () => {
    const { cookie } = await createSessionCookie();

    const response = await request(app.getHttpServer()).get('/api/v1/auth/me').set('Cookie', cookie).expect(200);

    expect(response.body).toMatchObject({ name: 'E2E Test User' });
  });

  it('rejects a tampered/invalid session cookie', () => {
    return request(app.getHttpServer()).get('/api/v1/auth/me').set('Cookie', 'mil1_session=not-a-real-jwt').expect(401);
  });

  it('adds, lists, and removes a favorite', async () => {
    const { cookie } = await createSessionCookie();

    await request(app.getHttpServer())
      .post('/api/v1/sync/favorites')
      .set('Cookie', cookie)
      .send({ toolId: 'pdf/comprimir' })
      .expect(204);

    const listed = await request(app.getHttpServer()).get('/api/v1/sync/favorites').set('Cookie', cookie).expect(200);
    expect(listed.body).toEqual(['pdf/comprimir']);

    await request(app.getHttpServer())
      .delete(`/api/v1/sync/favorites/${encodeURIComponent('pdf/comprimir')}`)
      .set('Cookie', cookie)
      .expect(204);

    const listedAfter = await request(app.getHttpServer()).get('/api/v1/sync/favorites').set('Cookie', cookie).expect(200);
    expect(listedAfter.body).toEqual([]);
  });

  it('records and clears history', async () => {
    const { cookie } = await createSessionCookie();

    await request(app.getHttpServer())
      .post('/api/v1/sync/history')
      .set('Cookie', cookie)
      .send({ toolId: 'dev-tools/json-formatter' })
      .expect(204);

    const listed = await request(app.getHttpServer()).get('/api/v1/sync/history').set('Cookie', cookie).expect(200);
    expect(listed.body).toHaveLength(1);
    expect(listed.body[0]).toMatchObject({ toolId: 'dev-tools/json-formatter' });

    await request(app.getHttpServer()).delete('/api/v1/sync/history').set('Cookie', cookie).expect(204);

    const listedAfter = await request(app.getHttpServer()).get('/api/v1/sync/history').set('Cookie', cookie).expect(200);
    expect(listedAfter.body).toEqual([]);
  });

  it('migrates local favorites/history into the account on first login', async () => {
    const { cookie } = await createSessionCookie();

    await request(app.getHttpServer())
      .post('/api/v1/sync/migrate')
      .set('Cookie', cookie)
      .send({
        favorites: ['pdf/juntar', 'utilitarios/qr-code'],
        history: [{ toolId: 'pdf/juntar', visitedAt: Date.now() }],
      })
      .expect(204);

    const favorites = await request(app.getHttpServer()).get('/api/v1/sync/favorites').set('Cookie', cookie).expect(200);
    expect(favorites.body.sort()).toEqual(['pdf/juntar', 'utilitarios/qr-code']);

    const history = await request(app.getHttpServer()).get('/api/v1/sync/history').set('Cookie', cookie).expect(200);
    expect(history.body).toHaveLength(1);
  });

  it('deletes the account and cascades to favorites/history', async () => {
    const { userId, cookie } = await createSessionCookie();

    await request(app.getHttpServer())
      .post('/api/v1/sync/favorites')
      .set('Cookie', cookie)
      .send({ toolId: 'pdf/comprimir' })
      .expect(204);

    await request(app.getHttpServer()).delete('/api/v1/auth/me').set('Cookie', cookie).expect(204);

    // O mesmo cookie de sessão não serve mais — o usuário foi apagado.
    await request(app.getHttpServer()).get('/api/v1/auth/me').set('Cookie', cookie).expect(401);

    const remainingFavorites = await prisma.favorite.count({ where: { userId } });
    expect(remainingFavorites).toBe(0);
  });
});
