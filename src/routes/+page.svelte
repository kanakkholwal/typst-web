<script lang="ts">
  // Set this to your repository once published.
  const GITHUB_URL = 'https://github.com/kanakkholwal/kern-mvp';

  const features = [
    {
      title: 'Local-first, no account',
      body: 'Everything runs in your browser. Drafts persist on your device — no sign-up, no server, nothing to lose.',
      icon: 'M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4Z'
    },
    {
      title: 'An honest install',
      body: 'No silent multi-megabyte fetch. You confirm a one-time compiler download, watch real progress, and it caches.',
      icon: 'M12 16V4m0 12-4-4m4 4 4-4M5 20h14'
    },
    {
      title: 'A preview built for math',
      body: 'Typst compiles to crisp, typeset output as you type. Work in the editor, the preview, or a split of both.',
      icon: 'M3 5h18v11H3zM3 16l5-5 3 3 4-4 6 6'
    }
  ];

  const audiences = [
    { title: 'Researchers', body: 'Papers, proofs and notes with a preview that respects real layout.', icon: 'M5 4h11l4 4v12H5zM15 4v5h5' },
    { title: 'Mathematicians', body: 'Dense equations in clean syntax, typeset the way you mean them.', icon: 'M5 6h14M9 6l3 12 3-12M7 18h4' },
    { title: 'Developers', body: 'Specs and structured docs in an editor that feels like code.', icon: 'M8 9l-3 3 3 3m8-6 3 3-3 3M13.5 7l-3 10' },
    { title: 'Students', body: 'Clean templates, drafts saved locally, polished submissions.', icon: 'M12 4 2 9l10 5 10-5-10-5ZM6 11v5a6 3 0 0 0 12 0v-5' }
  ];

  const steps = [
    { n: '01', title: 'Write Typst', body: 'Open the editor and start typing. Syntax highlighting, hints and bracket help come built in.' },
    { n: '02', title: 'Install once', body: 'Confirm the one-time compiler download. It runs locally and is cached for offline use.' },
    { n: '03', title: 'Preview instantly', body: 'See typeset output update as you type, then export a polished PDF.' }
  ];

  const githubPath =
    'M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.1.68-.22.68-.49l-.01-1.7c-2.78.62-3.37-1.21-3.37-1.21-.46-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.35 1.12 2.92.85.09-.66.35-1.12.63-1.37-2.22-.26-4.56-1.14-4.56-5.05 0-1.12.39-2.03 1.03-2.74-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05a9.3 9.3 0 0 1 5 0c1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.71 1.03 1.62 1.03 2.74 0 3.92-2.34 4.78-4.57 5.04.36.32.68.94.68 1.9l-.01 2.81c0 .27.18.6.69.49A10.03 10.03 0 0 0 22 12.25C22 6.58 17.52 2 12 2Z';
</script>

<svelte:head>
  <title>Kern — a free Typst editor for research, math & technical writing</title>
  <meta
    name="description"
    content="Kern is a free, browser-based Typst editor for researchers, mathematicians, developers and students. Write locally, install the compiler once, preview instantly."
  />
</svelte:head>

<div class="page">
  <header class="nav">
    <a class="wordmark" href="/">
      <span class="mark" aria-hidden="true">K</span>
      <span>Kern</span>
    </a>
    <nav class="nav-links">
      <a href="#features">Features</a>
      <a href="#audience">Who it's for</a>
      <a href="#how">How it works</a>
    </nav>
    <div class="nav-actions">
      <a class="ico-link" href={GITHUB_URL} target="_blank" rel="noreferrer" aria-label="GitHub">
        <svg viewBox="0 0 24 24" class="gh"><path d={githubPath} /></svg>
      </a>
      <a class="btn btn-primary" href="/editor">Open editor</a>
    </div>
  </header>

  <main>
    <!-- HERO -->
    <section class="hero">
      <a class="badge" href={GITHUB_URL} target="_blank" rel="noreferrer">
        <span class="dot"></span>
        Free &amp; open source
        <span class="badge-sep">·</span>
        Runs in your browser
      </a>

      <h1>Write research and math,<br /><em>beautifully</em>.</h1>

      <p class="lede">
        Kern is a fast, local-first Typst editor with a live preview built for dense technical
        documents. No account, no backend — free for everyone.
      </p>

      <div class="hero-actions">
        <a class="btn btn-primary btn-lg" href="/editor">
          Try the editor
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
        </a>
        <a class="btn btn-ghost btn-lg" href={GITHUB_URL} target="_blank" rel="noreferrer">
          <svg viewBox="0 0 24 24" class="gh" aria-hidden="true"><path d={githubPath} /></svg>
          Star on GitHub
        </a>
      </div>

      <p class="micro">No account · works offline after first load · exports PDF</p>

      <!-- PRODUCT SHOT -->
      <div class="shot">
        <div class="win">
          <div class="win-bar">
            <span class="tl"></span><span class="tl"></span><span class="tl"></span>
            <span class="win-name">paper.typ — Kern</span>
          </div>
          <div class="win-body">
            <div class="rail">
              <span class="f active"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 3H7a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V8l-5-5Z"/><path d="M13 3v5h5"/></svg> paper.typ</span>
              <span class="f"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 3H7a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V8l-5-5Z"/><path d="M13 3v5h5"/></svg> refs.bib</span>
            </div>
            <pre class="code"><span class="ln">1</span><span class="k">#set</span> <span class="fn">page</span>(margin: <span class="nu">2cm</span>)
