/**
 * Theme selection.
 *
 * A theme only swaps brand colours (menu, actions, sparkles); the values
 * live in `styles/tokens.scss` under `[data-theme='…']`. Status colours are
 * deliberately not part of a theme.
 *
 * The choice is kept in localStorage, so it is per browser and per app
 * origin: each app applies it on start with `initTheme()`.
 */

export type ThemeName = 'blue' | 'slate' | 'petrol';

export interface ThemeOption {
  name: ThemeName;
  label: string;
  /** Two colours for a swatch: the action colour and the sparkle colour. */
  swatch: readonly [string, string];
}

export const THEMES: readonly ThemeOption[] = [
  { name: 'blue', label: 'Blue and sky', swatch: ['#1F5FD1', '#7DD3FC'] },
  { name: 'slate', label: 'Slate and sky', swatch: ['#2563EB', '#38BDF8'] },
  { name: 'petrol', label: 'Petrol and yellow', swatch: ['#0B5563', '#F5D547'] },
];

const KEY = 'mc.theme';
const DEFAULT: ThemeName = 'blue';

function isTheme(v: unknown): v is ThemeName {
  return THEMES.some((t) => t.name === v);
}

/** The saved theme, or the default. Safe where storage is unavailable. */
export function currentTheme(): ThemeName {
  try {
    const v = globalThis.localStorage?.getItem(KEY);
    return isTheme(v) ? v : DEFAULT;
  } catch {
    return DEFAULT;
  }
}

/** Apply a theme to the document and remember it. */
export function applyTheme(name: ThemeName): void {
  const doc = globalThis.document;
  if (doc) doc.documentElement.setAttribute('data-theme', name);
  try {
    globalThis.localStorage?.setItem(KEY, name);
  } catch {
    /* private mode: the theme still applies for this page */
  }
}

/** Apply the saved theme. Call once at app start. */
export function initTheme(): ThemeName {
  const t = currentTheme();
  applyTheme(t);
  return t;
}
