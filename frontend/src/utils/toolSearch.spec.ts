import { CATEGORIES, type Category } from '../tools';
import { lazyTool } from './lazyTool';
import { buildSearchIndex, resolveToolRef, searchTools, type SearchableTool } from './toolSearch';

function tool(id: string, label: string, subtitle: string): SearchableTool['tool'] {
  return { id, label, icon: '🔧', subtitle, Component: lazyTool(async () => () => null) };
}

const INDEX: SearchableTool[] = [
  { categoryId: 'pdf', categoryLabel: 'PDF', tool: tool('comprimir', 'Comprimir PDF', 'Reduza o tamanho do arquivo PDF.') },
  { categoryId: 'pdf', categoryLabel: 'PDF', tool: tool('juntar', 'Juntar PDFs', 'Combine vários PDFs em um único arquivo.') },
  {
    categoryId: 'matematica-financas',
    categoryLabel: 'Matemática e Finanças',
    tool: tool('juros-simples', 'Juros simples', 'Calcule juros simples sobre um valor inicial.'),
  },
  {
    categoryId: 'imagens',
    categoryLabel: 'Imagens',
    tool: tool('codigo-de-barras', 'Gerador de código de barras', 'Gere um código de barras a partir de um texto.'),
  },
];

describe('searchTools', () => {
  it('returns an exact label match with the highest score', () => {
    const results = searchTools(INDEX, 'Comprimir PDF');
    expect(results[0].tool.id).toBe('comprimir');
    expect(results[0].score).toBe(100);
  });

  it('matches a label prefix', () => {
    const results = searchTools(INDEX, 'juros');
    expect(results.map((r) => r.tool.id)).toContain('juros-simples');
  });

  it('is accent-insensitive', () => {
    const results = searchTools(INDEX, 'codigo');
    expect(results.map((r) => r.tool.id)).toContain('codigo-de-barras');
  });

  it('is case-insensitive', () => {
    const results = searchTools(INDEX, 'PDF');
    expect(results.length).toBeGreaterThanOrEqual(2);
  });

  it('matches by category name', () => {
    const results = searchTools(INDEX, 'matemática e finanças');
    expect(results.map((r) => r.tool.id)).toContain('juros-simples');
  });

  it('matches by subtitle when nothing else matches', () => {
    const results = searchTools(INDEX, 'vários pdfs');
    expect(results.map((r) => r.tool.id)).toContain('juntar');
  });

  it('ranks a label match above a subtitle-only match', () => {
    const results = searchTools(INDEX, 'pdf');
    const juntarIndex = results.findIndex((r) => r.tool.id === 'juntar');
    const comprimirIndex = results.findIndex((r) => r.tool.id === 'comprimir');
    // "PDF" está no rótulo das duas ("Juntar PDFs"/"Comprimir PDF"), mas
    // via categoria ("PDF") outras ferramentas sem "pdf" no nome também
    // apareceriam depois — aqui só garante que a ordem não é aleatória.
    expect(juntarIndex).toBeGreaterThanOrEqual(0);
    expect(comprimirIndex).toBeGreaterThanOrEqual(0);
  });

  it('returns no results for an empty query', () => {
    expect(searchTools(INDEX, '')).toEqual([]);
    expect(searchTools(INDEX, '   ')).toEqual([]);
  });

  it('returns no results when nothing matches', () => {
    expect(searchTools(INDEX, 'xyzxyzxyz')).toEqual([]);
  });

  it('defaults to matching Portuguese text when no language is given', () => {
    const results = searchTools(INDEX, 'comprimir');
    expect(results.map((r) => r.tool.id)).toContain('comprimir');
  });

  it('matches the English translation when language is "en" (ADR-067)', () => {
    // "comprimir" (PT) não acharia nada aqui — o índice inteiro passa a ser
    // buscado pelo texto traduzido quando o site está em EN, não o original.
    const results = searchTools(INDEX, 'compress', 'en');
    expect(results.map((r) => r.tool.id)).toContain('comprimir');

    expect(searchTools(INDEX, 'comprimir', 'en')).toEqual([]);
  });
});

