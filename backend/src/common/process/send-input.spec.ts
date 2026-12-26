import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { sendInput } from './send-input.js';

describe('sendInput', () => {
  it('survives a program that ends without reading its input', async () => {
    const child = spawn(process.execPath, ['-e', 'process.exit(0)']);
    sendInput(child, Buffer.alloc(8 * 1024 * 1024));

    expect(await once(child, 'close')).toEqual([0, null]);
  });

  it('delivers the whole input to a program that reads it', async () => {
    const child = spawn(process.execPath, ['-e', 'let n=0;process.stdin.on("data",d=>n+=d.length).on("end",()=>process.stdout.write(String(n)))']);
    let output = '';
    child.stdout.on('data', (chunk: Buffer) => (output += chunk.toString()));
    sendInput(child, Buffer.alloc(1_000_000));

    await once(child, 'close');
    expect(output).toBe('1000000');
  });
});
