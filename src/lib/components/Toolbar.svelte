<script lang="ts">
  import { createEventDispatcher } from 'svelte';

  export let compileStatus: 'idle' | 'compiling' | 'success' | 'error' = 'idle';
  export let loadStage:
    | 'downloading-script'
    | 'downloading-compiler'
    | 'downloading-renderer'
    | 'initializing'
    | 'ready'
    | 'error' = 'downloading-script';
  export let lastCompiled: number | null = null;

  const dispatch = createEventDispatcher<{
    new: void;
    open: void;
    download: void;
  }>();

  $: statusLabel =
    loadStage !== 'ready'
      ? 'Preparing preview'
      : compileStatus === 'compiling'
        ? 'Compiling'
        : compileStatus === 'error'
          ? 'Needs attention'
          : compileStatus === 'success'
            ? 'Live preview'
            : 'Idle';

  $: timestamp = lastCompiled
    ? new Intl.DateTimeFormat(undefined, {
        hour: 'numeric',
        minute: '2-digit'
      }).format(lastCompiled)
    : '';
</script>

<header class="toolbar">
  <div class="brand">
    <div class="brand-mark">K</div>
    <div>
      <p class="eyebrow">Typst Studio</p>
      <h1>Kern</h1>
    </div>
  </div>

  <div class="actions">
    <button class="pill pill-secondary" on:click={() => dispatch('new')}>New</button>
    <button class="pill pill-secondary" on:click={() => dispatch('open')}>Open .typ</button>
    <button class="pill pill-primary" on:click={() => dispatch('download')}>Download PDF</button>
  </div>

  <div class="status">
    <span class:danger={compileStatus === 'error'}>{statusLabel}</span>
    {#if timestamp}
      <span class="timestamp">{timestamp}</span>
    {/if}
  </div>
</header>

<style>
  .toolbar {
    display: grid;
    grid-template-columns: 1fr auto auto;
    gap: 1rem;
    align-items: center;
    padding: 1rem 1.5rem;
    border-bottom: 1px solid var(--hairline-soft);
    background: rgba(9, 9, 9, 0.88);
    backdrop-filter: blur(20px);
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 0.9rem;
  }

  .brand-mark {
    display: grid;
    place-items: center;
    width: 2.7rem;
    height: 2.7rem;
    border-radius: 999px;
    background: linear-gradient(135deg, #ffffff, #7d7d7d);
    color: #090909;
    font-weight: 700;
    letter-spacing: -0.08em;
  }

  .eyebrow {
    margin: 0 0 0.15rem;
    color: var(--ink-muted);
    font-size: 0.72rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }

  h1 {
    margin: 0;
    font-size: 1.6rem;
    letter-spacing: -0.06em;
    font-weight: 600;
  }

  .actions,
  .status {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .pill {
    border: none;
    border-radius: 999px;
    padding: 0.72rem 1rem;
    transition: transform 150ms ease, background 150ms ease;
  }

  .pill:hover {
    transform: translateY(-1px);
  }

  .pill-primary {
    background: #ffffff;
    color: #090909;
  }

  .pill-secondary {
    background: var(--surface-1);
    color: var(--ink);
  }

  .status {
    justify-self: end;
    color: var(--ink-soft);
    font-size: 0.92rem;
  }

  .danger {
    color: var(--danger);
  }

  .timestamp {
    color: var(--ink-muted);
  }

  @media (max-width: 960px) {
    .toolbar {
      grid-template-columns: 1fr;
    }

    .actions,
    .status {
      justify-self: start;
      flex-wrap: wrap;
    }
  }
</style>
