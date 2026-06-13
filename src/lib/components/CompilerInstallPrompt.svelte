<script lang="ts">
  export let onInstall: () => void;
</script>

<div class="overlay">
  <div class="card">
    <div class="icon" aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4Z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    </div>

    <h2>Install the Typst compiler</h2>
    <p class="lead">
      The editor is ready now. To render a live preview, Kern needs a one-time download of the Typst
      compiler. It runs entirely in your browser — nothing is uploaded.
    </p>

    <div class="sizes">
      <div><span>Compiler (WASM)</span><strong>~10&nbsp;MB</strong></div>
      <div><span>Renderer (WASM)</span><strong>~0.9&nbsp;MB</strong></div>
    </div>

    <button class="install" on:click={onInstall}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0-3.5-3.5M12 15l3.5-3.5M5 20h14" /></svg>
      Download &amp; install
    </button>
    <p class="note">Downloaded once, then cached for offline use.</p>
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

  .card {
    width: min(27rem, 100%);
    padding: 1.9rem 1.7rem;
    border-radius: var(--r-xl);
    text-align: center;
    background: var(--canvas);
    border: 1px solid var(--hairline);
    box-shadow: var(--shadow-pop);
    animation: pop var(--dur-3) var(--ease);
  }

  @keyframes fade {
    from {
      opacity: 0;
    }
  }

  @keyframes pop {
    from {
      opacity: 0;
      transform: translateY(8px) scale(0.98);
    }
  }

  .icon {
    display: grid;
    place-items: center;
    width: 3rem;
    height: 3rem;
    margin: 0 auto 1.1rem;
    border-radius: var(--r-md);
    background: var(--surface-2);
    border: 1px solid var(--hairline);
    color: var(--accent);
  }

  .icon svg {
    width: 1.5rem;
    height: 1.5rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.7;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  h2 {
    margin: 0 0 0.6rem;
    font-size: 1.45rem;
    letter-spacing: -0.03em;
    font-weight: 600;
  }

  .lead {
    margin: 0;
    color: var(--ink-soft);
    line-height: 1.55;
    font-size: 0.92rem;
  }

  .sizes {
    display: grid;
    gap: 0.35rem;
    margin: 1.3rem 0;
  }

  .sizes div {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.6rem 0.85rem;
    border-radius: var(--r-sm);
    background: rgba(255, 255, 255, 0.03);
    color: var(--ink-soft);
    font-size: 0.88rem;
  }

  .sizes strong {
    color: var(--ink);
    font-variant-numeric: tabular-nums;
  }

  .install {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    width: 100%;
    border: none;
    border-radius: var(--r-pill);
    padding: 0.8rem 1.1rem;
    background: var(--accent);
    color: var(--accent-ink);
    font-weight: 500;
    transition: transform var(--dur-1) var(--ease), background var(--dur-1) var(--ease);
  }

  .install:hover {
    background: var(--accent-hover);
  }

  .install:active {
    transform: scale(0.98);
  }

  .install svg {
    width: 1.05rem;
    height: 1.05rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .note {
    margin: 0.9rem 0 0;
    color: var(--ink-muted);
    font-size: 0.82rem;
  }
</style>
