<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  import { templates, type TemplateKey } from '$lib/templates';

  export let open = false;

  const dispatch = createEventDispatcher<{
    close: void;
    select: { key: TemplateKey };
  }>();

  const descriptions: Record<TemplateKey, string> = {
    blank: 'A fresh page with minimal setup.',
    article: 'Academic structure with abstract and sections.',
    letter: 'Formal correspondence with a clean rhythm.',
    thesis: 'Chapter-oriented research writing scaffold.'
  };
</script>

{#if open}
  <div
    class="backdrop"
    role="presentation"
    tabindex="-1"
    on:click|self={() => dispatch('close')}
    on:keydown={(event) => {
      if (event.key === 'Escape') {
        dispatch('close');
      }
    }}
  >
    <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="template-title">
      <div class="header">
        <div>
          <p class="eyebrow">Templates</p>
          <h2 id="template-title">Start from a stronger opening</h2>
        </div>
        <button class="close" on:click={() => dispatch('close')}>Close</button>
      </div>

      <div class="grid">
        {#each Object.entries(templates) as [key, content]}
          <button class="card" on:click={() => dispatch('select', { key: key as TemplateKey })}>
            <strong>{key}</strong>
            <span>{descriptions[key as TemplateKey]}</span>
            <pre>{content.split('\n').slice(0, 5).join('\n')}</pre>
          </button>
        {/each}
      </div>
    </div>
  </div>
{/if}

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    display: grid;
    place-items: center;
    padding: 1.5rem;
    background: rgba(0, 0, 0, 0.55);
    backdrop-filter: blur(14px);
    z-index: 20;
  }

  .dialog {
    width: min(64rem, 100%);
    padding: 1.5rem;
    border-radius: 1.5rem;
    background:
      radial-gradient(circle at top right, rgba(255, 149, 94, 0.2), transparent 30%),
      rgba(17, 17, 17, 0.98);
    border: 1px solid var(--hairline);
    box-shadow: var(--shadow-card);
  }

  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    margin-bottom: 1.2rem;
  }

  .eyebrow {
    margin: 0 0 0.35rem;
    color: var(--ink-muted);
    font-size: 0.75rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }

  h2 {
    margin: 0;
    font-size: 2.4rem;
    line-height: 0.95;
    letter-spacing: -0.08em;
  }

  .close {
    border: none;
    border-radius: 999px;
    padding: 0.72rem 1rem;
    background: var(--surface-1);
    color: var(--ink);
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
    gap: 1rem;
  }

  .card {
    text-align: left;
    border: 1px solid var(--hairline-soft);
    border-radius: 1.3rem;
    padding: 1rem;
    background: rgba(255, 255, 255, 0.02);
    color: inherit;
  }

  .card strong {
    display: block;
    margin-bottom: 0.3rem;
    text-transform: capitalize;
  }

  .card span {
    display: block;
    color: var(--ink-muted);
    margin-bottom: 1rem;
  }

  pre {
    margin: 0;
    white-space: pre-wrap;
    font-family: var(--font-mono);
    font-size: 0.8rem;
    color: var(--ink-soft);
  }
</style>
