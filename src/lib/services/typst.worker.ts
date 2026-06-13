// The typst.ts renderer/compiler glue can reach for a few browser globals that
// don't exist inside a Web Worker. Alias them to the worker scope before any
// bundle code runs, otherwise init throws "window is not defined".
const workerScope = globalThis as unknown as { window?: unknown; document?: unknown };
if (!workerScope.window) workerScope.window = globalThis;
if (!workerScope.document) {
  workerScope.document = {
    createElement: () => ({ style: {}, setAttribute: () => {}, appendChild: () => {} }),
    head: { appendChild: () => {} },
    body: { appendChild: () => {} },
    getElementsByTagName: () => [],
    querySelector: () => null,
    addEventListener: () => {},
    currentScript: null
  };
}

// The bundled (default) engine — peer-matched local packages, imported via the
// official subpath exports. The .wasm files are emitted by Vite as same-origin
// content-hashed assets. Other versions are loaded on demand from jsdelivr.
import { $typst as bundledTypst } from '@myriaddreamin/typst.ts/contrib/snippet';
import { CompileFormatEnum } from '@myriaddreamin/typst.ts/compiler';
import compilerWasmUrl from '@myriaddreamin/typst-ts-web-compiler/pkg/typst_ts_web_compiler_bg.wasm?url';
import rendererWasmUrl from '@myriaddreamin/typst-ts-renderer/pkg/typst_ts_renderer_bg.wasm?url';
import { BUNDLED_VERSION } from '$lib/editor/versions';

// Cache the binaries via the Cache API (independent of the service worker, which
// doesn't run in `vite dev`). Each version's URLs are distinct cache keys.
const WASM_CACHE = 'typst-wasm-v2';

type LoadStage =
  | 'downloading-script'
  | 'downloading-compiler'
  | 'downloading-renderer'
  | 'initializing'
  | 'ready';

type WorkerRequest =
  | { type: 'check'; version: string }
  | { type: 'set-version'; version: string }
  | { type: 'compile'; content: string }
  | { type: 'pdf'; content: string };

type OutMessage =
  | { type: 'progress'; stage: Exclude<LoadStage, 'ready'>; percent?: number }
  | { type: 'ready'; version: string }
  | { type: 'cache-status'; installed: boolean; version: string }
  | { type: 'svg'; svg: string }
  | { type: 'pdf-result'; data: Uint8Array }
  | { type: 'error'; message: string };

/** Minimal shape shared by the local and CDN `$typst` instances. */
interface TypstLike {
  setCompilerInitOptions: (o: { getModule: () => unknown }) => void;
  setRendererInitOptions: (o: { getModule: () => unknown }) => void;
  getCompiler: () => Promise<unknown>;
  getRenderer: () => Promise<unknown>;
  svg: (o: { mainContent?: string; vectorData?: Uint8Array }) => Promise<string>;
  pdf: (o: { mainContent: string }) => Promise<Uint8Array | undefined>;
}

interface EngineEntry {
  version: string;
  bundled: boolean;
  typst: TypstLike | null;
  ready: boolean;
  initPromise: Promise<void> | null;
}

const engines = new Map<string, EngineEntry>();
let activeVersion = BUNDLED_VERSION;

function post(message: OutMessage, transfer?: Transferable[]): void {
  (self as unknown as Worker).postMessage(message, transfer ?? []);
}

function cdnUrls(version: string) {
  const base = 'https://cdn.jsdelivr.net/npm/@myriaddreamin';
  return {
    bundle: `${base}/typst.ts@${version}/dist/esm/contrib/all-in-one-lite.bundle.js`,
    compiler: `${base}/typst-ts-web-compiler@${version}/pkg/typst_ts_web_compiler_bg.wasm`,
    renderer: `${base}/typst-ts-renderer@${version}/pkg/typst_ts_renderer_bg.wasm`
  };
}

function wasmUrlsFor(version: string): { compiler: string; renderer: string } {
  if (version === BUNDLED_VERSION) return { compiler: compilerWasmUrl, renderer: rendererWasmUrl };
  const u = cdnUrls(version);
  return { compiler: u.compiler, renderer: u.renderer };
}

