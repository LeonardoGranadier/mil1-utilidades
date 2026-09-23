/**
 * Abstração da transcrição (SKILL.md §5/§70, ADR-012): controller/service de
 * áudio dependem só desta classe. Hoje usa whisper.cpp local; trocar para
 * uma API paga em produção não deve exigir mudar nada fora deste diretório.
 */
export abstract class TranscriptionService {
  abstract transcribe(audioBuffer: Buffer, language?: string): Promise<string>;

  /** Mesma transcrição, mas devolvendo legenda no formato .srt (com
   * timestamps), não texto plano — usada pela ferramenta "Gerar legenda"
   * (ADR-033). Cada implementação decide como conseguir isso da sua
   * própria fonte (whisper.cpp tem uma flag pronta pra isso; a API da
   * OpenAI aceita pedir esse formato direto na requisição). */
  abstract transcribeToSrt(audioBuffer: Buffer, language?: string): Promise<string>;
}
