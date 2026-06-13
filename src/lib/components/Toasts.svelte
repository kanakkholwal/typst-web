<script lang="ts">
  import { flip } from 'svelte/animate';
  import { fly } from 'svelte/transition';
  import { toasts, dismissToast } from '$lib/stores/toasts';

  const icons = {
    success: 'm5 12 4 4 10-10',
    error: 'M12 8v5m0 3h.01M10.3 3.9 2.4 18a1.9 1.9 0 0 0 1.7 2.8h15.8A1.9 1.9 0 0 0 21.6 18L13.7 3.9a1.9 1.9 0 0 0-3.4 0Z',
    info: 'M12 8h.01M11 12h1v4h1'
  };
</script>

<div class="toasts" role="status" aria-live="polite">
  {#each $toasts as toast (toast.id)}
    <button
      class="toast {toast.kind}"
      animate:flip={{ duration: 200 }}
      in:fly={{ y: 12, duration: 220 }}
      out:fly={{ y: 8, duration: 160 }}
      on:click={() => dismissToast(toast.id)}
    >
      <span class="icon">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons[toast.kind]} /></svg>
      </span>
      <span class="msg">{toast.message}</span>
    </button>
  {/each}
</div>

<style>
  .toasts {
    position: fixed;
    bottom: 1.1rem;
    right: 1.1rem;
    z-index: 60;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    pointer-events: none;
  }

  .toast {
    pointer-events: auto;
    display: flex;
    align-items: center;
    gap: 0.6rem;
    max-width: 22rem;
    padding: 0.6rem 0.85rem;
    border-radius: var(--r-md);
    border: 1px solid var(--hairline);
    background: var(--surface-1);
    box-shadow: var(--shadow-pop);
    color: var(--ink);
    font-size: 0.85rem;
    text-align: left;
  }

  .icon {
    display: grid;
    place-items: center;
    width: 1.2rem;
    height: 1.2rem;
    flex-shrink: 0;
    color: var(--ink-muted);
  }

  .toast.success .icon {
    color: var(--success);
  }
  .toast.error .icon {
    color: var(--danger);
  }
  .toast.info .icon {
    color: var(--accent);
  }

  .icon svg {
    width: 1.05rem;
    height: 1.05rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.9;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .msg {
    line-height: 1.35;
  }
</style>
