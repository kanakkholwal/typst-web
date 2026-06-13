<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  import { fly, fade } from 'svelte/transition';

  export let open = false;
  export let title = '';
  export let body = '';
  export let confirmLabel = 'Confirm';
  export let danger = false;

  const dispatch = createEventDispatcher<{ confirm: void; cancel: void }>();

  function onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') dispatch('cancel');
  }
</script>

{#if open}
  <div
    class="backdrop"
    role="presentation"
    transition:fade={{ duration: 140 }}
    on:click|self={() => dispatch('cancel')}
    on:keydown={onKeydown}
  >
    <div
      class="dialog"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
      transition:fly={{ y: 10, duration: 200 }}
    >
      <h2 id="confirm-title">{title}</h2>
      {#if body}<p>{body}</p>{/if}
      <div class="actions">
        <button class="btn ghost" on:click={() => dispatch('cancel')}>Cancel</button>
        <button class="btn" class:danger class:primary={!danger} on:click={() => dispatch('confirm')}>
          {confirmLabel}
        </button>
      </div>
    </div>
  </div>
{/if}

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    z-index: 50;
    display: grid;
    place-items: center;
    padding: 1.5rem;
    background: var(--overlay);
    backdrop-filter: blur(8px);
  }

  .dialog {
    width: min(25rem, 100%);
    padding: 1.5rem;
    border-radius: var(--r-xl);
    background: var(--canvas);
    border: 1px solid var(--hairline);
    box-shadow: var(--shadow-pop);
  }

  h2 {
    margin: 0 0 0.5rem;
    font-size: 1.15rem;
    font-weight: 600;
    letter-spacing: -0.02em;
  }

  p {
    margin: 0;
    color: var(--ink-soft);
    line-height: 1.5;
    font-size: 0.92rem;
  }

  .actions {
    display: flex;
    justify-content: flex-end;
    gap: 0.6rem;
    margin-top: 1.4rem;
  }

  .btn {
    border-radius: var(--r-sm);
    padding: 0.55rem 1rem;
    font-size: 0.88rem;
    font-weight: 500;
    border: 1px solid transparent;
    color: var(--accent-ink);
    transition: background var(--dur-1) var(--ease), transform var(--dur-1) var(--ease), border-color var(--dur-1) var(--ease);
  }

  .btn:active {
    transform: scale(0.97);
  }

  .btn.ghost {
    background: transparent;
    border-color: var(--hairline);
    color: var(--ink-soft);
  }
  .btn.ghost:hover {
    background: var(--surface-1);
    color: var(--ink);
  }

  .btn.primary {
    background: var(--accent);
  }
  .btn.primary:hover {
    background: var(--accent-hover);
  }

  .btn.danger {
    background: var(--danger);
    color: #fff;
  }
  .btn.danger:hover {
    filter: brightness(1.08);
  }
</style>