<span class="ln">2</span><span class="k">#let</span> <span class="fn">theorem</span>(body) = <span class="fn">block</span>(
<span class="ln">3</span>  inset: <span class="nu">10pt</span>, stroke: <span class="nu">0.5pt</span>,
<span class="ln">4</span>)[#body]
<span class="ln">5</span>
<span class="ln">6</span><span class="hd">= Spectral theorem</span>
<span class="ln">7</span>
<span class="ln">8</span><span class="fn">#theorem</span>[
<span class="ln">9</span>  Every self-adjoint operator has an
<span class="ln">10</span>  orthonormal basis of eigenvectors,
<span class="ln">11</span>  $A = U Lambda U^*$.
<span class="ln">12</span>]</pre>
            <div class="prev">
              <div class="paper">
                <h4>Spectral theorem</h4>
                <div class="thm">
                  Every self-adjoint operator has an orthonormal basis of eigenvectors,
                  <span class="eq">A = UΛU*</span>.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- FEATURES -->
    <section id="features" class="band">
      <div class="band-head">
        <span class="label">01 — Why Kern</span>
        <h2>Less ceremony, more document.</h2>
      </div>
      <div class="grid-3">
        {#each features as f}
          <article class="card">
            <span class="card-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={f.icon} /></svg></span>
            <h3>{f.title}</h3>
            <p>{f.body}</p>
          </article>
        {/each}
      </div>
    </section>

    <!-- AUDIENCE -->
    <section id="audience" class="band">
      <div class="band-head">
        <span class="label">02 — Built for</span>
        <h2>One editor, many kinds of writing.</h2>
      </div>
      <div class="grid-4">
        {#each audiences as a}
          <article class="mini">
            <span class="mini-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={a.icon} /></svg></span>
            <h3>{a.title}</h3>
            <p>{a.body}</p>
          </article>
        {/each}
      </div>
    </section>

    <!-- HOW IT WORKS -->
    <section id="how" class="band">
      <div class="band-head">
        <span class="label">03 — How it works</span>
        <h2>From blank page to PDF in three steps.</h2>
      </div>
      <div class="steps">
        {#each steps as s}
          <div class="step">
            <span class="step-n">{s.n}</span>
            <h3>{s.title}</h3>
            <p>{s.body}</p>
          </div>
        {/each}
      </div>
    </section>

    <!-- CTA -->
    <section class="band">
      <div class="cta">
        <h2>Free for everyone. No paywall, no account.</h2>
        <p>Open it, install the compiler once, and your work stays on your device.</p>
        <div class="hero-actions">
          <a class="btn btn-primary btn-lg" href="/editor">Open the editor</a>
          <a class="btn btn-ghost btn-lg" href={GITHUB_URL} target="_blank" rel="noreferrer">Star on GitHub</a>
        </div>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="foot-brand">
      <span class="mark" aria-hidden="true">K</span>
      <span>Kern</span>
    </div>
    <p>A free, local-first Typst workspace.</p>
    <div class="foot-links">
      <a href="/editor">Editor</a>
      <a href={GITHUB_URL} target="_blank" rel="noreferrer">GitHub</a>
      <a href="https://typst.app/docs" target="_blank" rel="noreferrer">Typst docs</a>
    </div>
  </footer>
</div>

<style>
  /* Self-contained dark palette — the landing is always dark, no gradients. */
  .page {
    --bg: #08090b;
    --bg-2: #0c0e11;
    --card: #101216;
    --line: rgba(255, 255, 255, 0.08);
    --line-2: rgba(255, 255, 255, 0.05);
    --edge: rgba(255, 255, 255, 0.05);
    --fg: #f3f4f6;
    --fg-soft: #c2c6cd;
    --fg-mute: #888d96;
    --fg-faint: #5d626b;
    --ac: #8b93ff;

    --sk: #c693ff;
    --sf: #7fa6ff;
    --sn: #f0b072;
    --ss: #7fd0a0;

    min-height: 100vh;
    background: var(--bg);
    color: var(--fg);
  }

  svg {
    fill: none;
    stroke: currentColor;
    stroke-width: 1.6;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  svg.gh {
    fill: currentColor;
    stroke: none;
  }

  /* ---------- nav ---------- */
  .nav {
    position: sticky;
    top: 0;
    z-index: 20;
    display: flex;
    align-items: center;
    gap: 1.5rem;
    height: 60px;
    padding: 0 clamp(1.1rem, 4vw, 2.5rem);
    background: rgba(8, 9, 11, 0.8);
    backdrop-filter: blur(16px);
    border-bottom: 1px solid var(--line-2);
  }

  .wordmark {
    display: inline-flex;
    align-items: center;
    gap: 0.6rem;
    font-weight: 600;
    font-size: 1.02rem;
    letter-spacing: -0.02em;
  }

  .mark {
    display: grid;
    place-items: center;
    width: 1.7rem;
    height: 1.7rem;
    border-radius: 7px;
    background: var(--ac);
    color: #0b0c10;
    font-weight: 800;
    font-size: 0.95rem;
  }

  .nav-links {
    display: flex;
    gap: 1.5rem;
    margin-left: 0.75rem;
    color: var(--fg-mute);
    font-size: 0.9rem;
  }
  .nav-links a {
    transition: color var(--dur-1) var(--ease);
  }
  .nav-links a:hover {
    color: var(--fg);
  }

  .nav-actions {
    margin-left: auto;
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .ico-link {
    display: grid;
    place-items: center;
    width: 2.1rem;
    height: 2.1rem;
    border-radius: 8px;
    color: var(--fg-soft);
    transition: color var(--dur-1) var(--ease), background var(--dur-1) var(--ease);
  }
  .ico-link:hover {
    color: var(--fg);
    background: var(--card);
  }
  .ico-link svg {
    width: 1.25rem;
    height: 1.25rem;
  }

  /* ---------- buttons ---------- */
  .btn {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    border-radius: 999px;
    padding: 0.58rem 1.05rem;
    font-size: 0.9rem;
    font-weight: 500;
    border: 1px solid transparent;
    transition: transform var(--dur-1) var(--ease), background var(--dur-1) var(--ease), border-color var(--dur-1) var(--ease);
    white-space: nowrap;
  }
  .btn:active {
    transform: scale(0.97);
  }
  .btn svg {
    width: 1.05rem;
    height: 1.05rem;
  }
  .btn-lg {
    padding: 0.82rem 1.4rem;
    font-size: 0.98rem;
  }
  .btn-primary {
    background: var(--fg);
    color: #0a0b0d;
  }
  .btn-primary:hover {
    background: #fff;
    transform: translateY(-1px);
  }
  .btn-primary:active {
    transform: scale(0.97);
  }
  .btn-ghost {
    background: var(--card);
    color: var(--fg);
    border-color: var(--line);
  }
  .btn-ghost:hover {
    border-color: rgba(255, 255, 255, 0.18);
  }

  /* ---------- layout ---------- */
  main {
    max-width: 1120px;
    margin: 0 auto;
    padding: 0 clamp(1.1rem, 4vw, 2.5rem);
  }

  /* ---------- hero ---------- */
  .hero {
    padding: clamp(3.5rem, 8vw, 6.5rem) 0 2.5rem;
    text-align: center;
  }

  .badge {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.4rem 0.85rem;
    border-radius: 999px;
    border: 1px solid var(--line);
    background: var(--card);
    color: var(--fg-soft);
    font-size: 0.82rem;
    margin-bottom: 1.8rem;
    transition: border-color var(--dur-1) var(--ease);
  }
  .badge:hover {
    border-color: rgba(255, 255, 255, 0.16);
  }
  .badge .dot {
    width: 0.42rem;
    height: 0.42rem;
    border-radius: 999px;
    background: var(--ac);
    box-shadow: 0 0 0 3px rgba(139, 147, 255, 0.18);
  }
  .badge-sep {
    color: var(--fg-faint);
  }

  h1 {
    margin: 0;
    font-size: clamp(2.7rem, 7vw, 5.2rem);
    line-height: 0.98;
    letter-spacing: -0.045em;
    font-weight: 600;
  }
  h1 em {
    font-style: italic;
    font-weight: 600;
    color: var(--fg);
  }

  .lede {
    max-width: 42rem;
    margin: 1.5rem auto 0;
    color: var(--fg-soft);
    font-size: clamp(1.05rem, 2vw, 1.22rem);
    line-height: 1.5;
  }

  .hero-actions {
    display: flex;
    gap: 0.75rem;
    justify-content: center;
    flex-wrap: wrap;
    margin-top: 2rem;
  }

  .micro {
    margin-top: 1.1rem;
    color: var(--fg-faint);
    font-size: 0.86rem;
  }

  /* ---------- product shot ---------- */
  .shot {
    margin-top: 3.5rem;
  }
  .win {
    max-width: 62rem;
    margin: 0 auto;
    border-radius: 14px;
    overflow: hidden;
    border: 1px solid var(--line);
    background: var(--bg-2);
    box-shadow:
      0 1px 0 var(--edge) inset,
      0 40px 80px -40px rgba(0, 0, 0, 0.8);
    text-align: left;
  }
  .win-bar {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    height: 2.5rem;
    padding: 0 0.95rem;
    border-bottom: 1px solid var(--line-2);
    background: var(--bg);
  }
  .tl {
    width: 0.65rem;
    height: 0.65rem;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.14);
  }
  .win-name {
    margin-left: 0.6rem;
    color: var(--fg-faint);
    font-size: 0.78rem;
    font-family: var(--font-mono);
  }
  .win-body {
    display: grid;
    grid-template-columns: 9rem 1.15fr 1fr;
    min-height: 20rem;
  }
  .rail {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    padding: 0.7rem 0.5rem;
    border-right: 1px solid var(--line-2);
    background: var(--bg);
  }
  .rail .f {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.38rem 0.5rem;
    border-radius: 6px;
    color: var(--fg-mute);
    font-size: 0.78rem;
    font-family: var(--font-mono);
  }
  .rail .f svg {
    width: 0.85rem;
    height: 0.85rem;
  }
  .rail .f.active {
    background: var(--card);
    color: var(--fg-soft);
  }
  .code {
    margin: 0;
    padding: 0.85rem 0 0.85rem 0;
    border-right: 1px solid var(--line-2);
    font-family: var(--font-mono);
    font-size: 0.8rem;
    line-height: 1.85;
    color: var(--fg-soft);
    white-space: pre;
    overflow: hidden;
  }
  .code .ln {
    display: inline-block;
    width: 2.4rem;
    margin-right: 0.6rem;
    text-align: right;
    color: var(--fg-faint);
    user-select: none;
  }
  .code .k { color: var(--sk); }
  .code .fn { color: var(--sf); }
  .code .nu { color: var(--sn); }
  .code .hd { color: var(--fg); font-weight: 700; }

  .prev {
    display: grid;
    place-items: center;
    padding: 1.4rem;
    background: var(--bg-2);
  }
  .paper {
    width: 100%;
    padding: 1.4rem 1.35rem;
    border-radius: 6px;
    background: #fff;
    color: #15171c;
    box-shadow: 0 24px 48px -20px rgba(0, 0, 0, 0.6);
    font-family: 'Libertinus Serif', Georgia, serif;
  }
  .paper h4 {
    margin: 0 0 0.7rem;
    font-size: 1.1rem;
    font-weight: 600;
  }
  .thm {
    padding: 0.7rem 0.8rem;
    border: 0.5px solid #c8ccd4;
    border-radius: 3px;
    font-size: 0.86rem;
    line-height: 1.55;
  }
  .eq {
    font-style: italic;
  }

  /* ---------- bands ---------- */
  .band {
    padding: clamp(3rem, 7vw, 5.5rem) 0;
    border-top: 1px solid var(--line-2);
  }
  .band-head {
    margin-bottom: 2.4rem;
  }
  .label {
    display: block;
    margin-bottom: 0.85rem;
    color: var(--ac);
    font-family: var(--font-mono);
    font-size: 0.78rem;
    letter-spacing: 0.04em;
  }
  h2 {
    margin: 0;
    font-size: clamp(1.8rem, 3.6vw, 2.75rem);
    line-height: 1.06;
    letter-spacing: -0.035em;
    font-weight: 600;
    max-width: 18ch;
  }

  .grid-3 {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1rem;
  }
  .card {
    padding: 1.7rem 1.5rem;
    border-radius: 16px;
    background: var(--card);
    border: 1px solid var(--line-2);
    box-shadow: 0 1px 0 var(--edge) inset;
    transition: border-color var(--dur-2) var(--ease), transform var(--dur-2) var(--ease);
  }
  .card:hover {
    border-color: var(--line);
    transform: translateY(-3px);
  }
  .card-icon,
  .mini-icon {
    display: grid;
    place-items: center;
    width: 2.5rem;
    height: 2.5rem;
    border-radius: 10px;
    background: var(--bg-2);
    border: 1px solid var(--line);
    color: var(--ac);
    margin-bottom: 1.1rem;
  }
  .card-icon svg,
  .mini-icon svg {
    width: 1.25rem;
    height: 1.25rem;
  }
  .card h3,
  .mini h3 {
    margin: 0 0 0.5rem;
    font-size: 1.08rem;
    font-weight: 600;
    letter-spacing: -0.01em;
  }
  .card p,
  .mini p {
    margin: 0;
    color: var(--fg-soft);
    line-height: 1.55;
    font-size: 0.95rem;
  }

  .grid-4 {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 1rem;
  }
  .mini {
    padding: 1.45rem 1.35rem;
    border-radius: 14px;
    background: var(--bg-2);
    border: 1px solid var(--line-2);
    transition: border-color var(--dur-2) var(--ease), background var(--dur-2) var(--ease);
  }
  .mini:hover {
    border-color: var(--line);
    background: var(--card);
  }
  .mini p {
    font-size: 0.9rem;
  }

  /* ---------- steps ---------- */
  .steps {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1rem;
  }
  .step {
    padding: 1.6rem 1.5rem;
    border-radius: 16px;
    border: 1px solid var(--line-2);
    background: var(--card);
  }
  .step-n {
    display: block;
    font-family: var(--font-mono);
    font-size: 0.9rem;
    color: var(--ac);
    margin-bottom: 1rem;
  }
  .step h3 {
    margin: 0 0 0.45rem;
    font-size: 1.1rem;
    font-weight: 600;
  }
  .step p {
    margin: 0;
    color: var(--fg-soft);
    line-height: 1.55;
    font-size: 0.95rem;
  }

  /* ---------- cta ---------- */
  .cta {
    padding: clamp(2.6rem, 5vw, 4rem);
    border-radius: 24px;
    background: var(--card);
    border: 1px solid var(--line);
    box-shadow: 0 1px 0 var(--edge) inset;
    text-align: center;
  }
  .cta h2 {
    margin: 0 auto;
    max-width: 24ch;
  }
  .cta p {
    max-width: 38rem;
    margin: 1rem auto 0;
    color: var(--fg-soft);
    font-size: 1.08rem;
    line-height: 1.5;
  }
  .cta .hero-actions {
    margin-top: 1.8rem;
  }

  /* ---------- footer ---------- */
  .footer {
    max-width: 1120px;
    margin: 0 auto;
    padding: 2.5rem clamp(1.1rem, 4vw, 2.5rem) 3rem;
    border-top: 1px solid var(--line-2);
    display: flex;
    align-items: center;
    gap: 1rem;
    flex-wrap: wrap;
    color: var(--fg-mute);
    font-size: 0.9rem;
  }
  .foot-brand {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    color: var(--fg);
    font-weight: 600;
  }
  .foot-links {
    margin-left: auto;
    display: flex;
    gap: 1.4rem;
  }
  .foot-links a {
    transition: color var(--dur-1) var(--ease);
  }
  .foot-links a:hover {
    color: var(--fg);
  }

  /* ---------- entrance ---------- */
  .badge { animation: rise 500ms var(--ease) both; }
  h1 { animation: rise 600ms var(--ease) 60ms both; }
  .lede { animation: rise 600ms var(--ease) 130ms both; }
  .hero-actions { animation: rise 600ms var(--ease) 200ms both; }
  .micro { animation: rise 600ms var(--ease) 270ms both; }
  .shot { animation: rise 800ms var(--ease) 340ms both; }

  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(14px);
    }
  }

  /* ---------- responsive ---------- */
  @media (max-width: 860px) {
    .nav-links {
      display: none;
    }
    .grid-3,
    .grid-4,
    .steps {
      grid-template-columns: 1fr 1fr;
    }
    .win-body {
      grid-template-columns: 1fr;
    }
    .rail {
      flex-direction: row;
      border-right: none;
      border-bottom: 1px solid var(--line-2);
    }
    .code {
      border-right: none;
      border-bottom: 1px solid var(--line-2);
      font-size: 0.74rem;
    }
  }

  @media (max-width: 540px) {
    .grid-3,
    .grid-4,
    .steps {
      grid-template-columns: 1fr;
    }
    h2 {
      max-width: none;
    }
  }
</style>
