const pipelineMock = vi.fn();

vi.mock('@huggingface/transformers', () => ({
  pipeline: (...args: unknown[]) => pipelineMock(...args),
}));

function makeFile(): File {
  return new File(['fake-image-bytes'], 'foto.jpg', { type: 'image/jpeg' });
}

describe('removeImageBackground', () => {
  beforeEach(() => {
    vi.resetModules();
    pipelineMock.mockReset();
  });

  it('loads the background-removal pipeline with the quantized MODNet model and converts the result to a PNG blob', async () => {
    const pngBlob = new Blob(['fake-png'], { type: 'image/png' });
    const toBlobMock = vi.fn().mockResolvedValue(pngBlob);
    const segmenterMock = vi.fn().mockResolvedValue({ toBlob: toBlobMock });
    pipelineMock.mockResolvedValue(segmenterMock);

    const { removeImageBackground } = await import('./removeImageBackground');
    const file = makeFile();

    const result = await removeImageBackground(file);

    expect(pipelineMock).toHaveBeenCalledWith('background-removal', 'Xenova/modnet', expect.objectContaining({ dtype: 'q8' }));
    expect(segmenterMock).toHaveBeenCalledWith(file);
    expect(toBlobMock).toHaveBeenCalledWith('image/png');
    expect(result).toBe(pngBlob);
  });

  it('forwards only "progress_total" events to the onProgress callback', async () => {
    const segmenterMock = vi.fn().mockResolvedValue({ toBlob: vi.fn().mockResolvedValue(new Blob()) });
    let capturedProgressCallback: ((info: Record<string, unknown>) => void) | undefined;
    pipelineMock.mockImplementation((_task: string, _model: string, options: { progress_callback: typeof capturedProgressCallback }) => {
      capturedProgressCallback = options.progress_callback;
      return Promise.resolve(segmenterMock);
    });

    const { removeImageBackground } = await import('./removeImageBackground');
    const onProgress = vi.fn();
    const promise = removeImageBackground(makeFile(), onProgress);
    await Promise.resolve();

    capturedProgressCallback?.({ status: 'initiate', name: 'Xenova/modnet', file: 'onnx/model_quantized.onnx' });
    capturedProgressCallback?.({ status: 'progress_total', name: 'Xenova/modnet', progress: 42, loaded: 420, total: 1000, files: {} });
    await promise;

    expect(onProgress).toHaveBeenCalledTimes(1);
    expect(onProgress).toHaveBeenCalledWith({ loaded: 420, total: 1000, percent: 42 });
  });

  it('loads the model only once across multiple calls', async () => {
    const segmenterMock = vi.fn().mockResolvedValue({ toBlob: vi.fn().mockResolvedValue(new Blob()) });
    pipelineMock.mockResolvedValue(segmenterMock);

    const { removeImageBackground } = await import('./removeImageBackground');
    await removeImageBackground(makeFile());
    await removeImageBackground(makeFile());

    expect(pipelineMock).toHaveBeenCalledTimes(1);
    expect(segmenterMock).toHaveBeenCalledTimes(2);
  });
});
