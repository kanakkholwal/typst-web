<script lang="ts">
  import { Compartment, EditorSelection, EditorState } from '@codemirror/state';
  import {
    EditorView,
    keymap,
    lineNumbers,
    highlightActiveLine,
    highlightActiveLineGutter,
    drawSelection
  } from '@codemirror/view';
  import { defaultKeymap, history, historyKeymap, indentWithTab, undo, redo } from '@codemirror/commands';
  import { bracketMatching, indentOnInput } from '@codemirror/language';
  import { searchKeymap } from '@codemirror/search';
  import {
    autocompletion,
    closeBrackets,
    closeBracketsKeymap,
    completionKeymap
  } from '@codemirror/autocomplete';
  import { onDestroy, onMount } from 'svelte';
  import { createEventDispatcher } from 'svelte';
  import { typstSupport } from '$lib/editor/typst';

  export let value = '';
  export let disabled = false;
  export let fileName = 'main.typ';

  const dispatch = createEventDispatcher<{
    change: { value: string };
    cursor: { line: number; column: number };
    requestCompile: void;
  }>();

  let host: HTMLDivElement;
  let view: EditorView | null = null;
  const editableCompartment = new Compartment();

  function emitCursor(editorView: EditorView): void {
    const head = editorView.state.selection.main.head;
    const line = editorView.state.doc.lineAt(head);
    dispatch('cursor', { line: line.number, column: head - line.from + 1 });
  }

  function createExtensions() {
    return [
      lineNumbers(),
      highlightActiveLineGutter(),
      history(),
      drawSelection(),
      highlightActiveLine(),
      indentOnInput(),
      bracketMatching(),
      closeBrackets(),
      typstSupport(),
      autocompletion(),
      EditorView.lineWrapping,
      editableCompartment.of(EditorView.editable.of(!disabled)),
      EditorView.theme({
        '&': {
          height: '100%',
          color: 'var(--ink)',
          backgroundColor: 'transparent',
          fontFamily: 'var(--font-mono)'
        },
        '.cm-scroller': {
          fontFamily: 'var(--font-mono)',
          padding: '0.5rem 0.25rem 2rem',
          lineHeight: '1.7'
        },
        '.cm-content': {
          caretColor: 'var(--accent)',
          fontSize: '13.5px'
        },
        '.cm-gutters': {
          backgroundColor: 'transparent',
          color: 'var(--ink-faint)',
          border: 'none',
          paddingRight: '0.55rem'
        },
        '.cm-lineNumbers .cm-gutterElement': {
          padding: '0 0.35rem 0 0.85rem'
        },
        '.cm-activeLine': {
          backgroundColor: 'var(--cm-active)'
        },
        '.cm-activeLineGutter': {
          backgroundColor: 'transparent',
          color: 'var(--ink-muted)'
        },
        '&.cm-focused': {
          outline: 'none'
        },
        '.cm-cursor': {
          borderLeftColor: 'var(--accent)',
          borderLeftWidth: '2px'
        },
        '.cm-selectionBackground, &.cm-focused .cm-selectionBackground': {
          backgroundColor: 'var(--selection) !important'
        },
        '.cm-matchingBracket': {
          backgroundColor: 'var(--accent-soft)',
          color: 'inherit',
          outline: '1px solid var(--accent)'
        },
        '.cm-tooltip': {
          background: 'var(--surface-2)',
          border: '1px solid var(--hairline)',
          borderRadius: 'var(--r-md)',
          boxShadow: 'var(--shadow-pop)',
          overflow: 'hidden'
        },
        '.cm-tooltip-autocomplete > ul > li': {
          padding: '4px 10px',
          fontFamily: 'var(--font-mono)',
          fontSize: '12.5px'
        },
        '.cm-tooltip-autocomplete > ul > li[aria-selected]': {
          background: 'var(--accent-soft)',
          color: 'var(--ink)'
        },
        '.cm-completionDetail': {
          color: 'var(--ink-muted)',
          fontStyle: 'normal',
          fontFamily: 'var(--font-sans)'
        }
      }),
      keymap.of([
        { key: 'Mod-s', preventDefault: true, run: () => (dispatch('requestCompile'), true) },
        { key: 'Mod-Enter', preventDefault: true, run: () => (dispatch('requestCompile'), true) },
        indentWithTab,
        ...closeBracketsKeymap,
        ...completionKeymap,
        ...defaultKeymap,
        ...historyKeymap,
        ...searchKeymap
      ]),
      EditorView.updateListener.of((update) => {
        if (update.docChanged) {
          dispatch('change', { value: update.state.doc.toString() });
        }
        if (update.selectionSet || update.docChanged) {
          emitCursor(update.view);
        }
      })
    ];
  }

  function createEditor(): void {
    if (!host || view) {
      return;
    }

    view = new EditorView({
      parent: host,
      state: EditorState.create({
        doc: value,
        extensions: createExtensions()
      })
    });

    emitCursor(view);
  }

  onMount(() => {
    createEditor();
  });

  $: if (view && value !== view.state.doc.toString()) {
    const head = view.state.selection.main.head;
    view.dispatch({
      changes: { from: 0, to: view.state.doc.length, insert: value },
      selection: EditorSelection.cursor(Math.min(head, value.length))
    });
  }

  $: if (view) {
    view.dispatch({
      effects: editableCompartment.reconfigure(EditorView.editable.of(!disabled))
    });
  }

  // ---- formatting commands (used by the toolbar) ----
  function wrap(before: string, after = before): void {
    if (!view) return;
    const { from, to } = view.state.selection.main;
    const text = view.state.sliceDoc(from, to);
    view.dispatch({
      changes: { from, to, insert: `${before}${text}${after}` },
      selection: { anchor: from + before.length, head: from + before.length + text.length }
    });
    view.focus();
  }

  function toggleLinePrefix(prefix: string): void {
    if (!view) return;
    const line = view.state.doc.lineAt(view.state.selection.main.head);
    if (line.text.startsWith(prefix)) {
      view.dispatch({ changes: { from: line.from, to: line.from + prefix.length, insert: '' } });
    } else {
      view.dispatch({ changes: { from: line.from, insert: prefix } });
    }
    view.focus();
  }

  function insertLink(): void {
    if (!view) return;
    const { from, to } = view.state.selection.main;
    const label = view.state.sliceDoc(from, to) || 'text';
    const insert = `#link("")[${label}]`;
    view.dispatch({
      changes: { from, to, insert },
      selection: { anchor: from + 7 } // caret inside the empty quotes
    });
    view.focus();
  }

  const doUndo = () => view && (undo(view), view.focus());
  const doRedo = () => view && (redo(view), view.focus());

  type FormatAction = 'bold' | 'italic' | 'code' | 'math' | 'heading' | 'bullet' | 'numbered' | 'link';
  function applyFormat(action: FormatAction): void {
    switch (action) {
      case 'bold': return wrap('*');
      case 'italic': return wrap('_');
      case 'code': return wrap('`');
      case 'math': return wrap('$');
      case 'heading': return toggleLinePrefix('= ');
      case 'bullet': return toggleLinePrefix('- ');
      case 'numbered': return toggleLinePrefix('+ ');
      case 'link': return insertLink();
    }
  }

  onDestroy(() => {
    view?.destroy();
  });