async function isInstalled(version: string): Promise<boolean> {
  try {
    const cache = await caches.open(WASM_CACHE);
    const { compiler, renderer } = wasmUrlsFor(version);
    const [c, r] = await Promise.all([cache.match(compiler), cache.match(renderer)]);
    return Boolean(c && r);
  } catch {
    return false;
  }
}

/** Fetch wasm bytes, serving from the Cache API when present, with progress. */
async function loadWasmBytes(
  url: string,
  stage: Extract<LoadStage, 'downloading-compiler' | 'downloading-renderer'>
): Promise<ArrayBuffer> {
  const cache = await caches.open(WASM_CACHE).catch(() => null);
  const cached = cache ? await cache.match(url) : undefined;
  if (cached) {
    post({ type: 'progress', stage, percent: 100 });
    return cached.arrayBuffer();
  }

  post({ type: 'progress', stage, percent: 0 });
  const response = await fetch(url);
  if (!response.ok || !response.body) {
    throw new Error(`Failed to download ${stage === 'downloading-compiler' ? 'compiler' : 'renderer'} (${response.status}).`);
  }

  const total = Number(response.headers.get('content-length') ?? 0);
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let loaded = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      loaded += value.byteLength;
      post({ type: 'progress', stage, percent: total > 0 ? Math.min(99, Math.round((loaded / total) * 100)) : 0 });
    }
  }

  const bytes = new Uint8Array(loaded);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  if (cache) {
    await cache
      .put(url, new Response(bytes, { headers: { 'Content-Type': 'application/wasm', 'Content-Length': String(bytes.byteLength) } }))
      .catch(() => undefined);
  }
  post({ type: 'progress', stage, percent: 100 });
  return bytes.buffer;
}

async function initBundledEngine(entry: EngineEntry): Promise<void> {
  post({ type: 'progress', stage: 'downloading-script', percent: 100 });
  const compilerBytes = await loadWasmBytes(compilerWasmUrl, 'downloading-compiler');
  bundledTypst.setCompilerInitOptions({ getModule: () => compilerBytes });
  await bundledTypst.getCompiler();
  const rendererBytes = await loadWasmBytes(rendererWasmUrl, 'downloading-renderer');
  bundledTypst.setRendererInitOptions({ getModule: () => rendererBytes });
  await bundledTypst.getRenderer();
  post({ type: 'progress', stage: 'initializing' });
  entry.typst = bundledTypst as unknown as TypstLike;
}

