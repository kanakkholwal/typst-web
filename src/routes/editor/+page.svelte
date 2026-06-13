<script lang="ts">
  import { onMount } from 'svelte';
  import Editor from '$lib/components/Editor.svelte';
  import Preview from '$lib/components/Preview.svelte';
  import ErrorPanel from '$lib/components/ErrorPanel.svelte';
  import TemplateModal from '$lib/components/TemplateModal.svelte';
  import PromptDialog from '$lib/components/PromptDialog.svelte';
  import ConfirmDialog from '$lib/components/ConfirmDialog.svelte';
  import Toasts from '$lib/components/Toasts.svelte';
  import { pushToast } from '$lib/stores/toasts';
  import { compiler } from '$lib/stores/compiler';
  import { resolvedTheme, toggleTheme } from '$lib/stores/theme';
  import { TYPST_VERSIONS, versionLabel } from '$lib/editor/versions';
  import { defaultDocument, templates, type TemplateKey } from '$lib/templates';
  import {
    loadProject,
    loadStoredDocument,
    requestDurableStorage,
    saveProject
  } from '$lib/services/storage';

  type ViewMode = 'split' | 'editor' | 'preview';
  interface FileItem {
    id: string;
    name: string;
    content: string;
  }

  let files: FileItem[] = [{ id: 'main', name: 'main.typ', content: defaultDocument }];
  let activeId = 'main';
  let counter = 1;

  let cursor = { line: 1, column: 1 };
  let saveState: 'saved' | 'saving' | 'dirty' = 'saved';
  let templateModalOpen = false;
  let viewMode: ViewMode = 'split';
  let sidebarOpen = true;
  let storageReady = false;
  let slowConnection = false;
  let lastReadyVersion = '';
  let versionMenuOpen = false;

  let divider = 52;
  let dragging = false;
  let bodyEl: HTMLElement;
  let fileInput: HTMLInputElement;

  let saveTimer: number | undefined;
  let compileTimer: number | undefined;
  let slowTimer: number | undefined;

  $: activeFile = files.find((f) => f.id === activeId) ?? files[0];
  $: content = activeFile?.content ?? '';
  $: phase = $compiler.phase;
  $: wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  $: statusText = saveState === 'saving' ? 'Saving…' : saveState === 'dirty' ? 'Unsaved' : 'Saved';
  $: previewState =
    phase === 'uninstalled'
      ? 'Preview not installed'
      : phase === 'checking'
        ? 'Checking…'
        : phase === 'ready'
          ? $compiler.compileStatus === 'compiling'
            ? 'Compiling…'
            : $compiler.compileStatus === 'error'
              ? 'Compile error'
              : 'Preview live'
          : phase === 'error'
            ? 'Install failed'
            : 'Installing…';

  // Compile the open document whenever the engine first becomes ready and again
  // each time the active compiler version changes.
  $: if (phase === 'ready' && $compiler.version !== lastReadyVersion) {
    lastReadyVersion = $compiler.version;
    compiler.compile(content);
  }

  function selectVersion(version: string): void {
    versionMenuOpen = false;
    if (version === $compiler.version && phase === 'ready') return;
    compiler.setVersion(version);
  }

  const icons = {
    files: 'M4 6.5A1.5 1.5 0 0 1 5.5 5h3.8c.4 0 .77.16 1.06.44l1.2 1.12c.28.28.66.44 1.06.44h4.38A1.5 1.5 0 0 1 18.5 8.5v9A1.5 1.5 0 0 1 17 19H5.5A1.5 1.5 0 0 1 4 17.5V6.5Z',
    file: 'M14 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10A1.5 1.5 0 0 0 18.5 19V8L14 3.5ZM13.5 4v4.5H18',
    plus: 'M12 5v14M5 12h14',
    upload: 'M12 15V4m0 0L8.5 7.5M12 4l3.5 3.5M5 20h14',
    download: 'M12 4v11m0 0-3.5-3.5M12 15l3.5-3.5M5 20h14',
    split: 'M4 5.5h16v13H4zM12 5.5v13',
    edit: 'M5 19h3l9-9a1.5 1.5 0 0 0 0-2.1l-.9-.9a1.5 1.5 0 0 0-2.1 0l-9 9V19Z',
    preview: 'M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Zm9.5 2.8a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6Z',
    panel: 'M4 5.5h16v13H4zM9 5.5v13',
    trash: 'M5 7h14M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7m2 0v11.5A1.5 1.5 0 0 1 15.5 20h-7A1.5 1.5 0 0 1 7 18.5V7',
    template: 'M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v13A1.5 1.5 0 0 1 18.5 20h-13A1.5 1.5 0 0 1 4 18.5V5.5ZM4 9h16M9 9v11',
    home: 'M4 11 12 4l8 7M6 9.5V19a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V9.5',
    sun: 'M12 4V2.5M12 21.5V20M4 12H2.5M21.5 12H20M6 6 5 5M19 19l-1-1M6 18l-1 1M19 5l-1 1M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
    moon: 'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z',
    rename: 'M5 19h3l9-9a1.5 1.5 0 0 0 0-2.1l-.9-.9a1.5 1.5 0 0 0-2.1 0l-9 9V19Z'
  };

  function persist(): void {
    if (!storageReady) return;
    saveState = 'dirty';
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(async () => {
      saveState = 'saving';
      await saveProject(JSON.stringify({ files, activeId }));
      saveState = 'saved';
    }, 800);
  }

  function scheduleCompile(): void {
    // Never trigger work before the user has installed the engine, otherwise a
    // keystroke would silently start the download.
    if (phase !== 'installing' && phase !== 'ready') return;
    window.clearTimeout(compileTimer);
    compileTimer = window.setTimeout(() => compiler.compile(content), 280);
  }

  function compileNow(): void {
    if (phase === 'uninstalled') {
      compiler.install();
      return;
    }
    if (phase !== 'installing' && phase !== 'ready') return;
    window.clearTimeout(compileTimer);
    compiler.compile(content);
  }

  function onEditorChange(value: string): void {
    files = files.map((f) => (f.id === activeId ? { ...f, content: value } : f));
    persist();
    scheduleCompile();
  }

  function switchFile(id: string): void {
    activeId = id;
    persist();
    scheduleCompile();
  }

  // ---- file dialogs (new / rename / delete) ----
  type DialogState = { kind: 'new' } | { kind: 'rename'; id: string } | { kind: 'delete'; id: string } | null;
  let dialog: DialogState = null;
  let dialogError: string | null = null;

  $: promptOpen = dialog?.kind === 'new' || dialog?.kind === 'rename';
  let renameTarget: FileItem | undefined;
  let deleteTarget: FileItem | undefined;
  $: {
    const d = dialog;
    renameTarget = d?.kind === 'rename' ? files.find((f) => f.id === d.id) : undefined;
    deleteTarget = d?.kind === 'delete' ? files.find((f) => f.id === d.id) : undefined;
  }

  function normalizeName(raw: string): string {
    const name = raw.trim();
    if (!name) return '';
    return /\.[a-z0-9]+$/i.test(name) ? name : `${name}.typ`;
  }

  function validateName(name: string, exceptId?: string): string | null {
    if (!name) return 'Enter a file name.';
    if (/[\\/]/.test(name)) return "File names can't contain slashes.";
    const clash = files.some((f) => f.id !== exceptId && f.name.toLowerCase() === name.toLowerCase());
    if (clash) return 'A file with that name already exists.';
    return null;
  }

  function openNewFile(): void {
    dialogError = null;
    dialog = { kind: 'new' };
  }

  function openRename(id: string): void {
    dialogError = null;
    dialog = { kind: 'rename', id };
  }

  function openDelete(id: string): void {
    if (files.length <= 1) {
      pushToast("You can't delete the only file.", 'error');
      return;
    }
    dialog = { kind: 'delete', id };
  }

  function closeDialog(): void {
    dialog = null;
    dialogError = null;
  }

  function onPromptSubmit(value: string): void {
    const current = dialog;
    if (!current || current.kind === 'delete') return;
    const name = normalizeName(value);
    const exceptId = current.kind === 'rename' ? current.id : undefined;
    const error = validateName(name, exceptId);
    if (error) {
      dialogError = error;
      return;
    }

    if (current.kind === 'new') {
      counter += 1;
      const id = `f${counter}`;
      files = [...files, { id, name, content: templates.blank }];
      activeId = id;
      pushToast(`Created ${name}`, 'success');
    } else {
      files = files.map((f) => (f.id === current.id ? { ...f, name } : f));
      pushToast(`Renamed to ${name}`, 'success');
    }

    closeDialog();
    persist();
    scheduleCompile();
  }

  function onDeleteConfirm(): void {
    if (dialog?.kind !== 'delete') return;
    const id = dialog.id;
    const target = files.find((f) => f.id === id);
    const next = files.filter((f) => f.id !== id);
    files = next;
    if (activeId === id) activeId = next[0].id;
    closeDialog();
    persist();
    scheduleCompile();
    if (target) pushToast(`Deleted ${target.name}`, 'info');
  }

  function applyTemplate(key: TemplateKey): void {
    files = files.map((f) => (f.id === activeId ? { ...f, content: templates[key] } : f));
    templateModalOpen = false;
    persist();
    scheduleCompile();
  }

  function openDocumentPicker(): void {
    fileInput.click();
  }

  async function onFileSelected(event: Event): Promise<void> {
    const target = event.currentTarget as HTMLInputElement;
    const file = target.files?.[0];
    if (!file) return;
    counter += 1;
    const id = `f${counter}`;
    const name = file.name || `import-${counter}.typ`;
    files = [...files, { id, name, content: await file.text() }];
    activeId = id;
    persist();
    scheduleCompile();
    target.value = '';
    pushToast(`Imported ${name}`, 'success');
  }

  function requestCompilerInstall(): void {
    compiler.install();
  }

  // ---- export (PDF / SVG / PNG) ----
  let exportOpen = false;

  function baseName(): string {
    const name = activeFile?.name ?? 'document.typ';
    return name.replace(/\.[^.]+$/, '') || 'document';
  }

  function downloadBlob(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function exportPdf(): void {
    exportOpen = false;
    if (phase !== 'ready') {
      pushToast('Install the compiler and compile first.', 'error');
      return;
    }
    compiler.downloadPdf(content);
    pushToast('Exporting PDF…', 'info');
  }

  function exportSvg(): void {
    exportOpen = false;
    const svg = $compiler.svg;
    if (!svg) {
      pushToast('Nothing to export yet — compile first.', 'error');
      return;
    }
    downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), `${baseName()}.svg`);
    pushToast(`Exported ${baseName()}.svg`, 'success');
  }

  async function exportPng(): Promise<void> {
    exportOpen = false;
    const svg = $compiler.svg;
    if (!svg) {
      pushToast('Nothing to export yet — compile first.', 'error');
      return;
    }
    try {
      const blob = await svgToPng(svg, 2);
      downloadBlob(blob, `${baseName()}.png`);
      pushToast(`Exported ${baseName()}.png`, 'success');
    } catch (error) {
      console.error('[Kern] PNG export failed:', error);
      pushToast('PNG export failed.', 'error');
    }
  }

  function svgToPng(svg: string, scale = 2): Promise<Blob> {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
      const img = new Image();
      img.onload = () => {
        let w = img.naturalWidth;
        let h = img.naturalHeight;
        if (!w || !h) {
          const m = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
          if (m) {
            w = parseFloat(m[1]);
            h = parseFloat(m[2]);
          }
        }
        if (!w || !h) {
          URL.revokeObjectURL(url);
          reject(new Error('Could not determine SVG dimensions.'));
          return;
        }
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(w * scale);
        canvas.height = Math.round(h * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          reject(new Error('Canvas not supported.'));
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('PNG encoding failed.'))), 'image/png');
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Could not rasterize the SVG.'));
      };
      img.src = url;
    });
  }

  function startResize(): void {
    if (viewMode === 'split') dragging = true;
  }

  function onPointerMove(event: PointerEvent): void {
    if (!dragging || viewMode !== 'split' || !bodyEl) return;
    const rect = bodyEl.getBoundingClientRect();
    const pct = ((event.clientX - rect.left) / rect.width) * 100;
    divider = Math.min(72, Math.max(28, pct));
  }

  function stopResize(): void {
    dragging = false;
  }

  onMount(() => {
    slowTimer = window.setTimeout(() => (slowConnection = true), 8000);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', stopResize);
    void requestDurableStorage().catch(() => undefined);
    // Detect whether the compiler is already cached; if so it auto-loads and the
    // install prompt is skipped on reload.
    compiler.probe();

    void (async () => {
      try {
        const stored = await loadProject();
        if (stored) {
          const parsed = JSON.parse(stored) as { files: FileItem[]; activeId: string };
          if (parsed.files?.length) {
            files = parsed.files;
            activeId = parsed.files.some((f) => f.id === parsed.activeId) ? parsed.activeId : parsed.files[0].id;
            counter = parsed.files.length;
          }
        } else {
          // migrate any older single-document storage
          const legacy = await loadStoredDocument();
          if (legacy) files = [{ id: 'main', name: 'main.typ', content: legacy }];
        }
      } catch {
        /* fall back to defaults */
      }
      storageReady = true;
    })();

    return () => {
      window.clearTimeout(saveTimer);
      window.clearTimeout(compileTimer);
      window.clearTimeout(slowTimer);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', stopResize);
    };
  });