</script>

<div class="editor-shell">
  <div class="tabstrip">
    <div class="tab active">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M14.5 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10A1.5 1.5 0 0 0 18.5 19V7.5L14.5 3.5Z" />
        <path d="M14 3.5V8h4.5" />
      </svg>
      <span>{fileName}</span>
    </div>
  </div>

  <div class="format-bar">
    <button class="fmt" on:click={doUndo} title="Undo (Ctrl+Z)" aria-label="Undo">
      <svg viewBox="0 0 24 24"><path d="M9 7 4 12l5 5M4.5 12H15a4.5 4.5 0 0 1 0 9h-2" /></svg>
    </button>
    <button class="fmt" on:click={doRedo} title="Redo (Ctrl+Y)" aria-label="Redo">
      <svg viewBox="0 0 24 24"><path d="m15 7 5 5-5 5M19.5 12H9a4.5 4.5 0 0 0 0 9h2" /></svg>
    </button>
    <span class="fmt-sep"></span>
    <button class="fmt glyph" on:click={() => applyFormat('bold')} title="Bold" aria-label="Bold"><b>B</b></button>
    <button class="fmt glyph" on:click={() => applyFormat('italic')} title="Italic" aria-label="Italic"><i>I</i></button>
    <button class="fmt glyph" on:click={() => applyFormat('heading')} title="Heading" aria-label="Heading"><b>H</b></button>
    <span class="fmt-sep"></span>
    <button class="fmt" on:click={() => applyFormat('bullet')} title="Bullet list" aria-label="Bullet list">
      <svg viewBox="0 0 24 24"><path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" /></svg>
    </button>
    <button class="fmt glyph" on:click={() => applyFormat('numbered')} title="Numbered list" aria-label="Numbered list"><span class="mini">1.</span></button>
    <span class="fmt-sep"></span>
    <button class="fmt" on:click={() => applyFormat('code')} title="Inline code" aria-label="Inline code">
      <svg viewBox="0 0 24 24"><path d="m9 8-4 4 4 4m6-8 4 4-4 4" /></svg>
    </button>
    <button class="fmt glyph" on:click={() => applyFormat('math')} title="Math" aria-label="Math"><span class="mini math">$x$</span></button>
    <button class="fmt" on:click={() => applyFormat('link')} title="Link" aria-label="Link">
      <svg viewBox="0 0 24 24"><path d="M9.5 14.5 14.5 9.5M10 7l1-1a3.6 3.6 0 0 1 5 5l-1 1M14 17l-1 1a3.6 3.6 0 0 1-5-5l1-1" /></svg>
    </button>
  </div>

  <div bind:this={host} class="editor-root"></div>
