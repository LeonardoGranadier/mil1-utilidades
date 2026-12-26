/** Guarda respostas por um tempo, em memória (ADR-117). Pedidos iguais ao
 * mesmo tempo viram uma chamada só, e uma falha nunca fica guardada. */
export class TtlCache {
  private readonly entries = new Map<string, { expires: number; value: Promise<unknown> }>();

  constructor(private readonly maxEntries = 500) {}

  get<T>(key: string, ttlMs: number, load: () => Promise<T>): Promise<T> {
    const known = this.entries.get(key);
    if (known && known.expires > Date.now()) return known.value as Promise<T>;

    const value = load();
    this.entries.delete(key);
    this.entries.set(key, { expires: Date.now() + ttlMs, value });
    // O mais antigo sai primeiro.
    if (this.entries.size > this.maxEntries) this.entries.delete(this.entries.keys().next().value as string);
    value.catch(() => {
      if (this.entries.get(key)?.value === value) this.entries.delete(key);
    });
    return value;
  }
}
