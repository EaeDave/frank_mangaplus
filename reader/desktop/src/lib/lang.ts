// MANGA Plus represents a title's language as an int32 enum on the wire.
// The API endpoints (get_title_detail, get_chapter_pages, search) take
// language as a three-letter string code instead. This module is the
// single source of truth for that mapping plus the locale defaults.

export const DEFAULT_LANG = 'eng';
export const DEFAULT_CLANG = 'eng';
export const DEFAULT_COUNTRY = 'US';

// Title.language int enum → three-letter API code. Verified against the
// live API (June 2026): requesting ?lang=ptb makes language==4 titles
// appear, ?lang=esp makes language==1 appear, etc. The earlier table in
// this file was wrong for everything past index 2 (it mapped 3→"por",
// which the API rejects outright) — it only ever worked because the app
// shipped English-only and English happens to be 0. If the official app
// ships a new language, grow this map AND the Rust `lang_str_to_enum`
// match in src-tauri/src/lib.rs together (a canary test guards the pair).
const LANG_ENUM_TO_CODE: Record<number, string> = {
  0: 'eng',
  1: 'esp',
  2: 'fra',
  3: 'ind',
  4: 'ptb',
  5: 'rus',
  6: 'tha',
  7: 'deu',
  9: 'vie',
};

export function langCode(lang: number): string {
  return LANG_ENUM_TO_CODE[lang] ?? DEFAULT_LANG;
}

// A language the user can pick in the switcher. `country` is the
// country_code hint we pass to the API for that locale (some catalogs are
// region-gated; PT-BR reads cleanly with "BR"). All codes here were
// confirmed accepted by the live /title_list/search endpoint.
export interface LangOption {
  code: string;
  label: string;
  country: string;
}

export const LANGUAGES: LangOption[] = [
  { code: 'eng', label: 'English', country: 'US' },
  { code: 'ptb', label: 'Português (BR)', country: 'BR' },
  { code: 'esp', label: 'Español', country: 'ES' },
  { code: 'fra', label: 'Français', country: 'FR' },
  { code: 'ind', label: 'Bahasa Indonesia', country: 'ID' },
  { code: 'rus', label: 'Русский', country: 'RU' },
  { code: 'tha', label: 'ไทย', country: 'TH' },
  { code: 'deu', label: 'Deutsch', country: 'DE' },
  { code: 'vie', label: 'Tiếng Việt', country: 'VN' },
];

/** country_code hint for a language code, falling back to the default. */
export function countryFor(code: string): string {
  return LANGUAGES.find(l => l.code === code)?.country ?? DEFAULT_COUNTRY;
}

/**
 * Build a `/title/<id>` link that carries the locale so the detail view —
 * and the reader it links on to — request pages in the same language.
 * Without the query params the detail page falls back to the English
 * defaults and a Portuguese title would render in English.
 */
export function titleHref(titleId: number, code: string): string {
  const qs = new URLSearchParams();
  qs.set('lang', code);
  qs.set('clang', code);
  qs.set('country', countryFor(code));
  return `/title/${titleId}?${qs.toString()}`;
}