</div>

<style>
  .editor-shell {
    display: grid;
    grid-template-rows: auto auto 1fr;
    min-height: 0;
    height: 100%;
    overflow: hidden;
    background: var(--canvas);
  }

  .format-bar {
    display: flex;
    align-items: center;
    gap: 0.1rem;
    height: 2.25rem;
    padding: 0 0.5rem;
    border-bottom: 1px solid var(--hairline-soft);
    background: var(--canvas);
    overflow-x: auto;
    scrollbar-width: none;
  }

  .format-bar::-webkit-scrollbar {
    display: none;
  }

  .fmt {
    display: grid;
    place-items: center;
    width: 1.85rem;
    height: 1.7rem;
    flex-shrink: 0;
    border: none;
    border-radius: var(--r-xs);
    background: transparent;
    color: var(--ink-muted);
    transition: color var(--dur-1) var(--ease), background var(--dur-1) var(--ease), transform var(--dur-1) var(--ease);
  }

  .fmt:hover {
    color: var(--ink);
    background: var(--surface-1);
  }

  .fmt:active {
    transform: scale(0.92);
  }

  .fmt svg {
    width: 1.05rem;
    height: 1.05rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.7;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .fmt.glyph b,
  .fmt.glyph i {
    font-size: 0.92rem;
    font-weight: 700;
  }

  .fmt.glyph i {
    font-weight: 600;
  }

  .mini {
    font-family: var(--font-mono);
    font-size: 0.74rem;
    font-weight: 600;
  }

  .mini.math {
    font-size: 0.7rem;
  }

  .fmt-sep {
    width: 1px;
    height: 1.1rem;
    margin: 0 0.25rem;
    background: var(--hairline);
    flex-shrink: 0;
  }

  .tabstrip {
    display: flex;
    align-items: stretch;
    height: 2.3rem;
    border-bottom: 1px solid var(--hairline-soft);
    background: var(--canvas-2);
  }

  .tab {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0 0.95rem;
    font-size: 0.8rem;
    color: var(--ink-muted);
    border-right: 1px solid var(--hairline-soft);
    position: relative;
  }

  .tab.active {
    color: var(--ink);
    background: var(--canvas);
  }

  .tab.active::after {
    content: '';
    position: absolute;
    inset: auto 0 0 0;
    height: 2px;
    background: var(--accent);
  }

  .tab svg {
    width: 0.95rem;
    height: 0.95rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .editor-root {
    min-height: 0;
    height: 100%;
    overflow: hidden;
  }
</style>
