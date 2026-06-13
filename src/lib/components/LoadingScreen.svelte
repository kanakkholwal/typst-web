<script lang="ts">
  export let stage:
    | 'idle'
    | 'downloading-script'
    | 'downloading-compiler'
    | 'downloading-renderer'
    | 'initializing'
    | 'ready'
    | 'error' = 'idle';
  export let percent = 0;
  export let error: string | null = null;
  export let slowConnection = false;
  export let onRetry: (() => void) | null = null;

  const stages = [
    { key: 'downloading-script', label: 'Loading engine', size: 'bundled' },
    { key: 'downloading-compiler', label: 'Downloading compiler', size: '~10 MB' },
    { key: 'downloading-renderer', label: 'Downloading renderer', size: '~0.9 MB' },
    { key: 'initializing', label: 'Initializing engine', size: 'local' },
    { key: 'ready', label: 'Ready', size: 'done' }
  ] as const;

  $: activeIndex = Math.max(
    stages.findIndex((item) => item.key === stage),
    0
  );
  $: base = (activeIndex / (stages.length - 1)) * 100;
  $: intra =
    stage === 'initializing' ? 80 : stage === 'downloading-script' ? Math.max(percent, 30) : percent;
  $: progress = stage === 'ready' ? 100 : Math.min(98, Math.round(base + intra / (stages.length - 1)));
  $: current = stages[Math.min(activeIndex, stages.length - 1)];

  const R = 34;
  const C = 2 * Math.PI * R;
  $: dash = C - (progress / 100) * C;
</script>

<div class="overlay" role="status" aria-live="polite">
  <div class="card">
    {#if error}
      <div class="err-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M12 8v5m0 3h.01M10.3 3.9 2.4 18a1.9 1.9 0 0 0 1.7 2.8h15.8A1.9 1.9 0 0 0 21.6 18L13.7 3.9a1.9 1.9 0 0 0-3.4 0Z" /></svg>
      </div>
      <h2>Couldn't load the compiler</h2>
      <p class="lead">{error}</p>
      <p class="hint">Check your connection and try again.</p>
      {#if onRetry}
        <button class="retry" on:click={() => onRetry?.()}>Try again</button>
      {/if}
    {:else}
      <div class="ring" aria-hidden="true">
        <svg viewBox="0 0 80 80">
          <circle class="track" cx="40" cy="40" r={R} />
          <circle
            class="value"
            cx="40"
            cy="40"
            r={R}
            stroke-dasharray={C}
            stroke-dashoffset={dash}
          />
        </svg>
        <span class="pct">{progress}%</span>
      </div>

      <h2>Installing preview engine</h2>
      <p class="lead">{current.label} <span class="dim">· {current.size}</span></p>

      <div class="bar" aria-hidden="true"><div style={`width:${progress}%`}></div></div>

      <ul class="steps">
        {#each stages as item, index}
          <li class:done={index < activeIndex} class:active={item.key === stage}>
            <span class="tick">
              {#if index < activeIndex || stage === 'ready'}
                <svg viewBox="0 0 24 24"><path d="m5 12 4 4 10-10" /></svg>
              {:else if item.key === stage}
                <span class="pulse"></span>
              {/if}
            </span>
            <span class="step-label">{item.label}</span>
            <span class="step-size">{item.size}</span>
          </li>
        {/each}
      </ul>

      <p class="note">Only downloads once — cached for offline use after this.</p>
      {#if slowConnection}
        <p class="slow">This may take a moment on slower connections…</p>
      {/if}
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
    background: var(--overlay);
    backdrop-filter: blur(10px);
    animation: fade var(--dur-2) var(--ease);
  }

  @keyframes fade {
    from {
      opacity: 0;
    }
  }

  .card {
    width: min(26rem, 100%);
    padding: 1.8rem 1.7rem;
    border-radius: var(--r-xl);
    text-align: center;
    background: var(--canvas);
    border: 1px solid var(--hairline);
    box-shadow: var(--shadow-pop);
  }

  .ring {
    position: relative;
    width: 5.5rem;
    height: 5.5rem;
    margin: 0 auto 1.1rem;
  }

  .ring svg {
    width: 100%;
    height: 100%;
    transform: rotate(-90deg);
  }

  .ring circle {
    fill: none;
    stroke-width: 5;
    stroke-linecap: round;
  }

  .track {
    stroke: var(--hairline);
  }

  .value {
    stroke: var(--accent);
    transition: stroke-dashoffset var(--dur-3) var(--ease);
  }

  .pct {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    font-size: 1rem;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  h2 {
    margin: 0 0 0.4rem;
    font-size: 1.25rem;
    letter-spacing: -0.02em;
    font-weight: 600;
  }

  .lead {
    margin: 0;
    color: var(--ink-soft);
    font-size: 0.9rem;
  }

  .dim {
    color: var(--ink-muted);
  }

  .bar {
    height: 0.4rem;
    margin: 1.1rem 0 1.2rem;
    border-radius: var(--r-pill);
    overflow: hidden;
    background: var(--surface-2);
  }

  .bar div {
    height: 100%;
    border-radius: inherit;
    background: var(--accent);
    transition: width var(--dur-3) var(--ease);
  }

  .steps {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.4rem;
    text-align: left;
  }

  .steps li {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    font-size: 0.84rem;
    color: var(--ink-muted);
  }

  .steps li.active {
    color: var(--ink);
  }

  .steps li.done {
    color: var(--ink-soft);
  }

  .tick {
    display: grid;
    place-items: center;
    width: 1.05rem;
    height: 1.05rem;
    flex-shrink: 0;
    border-radius: var(--r-pill);
    border: 1px solid var(--hairline);
  }

  .steps li.done .tick {
    background: var(--accent-soft);
    border-color: transparent;
    color: var(--accent);
  }

  .tick svg {
    width: 0.75rem;
    height: 0.75rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.4;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .pulse {
    width: 0.45rem;
    height: 0.45rem;
    border-radius: var(--r-pill);
    background: var(--accent);
    animation: pulse 1s ease-in-out infinite;
  }

  .step-label {
    flex: 1;
  }

  .step-size {
    color: var(--ink-faint);
    font-variant-numeric: tabular-nums;
  }

  .note {
    margin: 1.1rem 0 0;
    color: var(--ink-muted);
    font-size: 0.8rem;
  }

  .slow {
    margin: 0.5rem 0 0;
    color: var(--warning);
    font-size: 0.82rem;
  }

  /* error state */
  .err-icon {
    display: grid;
    place-items: center;
    width: 3rem;
    height: 3rem;
    margin: 0 auto 1rem;
    border-radius: var(--r-md);
    background: var(--danger-soft);
    color: var(--danger);
  }

  .err-icon svg {
    width: 1.6rem;
    height: 1.6rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.7;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .hint {
    margin: 0.5rem 0 0;
    color: var(--ink-muted);
    font-size: 0.84rem;
  }

  .retry {
    margin-top: 1.1rem;
    border: none;
    border-radius: var(--r-pill);
    padding: 0.7rem 1.3rem;
    background: var(--accent);
    color: var(--accent-ink);
    font-weight: 500;
    transition: background var(--dur-1) var(--ease), transform var(--dur-1) var(--ease);
  }

  .retry:hover {
    background: var(--accent-hover);
  }

  .retry:active {
    transform: scale(0.98);
  }

  @keyframes pulse {
    0%,
    100% {
      opacity: 0.4;
      transform: scale(0.8);
    }
    50% {
      opacity: 1;
      transform: scale(1.1);
    }
  }
</style>
