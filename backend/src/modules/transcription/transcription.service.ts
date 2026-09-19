/**
 * Abstração da transcrição (SKILL.md §5/§70, ADR-012): controller/service de
 * áudio dependem só desta classe. Hoje usa whisper.cpp local; trocar para
 * uma API paga em produção não deve exigir mudar nada fora deste diretório.
 */
export abstract class TranscriptionService {
  abstract transcribe(audioBuffer: Buffer, language?: string): Promise<string>;
}
