<script lang="ts">
  export let stage:
    | 'downloading-script'
    | 'downloading-compiler'
    | 'downloading-renderer'
    | 'initializing'
    | 'ready'
    | 'error' = 'downloading-script';
  export let percent = 0;
  export let error: string | null = null;
  export let slowConnection = false;
  export let onRetry: (() => void) | null = null;

  const stages = [
    { key: 'downloading-script', label: 'Downloading script', size: '92 KB' },
    { key: 'downloading-compiler', label: 'Downloading compiler', size: '7.6 MB' },
    { key: 'downloading-renderer', label: 'Downloading renderer', size: '350 KB' },
    { key: 'initializing', label: 'Initializing worker', size: 'local' },
    { key: 'ready', label: 'Preview ready', size: 'done' }
  ] as const;

  $: activeIndex = Math.max(stages.findIndex((item) => item.key === stage), 0);
  $: base = (activeIndex / (stages.length - 1)) * 100;
  $: activePercent = stage === 'initializing' ? 84 : stage === 'downloading-script' ? Math.max(percent, 22) : percent;
  $: progress = stage === 'ready' ? 100 : Math.min(99, base + activePercent / (stages.length - 1));
  $: currentLabel = stages[Math.min(activeIndex, stages.length - 1)];
</script>

<div class="overlay" role="status" aria-live="polite">
  <div class="card">
    <div class="brand">Kern</div>
    <h2>Preview engine</h2>
    <p class="lead">{currentLabel.label} ({currentLabel.size})...</p>

    <div class="track" aria-hidden="true">
      <div class="bar" style={`width:${progress}%`}></div>
    </div>

    <div class="stage-list">
      {#each stages as item, index}
        <div class:done={index < activeIndex} class:active={item.key === stage}>
          <span>{item.label}</span>
          <span>{item.size}</span>
        </div>
      {/each}
    </div>

    <p class="note">Only downloads once — cached for offline use after this</p>

    {#if slowConnection}
      <p class="slow">This may take a moment on slower connections</p>
    {/if}

    {#if error}
      <div class="error">
        <p>{error}</p>
        <p>Check your connection — the compiler loads from cdn.jsdelivr.net</p>
        {#if onRetry}
          <button class="retry" on:click={() => onRetry?.()}>Retry</button>
        {/if}
      </div>
    {/if}
  </div>
</div>

<style>
  .overlay {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    padding: 1.5rem;
    background: rgba(9, 9, 9, 0.84);
    backdrop-filter: blur(18px);
  }

  .card {
    width: min(32rem, 100%);
    padding: 2rem;
    border-radius: 1.8rem;
    background:
      radial-gradient(circle at top left, rgba(189, 88, 255, 0.18), transparent 33%),
      rgba(22, 22, 22, 0.9);
    border: 1px solid var(--hairline);
    box-shadow: var(--shadow-card);
  }

  .brand {
    display: inline-flex;
    padding: 0.45rem 0.75rem;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.06);
    color: var(--ink-soft);
    font-size: 0.8rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  h2 {
    margin: 1rem 0 0.3rem;
    font-size: clamp(2rem, 4vw, 3.4rem);
    font-weight: 600;
    letter-spacing: -0.08em;
    line-height: 0.96;
  }

  .lead,
  .note,
  .slow,
  .stage-list {
    color: var(--ink-muted);
  }

  .track {
    height: 0.6rem;
    margin: 1.4rem 0 1rem;
    border-radius: 999px;
    overflow: hidden;
    background: rgba(255, 255, 255, 0.07);
  }

  .bar {
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, #ffffff, #7dc0ff);
    transition: width 180ms ease;
  }

  .stage-list {
    display: grid;
    gap: 0.55rem;
    font-size: 0.9rem;
  }

  .stage-list div {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
  }

  .stage-list .active {
    color: var(--ink);
  }

  .stage-list .done {
    color: var(--ink-soft);
  }

  .note {
    margin-top: 1.2rem;
    font-size: 0.9rem;
  }

  .slow {
    margin: 0.8rem 0 0;
    color: #f0ca7d;
  }

  .error {
    margin-top: 1rem;
    padding: 1rem;
    border-radius: 1rem;
    background: rgba(255, 107, 124, 0.08);
    color: #ffd3d9;
  }

  .retry {
    margin-top: 0.8rem;
    border: none;
    border-radius: 999px;
    padding: 0.72rem 1rem;
    background: #ffffff;
    color: #090909;
  }
</style>
