type LoadStage =
  | 'downloading-script'
  | 'downloading-compiler'
  | 'downloading-renderer'
  | 'initializing'
  | 'ready';

type WorkerRequest =
  | { type: 'init' }
  | { type: 'compile'; content: string }
  | { type: 'pdf'; content: string };

type ProgressMessage = { type: 'progress'; stage: Exclude<LoadStage, 'ready'>; percent?: number };
type ReadyMessage = { type: 'ready' };
type SvgMessage = { type: 'svg'; svg: string };
type PdfMessage = { type: 'pdf-result'; data: Uint8Array };
type ErrorMessage = { type: 'error'; message: string; errors?: Array<{ message: string }> };

const BUNDLE_URL =
  'https://cdn.jsdelivr.net/npm/@myriaddreamin/typst.ts@0.5.0/dist/esm/contrib/all-in-one-lite.bundle.js';
const COMPILER_WASM_URL =
  'https://cdn.jsdelivr.net/npm/@myriaddreamin/typst-ts-web-compiler@0.5.0/pkg/typst_ts_web_compiler_bg.wasm';
const RENDERER_WASM_URL =
  'https://cdn.jsdelivr.net/npm/@myriaddreamin/typst-ts-renderer@0.5.0/pkg/typst_ts_renderer_bg.wasm';

let typstEngine: {
  svg: (input: { mainContent: string }) => Promise<string> | string;
  pdf: (input: { mainContent: string }) => Promise<Uint8Array> | Uint8Array;
} | null = null;
let initPromise: Promise<void> | null = null;

function postMessageSafe(message: ProgressMessage | ReadyMessage | SvgMessage | PdfMessage | ErrorMessage): void {
  self.postMessage(message);
}

async function streamIntoArrayBuffer(url: string, stage: Exclude<LoadStage, 'ready' | 'downloading-script'>): Promise<ArrayBuffer> {
  const response = await fetch(url, { cache: 'default' });
  if (!response.ok || !response.body) {
    throw new Error(`Failed to fetch ${url}`);
  }

  const total = Number(response.headers.get('content-length') ?? 0);
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let loaded = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }

    if (value) {
      chunks.push(value);
      loaded += value.length;
      if (total > 0) {
        postMessageSafe({
          type: 'progress',
          stage,
          percent: Math.min(100, Math.round((loaded / total) * 100))
        });
      }
    }
  }

  if (total === 0) {
    postMessageSafe({ type: 'progress', stage, percent: 100 });
  }

  const merged = new Uint8Array(loaded);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.length;
  }
  return merged.buffer;
}

async function importBundle(): Promise<Record<string, unknown>> {
  postMessageSafe({ type: 'progress', stage: 'downloading-script', percent: 10 });
  const response = await fetch(BUNDLE_URL, { cache: 'default' });
  if (!response.ok) {
    throw new Error('Failed to fetch the Typst bundle script.');
  }

  const source = await response.text();
  postMessageSafe({ type: 'progress', stage: 'downloading-script', percent: 100 });
  const blobUrl = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));

  try {
    return (await import(/* @vite-ignore */ blobUrl)) as Record<string, unknown>;
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
}

async function initEngine(): Promise<void> {
  if (typstEngine) {
    return;
  }

  if (!initPromise) {
    initPromise = (async () => {
      const moduleNs = await importBundle();
      const compilerBuffer = await streamIntoArrayBuffer(COMPILER_WASM_URL, 'downloading-compiler');
      const rendererBuffer = await streamIntoArrayBuffer(RENDERER_WASM_URL, 'downloading-renderer');
      const compilerBlob = URL.createObjectURL(new Blob([compilerBuffer], { type: 'application/wasm' }));
      const rendererBlob = URL.createObjectURL(new Blob([rendererBuffer], { type: 'application/wasm' }));

      postMessageSafe({ type: 'progress', stage: 'initializing' });
      try {
        const candidate = moduleNs.$typst as
          | {
              setCompilerInitOptions: (options: { getModule: () => string }) => void;
              setRendererInitOptions: (options: { getModule: () => string }) => void;
              getCompiler: () => Promise<unknown>;
              getRenderer: () => Promise<unknown>;
              svg: (input: { mainContent: string }) => Promise<string> | string;
              pdf: (input: { mainContent: string }) => Promise<Uint8Array> | Uint8Array;
            }
          | undefined;

        if (!candidate) {
          throw new Error('Typst bundle loaded, but $typst was not exposed.');
        }

        candidate.setCompilerInitOptions({ getModule: () => compilerBlob });
        candidate.setRendererInitOptions({ getModule: () => rendererBlob });
        await Promise.all([candidate.getCompiler(), candidate.getRenderer()]);

        typstEngine = {
          svg: candidate.svg.bind(candidate),
          pdf: candidate.pdf.bind(candidate)
        };
      } finally {
        URL.revokeObjectURL(compilerBlob);
        URL.revokeObjectURL(rendererBlob);
      }

      postMessageSafe({ type: 'ready' });
    })();
  }

  return initPromise;
}

async function compileSvg(content: string): Promise<void> {
  await initEngine();
  if (!typstEngine) {
    throw new Error('Typst engine is not ready.');
  }

  const svg = await typstEngine.svg({ mainContent: content });
  postMessageSafe({ type: 'svg', svg });
}

async function compilePdf(content: string): Promise<void> {
  await initEngine();
  if (!typstEngine) {
    throw new Error('Typst engine is not ready.');
  }

  const data = await typstEngine.pdf({ mainContent: content });
  postMessageSafe({ type: 'pdf-result', data });
}

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  try {
    if (event.data.type === 'init') {
      await initEngine();
      return;
    }

    if (event.data.type === 'compile') {
      await compileSvg(event.data.content);
      return;
    }

    await compilePdf(event.data.content);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown Typst worker failure.';
    postMessageSafe({
      type: 'error',
      message: `${message} Check your connection - the compiler loads from cdn.jsdelivr.net`
    });
  }
};
