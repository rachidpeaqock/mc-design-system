import {
  ChangeDetectionStrategy, Component, EnvironmentProviders, Injectable, Pipe, PipeTransform,
  computed, inject, input, makeEnvironmentProviders, provideAppInitializer, signal,
} from '@angular/core';
import { DS_CATALOGUES } from './ds-catalogues';

/**
 * Languages (MC-1121).
 *
 * Every app reads its words from flat JSON catalogues, one per language,
 * keyed like `trucks.start`. The design system holds its own words (`mc.*`)
 * and each app registers its own with `provideMcI18n(...)`. Catalogues are
 * imported, not fetched: Field must change language with no network.
 *
 * The choice is a person's, kept on the device (localStorage, `mc.lang`), so
 * a phone keeps its language between shifts and each app on the same origin
 * agrees. Switching is live: `t()` reads a signal, so templates and
 * `computed`s that call it follow without a reload.
 */

export type McLang = 'fr' | 'ar' | 'en';
export type McDir = 'ltr' | 'rtl';

export interface McLangOption {
  code: McLang;
  /** The language's name in itself: a person who cannot read the current one still finds theirs. */
  label: string;
  dir: McDir;
}

export const LANGS: readonly McLangOption[] = [
  { code: 'fr', label: 'Français', dir: 'ltr' },
  { code: 'ar', label: 'العربية', dir: 'rtl' },
  { code: 'en', label: 'English', dir: 'ltr' },
];

/**
 * Languages kept but not offered. Arabic is set aside for now (owner,
 * 2026-12-15): its catalogues and right-to-left handling stay, the picker
 * leaves it out, and a device that had chosen it falls back to the browser's
 * language or English. Empty this list to offer it again.
 */
const SET_ASIDE: readonly McLang[] = ['ar'];

/** The languages a person can pick. */
export const OFFERED_LANGS: readonly McLangOption[] = LANGS.filter((l) => !SET_ASIDE.includes(l.code));

/** A flat catalogue: key to sentence. `{name}` is replaced by a parameter. */
export type McCatalogue = Readonly<Record<string, string>>;
export type McCatalogues = Partial<Record<McLang, McCatalogue>>;

const KEY = 'mc.lang';
const FALLBACK: McLang = 'en';

function isLang(v: unknown): v is McLang {
  return OFFERED_LANGS.some((l) => l.code === v);
}

/** The saved language; else the browser's, when it is one of ours; else English. */
export function savedLang(): McLang {
  try {
    const v = globalThis.localStorage?.getItem(KEY);
    if (isLang(v)) return v;
    // A language set aside: forget it, so the boot screen stops using it too.
    if (v) globalThis.localStorage?.removeItem(KEY);
  } catch { /* no storage: fall through */ }
  const nav = (globalThis.navigator?.languages ?? [globalThis.navigator?.language ?? '']).map((l) => (l || '').slice(0, 2));
  return nav.find(isLang) ?? FALLBACK;
}

/**
 * The locale numbers and dates are written in. Arabic keeps Latin digits:
 * plates, ticket numbers and quantities are read against paper forms and
 * truck doors that use them.
 */
export function localeOf(lang: McLang): string {
  switch (lang) {
    case 'fr': return 'fr-FR';
    case 'ar': return 'ar-MA-u-nu-latn';
    default: return 'en-GB';
  }
}

/**
 * The current language as a plain signal, outside dependency injection, so
 * `fmtDate` and the other pure formatters can follow it. Only McI18n sets it.
 */
export const currentLang = signal<McLang>(savedLang());

/**
 * Fill `{params}`. In a right-to-left language each value is wrapped in a
 * first-strong isolate (U+2068 … U+2069): a plate like 11111-A-1 or a
 * product like "Gravel 0/31.5" then keeps its own order inside an Arabic
 * sentence instead of being reordered by the sentence around it (MC-1122).
 */
function interpolate(s: string, params: Record<string, unknown> | undefined, rtl: boolean): string {
  if (!params) return s;
  return s.replace(/\{(\w+)\}/g, (m, k: string) => {
    if (!(k in params)) return m;
    const v = String(params[k] ?? '');
    return rtl && v ? `\u2068${v}\u2069` : v;
  });
}

@Injectable({ providedIn: 'root' })
export class McI18n {
  /** The language in use. */
  readonly lang = currentLang.asReadonly();
  readonly dir = computed<McDir>(() => LANGS.find((l) => l.code === this.lang())!.dir);
  readonly locale = computed(() => localeOf(this.lang()));

  private readonly catalogues = signal<Record<McLang, Record<string, string>>>({
    fr: { ...DS_CATALOGUES.fr }, ar: { ...DS_CATALOGUES.ar }, en: { ...DS_CATALOGUES.en },
  });

  constructor() { this.apply(this.lang()); }

  /** Add an app's words. Later registrations win on the same key. */
  register(c: McCatalogues): void {
    this.catalogues.update((all) => ({
      fr: { ...all.fr, ...(c.fr ?? {}) }, ar: { ...all.ar, ...(c.ar ?? {}) }, en: { ...all.en, ...(c.en ?? {}) },
    }));
  }

  /** Switch language: remembered on this device, applied to the whole document at once. */
  use(lang: McLang): void {
    if (!isLang(lang)) return;
    currentLang.set(lang);
    try { globalThis.localStorage?.setItem(KEY, lang); } catch { /* private mode: applies to this page */ }
    this.apply(lang);
  }

