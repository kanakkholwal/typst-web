<script lang="ts">
  import LoadingScreen from './LoadingScreen.svelte';

  export let svg = '';
  export let loadStage:
    | 'downloading-script'
    | 'downloading-compiler'
    | 'downloading-renderer'
    | 'initializing'
    | 'ready'
    | 'error' = 'downloading-script';
  export let loadPercent = 0;
  export let compileStatus: 'idle' | 'compiling' | 'success' | 'error' = 'idle';
  export let error: string | null = null;
  export let slowConnection = false;
  export let onRetry: () => void;

  let zoom = 1;

  $: showOverlay = loadStage !== 'ready';
</script>

<section class="preview-shell">
  <div class="preview-header">
    <div>
      <p class="eyebrow">Preview</p>
      <h2>Rendered output</h2>
    </div>
    <div class="zoom-controls">
      <button on:click={() => (zoom = Math.max(0.5, zoom - 0.1))}>-</button>
      <span>{Math.round(zoom * 100)}%</span>
      <button on:click={() => (zoom = Math.min(2, zoom + 0.1))}>+</button>
      <button on:click={() => (zoom = 1)}>Reset</button>
    </div>
  </div>

  <div class="preview-surface">
    <div class="paper-frame">
      {#if svg}
        <div class="paper" style={`transform: scale(${zoom})`}>
          {@html svg}
        </div>
      {:else}
        <div class="paper placeholder">
          <h3>Your preview will appear here</h3>
          <p>The editor is ready now. The preview engine loads separately.</p>
        </div>
      {/if}
    </div>

    {#if showOverlay}
      <LoadingScreen
        stage={loadStage}
        percent={loadPercent}
        error={loadStage === 'error' ? error : null}
        slowConnection={slowConnection}
        onRetry={onRetry}
      />
    {/if}
  </div>

  {#if compileStatus === 'error' && error}
    <div class="compile-error">{error}</div>
  {/if}
</section>

<style>
  .preview-shell {
    display: grid;
    grid-template-rows: auto 1fr auto;
    min-height: 0;
    height: 100%;
    border-radius: 1.6rem;
    overflow: hidden;
    background:
      linear-gradient(180deg, rgba(255, 255, 255, 0.03), transparent 28%),
      var(--surface-1);
    border: 1px solid var(--hairline-soft);
  }

  .preview-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    padding: 1rem 1.1rem;
    border-bottom: 1px solid var(--hairline-soft);
  }

  .eyebrow {
    margin: 0 0 0.25rem;
    color: var(--ink-muted);
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.12em;
  }

  h2 {
    margin: 0;
    font-size: 1rem;
    font-weight: 500;
    color: var(--ink-soft);
  }

  .zoom-controls {
    display: flex;
    gap: 0.55rem;
    align-items: center;
    color: var(--ink-muted);
  }

  .zoom-controls button {
    border: none;
    border-radius: 999px;
    background: var(--surface-2);
    color: var(--ink);
    padding: 0.55rem 0.75rem;
  }

  .preview-surface {
    position: relative;
    min-height: 0;
    overflow: auto;
    padding: 1.5rem;
    background:
      radial-gradient(circle at top left, rgba(255, 149, 94, 0.18), transparent 28%),
      radial-gradient(circle at bottom right, rgba(134, 90, 255, 0.14), transparent 30%),
      linear-gradient(180deg, #111111, #0c0c0c);
  }

  .paper-frame {
    display: flex;
    justify-content: center;
    padding: 2rem 0 4rem;
    transform-origin: top center;
  }

  .paper {
    width: min(42rem, 100%);
    min-height: 54rem;
    transform-origin: top center;
    background: var(--paper);
    color: #111111;
    border-radius: 1rem;
    box-shadow: 0 40px 80px rgba(0, 0, 0, 0.45);
    overflow: auto;
  }

  .placeholder {
    display: grid;
    place-items: center;
    gap: 0.8rem;
    padding: 3rem;
    text-align: center;
  }

  .placeholder h3,
  .placeholder p {
    margin: 0;
  }

  .compile-error {
    padding: 0.95rem 1rem 1rem;
    color: var(--danger);
    border-top: 1px solid rgba(255, 107, 124, 0.16);
    background: rgba(255, 107, 124, 0.05);
  }

  @media (max-width: 720px) {
    .preview-header {
      flex-direction: column;
      align-items: flex-start;
    }
  }
</style>
