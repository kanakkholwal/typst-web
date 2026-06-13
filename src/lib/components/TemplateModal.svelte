<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  import { templates, type TemplateKey } from '$lib/templates';

  export let open = false;

  const dispatch = createEventDispatcher<{
    close: void;
    select: { key: TemplateKey };
  }>();

  const meta: Record<TemplateKey, { title: string; description: string }> = {
    blank: { title: 'Blank', description: 'A fresh page with minimal setup.' },
    article: { title: 'Article', description: 'Academic structure with abstract and sections.' },
    letter: { title: 'Letter', description: 'Formal correspondence with a clean rhythm.' },
    thesis: { title: 'Thesis chapter', description: 'Chapter-oriented research scaffold.' }
  };
</script>

{#if open}
  <div
    class="backdrop"
    role="presentation"
    on:click|self={() => dispatch('close')}
    on:keydown={(e) => e.key === 'Escape' && dispatch('close')}
  >
    <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="tpl-title">
      <div class="head">
        <div>
          <p class="kicker">Templates</p>
          <h2 id="tpl-title">Start from a stronger opening</h2>
        </div>
        <button class="close" on:click={() => dispatch('close')} aria-label="Close">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
      </div>

      <div class="grid">
        {#each Object.entries(templates) as [key, content]}
          <button class="card" on:click={() => dispatch('select', { key: key as TemplateKey })}>
            <div class="thumb">
              <pre>{content.split('\n').slice(0, 7).join('\n')}</pre>
            </div>
            <strong>{meta[key as TemplateKey].title}</strong>
            <span>{meta[key as TemplateKey].description}</span>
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
    z-index: 40;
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

  .dialog {
    width: min(58rem, 100%);
    padding: 1.6rem;
    border-radius: var(--r-xl);
    background:
      radial-gradient(120% 80% at 100% 0%, var(--accent-soft), transparent 55%),
      var(--canvas);
    border: 1px solid var(--hairline);
    box-shadow: var(--shadow-pop);
    animation: pop var(--dur-3) var(--ease);
  }

  @keyframes pop {
    from {
      opacity: 0;
      transform: translateY(10px) scale(0.99);
    }
  }

  .head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 1.3rem;
  }

  .kicker {
    margin: 0 0 0.4rem;
    color: var(--ink-muted);
    font-size: 0.72rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }

  h2 {
    margin: 0;
    font-size: 1.7rem;
    letter-spacing: -0.03em;
    font-weight: 600;
  }

  .close {
    display: grid;
    place-items: center;
    width: 2.1rem;
    height: 2.1rem;
    border: 1px solid var(--hairline);
    border-radius: var(--r-sm);
    background: var(--surface-2);
    color: var(--ink-soft);
  }

  .close:hover {
    color: var(--ink);
    background: var(--surface-3);
  }

  .close svg {
    width: 1rem;
    height: 1rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.7;
    stroke-linecap: round;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
    gap: 0.9rem;
  }

  .card {
    text-align: left;
    border: 1px solid var(--hairline);
    border-radius: var(--r-lg);
    padding: 0.7rem 0.7rem 0.9rem;
    background: var(--surface-1);
    color: inherit;
    transition: border-color var(--dur-1) var(--ease), transform var(--dur-1) var(--ease), box-shadow var(--dur-1) var(--ease);
  }

  .card:hover {
    border-color: var(--accent);
    transform: translateY(-2px);
    box-shadow: var(--shadow-card);
  }

  .thumb {
    height: 7rem;
    overflow: hidden;
    border-radius: var(--r-sm);
    background: var(--canvas);
    border: 1px solid var(--hairline-soft);
    padding: 0.6rem 0.7rem;
    margin-bottom: 0.75rem;
  }

  .thumb pre {
    margin: 0;
    font-family: var(--font-mono);
    font-size: 0.66rem;
    line-height: 1.5;
    color: var(--ink-muted);
    white-space: pre-wrap;
  }

  .card strong {
    display: block;
    margin-bottom: 0.2rem;
    font-size: 0.95rem;
  }

  .card span {
    display: block;
    color: var(--ink-muted);
    font-size: 0.82rem;
    line-height: 1.45;
  }
</style>
