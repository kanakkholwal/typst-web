<script lang="ts">
  import { createEventDispatcher, tick } from 'svelte';
  import { fly, fade } from 'svelte/transition';

  export let open = false;
  export let title = '';
  export let label = '';
  export let placeholder = '';
  export let confirmLabel = 'Save';
  export let initial = '';
  export let error: string | null = null;

  const dispatch = createEventDispatcher<{ submit: { value: string }; cancel: void }>();

  let value = '';
  let inputEl: HTMLInputElement;
  let wasOpen = false;

  // Seed the field and focus when the dialog opens.
  $: if (open && !wasOpen) {
    wasOpen = true;
    value = initial;
    error = null;
    void focusInput();
  } else if (!open && wasOpen) {
    wasOpen = false;
  }

  async function focusInput(): Promise<void> {
    await tick();
    inputEl?.focus();
    inputEl?.select();
  }

  function submit(): void {
    dispatch('submit', { value: value.trim() });
  }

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
      role="dialog"
      aria-modal="true"
      aria-labelledby="prompt-title"
      transition:fly={{ y: 10, duration: 200 }}
    >
      <h2 id="prompt-title">{title}</h2>
      <form
        on:submit|preventDefault={submit}
      >
        {#if label}<label for="prompt-input">{label}</label>{/if}
        <input
          id="prompt-input"
          bind:this={inputEl}
          bind:value
          {placeholder}
          spellcheck="false"
          autocomplete="off"
          class:invalid={Boolean(error)}
          on:input={() => (error = null)}
        />
        {#if error}<p class="err">{error}</p>{/if}

        <div class="actions">
          <button type="button" class="btn ghost" on:click={() => dispatch('cancel')}>Cancel</button>
          <button type="submit" class="btn primary" disabled={!value.trim()}>{confirmLabel}</button>
        </div>
      </form>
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
    width: min(26rem, 100%);
    padding: 1.5rem;
    border-radius: var(--r-xl);
    background: var(--canvas);
    border: 1px solid var(--hairline);
    box-shadow: var(--shadow-pop);
  }

  h2 {
    margin: 0 0 1.1rem;
    font-size: 1.15rem;
    font-weight: 600;
    letter-spacing: -0.02em;
  }

  label {
    display: block;
    margin-bottom: 0.4rem;
    color: var(--ink-muted);
    font-size: 0.82rem;
  }

  input {
    width: 100%;
    padding: 0.6rem 0.75rem;
    border-radius: var(--r-sm);
    border: 1px solid var(--hairline);
    background: var(--surface-1);
    color: var(--ink);
    font-family: var(--font-mono);
    font-size: 0.9rem;
    transition: border-color var(--dur-1) var(--ease), box-shadow var(--dur-1) var(--ease);
  }

  input:focus {
    outline: none;
    border-color: var(--accent);
    box-shadow: var(--accent-ring);
  }

  input.invalid {
    border-color: var(--danger);
  }

  .err {
    margin: 0.5rem 0 0;
    color: var(--danger);
    font-size: 0.8rem;
  }

  .actions {
    display: flex;
    justify-content: flex-end;
    gap: 0.6rem;
    margin-top: 1.3rem;
  }

  .btn {
    border-radius: var(--r-sm);
    padding: 0.55rem 1rem;
    font-size: 0.88rem;
    font-weight: 500;
    border: 1px solid transparent;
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
    color: var(--accent-ink);
  }
  .btn.primary:hover {
    background: var(--accent-hover);
  }
  .btn.primary:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
</style>