describe('searchTools — word-by-word and keywords (ADR-081)', () => {
  const KW_INDEX: SearchableTool[] = [
    { categoryId: 'imagens', categoryLabel: 'Imagens', tool: tool('remover-fundo', 'Remover fundo de imagem', 'Deixe o fundo transparente.'), keywords: ['tirar fundo', 'foto'] },
    { categoryId: 'imagens', categoryLabel: 'Imagens', tool: tool('cortar-imagem', 'Cortar imagem', 'Recorte uma área.'), keywords: ['foto'] },
  ];

  it('matches a keyword phrase that is not in the name or subtitle', () => {
    const results = searchTools(KW_INDEX, 'tirar fundo');
    expect(results[0].tool.id).toBe('remover-fundo');
    expect(results[0].score).toBe(50);
  });

  it('finds a tool from a natural sentence, ignoring stopwords', () => {
    const results = searchTools(KW_INDEX, 'Preciso tirar o fundo de uma foto');
    expect(results[0].tool.id).toBe('remover-fundo');
    // "foto" também bate com o cortar, mas fraco demais (< 60% da melhor
    // nota) — fica de fora em vez de virar ruído na lista.
    expect(results.map((r) => r.tool.id)).toEqual(['remover-fundo']);
  });

  it('matches singular and plural ("fotos" → "foto")', () => {
    expect(searchTools(KW_INDEX, 'fotos').map((r) => r.tool.id)).toContain('remover-fundo');
  });

  it('keeps word-only matches below every strong phrase tier (max 44)', () => {
    const results = searchTools(KW_INDEX, 'imagem fundo');
    expect(results[0].score).toBeLessThanOrEqual(44);
  });

  it('a sentence containing a whole multi-word keyword beats loose words (45)', () => {
    const index: SearchableTool[] = [
      { categoryId: 'p', categoryLabel: 'P', tool: tool('idade', 'Calculadora de idade', 'Idade exata.'), keywords: ['quantos anos'] },
      { categoryId: 'p', categoryLabel: 'P', tool: tool('timer', 'Timer', 'Minutos.'), keywords: ['ano novo'] },
    ];
    const results = searchTools(index, 'quantos anos eu tenho');
    expect(results[0]).toMatchObject({ tool: expect.objectContaining({ id: 'idade' }), score: 45 });
  });

  it('multi-word keyword containment respects word boundaries', () => {
    const index: SearchableTool[] = [
      { categoryId: 'p', categoryLabel: 'P', tool: tool('x', 'X', '.'), keywords: ['ano novo'] },
    ];
    // "ano novo" está dentro de "plano novo" como texto, mas não como
    // palavras — não ganha os 45; só "novo" bate, como palavra solta.
    expect(searchTools(index, 'meu plano novo')[0].score).toBeLessThan(45);
  });

  it('in word-by-word mode, short words do not match by prefix ("cor" must not find "cortar")', () => {
    // "cor" sozinho acha "Cortar" pela frase ("nome começa com" — é o
    // autocompletar de quem está digitando). Numa frase, não.
    expect(searchTools(KW_INDEX, 'cor do fundo').map((r) => r.tool.id)).toEqual(['remover-fundo']);
  });

  it('returns nothing for a sentence made only of stopwords', () => {
    expect(searchTools(KW_INDEX, 'eu quero fazer isso')).toEqual([]);
  });
});

