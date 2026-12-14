/**
 * Display formatting shared by every consumer.
 *
 * Scope note — this file holds *presentation* only. Two functions from the
 * prototype are deliberately absent:
 *
 *   • `bizDays()`  — working-day variance
 *   • `ragOf()`    — variance + status + thresholds → RAG
 *
 * Both are business rules whose answers depend on a project's work calendar
 * and tolerance thresholds, and both move server-side. Shipping a client
 * copy here would create a second source of truth for the numbers that drive
 * every RAG indicator on the platform — and the two would eventually
 * disagree, silently.
 *
 * Dates are ISO `YYYY-MM-DD` calendar dates, parsed as UTC so a milestone
 * never shifts a day because of the viewer's timezone.
 */

import type { VarianceDirection } from '../model/visual-tokens';
import { currentLang, localeOf } from '../i18n/i18n';

/** The day unit after a variance, per language (MC-1121). */
const DAY_UNIT = { en: 'd', fr: 'j', ar: 'ي' } as const;

const MS_DAY = 86_400_000;

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const;

/** Parse an ISO `YYYY-MM-DD` date as UTC midnight. */
export function parseD(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

/** Serialise a `Date` back to an ISO `YYYY-MM-DD` calendar date. */
export function iso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Shift an ISO date by `n` calendar days (negative moves earlier). */
export function addDays(isoDate: string, n: number): string {
  return iso(new Date(parseD(isoDate).getTime() + n * MS_DAY));
}

/** Full date for detail views: `24 Jul 2026`. */
export function fmtDate(isoDate: string): string {
  if (!isoDate) return '—';
  const d = parseD(isoDate);
  const lang = currentLang();
  if (lang !== 'en') {
    return new Intl.DateTimeFormat(localeOf(lang), { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(d);
  }
  return `${String(d.getUTCDate()).padStart(2, '0')} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/**
 * Compact date for dense tables: `24 Jul`.
 *
 * Note the omitted year. On a multi-year project this is ambiguous in a
 * column of mixed years — pair it with `fmtDate` wherever the row can span
 * more than one year, or where the reader has no other date context.
 */
export function fmtShort(isoDate: string): string {
  if (!isoDate) return '—';
  const d = parseD(isoDate);
  const lang = currentLang();
  if (lang !== 'en') {
    return new Intl.DateTimeFormat(localeOf(lang), { day: '2-digit', month: 'short', timeZone: 'UTC' }).format(d);
  }
  return `${String(d.getUTCDate()).padStart(2, '0')} ${MONTHS[d.getUTCMonth()]}`;
}

/**
 * Signed working-day variance: `+10 d`, `−3 d`, `0 d`.
 *
 * Uses U+2212 MINUS SIGN rather than a hyphen so negative values align
 * with positives in a tabular-figures column.
 */
export function fmtVar(days: number): string {
    const lang = currentLang();
  const unit = DAY_UNIT[lang];
  if (days === 0) return `0 ${unit}`;
  const n = (days > 0 ? '+' : '−') + Math.abs(days);
  // In Arabic the sign must stay before the number: isolate it left to right.
  return lang === 'ar' ? `\u2066${n}\u2069 ${unit}` : `${n} ${unit}`;
}

/** Which direction a variance runs, for colour selection. */
export function varClass(days: number): VarianceDirection {
  return days > 0 ? 'late' : days < 0 ? 'ahead' : 'onplan';
}