async function initCdnEngine(entry: EngineEntry, version: string): Promise<void> {
  const urls = cdnUrls(version);

  post({ type: 'progress', stage: 'downloading-script', percent: 10 });
  const source = await fetch(urls.bundle).then((r) => {
    if (!r.ok) throw new Error(`Failed to fetch the Typst ${version} bundle (${r.status}).`);
    return r.text();
  });
  const blobUrl = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
  let moduleNs: Record<string, unknown>;
  try {
    moduleNs = (await import(/* @vite-ignore */ blobUrl)) as Record<string, unknown>;
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
  post({ type: 'progress', stage: 'downloading-script', percent: 100 });

  const typst = moduleNs.$typst as TypstLike | undefined;
  if (!typst) throw new Error(`Typst ${version} bundle did not expose $typst.`);

  const compilerBytes = await loadWasmBytes(urls.compiler, 'downloading-compiler');
  typst.setCompilerInitOptions({ getModule: () => compilerBytes });
  await typst.getCompiler();
  const rendererBytes = await loadWasmBytes(urls.renderer, 'downloading-renderer');
  typst.setRendererInitOptions({ getModule: () => rendererBytes });
  await typst.getRenderer();
  post({ type: 'progress', stage: 'initializing' });
  entry.typst = typst;
}

function getEntry(version: string): EngineEntry {
  let entry = engines.get(version);
  if (!entry) {
    entry = { version, bundled: version === BUNDLED_VERSION, typst: null, ready: false, initPromise: null };
    engines.set(version, entry);
  }
  return entry;
}

async function initEngine(version: string): Promise<void> {
  const entry = getEntry(version);
  if (entry.ready) return;
  if (entry.initPromise) return entry.initPromise;

  entry.initPromise = (async () => {
    if (entry.bundled) await initBundledEngine(entry);
    else await initCdnEngine(entry, version);
    entry.ready = true;
  })();

  try {
    await entry.initPromise;
  } catch (error) {
    entry.initPromise = null;
    throw error;
  }
}

// --- compilation ---

const MAIN_PATH = '/main.typ';

/**
 * Bundled engine only: compile with `diagnostics: 'unix'` to surface the real
 * Typst error lines (the `$typst.svg()` helper forces `diagnostics: 'none'`).
 */
async function compileBundledWithDiagnostics(
  content: string,
  format: CompileFormatEnum
): Promise<{ result: Uint8Array | null; diagnostics: string[] }> {
  const compiler = (await bundledTypst.getCompiler()) as {
    addSource: (path: string, content: string) => void;
    compile: (o: { mainFilePath: string; format: CompileFormatEnum; diagnostics: 'unix' }) => Promise<{
      result?: Uint8Array;
      diagnostics?: string[];
    }>;
  };
  compiler.addSource(MAIN_PATH, content);
  const res = await compiler.compile({ mainFilePath: MAIN_PATH, format, diagnostics: 'unix' });
  return { result: res.result ?? null, diagnostics: res.diagnostics ?? [] };
}

function reportDiagnostics(kind: 'compile' | 'PDF export', diagnostics: string[]): void {
  const message = diagnostics.join('\n') || `Typst ${kind} failed.`;
  console.error(`[Kern] Typst ${kind} error:\n${message}`);
  post({ type: 'error', message });
}

async function compileSvg(content: string): Promise<void> {
  await initEngine(activeVersion);
  const entry = engines.get(activeVersion);
  if (!entry?.typst) throw new Error('Compiler engine is not ready.');

  if (entry.bundled) {
    const { result, diagnostics } = await compileBundledWithDiagnostics(content, CompileFormatEnum.vector);
    if (!result) {
      reportDiagnostics('compile', diagnostics);
      return;
    }
    if (diagnostics.length) console.warn(`[Kern] Typst warnings:\n${diagnostics.join('\n')}`);
    const svg = await entry.typst.svg({ vectorData: result });
    post({ type: 'svg', svg });
    return;
  }

  // CDN engines: stable high-level API. Errors are thrown (logged + surfaced).
  try {
    const svg = await entry.typst.svg({ mainContent: content });
    post({ type: 'svg', svg });
  } catch (error) {
    console.error('[Kern] Typst compile error:', error);
    post({ type: 'error', message: error instanceof Error ? error.message : 'Compilation failed.' });
  }
}

async function compilePdf(content: string): Promise<void> {
  await initEngine(activeVersion);
  const entry = engines.get(activeVersion);
  if (!entry?.typst) throw new Error('Compiler engine is not ready.');

  if (entry.bundled) {
    const { result, diagnostics } = await compileBundledWithDiagnostics(content, CompileFormatEnum.pdf);
    if (!result) {
      reportDiagnostics('PDF export', diagnostics);
      return;
    }
    post({ type: 'pdf-result', data: result }, [result.buffer as ArrayBuffer]);
    return;
  }

  const data = await entry.typst.pdf({ mainContent: content });
  if (!data) throw new Error('PDF export produced no output.');
  post({ type: 'pdf-result', data }, [data.buffer as ArrayBuffer]);
}

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  try {
    const msg = event.data;

    if (msg.type === 'check') {
      const version = msg.version || BUNDLED_VERSION;
      const installed = await isInstalled(version);
      post({ type: 'cache-status', installed, version });
      if (installed) {
        await initEngine(version);
        activeVersion = version;
        post({ type: 'ready', version });
      }
      return;
    }

    if (msg.type === 'set-version') {
      await initEngine(msg.version);
      activeVersion = msg.version;
      post({ type: 'ready', version: msg.version });
      return;
    }

    if (msg.type === 'compile') {
      await compileSvg(msg.content);
      return;
    }

    await compilePdf(msg.content);
  } catch (error) {
    console.error('[Kern] Typst worker error:', error);
    post({ type: 'error', message: error instanceof Error ? error.message : 'Unknown Typst worker failure.' });
  }
};
