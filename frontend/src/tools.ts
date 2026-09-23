import type { ComponentType } from 'react';
import { ConvertAudioForm } from './features/audio/ConvertAudioForm';
import { TranscribeAudioForm } from './features/audio/TranscribeAudioForm';
import { OcrForm } from './features/images/OcrForm';
import { LinkShortenerForm } from './features/links/LinkShortenerForm';
import { ImageToPdfForm } from './features/pdf/ImageToPdfForm';
import { PdfCompressForm } from './features/pdf/PdfCompressForm';
import { PdfMergeForm } from './features/pdf/PdfMergeForm';
import { PdfSelectPagesForm } from './features/pdf/PdfSelectPagesForm';
import { PdfSplitForm } from './features/pdf/PdfSplitForm';
import { PdfToImageForm } from './features/pdf/PdfToImageForm';
import { ConvertVideoForm } from './features/video/ConvertVideoForm';
import { ExtractAudioForm } from './features/video/ExtractAudioForm';

export type Tool = {
  id: string;
  label: string;
  icon: string;
  subtitle: string;
  Component: ComponentType;
};

export type ToolGroup = {
  label: string;
  toolIds: string[];
};

export type Category = {
  id: string;
  label: string;
  icon: string;
  tools: Tool[];
  /** Opcional — organiza o menu da categoria em colunas rotuladas (estilo
   * iLovePDF) em vez de uma lista simples. Só faz diferença visual quando a
   * categoria tem ferramentas o bastante pra precisar de organização (hoje,
   * só PDF). Toda ferramenta da categoria precisa aparecer em algum grupo. */
  groups?: ToolGroup[];
};

export const CATEGORIES: Category[] = [
  {
    id: 'links',
    label: 'Links',
    icon: '🔗',
    tools: [
      {
        id: 'encurtar',
        label: 'Encurtar link',
        icon: '🔗',
        subtitle: 'Crie um link curto e fácil de compartilhar.',
        Component: LinkShortenerForm,
      },
    ],
  },
  {
    id: 'imagens',
    label: 'Imagens',
    icon: '🖼️',
    tools: [
      {
        id: 'ocr',
        label: 'Imagem para texto (OCR)',
        icon: '🖼️',
        subtitle: 'Extraia o texto de uma imagem automaticamente.',
        Component: OcrForm,
      },
    ],
  },
  {
    id: 'pdf',
    label: 'PDF',
    icon: '📄',
    groups: [
      { label: 'Juntar/dividir', toolIds: ['juntar', 'paginas', 'separar'] },
      { label: 'Converter', toolIds: ['imagem-para-pdf', 'pdf-para-imagem'] },
      { label: 'Comprimir', toolIds: ['comprimir'] },
    ],
    tools: [
      {
        id: 'juntar',
        label: 'Juntar PDFs',
        icon: '📎',
        subtitle: 'Combine vários PDFs em um único arquivo.',
        Component: PdfMergeForm,
      },
      {
        id: 'paginas',
        label: 'Selecionar páginas',
        icon: '📑',
        subtitle: 'Gere um novo PDF só com as páginas escolhidas.',
        Component: PdfSelectPagesForm,
      },
      {
        id: 'separar',
        label: 'Separar PDF',
        icon: '✂️',
        subtitle: 'Divida um PDF em vários arquivos menores.',
        Component: PdfSplitForm,
      },
      {
        id: 'imagem-para-pdf',
        label: 'Imagem → PDF',
        icon: '🖼️',
        subtitle: 'Transforme uma imagem JPEG ou PNG em PDF.',
        Component: ImageToPdfForm,
      },
      {
        id: 'pdf-para-imagem',
        label: 'PDF → Imagem',
        icon: '🖨️',
        subtitle: 'Converta uma página do PDF em imagem.',
        Component: PdfToImageForm,
      },
      {
        id: 'comprimir',
        label: 'Comprimir PDF',
        icon: '🗜️',
        subtitle: 'Reduza o tamanho do arquivo PDF.',
        Component: PdfCompressForm,
      },
    ],
  },
  {
    id: 'audio-video',
    label: 'Áudio e vídeo',
    icon: '🎬',
    tools: [
      {
        id: 'extrair-audio',
        label: 'Extrair áudio',
        icon: '🎵',
        subtitle: 'Extraia só o áudio de um vídeo.',
        Component: ExtractAudioForm,
      },
      {
        id: 'converter-video',
        label: 'Converter vídeo',
        icon: '🎬',
        subtitle: 'Converta o vídeo pra outro formato e qualidade.',
        Component: ConvertVideoForm,
      },
      {
        id: 'converter-audio',
        label: 'Converter áudio',
        icon: '🎧',
        subtitle: 'Converta o áudio pra outro formato.',
        Component: ConvertAudioForm,
      },
      {
        id: 'transcrever',
        label: 'Transcrever áudio',
        icon: '📝',
        subtitle: 'Transforme um áudio em texto.',
        Component: TranscribeAudioForm,
      },
    ],
  },
];
