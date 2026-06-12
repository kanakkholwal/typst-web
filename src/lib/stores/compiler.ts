import { derived, get, writable } from 'svelte/store';

export type LoadStage =
  | 'downloading-script'
  | 'downloading-compiler'
  | 'downloading-renderer'
  | 'initializing'
  | 'ready'
  | 'error';

export type CompileState = {
  loadStage: LoadStage;
  loadPercent: number;
  compileStatus: 'idle' | 'compiling' | 'success' | 'error';
  svg: string;
  error: string | null;
  lastCompiled: number | null;
};

type WorkerEvent =
  | { type: 'progress'; stage: Exclude<LoadStage, 'ready' | 'error'>; percent?: number }
  | { type: 'ready' }
  | { type: 'svg'; svg: string }
  | { type: 'pdf-result'; data: Uint8Array }
  | { type: 'error'; message: string };

const initialState: CompileState = {
  loadStage: 'downloading-script',
  loadPercent: 0,
  compileStatus: 'idle',
  svg: '',
  error: null,
  lastCompiled: null
};

const state = writable<CompileState>(initialState);
let worker: Worker | null = null;

function ensureWorker(): Worker {
  if (worker) {
    return worker;
  }

  worker = new Worker(new URL('../services/typst.worker.ts', import.meta.url), { type: 'module' });
  worker.onmessage = (event: MessageEvent<WorkerEvent>) => {
    const payload = event.data;

    if (payload.type === 'progress') {
      state.update((current) => ({
        ...current,
        loadStage: payload.stage,
        loadPercent: payload.percent ?? current.loadPercent,
        error: null
      }));
      return;
    }

    if (payload.type === 'ready') {
      state.update((current) => ({
        ...current,
        loadStage: 'ready',
        loadPercent: 100,
        error: null
      }));
      return;
    }

    if (payload.type === 'svg') {
      state.update((current) => ({
        ...current,
        compileStatus: 'success',
        svg: payload.svg,
        error: null,
        lastCompiled: Date.now()
      }));
      return;
    }

    if (payload.type === 'pdf-result') {
      const bytes = new Uint8Array(payload.data.byteLength);
      bytes.set(payload.data);
      const url = URL.createObjectURL(new Blob([bytes.buffer], { type: 'application/pdf' }));
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'document.pdf';
      anchor.click();
      URL.revokeObjectURL(url);
      return;
    }

    state.update((current) => ({
      ...current,
      loadStage: current.loadStage === 'ready' ? 'ready' : 'error',
      compileStatus: 'error',
      error: payload.message
    }));
  };

  worker.postMessage({ type: 'init' });
  return worker;
}

export const compiler = {
  subscribe: state.subscribe,
  init(): void {
    ensureWorker();
  },
  retry(): void {
    worker?.terminate();
    worker = null;
    state.set(initialState);
    ensureWorker();
  },
  compile(content: string): void {
    const engine = ensureWorker();
    state.update((current) => ({
      ...current,
      compileStatus: 'compiling',
      error: null
    }));
    engine.postMessage({ type: 'compile', content });
  },
  downloadPdf(content: string): void {
    const engine = ensureWorker();
    engine.postMessage({ type: 'pdf', content });
  }
};

export const isEngineLoading = derived(state, ($state) => $state.loadStage !== 'ready' && $state.loadStage !== 'error');
export const hasReadyPreview = derived(state, ($state) => Boolean($state.svg));
export function getCompilerState(): CompileState {
  return get(state);
}