</script>

<svelte:head>
  <title>Kern Editor</title>
</svelte:head>

<TemplateModal
  open={templateModalOpen}
  on:close={() => (templateModalOpen = false)}
  on:select={(event) => applyTemplate(event.detail.key)}
/>

<PromptDialog
  open={promptOpen}
  title={dialog?.kind === 'rename' ? 'Rename file' : 'New file'}
  label="File name"
  placeholder="untitled.typ"
  confirmLabel={dialog?.kind === 'rename' ? 'Rename' : 'Create'}
  initial={renameTarget?.name ?? ''}
  bind:error={dialogError}
  on:submit={(event) => onPromptSubmit(event.detail.value)}
  on:cancel={closeDialog}
/>

<ConfirmDialog
  open={dialog?.kind === 'delete'}
  title={`Delete ${deleteTarget?.name ?? 'file'}?`}
  body="This permanently removes the file from your project. This can't be undone."
  confirmLabel="Delete"
  danger
  on:confirm={onDeleteConfirm}
  on:cancel={closeDialog}
/>

<Toasts />

<input bind:this={fileInput} hidden type="file" accept=".typ,text/plain" on:change={onFileSelected} />

<div class="app">
  <!-- activity rail -->
  <nav class="rail">
    <a class="rail-logo" href="/" title="Back to home" aria-label="Home">K</a>
    <button
      class="rail-btn"
      class:active={sidebarOpen}
      on:click={() => (sidebarOpen = !sidebarOpen)}
      title="Toggle explorer"
      aria-label="Toggle explorer"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons.files} /></svg>
    </button>
    <button class="rail-btn" on:click={() => (templateModalOpen = true)} title="Templates" aria-label="Templates">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons.template} /></svg>
    </button>

    <button
      class="rail-btn rail-foot"
      on:click={toggleTheme}
      title={$resolvedTheme === 'dark' ? 'Switch to light' : 'Switch to dark'}
      aria-label="Toggle theme"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d={$resolvedTheme === 'dark' ? icons.sun : icons.moon} /></svg>
    </button>
  </nav>

  <!-- explorer -->
  {#if sidebarOpen}
    <aside class="explorer">
      <div class="explorer-head">
        <span>Explorer</span>
        <div class="explorer-actions">
          <button on:click={openNewFile} title="New file" aria-label="New file">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons.plus} /></svg>
          </button>
          <button on:click={openDocumentPicker} title="Open .typ" aria-label="Open file">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons.upload} /></svg>
          </button>
        </div>
      </div>
      <div class="explorer-project">
        <svg viewBox="0 0 24 24" aria-hidden="true" class="chev"><path d="m8 5 7 7-7 7" /></svg>
        <span>kern-project</span>
      </div>
      <ul class="tree">
        {#each files as file (file.id)}
          <li class="row" class:active={file.id === activeId}>
            <button
              class="open"
              on:click={() => switchFile(file.id)}
              on:dblclick={() => openRename(file.id)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" class="ficon"><path d={icons.file} /></svg>
              <span class="name">{file.name}</span>
            </button>
            <div class="row-actions">
              <button class="act-mini" title="Rename" aria-label="Rename file" on:click={() => openRename(file.id)}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons.rename} /></svg>
              </button>
              <button class="act-mini danger" title="Delete" aria-label="Delete file" on:click={() => openDelete(file.id)}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons.trash} /></svg>
              </button>
            </div>
          </li>
        {/each}
      </ul>
      <button class="new-file" on:click={openNewFile}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons.plus} /></svg>
        New file
      </button>
      <p class="explorer-note">Double-click a file to rename. Compilation targets the open file.</p>
    </aside>
  {/if}

  <!-- main workspace -->
  <section class="workspace">
    <header class="topbar">
      <div class="crumb">
        <span class="crumb-proj">kern-project</span>
        <span class="crumb-sep">/</span>
        <span class="crumb-file">{activeFile?.name}</span>
      </div>

      <div class="modes">
        <button class:active={viewMode === 'editor'} on:click={() => (viewMode = 'editor')} title="Editor only" aria-label="Editor only">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons.edit} /></svg>
        </button>
        <button class:active={viewMode === 'split'} on:click={() => (viewMode = 'split')} title="Split view" aria-label="Split view">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons.split} /></svg>
        </button>
        <button class:active={viewMode === 'preview'} on:click={() => (viewMode = 'preview')} title="Preview only" aria-label="Preview only">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons.preview} /></svg>
        </button>
      </div>

      <div class="actions">
        <div class="version">
          <button
            class="vbtn"
            on:click={() => (versionMenuOpen = !versionMenuOpen)}
            aria-haspopup="menu"
            aria-expanded={versionMenuOpen}
            title="Typst compiler version"
          >
            <span class="vdot" class:busy={phase === 'installing'}></span>
            <span class="vlabel">{versionLabel($compiler.version)}</span>
            <svg class="caret" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
          </button>
          {#if versionMenuOpen}
            <button class="menu-scrim" tabindex="-1" aria-hidden="true" on:click={() => (versionMenuOpen = false)}></button>
            <div class="version-menu" role="menu">
              <p class="version-head">Compiler version</p>
              {#each TYPST_VERSIONS as v}
                <button role="menuitem" class:active={v.id === $compiler.version} on:click={() => selectVersion(v.id)}>
                  <span class="vcol">
                    <span class="vname">Typst {v.typst}</span>
                    <span class="vmeta">typst.ts {v.id}{v.bundled ? ' · bundled' : ' · CDN'}</span>
                  </span>
                  {#if v.id === $compiler.version}
                    <svg class="vcheck" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4 10-10" /></svg>
                  {/if}
                </button>
              {/each}
              <p class="version-note">Other versions download once from jsdelivr, then cache.</p>
            </div>
          {/if}
        </div>

        <span class="act-divider"></span>

        <button class="act" on:click={openNewFile} title="New file" aria-label="New file">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons.plus} /></svg>
        </button>
        <button class="act" on:click={openDocumentPicker} title="Open file" aria-label="Open file">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons.upload} /></svg>
        </button>
        <div class="export">
          <button
            class="act primary"
            on:click={() => (exportOpen = !exportOpen)}
            aria-haspopup="menu"
            aria-expanded={exportOpen}
            title="Export"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons.download} /></svg>
            <span>Export</span>
            <svg class="caret" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
          </button>
          {#if exportOpen}
            <button class="menu-scrim" tabindex="-1" aria-hidden="true" on:click={() => (exportOpen = false)}></button>
            <div class="export-menu" role="menu">
              <button role="menuitem" on:click={exportPdf}>
                <span class="ext">PDF</span><span class="desc">Print-ready document</span>
              </button>
              <button role="menuitem" on:click={exportSvg}>
                <span class="ext">SVG</span><span class="desc">Scalable vector</span>
              </button>
              <button role="menuitem" on:click={exportPng}>
                <span class="ext">PNG</span><span class="desc">Raster image (2×)</span>
              </button>
            </div>
          {/if}
        </div>
      </div>
    </header>

    <div class="body" bind:this={bodyEl}>
      {#if viewMode !== 'preview'}
        <div class="pane editor-pane" style={viewMode === 'split' ? `width:${divider}%` : 'width:100%'}>
          <Editor
            value={content}
            fileName={activeFile?.name ?? 'main.typ'}
            on:change={(e) => onEditorChange(e.detail.value)}
            on:cursor={(e) => (cursor = e.detail)}
            on:requestCompile={compileNow}
          />
          {#if $compiler.compileStatus === 'error' && $compiler.error}
            <ErrorPanel message={$compiler.error} />
          {/if}
        </div>
      {/if}

      {#if viewMode === 'split'}
        <div
          class="divider"
          class:dragging
          role="separator"
          aria-orientation="vertical"
          aria-valuenow={Math.round(divider)}
          on:pointerdown={startResize}
        >
          <span></span>
        </div>
      {/if}

      {#if viewMode !== 'editor'}
        <div class="pane preview-pane">
          <Preview
            svg={$compiler.svg}
            phase={phase}
            loadStage={$compiler.loadStage}
            loadPercent={$compiler.loadPercent}
            compileStatus={$compiler.compileStatus}
            error={$compiler.error}
            slowConnection={slowConnection}
            onInstall={requestCompilerInstall}
            onRetry={() => compiler.retry()}
          />
        </div>
      {/if}
    </div>

    <footer class="statusbar">
      <span class="dot-state" class:err={$compiler.compileStatus === 'error'}></span>
      <span>{previewState}</span>
      <span class="sep">·</span>
      <span>{statusText}</span>
      <span class="grow"></span>
      <span>{wordCount} words</span>
      <span class="sep">·</span>
      <span>Ln {cursor.line}, Col {cursor.column}</span>
      <span class="sep">·</span>
      <span>Typst</span>
    </footer>
  </section>
</div>

<style>
  .app {
    height: 100vh;
    display: grid;
    grid-template-columns: auto auto 1fr;
    background: var(--canvas);
    overflow: hidden;
  }

  /* ---------- activity rail ---------- */
  .rail {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.35rem;
    width: 3rem;
    padding: 0.6rem 0;
    border-right: 1px solid var(--hairline-soft);
    background: var(--canvas-2);
  }

  .rail-logo {
    display: grid;
    place-items: center;
    width: 1.9rem;
    height: 1.9rem;
    margin-bottom: 0.5rem;
    border-radius: var(--r-sm);
    background: var(--accent);
    color: var(--accent-ink);
    font-weight: 800;
    font-size: 0.95rem;
  }

  .rail-btn {
    display: grid;
    place-items: center;
    width: 2.1rem;
    height: 2.1rem;
    border: none;
    border-radius: var(--r-sm);
    background: transparent;
    color: var(--ink-muted);
    position: relative;
    transition: color var(--dur-1) var(--ease), background var(--dur-1) var(--ease), transform var(--dur-1) var(--ease);
  }

  .rail-btn:hover {
    color: var(--ink);
    background: var(--surface-1);
  }

  .rail-btn:active {
    transform: scale(0.92);
  }

  .rail-btn.active {
    color: var(--ink);
  }

  .rail-foot {
    margin-top: auto;
  }

  .rail-btn.active::before {
    content: '';
    position: absolute;
    left: -0.6rem;
    top: 50%;
    transform: translateY(-50%);
    width: 2px;
    height: 1.2rem;
    border-radius: var(--r-pill);
    background: var(--accent);
  }

  /* ---------- explorer ---------- */
  .explorer {
    width: 14.5rem;
    display: flex;
    flex-direction: column;
    border-right: 1px solid var(--hairline-soft);
    background: var(--canvas-2);
    overflow: hidden;
  }

  .explorer-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.7rem 0.75rem 0.5rem;
    color: var(--ink-muted);
    font-size: 0.72rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }

  .explorer-actions {
    display: flex;
    gap: 0.1rem;
  }

  .explorer-actions button {
    display: grid;
    place-items: center;
    width: 1.6rem;
    height: 1.6rem;
    border: none;
    border-radius: var(--r-xs);
    background: transparent;
    color: var(--ink-muted);
  }

  .explorer-actions button {
    transition: color var(--dur-1) var(--ease), background var(--dur-1) var(--ease);
  }

  .explorer-actions button:hover {
    color: var(--ink);
    background: var(--surface-1);
  }

  .explorer-project {
    display: flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.25rem 0.65rem;
    color: var(--ink-soft);
    font-size: 0.78rem;
    font-weight: 600;
  }

  .chev {
    width: 0.85rem;
    height: 0.85rem;
  }

  .tree {
    list-style: none;
    margin: 0.1rem 0 0;
    padding: 0 0.4rem;
    flex: 1;
    overflow-y: auto;
  }

  .row {
    display: flex;
    align-items: center;
    border-radius: var(--r-xs);
    transition: background var(--dur-1) var(--ease);
  }

  .row:hover {
    background: var(--surface-1);
  }

  .row.active {
    background: var(--surface-1);
  }

  .open {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.4rem 0.3rem 0.4rem 1.4rem;
    border: none;
    background: transparent;
    color: var(--ink-soft);
    font-size: 0.83rem;
    text-align: left;
    transition: color var(--dur-1) var(--ease);
  }

  .row.active .open {
    color: var(--ink);
  }

  .ficon {
    width: 0.95rem;
    height: 0.95rem;
    color: var(--ink-muted);
    flex-shrink: 0;
  }

  .name {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .row-actions {
    display: flex;
    gap: 0.05rem;
    padding-right: 0.3rem;
    opacity: 0;
    transition: opacity var(--dur-1) var(--ease);
  }

  .row:hover .row-actions,
  .row:focus-within .row-actions {
    opacity: 1;
  }

  .act-mini {
    display: grid;
    place-items: center;
    width: 1.45rem;
    height: 1.45rem;
    border: none;
    border-radius: var(--r-xs);
    background: transparent;
    color: var(--ink-muted);
    transition: color var(--dur-1) var(--ease), background var(--dur-1) var(--ease);
  }

  .act-mini:hover {
    color: var(--ink);
    background: var(--surface-2);
  }

  .act-mini.danger:hover {
    color: var(--danger);
  }

  .act-mini svg {
    width: 0.85rem;
    height: 0.85rem;
  }

  .new-file {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin: 0.35rem 0.55rem 0.1rem;
    padding: 0.5rem 0.6rem;
    border: 1px dashed var(--hairline);
    border-radius: var(--r-sm);
    background: transparent;
    color: var(--ink-muted);
    font-size: 0.82rem;
    transition: color var(--dur-1) var(--ease), border-color var(--dur-1) var(--ease), background var(--dur-1) var(--ease);
  }

  .new-file:hover {
    color: var(--ink);
    border-color: var(--ink-faint);
    background: var(--surface-1);
  }

  .new-file svg {
    width: 0.95rem;
    height: 0.95rem;
  }

  .explorer-note {
    margin: 0;
    padding: 0.8rem 0.75rem;
    color: var(--ink-faint);
    font-size: 0.74rem;
    line-height: 1.5;
    border-top: 1px solid var(--hairline-soft);
  }

  /* shared svg defaults */
  svg {
    fill: none;
    stroke: currentColor;
    stroke-width: 1.6;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  /* ---------- workspace ---------- */
  .workspace {
    min-width: 0;
    display: grid;
    grid-template-rows: auto 1fr auto;
    overflow: hidden;
  }

  .topbar {
    display: flex;
    align-items: center;
    gap: 1rem;
    height: 2.75rem;
    padding: 0 0.75rem;
    border-bottom: 1px solid var(--hairline-soft);
    background: var(--canvas-2);
  }

  .crumb {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    min-width: 0;
    font-size: 0.82rem;
  }

  .crumb-proj {
    color: var(--ink-muted);
  }

  .crumb-sep {
    color: var(--ink-faint);
  }

  .crumb-file {
    color: var(--ink-soft);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .modes {
    margin-left: auto;
    display: inline-flex;
    gap: 0.15rem;
    padding: 0.2rem;
    border-radius: var(--r-md);
    background: var(--surface-1);
    border: 1px solid var(--hairline-soft);
  }

  .modes button {
    display: grid;
    place-items: center;
    width: 1.95rem;
    height: 1.7rem;
    border: none;
    border-radius: var(--r-sm);
    background: transparent;
    color: var(--ink-muted);
    transition: background var(--dur-1) var(--ease), color var(--dur-1) var(--ease), transform var(--dur-1) var(--ease);
  }

  .modes button:active {
    transform: scale(0.94);
  }

  .modes button:hover {
    color: var(--ink-soft);
  }

  .modes button.active {
    background: var(--surface-2);
    color: var(--ink);
  }

  .modes svg {
    width: 1.05rem;
    height: 1.05rem;
  }

  .actions {
    display: flex;
    align-items: center;
    gap: 0.3rem;
  }

  .act {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    height: 2rem;
    padding: 0 0.55rem;
    border: 1px solid transparent;
    border-radius: var(--r-sm);
    background: transparent;
    color: var(--ink-muted);
    font-size: 0.82rem;
    transition: background var(--dur-1) var(--ease), color var(--dur-1) var(--ease), transform var(--dur-1) var(--ease);
  }

  .act:active {
    transform: scale(0.96);
  }

  .act:hover {
    color: var(--ink);
    background: var(--surface-1);
  }

  .act svg {
    width: 1.05rem;
    height: 1.05rem;
  }

  .act.primary {
    color: var(--ink);
    background: var(--surface-2);
    border-color: var(--hairline);
  }

  .act.primary:hover {
    background: var(--surface-3);
  }

  .caret {
    width: 0.85rem !important;
    height: 0.85rem !important;
    margin-left: -0.1rem;
    opacity: 0.7;
  }

  /* version selector */
  .version {
    position: relative;
  }

  .vbtn {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    height: 2rem;
    padding: 0 0.6rem;
    border: 1px solid var(--hairline);
    border-radius: var(--r-sm);
    background: var(--surface-1);
    color: var(--ink-soft);
    font-size: 0.8rem;
    transition: background var(--dur-1) var(--ease), border-color var(--dur-1) var(--ease);
  }

  .vbtn:hover {
    background: var(--surface-2);
    color: var(--ink);
  }

  .vbtn .caret {
    width: 0.8rem !important;
    height: 0.8rem !important;
  }

  .vdot {
    width: 0.5rem;
    height: 0.5rem;
    border-radius: var(--r-pill);
    background: var(--success);
    flex-shrink: 0;
  }

  .vdot.busy {
    background: var(--warning);
    animation: blink 1s ease-in-out infinite;
  }

  @keyframes blink {
    50% {
      opacity: 0.35;
    }
  }

  .version-menu {
    position: absolute;
    top: calc(100% + 0.4rem);
    right: 0;
    z-index: 31;
    width: 15rem;
    padding: 0.3rem;
    border-radius: var(--r-md);
    border: 1px solid var(--hairline);
    background: var(--surface-1);
    box-shadow: var(--shadow-pop);
    animation: menu-pop var(--dur-2) var(--ease);
  }

  .version-head {
    margin: 0.2rem 0.4rem 0.35rem;
    color: var(--ink-muted);
    font-size: 0.68rem;
    text-transform: uppercase;
    letter-spacing: 0.1em;
  }

  .version-menu button {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    width: 100%;
    padding: 0.45rem 0.55rem;
    border: none;
    border-radius: var(--r-sm);
    background: transparent;
    color: var(--ink-soft);
    text-align: left;
    transition: background var(--dur-1) var(--ease), color var(--dur-1) var(--ease);
  }

  .version-menu button:hover {
    background: var(--surface-2);
    color: var(--ink);
  }

  .version-menu button.active {
    color: var(--ink);
  }

  .vcol {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-width: 0;
  }

  .vname {
    font-size: 0.86rem;
    font-weight: 500;
  }

  .vmeta {
    color: var(--ink-muted);
    font-size: 0.72rem;
    font-family: var(--font-mono);
  }

  .vcheck {
    width: 0.95rem;
    height: 0.95rem;
    color: var(--accent);
    flex-shrink: 0;
  }

  .version-note {
    margin: 0.35rem 0.4rem 0.15rem;
    color: var(--ink-faint);
    font-size: 0.7rem;
    line-height: 1.4;
  }

  .act-divider {
    width: 1px;
    height: 1.4rem;
    background: var(--hairline);
    margin: 0 0.15rem;
  }


  .export {
    position: relative;
  }

  .menu-scrim {
    position: fixed;
    inset: 0;
    z-index: 30;
    border: none;
    background: transparent;
    cursor: default;
  }

  .export-menu {
    position: absolute;
    top: calc(100% + 0.4rem);
    right: 0;
    z-index: 31;
    width: 13rem;
    padding: 0.3rem;
    border-radius: var(--r-md);
    border: 1px solid var(--hairline);
    background: var(--surface-1);
    box-shadow: var(--shadow-pop);
    animation: menu-pop var(--dur-2) var(--ease);
  }

  @keyframes menu-pop {
    from {
      opacity: 0;
      transform: translateY(-4px);
    }
  }

  .export-menu button {
    display: flex;
    align-items: baseline;
    gap: 0.6rem;
    width: 100%;
    padding: 0.5rem 0.6rem;
    border: none;
    border-radius: var(--r-sm);
    background: transparent;
    color: var(--ink-soft);
    text-align: left;
    transition: background var(--dur-1) var(--ease), color var(--dur-1) var(--ease);
  }

  .export-menu button:hover {
    background: var(--surface-2);
    color: var(--ink);
  }

  .export-menu .ext {
    font-weight: 600;
    font-size: 0.85rem;
    min-width: 2.4rem;
  }

  .export-menu .desc {
    color: var(--ink-muted);
    font-size: 0.78rem;
  }

  /* ---------- body / panes ---------- */
  .body {
    min-height: 0;
    display: flex;
    overflow: hidden;
  }

  .pane {
    min-width: 0;
    min-height: 0;
    height: 100%;
    display: flex;
    flex-direction: column;
  }

  .editor-pane {
    border-right: 1px solid var(--hairline-soft);
  }

  .editor-pane :global(.editor-shell) {
    flex: 1;
    min-height: 0;
  }

  .preview-pane {
    flex: 1;
  }

  .divider {
    flex: 0 0 0.7rem;
    display: grid;
    place-items: center;
    cursor: col-resize;
    touch-action: none;
    background: var(--canvas-2);
    margin-left: -0.7rem;
    position: relative;
    z-index: 2;
  }

  .divider span {
    width: 2px;
    height: 2.4rem;
    border-radius: var(--r-pill);
    background: var(--hairline);
  }

  .divider:hover span,
  .divider.dragging span {
    background: var(--accent);
  }

  /* ---------- status bar ---------- */
  .statusbar {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    height: 1.65rem;
    padding: 0 0.85rem;
    border-top: 1px solid var(--hairline-soft);
    background: var(--canvas-2);
    color: var(--ink-muted);
    font-size: 0.74rem;
  }

  .dot-state {
    width: 0.5rem;
    height: 0.5rem;
    border-radius: var(--r-pill);
    background: var(--success);
  }

  .dot-state.err {
    background: var(--danger);
  }

  .sep {
    color: var(--ink-faint);
  }

  .grow {
    flex: 1;
  }

  @media (max-width: 720px) {
    .explorer {
      position: absolute;
      top: 0;
      left: 3rem;
      bottom: 0;
      z-index: 20;
      box-shadow: var(--shadow-pop);
    }

    .body {
      flex-direction: column;
    }

    .pane {
      width: 100% !important;
      height: 50%;
    }

    .editor-pane {
      border-right: none;
      border-bottom: 1px solid var(--hairline-soft);
    }

    .divider {
      display: none;
    }
  }
</style>
