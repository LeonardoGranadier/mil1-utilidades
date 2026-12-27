import { LOCAL_UTILITY_FAQ, type ToolSeoContent } from './shared';

export const CONTENT: Record<string, ToolSeoContent> = {
  'links/encurtar': {
    intro: [
      'Transforme um endereço longo, cheio de parâmetros, num link curto para mandar por mensagem, colocar numa bio ou imprimir. Quem abre o link curto é levado direto para o endereço original.',
      'Não precisa de cadastro. Pode colar o endereço com ou sem o https://: "exemplo.com/pagina" funciona.',
    ],
    steps: ['Cole o endereço que quer encurtar.', 'Clique em encurtar.', 'Copie o link curto ou use o botão de compartilhar.'],
    faq: [
      {
        question: 'O link curto expira?',
        answer: 'Não. O link continua funcionando sem prazo de validade, enquanto o endereço original existir.',
      },
      {
        question: 'Posso editar ou apagar um link depois de criado?',
        answer:
          'Não. Como não há cadastro, não há como provar quem criou cada link, então ele não pode ser alterado. Se errou o endereço, crie um link novo.',
      },
      {
        question: 'Por que meu endereço foi recusado?',
        answer:
          'São aceitos endereços http e https completos, com domínio (exemplo.com). Ficam de fora: endereços de rede interna (localhost, 192.168.x.x, 10.x.x.x), que só abririam no aparelho de quem clica, e endereços com usuário e senha antes do "@", formato usado para disfarçar o site de destino. O limite é de 8192 caracteres.',
      },
      {
        question: 'Os cliques no link são contados?',
        answer:
          'Cada acesso é registrado só com a data e a hora, sem ligar o clique a quem clicou. A contagem ainda não aparece para quem criou o link.',
      },
    ],
    related: ['utilitarios/qr-code', 'dev-tools/url-encode', 'utilitarios/leitor-qr-code'],
  },
  'links/link-whatsapp': {
    intro: [
      'Crie um link que abre a conversa no WhatsApp direto com o seu número, sem a pessoa precisar salvar o contato. Útil para bio de rede social, anúncio, cartão de visita e site.',
      'Dá para deixar uma mensagem pronta: ela aparece escrita na conversa, e quem clicou só precisa enviar. O link usa o endereço oficial do WhatsApp, wa.me.',
    ],
    steps: ['Digite o número com DDD.', 'Se quiser, escreva a mensagem que já deve aparecer pronta.', 'Clique em gerar, teste e copie o link.'],
    faq: [
      {
        question: 'A mensagem é enviada sozinha?',
        answer: 'Não. O link só abre a conversa com o texto preenchido. A pessoa pode mudar o texto e precisa tocar em enviar.',
      },
      {
        question: 'Funciona com número de outro país?',
        answer: 'Sim. Comece com + e o código do país, como +351 para Portugal. Sem o +, o número é tratado como brasileiro.',
      },
      {
        question: 'A ferramenta confere se o número tem WhatsApp?',
        answer: 'Não. Ela confere só o formato do número. Use o botão de teste para ver se a conversa abre com o contato certo.',
      },
      LOCAL_UTILITY_FAQ,
    ],
    related: ['links/encurtar', 'utilitarios/qr-code', 'utilitarios/gerador-pix'],
  },
};