  /**
   * The sentence for `key` in the current language, with `{params}` filled
   * in. Missing in this language: the English one. Missing everywhere: the
   * key itself, so a gap is visible rather than blank.
   */
  t(key: string, params?: Record<string, unknown>): string {
    const all = this.catalogues();
    const s = all[this.lang()][key] ?? all[FALLBACK][key] ?? key;
        return interpolate(s, params, this.dir() === 'rtl');
  }

  /**
   * A counted sentence: `key.one`, `key.two`, `key.few`, `key.many`,
   * `key.zero` or `key.other`, as the language's plural rules pick for `n`
   * (Arabic has all six), falling back to `key.other`. `{n}` is the count.
   */
  tn(key: string, n: number, params?: Record<string, unknown>): string {
    const all = this.catalogues();
    const lang = this.lang();
    const cat = new Intl.PluralRules(localeOf(lang)).select(n);
    const p = { n: this.num(n), ...params };
    for (const k of [`${key}.${n === 0 ? 'zero' : cat}`, `${key}.${cat}`, `${key}.other`]) {
      const s = all[lang][k];
            if (s !== undefined) return interpolate(s, p, this.dir() === 'rtl');
    }
    const en = new Intl.PluralRules('en').select(n);
        return interpolate(all[FALLBACK][`${key}.${en}`] ?? all[FALLBACK][`${key}.other`] ?? key, p, this.dir() === 'rtl');
  }

  /** Whether a key exists in some catalogue: lets a caller fall back to a server's own sentence. */
  has(key: string): boolean {
    const all = this.catalogues();
    return key in all[this.lang()] || key in all[FALLBACK];
  }

  /** A number written the current language's way, always with Latin digits. */
  num(n: number, opts?: Intl.NumberFormatOptions): string {
    return new Intl.NumberFormat(this.locale(), opts).format(n);
  }

  private apply(lang: McLang): void {
    const root = globalThis.document?.documentElement;
    if (!root) return;
    root.lang = lang;
    root.dir = LANGS.find((l) => l.code === lang)!.dir;
  }
}

/**
 * Register an app's catalogues at start:
 * `providers: [provideMcI18n({ en, fr, ar })]` with the JSON files imported.
 */
export function provideMcI18n(c: McCatalogues): EnvironmentProviders {
  return makeEnvironmentProviders([provideAppInitializer(() => inject(McI18n).register(c))]);
}

/**
 * `{{ 'trucks.start' | t }}`, `{{ 'trucks.as' | t: { name } }}`. Not pure:
 * it reads the language signal, so it follows a switch like a computed does.
 */
@Pipe({ name: 't', standalone: true, pure: false })
export class McTranslatePipe implements PipeTransform {
  private readonly i18n = inject(McI18n);
  transform(key: string, params?: Record<string, unknown>): string { return this.i18n.t(key, params); }
}

/** `{{ 'people.locked' | tn: count }}`: a counted sentence, see `McI18n.tn`. */
@Pipe({ name: 'tn', standalone: true, pure: false })
export class McTranslateCountPipe implements PipeTransform {
  private readonly i18n = inject(McI18n);
  transform(key: string, n: number, params?: Record<string, unknown>): string { return this.i18n.tn(key, n, params); }
}

/**
 * The language picker: each language named in itself. `tone="dark"` on the
 * side nav and Field's dark header, `light` on a page.
 */
@Component({
  selector: 'mc-lang-picker',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="langs" role="group" [attr.aria-label]="i18n.t('mc.lang.label')">
      @for (l of langs; track l.code) {
        <button type="button" class="lg" [class.on]="l.code === i18n.lang()" [attr.aria-pressed]="l.code === i18n.lang()"
                [attr.lang]="l.code" [attr.dir]="l.dir" (click)="i18n.use(l.code)">{{ l.label }}</button>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }
    .langs { display: flex; flex-wrap: wrap; gap: 4px; }
    .lg { min-height: 32px; padding: 0 10px; border-radius: var(--r, 6px); font: inherit; font-size: var(--text-sm, 13px);
          cursor: pointer; border: 1px solid var(--border-field); background: var(--surface); color: var(--ink-2);
          transition: background-color var(--dur-micro, 120ms) var(--ease-out, ease-out); }
    .lg:hover { background: var(--surface-2); }
    .lg.on { border-color: var(--primary); color: var(--primary); font-weight: var(--w-strong, 600); }
    :host([tone='dark']) .lg { border-color: color-mix(in srgb, var(--on-nav-strong) 25%, transparent); background: transparent; color: var(--nav-ink); }
    :host([tone='dark']) .lg:hover { background: color-mix(in srgb, var(--on-nav-strong) 7%, transparent); }
    :host([tone='dark']) .lg.on { border-color: var(--on-nav-strong); color: var(--on-nav-strong); }
    .lg:focus-visible { outline: 2px solid var(--spark, var(--primary)); outline-offset: 2px; }
  `],
  host: { '[attr.tone]': 'tone()' },
})
export class McLangPickerComponent {
  readonly tone = input<'dark' | 'light'>('light');
  protected readonly i18n = inject(McI18n);
  protected readonly langs = OFFERED_LANGS;
}