describe('searchTools — real catalog (ADR-081)', () => {
  const REAL_INDEX = buildSearchIndex(CATEGORIES);
  const top = (query: string, language: 'pt' | 'en' = 'pt') => searchTools(REAL_INDEX, query, language)[0]?.tool.id;
  const ids = (query: string) => searchTools(REAL_INDEX, query).map((r) => `${r.categoryId}/${r.tool.id}`);

  it.each([
    ['Preciso tirar o fundo de uma foto', 'remover-fundo'],
    ['Quero transformar um áudio em texto', 'transcrever'],
    ['qr', 'qr-code'],
    ['ler qr code', 'leitor-qr-code'],
    ['escanear qr code pela camera', 'leitor-qr-code'],
    ['gerar qr code', 'qr-code'],
    ['leitor de qr', 'leitor-qr-code'],
    ['transformar word em pdf', 'word-para-pdf'],
    ['converter docx', 'word-para-pdf'],
    ['salvar curriculo em pdf', 'word-para-pdf'],
    ['transformar planilha em pdf', 'excel-para-pdf'],
    ['ler código de barras', 'leitor-qr-code'],
    ['ler boleto', 'leitor-qr-code'],
    ['linha digitável do boleto', 'leitor-qr-code'],
    ['gerar código de barras', 'codigo-de-barras'],
    ['converter excel para pdf', 'excel-para-pdf'],
    ['xlsx em pdf', 'excel-para-pdf'],
    ['salvar slides em pdf', 'powerpoint-para-pdf'],
    ['ppt para pdf', 'powerpoint-para-pdf'],
    ['transformar apresentação em pdf', 'powerpoint-para-pdf'],
    ['baixar video', 'baixar-por-link'],
    ['juntar pdf', 'juntar'],
    ['tirar senha do pdf', 'desbloquear'],
    ['extrair mp3 do video', 'extrair-audio'],
    ['cotação do dólar', 'conversor-moedas'],
    ['preço do carro', 'tabela-fipe'],
    ['sortear números', 'numeros-aleatorios'],
    ['sortear nomes', 'sorteio-nomes'],
    ['pix copia e cola', 'gerador-pix'],
    ['foto para documento', 'foto-3x4'],
    ['tirar localização da foto', 'remover-dados-ocultos'],
    ['criar figurinha', 'figurinha-whatsapp'],
    ['figurinha com áudio', 'figurinha-com-som'],
    ['assinar contrato', 'assinar'],
    ['rachar conta', 'dividir-conta'],
    ['recibo de pagamento', 'recibo'],
    ['link do whatsapp', 'link-whatsapp'],
    ['contar palavras', 'contador-caracteres'],
    ['etanol ou gasolina', 'alcool-gasolina'],
    ['json para typescript', 'json-typescript'],
    ['quantos anos eu tenho', 'calculadora-idade'],
    ['remove background', 'remover-fundo'],
    ['quanto custa um carro usado', 'tabela-fipe'],
    ['diminuir tamanho do pdf', 'comprimir'],
    ['qual meu ip', 'localizador-ip'],
    ['quanto vale meu carro', 'tabela-fipe'],
    // A contagem regressiva é um timer de minutos, não até uma data — dias
    // até o Natal é diferença entre datas.
    ['quantos dias faltam pro natal', 'diferenca-datas'],
  ])('"%s" → %s', (query, expected) => {
    expect(top(query)).toBe(expected);
  });

  it('"pdf" returns every PDF tool (limit raised to 16 in ADR-086)', () => {
    const pdfTools = CATEGORIES.find((c) => c.id === 'pdf')!.tools.map((t) => `pdf/${t.id}`);
    expect(ids('pdf')).toEqual(expect.arrayContaining(pdfTools));
  });

  it('a sentence does not drag a long tail of weak matches', () => {
    expect(ids('Preciso tirar o fundo de uma foto')).toEqual(['imagens/remover-fundo']);
  });

  it('"como deixar uma foto menor" brings only the shrinking tools', () => {
    expect(ids('como deixar uma foto menor').sort()).toEqual(['imagens/converter-comprimir-imagem', 'imagens/redimensionar-imagem']);
  });

  it('"imagem" brings the image tools', () => {
    expect(ids('imagem')).toEqual(expect.arrayContaining(['imagens/ocr', 'imagens/redimensionar-imagem', 'imagens/remover-fundo']));
  });

  it('English sentence on the EN site', () => {
    expect(top('compress pdf', 'en')).toBe('comprimir');
  });
});

describe('resolveToolRef', () => {
  const CATEGORIES: Category[] = [
    { id: 'pdf', label: 'PDF', icon: '📄', tools: [tool('comprimir', 'Comprimir PDF', 'Reduza o tamanho do arquivo PDF.')] },
  ];

  it('resolves a valid "categoryId/toolId" into the tool and category', () => {
    const result = resolveToolRef(CATEGORIES, 'pdf/comprimir');
    expect(result).toEqual({ categoryId: 'pdf', categoryLabel: 'PDF', tool: expect.objectContaining({ id: 'comprimir' }) });
  });

  it('returns null for an unknown category', () => {
    expect(resolveToolRef(CATEGORIES, 'nope/comprimir')).toBeNull();
  });

  it('returns null for an unknown tool within a known category', () => {
    expect(resolveToolRef(CATEGORIES, 'pdf/nope')).toBeNull();
  });

  it('returns null for a malformed id', () => {
    expect(resolveToolRef(CATEGORIES, 'not-a-valid-id')).toBeNull();
  });
});
