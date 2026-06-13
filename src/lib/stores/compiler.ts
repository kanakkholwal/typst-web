import { derived, get, writable } from 'svelte/store';
import { BUNDLED_VERSION } from '$lib/editor/versions';

export type LoadStage =
  | 'idle'
  | 'downloading-script'
  | 'downloading-compiler'
  | 'downloading-renderer'
  | 'initializing'
  | 'ready'
  | 'error';

/**
 * High-level lifecycle the UI renders against:
 * - checking:     probing the cache to see if the compiler is already installed
 * - uninstalled:  not cached — show the install prompt
 * - installing:   downloading / initializing the wasm (also during a version switch)
 * - ready:        engine live, can compile
 * - error:        load failed
 */
export type EnginePhase = 'checking' | 'uninstalled' | 'installing' | 'ready' | 'error';

export type CompileState = {
  phase: EnginePhase;
  /** User-selected compiler version (drives the dropdown). */
  version: string;
  loadStage: LoadStage;
  loadPercent: number;
  compileStatus: 'idle' | 'compiling' | 'success' | 'error';
  svg: string;
  error: string | null;
  lastCompiled: number | null;
};

type WorkerEvent =
  | { type: 'progress'; stage: Exclude<LoadStage, 'ready' | 'error'>; percent?: number }
  | { type: 'ready'; version: string }
  | { type: 'cache-status'; installed: boolean; version: string }
  | { type: 'svg'; svg: string }
  | { type: 'pdf-result'; data: Uint8Array }
  | { type: 'error'; message: string };

const initialState: CompileState = {
  phase: 'checking',
  version: BUNDLED_VERSION,
  loadStage: 'idle',
  loadPercent: 0,
  compileStatus: 'idle',
  svg: '',
  error: null,
  lastCompiled: null
};

const state = writable<CompileState>(initialState);
let worker: Worker | null = null;

function ensureWorker(): Worker {
  if (worker) return worker;

  worker = new Worker(new URL('../services/typst.worker.ts', import.meta.url), { type: 'module' });
  worker.onmessage = (event: MessageEvent<WorkerEvent>) => {
    const payload = event.data;

    if (payload.type === 'cache-status') {
      state.update((current) => ({
        ...current,
        // installed → the worker is already loading from cache; otherwise prompt.
        phase: payload.installed ? 'installing' : 'uninstalled'
      }));
      return;
    }

    if (payload.type === 'progress') {
      state.update((current) => ({
        ...current,
        phase: 'installing',
        loadStage: payload.stage,
        loadPercent: payload.percent ?? current.loadPercent,
        error: null
      }));
      return;
    }

    if (payload.type === 'ready') {
      state.update((current) => ({
        ...current,
        phase: 'ready',
        version: payload.version,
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
      const url = URL.createObjectURL(new Blob([payload.data as BlobPart], { type: 'application/pdf' }));
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'document.pdf';
      anchor.click();
      URL.revokeObjectURL(url);
      return;
    }

    // error
    console.error('[Kern] Compiler error:\n' + payload.message);
    state.update((current) => ({
      ...current,
      phase: current.phase === 'ready' ? 'ready' : 'error',
      loadStage: current.loadStage === 'ready' ? 'ready' : 'error',
      compileStatus: 'error',
      error: payload.message
    }));
  };

  return worker;
}

export const compiler = {
  subscribe: state.subscribe,

  /** Ask the worker whether the selected compiler version is already cached. */
  probe(): void {
    const engine = ensureWorker();
    const version = get(state).version;
    state.update((current) => ({ ...current, phase: 'checking' }));
    engine.postMessage({ type: 'check', version });
  },

  /** User confirmed — download & initialize the selected version. */
  install(): void {
    const engine = ensureWorker();
    const version = get(state).version;
    state.update((current) => ({ ...current, phase: 'installing', error: null }));
    engine.postMessage({ type: 'set-version', version });
  },

  /** Switch the active compiler version (downloads on demand, then recompiles). */
  setVersion(version: string): void {
    if (get(state).version === version && get(state).phase === 'ready') return;
    const engine = ensureWorker();
    state.update((current) => ({ ...current, version, phase: 'installing', error: null }));
    engine.postMessage({ type: 'set-version', version });
  },

  retry(): void {
    worker?.terminate();
    worker = null;
    const version = get(state).version;
    state.set({ ...initialState, version, phase: 'installing' });
    const engine = ensureWorker();
    engine.postMessage({ type: 'set-version', version });
  },

  compile(content: string): void {
    const engine = ensureWorker();
    state.update((current) => ({ ...current, compileStatus: 'compiling', error: null }));
    engine.postMessage({ type: 'compile', content });
  },

  downloadPdf(content: string): void {
    const engine = ensureWorker();
    engine.postMessage({ type: 'pdf', content });
  }
};

export const isEngineReady = derived(state, ($state) => $state.phase === 'ready');
export const hasReadyPreview = derived(state, ($state) => Boolean($state.svg));
export function getCompilerState(): CompileState {
  return get(state);
}
