/**
 * Selectable Typst compiler versions.
 *
 * We compile in-browser via the `@myriaddreamin/typst.ts` WASM, so the list is
 * limited to the versions that project publishes (each maps to a Typst release).
 * The `bundled` version ships with the app (fast, version-matched, cached);
 * the others are loaded on demand from jsdelivr and cached after first use.
 */
export interface TypstVersion {
  /** typst.ts package version (also the CDN tag). */
  id: string;
  /** Approximate upstream Typst version this engine corresponds to. */
  typst: string;
  /** The version bundled with the app — loaded locally, no CDN. */
  bundled?: boolean;
}

export const TYPST_VERSIONS: TypstVersion[] = [
  { id: '0.7.0', typst: '0.13', bundled: true },
  { id: '0.6.0', typst: '0.12' },
  { id: '0.5.4', typst: '0.11' },
  { id: '0.4.1', typst: '0.10' }
];

export const BUNDLED_VERSION = '0.7.0';
export const DEFAULT_VERSION = BUNDLED_VERSION;

export function versionLabel(id: string): string {
  const v = TYPST_VERSIONS.find((x) => x.id === id);
  return v ? `Typst ${v.typst}` : `Typst (${id})`;
}
