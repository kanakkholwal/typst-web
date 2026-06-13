<script lang="ts">
  export let message: string | null = null;

  let collapsed = false;

  // Typst diagnostics often arrive as one string; split into readable lines.
  $: lines = message
    ? message
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
    : [];
</script>

{#if message}
  <aside class="panel" class:collapsed>
    <button class="head" on:click={() => (collapsed = !collapsed)}>
      <svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 7 7-7 7" /></svg>
      <svg class="warn" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 8v5m0 3h.01M10.3 3.9 2.4 18a1.9 1.9 0 0 0 1.7 2.8h15.8A1.9 1.9 0 0 0 21.6 18L13.7 3.9a1.9 1.9 0 0 0-3.4 0Z" />
      </svg>
      <span class="title">Problem</span>
      <span class="count">{Math.max(lines.length, 1)}</span>
    </button>

    {#if !collapsed}
      <div class="body">
        {#each lines as line}
          <p>{line}</p>
        {/each}
      </div>
    {/if}
  </aside>
{/if}

<style>
  .panel {
    flex-shrink: 0;
    max-height: 12rem;
    display: flex;
    flex-direction: column;
    border-top: 1px solid var(--hairline);
    background: var(--danger-soft);
  }

  .head {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 0.85rem;
    border: none;
    background: transparent;
    color: var(--danger);
    font-size: 0.8rem;
    text-align: left;
  }

  .chev {
    width: 0.85rem;
    height: 0.85rem;
    transform: rotate(90deg);
    transition: transform 150ms ease;
  }

  .panel.collapsed .chev {
    transform: rotate(0deg);
  }

  .warn {
    width: 0.95rem;
    height: 0.95rem;
  }

  svg {
    fill: none;
    stroke: currentColor;
    stroke-width: 1.7;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .title {
    font-weight: 600;
    letter-spacing: 0.02em;
  }

  .count {
    display: grid;
    place-items: center;
    min-width: 1.1rem;
    height: 1.1rem;
    padding: 0 0.3rem;
    border-radius: var(--r-pill);
    background: color-mix(in srgb, var(--danger) 22%, transparent);
    color: var(--danger);
    font-size: 0.7rem;
    font-variant-numeric: tabular-nums;
  }

  .body {
    overflow-y: auto;
    padding: 0 0.85rem 0.7rem 2.2rem;
  }

  .body p {
    margin: 0.15rem 0;
    color: var(--ink-soft);
    font-family: var(--font-mono);
    font-size: 0.78rem;
    line-height: 1.5;
    white-space: pre-wrap;
    word-break: break-word;
  }
</style>
