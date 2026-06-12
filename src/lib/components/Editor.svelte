<script lang="ts">
  import { EditorState } from '@codemirror/state';
  import { EditorView, keymap, lineNumbers, highlightActiveLine } from '@codemirror/view';
  import { defaultKeymap, history, historyKeymap } from '@codemirror/commands';
  import { bracketMatching } from '@codemirror/language';
  import { searchKeymap } from '@codemirror/search';
  import { markdown } from '@codemirror/lang-markdown';
  import { onDestroy } from 'svelte';
  import { createEventDispatcher } from 'svelte';

  export let value = '';
  export let disabled = false;

  const dispatch = createEventDispatcher<{
    change: { value: string };
    cursor: { line: number; column: number };
  }>();

  let host: HTMLDivElement;
  let view: EditorView | null = null;

  function emitCursor(editorView: EditorView): void {
    const head = editorView.state.selection.main.head;
    const line = editorView.state.doc.lineAt(head);
    dispatch('cursor', { line: line.number, column: head - line.from + 1 });
  }

  function buildView(): void {
    view?.destroy();
    view = new EditorView({
      parent: host,
      state: EditorState.create({
        doc: value,
        extensions: [
          lineNumbers(),
          history(),
          highlightActiveLine(),
          bracketMatching(),
          markdown(),
          EditorView.lineWrapping,
          EditorView.editable.of(!disabled),
          EditorView.theme({
            '&': {
              height: '100%',
              color: 'var(--ink)',
              backgroundColor: 'transparent',
              fontFamily: 'var(--font-mono)'
            },
            '.cm-scroller': {
              fontFamily: 'var(--font-mono)',
              padding: '1.25rem 1rem 3rem'
            },
            '.cm-content': {
              caretColor: 'var(--accent)',
              fontSize: '0.95rem',
              lineHeight: '1.7'
            },
            '.cm-gutters': {
              backgroundColor: 'transparent',
              color: 'var(--ink-muted)',
              border: 'none',
              paddingRight: '0.75rem'
            },
            '.cm-activeLine': {
              backgroundColor: 'rgba(255, 255, 255, 0.03)'
            },
            '.cm-activeLineGutter': {
              backgroundColor: 'transparent'
            },
            '&.cm-focused': {
              outline: 'none'
            },
            '.cm-cursor': {
              borderLeftColor: 'var(--accent)'
            }
          }),
          keymap.of([...defaultKeymap, ...historyKeymap, ...searchKeymap]),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) {
              dispatch('change', { value: update.state.doc.toString() });
            }
            if (update.selectionSet || update.docChanged) {
              emitCursor(update.view);
            }
          })
        ]
      })
    });

    emitCursor(view);
  }

  $: if (host) {
    buildView();
  }

  $: if (view && value !== view.state.doc.toString()) {
    view.dispatch({
      changes: { from: 0, to: view.state.doc.length, insert: value }
    });
  }

  onDestroy(() => {
    view?.destroy();
  });
</script>

<div class="editor-shell">
  <div class="editor-header">
    <span class="title">Document</span>
    <span class="hint">JetBrains Mono</span>
  </div>
  <div bind:this={host} class="editor-root"></div>
</div>

<style>
  .editor-shell {
    display: grid;
    grid-template-rows: auto 1fr;
    min-height: 0;
    height: 100%;
    border-radius: 1.25rem;
    overflow: hidden;
    background:
      linear-gradient(180deg, rgba(255, 255, 255, 0.03), transparent 25%),
      var(--surface-1);
    border: 1px solid var(--hairline-soft);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.04);
  }

  .editor-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.9rem 1rem;
    border-bottom: 1px solid var(--hairline-soft);
    color: var(--ink-muted);
    font-size: 0.82rem;
    letter-spacing: -0.01em;
  }

  .title {
    color: var(--ink-soft);
  }

  .hint {
    font-family: var(--font-mono);
  }

  .editor-root {
    min-height: 0;
    height: 100%;
  }
</style>
