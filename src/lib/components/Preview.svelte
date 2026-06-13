<script lang="ts">
  import LoadingScreen from './LoadingScreen.svelte';
  import CompilerInstallPrompt from './CompilerInstallPrompt.svelte';

  export let svg = '';
  export let phase: 'checking' | 'uninstalled' | 'installing' | 'ready' | 'error' = 'checking';
  export let loadStage:
    | 'idle'
    | 'downloading-script'
    | 'downloading-compiler'
    | 'downloading-renderer'
    | 'initializing'
    | 'ready'
    | 'error' = 'idle';
  export let loadPercent = 0;
  export let compileStatus: 'idle' | 'compiling' | 'success' | 'error' = 'idle';
  export let error: string | null = null;
  export let slowConnection = false;
  export let onRetry: () => void;
  export let onInstall: () => void;

  let zoom = 1;

  $: showInstallPrompt = phase === 'uninstalled';
  $: showOverlay = phase === 'installing' || phase === 'error';
  $: hasError = phase === 'error';
</script>

<section class="preview">
  <div class="preview-bar">
    <span class="label">Preview</span>
    {#if compileStatus === 'compiling'}
      <span class="status compiling">Compiling…</span>
    {:else if compileStatus === 'error'}
      <span class="status error">Error</span>
    {:else if svg}
      <span class="status ok">Up to date</span>
    {/if}
    <div class="zoom">
      <button on:click={() => (zoom = Math.max(0.4, +(zoom - 0.1).toFixed(2)))} title="Zoom out" aria-label="Zoom out">−</button>
      <button class="zoom-val" on:click={() => (zoom = 1)} title="Reset zoom">{Math.round(zoom * 100)}%</button>
      <button on:click={() => (zoom = Math.min(2.5, +(zoom + 0.1).toFixed(2)))} title="Zoom in" aria-label="Zoom in">+</button>
    </div>
  </div>

  <div class="surface">
    {#if svg}
      <div class="paper" style={`transform: scale(${zoom})`}>
        {@html svg}
      </div>
    {:else if phase === 'ready'}
      <div class="empty">
        <p>Compiler ready.</p>
        <span>Start typing — your document renders here.</span>
      </div>
    {:else}
      <div class="empty muted">
        <p>Preview appears here.</p>
        <span>Install the compiler to begin rendering.</span>
      </div>
    {/if}

    {#if showInstallPrompt}
      <CompilerInstallPrompt onInstall={onInstall} />
    {:else if showOverlay}
      <LoadingScreen
        stage={loadStage}
        percent={loadPercent}
        error={hasError ? error : null}
        slowConnection={slowConnection}
        onRetry={onRetry}
      />
    {/if}
  </div>
</section>

<style>
  .preview {
    display: grid;
    grid-template-rows: auto 1fr;
    height: 100%;
    min-height: 0;
    background: var(--canvas-2);
  }

  .preview-bar {
    display: flex;
    align-items: center;
    gap: 0.7rem;
    height: 2.3rem;
    padding: 0 0.85rem;
    border-bottom: 1px solid var(--hairline-soft);
    background: var(--canvas-2);
  }

  .label {
    color: var(--ink-muted);
    font-size: 0.72rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }

  .status {
    font-size: 0.74rem;
    padding: 0.15rem 0.5rem;
    border-radius: var(--r-pill);
  }

  .status.ok {
    color: var(--success);
    background: rgba(95, 208, 138, 0.1);
  }

  .status.compiling {
    color: var(--accent);
    background: var(--accent-soft);
  }

  .status.error {
    color: var(--danger);
    background: var(--danger-soft);
  }

  .zoom {
    margin-left: auto;
    display: inline-flex;
    align-items: center;
    gap: 0.1rem;
    padding: 0.15rem;
    border-radius: var(--r-sm);
    background: var(--surface-1);
    border: 1px solid var(--hairline-soft);
  }

  .zoom button {
    min-width: 1.6rem;
    height: 1.5rem;
    border: none;
    border-radius: var(--r-xs);
    background: transparent;
    color: var(--ink-soft);
    font-size: 0.85rem;
    line-height: 1;
    transition: background var(--dur-1) var(--ease), color var(--dur-1) var(--ease);
  }

  .zoom button:hover {
    background: var(--surface-2);
    color: var(--ink);
  }

  .zoom-val {
    font-variant-numeric: tabular-nums;
    font-size: 0.74rem !important;
    min-width: 2.6rem !important;
  }

  .surface {
    position: relative;
    min-height: 0;
    overflow: auto;
    padding: 1.75rem;
    display: flex;
    justify-content: center;
    align-items: flex-start;
    background: var(--preview-bg);
  }

  .paper {
    transform-origin: top center;
    background: var(--paper);
    color: #111;
    border-radius: 4px;
    box-shadow: var(--paper-shadow);
    overflow: hidden;
  }

  /* the injected Typst svg should scale to a paper-like column */
  .paper :global(svg) {
    display: block;
    width: min(46rem, 90vw);
    height: auto;
  }

  .empty {
    margin-top: 5rem;
    text-align: center;
    color: var(--ink-soft);
  }

  .empty.muted {
    color: var(--ink-muted);
  }

  .empty p {
    margin: 0 0 0.4rem;
    font-size: 1.05rem;
    color: var(--ink);
  }

  .empty.muted p {
    color: var(--ink-soft);
  }

  .empty span {
    font-size: 0.9rem;
  }
</style>
