/*
 * The app's language: the first of the device's preferred languages that Paisley speaks, else
 * English. It is read once at launch (iOS restarts the app when the language changes; Android
 * picks it up on the next launch).
 *
 * `expo-localization` is a native module, added after the first Play build. A JS update can reach
 * a binary without it, so it is required lazily and, if missing, the JS engine's own locale is used.
 */
import { qaBuild } from '../dev/qa';
import { en, type Dict } from './en';
import { es } from './es';
import { hi } from './hi';
import { pt } from './pt';

export type Lang = 'en' | 'es' | 'pt' | 'hi';

const TABLES: Record<Lang, Dict> = { en, es, pt, hi };

/** The device's preferred language tags, most preferred first (e.g. ["pt-BR", "en-US"]). */
function deviceTags(): string[] {
  try {
    const loc = require('expo-localization') as typeof import('expo-localization');
    const tags = loc.getLocales().map((l) => l.languageTag);
    if (tags.length) return tags;
  } catch {
    // no native module in this binary
  }
  try {
    return [Intl.DateTimeFormat().resolvedOptions().locale];
  } catch {
    return ['en-US'];
  }
}

/** In a QA build, `?lang=es` (or es-MX, pt-BR, hi-IN…) on the page picks the language. */
function qaTag(): string | null {
  if (!qaBuild() || typeof window === 'undefined' || !window.location) return null;
  // the checker's boot script moves the page's query to __QA_QUERY before the app loads
  const query = (window as { __QA_QUERY?: string }).__QA_QUERY ?? window.location.search;
  return new URLSearchParams(query).get('lang');
}

function pick(): { lang: Lang; tag: string } {
  const forced = qaTag();
  for (const tag of forced ? [forced] : deviceTags()) {
    const code = tag.split(/[-_]/)[0].toLowerCase();
    if (code === 'en' || code === 'es' || code === 'pt' || code === 'hi') return { lang: code, tag };
  }
  return { lang: 'en', tag: 'en-US' };
}

const chosen = pick();

/** The UI language. */
export const LANG: Lang = chosen.lang;
/** The full device tag for that language (e.g. "es-MX"), for dates and times. */
export const LOCALE: string = chosen.tag;
/** Every string the app shows, in the UI language. */
export const S: Dict = TABLES[LANG];

/** A weekday name ("Wednesday", "miércoles"), lower-case outside English. */
export function weekdayName(t: number): string {
  try {
    return new Date(t).toLocaleDateString(LANG === 'en' ? 'en-US' : LOCALE, { weekday: 'long' });
  } catch {
    return new Date(t).toLocaleDateString('en-US', { weekday: 'long' });
  }
}

/** A short date: "Nov 3" / "3 nov" (with the year when it isn't this year). */
export function shortDate(t: number, withYear: boolean): string {
  const opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', ...(withYear ? { year: 'numeric' } : {}) };
  try {
    return new Date(t).toLocaleDateString(LANG === 'en' ? 'en-US' : LOCALE, opts);
  } catch {
    return new Date(t).toLocaleDateString('en-US', opts);
  }
}

/** "Mon 3 Nov" in English, the locale's own short weekday and date elsewhere. */
export function shortDay(t: number): string {
  const d = new Date(t);
  if (LANG === 'en') {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${days[d.getDay()]} ${d.getDate()} ${months[d.getMonth()]}`;
  }
  try {
    return d.toLocaleDateString(LOCALE, { weekday: 'short', day: 'numeric', month: 'short' });
  } catch {
    return `${d.getDate()}/${d.getMonth() + 1}`;
  }
}

/** "4:10 pm" in English, the locale's own clock elsewhere ("16:10"). */
export function clockTime(t: number): string {
  const d = new Date(t);
  if (LANG !== 'en') {
    try {
      return d.toLocaleTimeString(LOCALE, { hour: 'numeric', minute: '2-digit' });
    } catch {
      // fall through to the English clock
    }
  }
  const h = d.getHours();
  return `${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
}

/** Upper-case in the UI language (Hindi has no case and is returned as is). */
export const upper = (s: string) => s.toLocaleUpperCase(LANG === 'en' ? 'en-US' : LOCALE);
