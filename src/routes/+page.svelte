<script lang="ts">
  import { onMount } from 'svelte';
  import Toolbar from '$lib/components/Toolbar.svelte';
  import Editor from '$lib/components/Editor.svelte';
  import Preview from '$lib/components/Preview.svelte';
  import ErrorPanel from '$lib/components/ErrorPanel.svelte';
  import TemplateModal from '$lib/components/TemplateModal.svelte';
  import { compiler } from '$lib/stores/compiler';
  import { defaultDocument, templates, type TemplateKey } from '$lib/templates';
  import { loadStoredDocument, requestDurableStorage, saveDocument } from '$lib/services/storage';

  let content: string = defaultDocument;
  let cursor = { line: 1, column: 1 };
  let saveState: 'saved' | 'saving' | 'dirty' = 'saved';
  let templateModalOpen = false;
  let divider = 50;
  let dragging = false;
  let fileInput: HTMLInputElement;
  let saveTimer: number | undefined;
  let compileTimer: number | undefined;
  let slowTimer: number | undefined;
  let slowConnection = false;

  $: wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  $: statusText = saveState === 'saving' ? 'Saving...' : saveState === 'dirty' ? 'Unsaved changes' : 'Saved';

  function scheduleCompile(): void {
    window.clearTimeout(compileTimer);
    compileTimer = window.setTimeout(() => {
      compiler.compile(content);
    }, 300);
  }

  function scheduleSave(): void {
    saveState = 'dirty';
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(async () => {
      saveState = 'saving';
      await saveDocument(content);
      saveState = 'saved';
    }, 1000);
  }

  function onEditorChange(nextValue: string): void {
    content = nextValue;
    scheduleSave();
    scheduleCompile();
  }

  function applyTemplate(key: TemplateKey): void {
    content = templates[key];
    templateModalOpen = false;
    scheduleSave();
    scheduleCompile();
  }

  function openDocumentPicker(): void {
    fileInput.click();
  }

  async function onFileSelected(event: Event): Promise<void> {
    const target = event.currentTarget as HTMLInputElement;
    const file = target.files?.[0];
    if (!file) {
      return;
    }

    content = await file.text();
    scheduleSave();
    scheduleCompile();
    target.value = '';
  }

  function handlePointerMove(event: PointerEvent): void {
    if (!dragging) {
      return;
    }

    divider = Math.min(68, Math.max(32, (event.clientX / window.innerWidth) * 100));
  }

  function startResize(): void {
    dragging = true;
  }

  function stopResize(): void {
    dragging = false;
  }

  onMount(() => {
    compiler.init();
    slowTimer = window.setTimeout(() => {
      slowConnection = true;
    }, 8000);

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', stopResize);
    void requestDurableStorage().catch(() => undefined);
    void (async () => {
      const stored = await loadStoredDocument();
      if (stored) {
        content = stored;
      }

      scheduleCompile();
    })();

    return () => {
      window.clearTimeout(saveTimer);
      window.clearTimeout(compileTimer);
      window.clearTimeout(slowTimer);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', stopResize);
    };
  });
</script>

<svelte:window on:pointerup={stopResize} />

<TemplateModal
  open={templateModalOpen}
  on:close={() => (templateModalOpen = false)}
  on:select={(event) => applyTemplate(event.detail.key)}
/>

<input bind:this={fileInput} hidden type="file" accept=".typ,text/plain" on:change={onFileSelected} />

<main class="app-shell">
  <Toolbar
    compileStatus={$compiler.compileStatus}
    loadStage={$compiler.loadStage}
    lastCompiled={$compiler.lastCompiled}
    on:new={() => (templateModalOpen = true)}
    on:open={openDocumentPicker}
    on:download={() => compiler.downloadPdf(content)}
  />

  <section class="workspace">
    <div class="pane editor-pane" style={`width:${divider}%`}>
      <div class="banner">Editor ready - preview loads in a moment</div>
      <Editor value={content} on:change={(event) => onEditorChange(event.detail.value)} on:cursor={(event) => (cursor = event.detail)} />
      <ErrorPanel message={$compiler.compileStatus === 'error' ? $compiler.error : null} />
    </div>

    <div
      class="divider"
      role="separator"
      aria-orientation="vertical"
      aria-valuenow={divider}
      on:pointerdown={startResize}
    >
      <span></span>
    </div>

    <div class="pane preview-pane">
      <Preview
        svg={$compiler.svg}
        loadStage={$compiler.loadStage}
        loadPercent={$compiler.loadPercent}
        compileStatus={$compiler.compileStatus}
        error={$compiler.error}
        slowConnection={slowConnection}
        onRetry={() => compiler.retry()}
      />
    </div>
  </section>

  <footer class="status-bar">
    <span>{statusText}</span>
    <span>{wordCount} words</span>
    <span>Ln {cursor.line}, Col {cursor.column}</span>
  </footer>
</main>

<style>
  .app-shell {
    min-height: 100vh;
    display: grid;
    grid-template-rows: auto 1fr auto;
    background: var(--canvas);
  }

  .workspace {
    min-height: 0;
    display: flex;
    gap: 0;
    padding: 1.2rem;
  }

  .pane {
    min-width: 0;
    min-height: 0;
    display: grid;
  }

  .editor-pane {
    grid-template-rows: auto 1fr auto;
    gap: 0.9rem;
    padding-right: 0.8rem;
  }

  .banner {
    padding: 0.9rem 1rem;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.04);
    color: var(--ink-soft);
    font-size: 0.92rem;
  }

  .preview-pane {
    flex: 1;
    padding-left: 0.8rem;
  }

  .divider {
    width: 1rem;
    display: grid;
    place-items: center;
    touch-action: none;
  }

  .divider span {
    width: 0.28rem;
    height: 6rem;
    border-radius: 999px;
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.32), rgba(255, 255, 255, 0.1));
  }

  .status-bar {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.7rem 1.5rem 0.9rem;
    border-top: 1px solid var(--hairline-soft);
    color: var(--ink-muted);
    font-size: 0.82rem;
  }

  @media (max-width: 980px) {
    .workspace {
      flex-direction: column;
      gap: 1rem;
    }

    .editor-pane,
    .preview-pane {
      width: 100%;
      padding: 0;
    }

    .divider {
      display: none;
    }

    .status-bar {
      flex-wrap: wrap;
    }
  }
</style>
