import { formatJson } from './formatJson';

describe('formatJson', () => {
  it('pretty-prints valid JSON with 2-space indent by default', () => {
    const result = formatJson('{"b":2,"a":1}');
    expect(result).toEqual({ ok: true, output: '{\n  "b": 2,\n  "a": 1\n}' });
  });

  it('minifies valid JSON', () => {
    const result = formatJson('{\n  "a": 1,\n  "b": [1, 2, 3]\n}', 'minify');
    expect(result).toEqual({ ok: true, output: '{"a":1,"b":[1,2,3]}' });
  });

  it('returns an error for invalid JSON instead of throwing', () => {
    const result = formatJson('{a: 1}');
    expect(result.ok).toBe(false);
    expect((result as { ok: false; error: string }).error).toBeTruthy();
  });
});
