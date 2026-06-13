import { StreamLanguage, HighlightStyle, syntaxHighlighting, type StreamParser } from '@codemirror/language';
import { tags as t } from '@lezer/highlight';
import {
  autocompletion,
  snippetCompletion,
  type Completion,
  type CompletionContext,
  type CompletionResult
} from '@codemirror/autocomplete';

/* ------------------------------------------------------------------ *
 * Typst stream grammar
 *
 * Typst has no public Lezer grammar yet, so this is a pragmatic
 * StreamParser that covers the constructs that actually appear while
 * writing: markup (headings, *strong*, _emph_, lists), math ($...$),
 * code mode (#let / #set / #show / #func(...)), raw/code spans,
 * labels <name>, references @name, comments, strings and numbers.
 * ------------------------------------------------------------------ */

interface TypstState {
  blockComment: boolean;
  rawBlock: boolean;
  inMath: boolean;
  codeLine: boolean; // inside a line that opened code mode via `#`
}

const KEYWORDS = new Set([
  'let', 'set', 'show', 'import', 'include', 'if', 'else', 'for', 'in',
  'while', 'break', 'continue', 'return', 'as', 'context', 'and', 'or', 'not'
]);

const ATOMS = new Set(['none', 'auto', 'true', 'false']);

const typstParser: StreamParser<TypstState> = {
  startState: () => ({ blockComment: false, rawBlock: false, inMath: false, codeLine: false }),

  token(stream, state) {
    // --- multi-line block comment ---
    if (state.blockComment) {
      if (stream.match(/.*?\*\//)) state.blockComment = false;
      else stream.skipToEnd();
      return 'comment';
    }

    // --- fenced raw block ``` ... ``` ---
    if (state.rawBlock) {
      if (stream.match(/.*?```/)) state.rawBlock = false;
      else stream.skipToEnd();
      return 'string';
    }

    // --- line starts: reset code mode, detect block markup ---
    if (stream.sol()) {
      state.codeLine = false;
      if (stream.match(/[ \t]*=+\s/)) return 'heading';
      if (stream.match(/[ \t]*[-+]\s/)) return 'operator';
      if (stream.match(/[ \t]*\d+\.\s/)) return 'operator';
    }

    if (stream.eatSpace()) return null;

    const ch = stream.peek();

    // --- comments ---
    if (stream.match('/*')) {
      state.blockComment = true;
      if (stream.match(/.*?\*\//)) state.blockComment = false;
      else stream.skipToEnd();
      return 'comment';
    }
    if (stream.match('//')) {
      stream.skipToEnd();
      return 'comment';
    }

    // --- math mode ---
    if (ch === '$') {
      stream.next();
      state.inMath = !state.inMath;
      return 'keyword';
    }
    if (state.inMath) {
      stream.next();
      return 'atom';
    }

    // --- raw / code spans ---
    if (ch === '`') {
      if (stream.match('```')) {
        if (!stream.match(/.*?```/)) state.rawBlock = true;
        return 'string';
      }
      stream.match(/`[^`]*`?/);
      return 'string';
    }

    // --- code mode entry: #ident ---
    if (ch === '#') {
      stream.next();
      const m = stream.match(/[a-zA-Z_][\w-]*/) as RegExpMatchArray | null;
      state.codeLine = true;
      if (m) {
        const word = m[0];
        if (KEYWORDS.has(word)) return 'keyword';
        if (ATOMS.has(word)) return 'atom';
        return 'variableName';
      }
      return 'operator';
    }

    // --- labels <name> and references @name ---
    if (ch === '<' && stream.match(/<[a-zA-Z_][\w.-]*>/)) return 'labelName';
    if (ch === '@' && stream.match(/@[a-zA-Z_][\w.:-]*/)) return 'labelName';

    // --- inline markup emphasis markers ---
    if (ch === '*') {
      stream.next();
      return 'strong';
    }
    if (ch === '_') {
      stream.next();
      return 'emphasis';
    }

    // --- code-context tokens (strings / numbers / idents / operators) ---
    if (state.codeLine) {
      if (ch === '"') {
        stream.next();
        while (!stream.eol()) {
          const c = stream.next();
          if (c === '\\') stream.next();
          else if (c === '"') break;
        }
        return 'string';
      }
      if (ch && /[0-9]/.test(ch)) {
        stream.match(/[0-9]+(\.[0-9]+)?(pt|mm|cm|in|em|fr|deg|%)?/);
        return 'number';
      }
      if (ch && /[a-zA-Z_]/.test(ch)) {
        const m = stream.match(/[a-zA-Z_][\w-]*/) as RegExpMatchArray | null;
        const word = m?.[0] ?? '';
        if (KEYWORDS.has(word)) return 'keyword';
        if (ATOMS.has(word)) return 'atom';
        return 'variableName';
      }
      if (ch && '+-*/=<>!&|:.,'.includes(ch)) {
        stream.next();
        return 'operator';
      }
      if (ch && '()[]{}'.includes(ch)) {
        stream.next();
        return 'punctuation';
      }
    }

    // --- escapes ---
    if (ch === '\\') {
      stream.next();
      stream.next();
      return 'escape';
    }

    stream.next();
    return null;
  }
};

export const typstLanguage = StreamLanguage.define(typstParser);

/* ------------------------------------------------------------------ *
 * Highlight palette — tuned for the dark canvas
 * ------------------------------------------------------------------ */

// Colours come from CSS variables so the highlighting tracks the active theme.
const typstHighlight = HighlightStyle.define([
  { tag: t.comment, color: 'var(--syn-comment)', fontStyle: 'italic' },
  { tag: t.keyword, color: 'var(--syn-keyword)' },
  { tag: t.string, color: 'var(--syn-string)' },
  { tag: t.number, color: 'var(--syn-number)' },
  { tag: t.atom, color: 'var(--syn-atom)' },
  { tag: t.variableName, color: 'var(--syn-fn)' },
  { tag: t.labelName, color: 'var(--syn-label)' },
  { tag: t.heading, color: 'var(--syn-heading)', fontWeight: '700' },
  { tag: t.strong, color: 'var(--syn-heading)', fontWeight: '700' },
  { tag: t.emphasis, color: 'var(--syn-emphasis)', fontStyle: 'italic' },
  { tag: t.operator, color: 'var(--syn-punct)' },
  { tag: t.punctuation, color: 'var(--syn-punct)' },
  { tag: t.escape, color: 'var(--syn-label)' }
]);

/* ------------------------------------------------------------------ *
 * Autocomplete — common Typst functions, set-rules and snippets
 * ------------------------------------------------------------------ */

const SNIPPETS: Completion[] = [
  snippetCompletion('set page(margin: ${2cm})', { label: 'set page', type: 'keyword', detail: 'page setup' }),
  snippetCompletion('set text(font: "${Libertinus Serif}", size: ${11pt})', { label: 'set text', type: 'keyword', detail: 'text style' }),
  snippetCompletion('set par(justify: ${true})', { label: 'set par', type: 'keyword', detail: 'paragraph' }),
  snippetCompletion('let ${name} = ${value}', { label: 'let', type: 'keyword', detail: 'binding' }),
  snippetCompletion('show ${heading}: it => ${it}', { label: 'show', type: 'keyword', detail: 'show rule' }),
  snippetCompletion('import "${file.typ}": *', { label: 'import', type: 'keyword', detail: 'module' }),
  snippetCompletion('figure(\n  image("${path}"),\n  caption: [${caption}],\n)', { label: 'figure', type: 'function', detail: 'figure + caption' }),
  snippetCompletion('table(\n  columns: ${2},\n  [${a}], [${b}],\n)', { label: 'table', type: 'function', detail: 'table' }),
  snippetCompletion('grid(\n  columns: ${2},\n  [${a}], [${b}],\n)', { label: 'grid', type: 'function', detail: 'grid' })
];

const FUNCTIONS: Array<[string, string]> = [
  ['image', 'embed an image'],
  ['text', 'styled text run'],
  ['heading', 'section heading'],
  ['link', 'hyperlink'],
  ['ref', 'cross-reference'],
  ['cite', 'citation'],
  ['footnote', 'footnote'],
  ['align', 'alignment'],
  ['box', 'inline box'],
  ['block', 'block container'],
  ['stack', 'stack layout'],
  ['grid', 'grid layout'],
  ['columns', 'multi-column'],
  ['pad', 'padding'],
  ['rect', 'rectangle'],
  ['circle', 'circle'],
  ['line', 'line'],
  ['list', 'bullet list'],
  ['enum', 'numbered list'],
  ['terms', 'term list'],
  ['math.equation', 'equation'],
  ['lorem', 'placeholder text'],
  ['emph', 'emphasis'],
  ['strong', 'bold'],
  ['underline', 'underline'],
  ['highlight', 'highlight'],
  ['raw', 'raw / code'],
  ['quote', 'block quote'],
  ['bibliography', 'bibliography'],
  ['outline', 'table of contents'],
  ['pagebreak', 'page break'],
  ['counter', 'counter'],
  ['measure', 'measure size']
];

const FUNCTION_OPTIONS: Completion[] = FUNCTIONS.map(([label, detail]) => ({
  label,
  type: 'function',
  detail,
  apply: `${label}()`
}));

function typstCompletions(context: CompletionContext): CompletionResult | null {
  const word = context.matchBefore(/#?[\w.]*/);
  if (!word || (word.from === word.to && !context.explicit)) return null;

  const hash = word.text.startsWith('#');
  const options = hash ? [...SNIPPETS, ...FUNCTION_OPTIONS] : [...SNIPPETS, ...FUNCTION_OPTIONS];

  return {
    from: hash ? word.from + 1 : word.from,
    options,
    validFor: /^[\w.]*$/
  };
}

export function typstSupport() {
  return [
    typstLanguage,
    syntaxHighlighting(typstHighlight),
    autocompletion({ override: [typstCompletions], icons: true, activateOnTyping: true })
  ];
}
