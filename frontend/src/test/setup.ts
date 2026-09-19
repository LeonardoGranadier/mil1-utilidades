import '@testing-library/jest-dom/vitest'

// jsdom não implementa createObjectURL/revokeObjectURL de verdade (lança
// "not implemented" se chamado) — vários formulários (preview de
// áudio/vídeo/imagem) usam isso. Stub simples, global, pra não repetir em
// cada arquivo de teste.
URL.createObjectURL = vi.fn(() => 'blob:mock-url')
URL.revokeObjectURL = vi.fn()
