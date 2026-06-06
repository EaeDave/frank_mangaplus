// Global, persisted "which language am I browsing in" selection. The
// catalog/search views read this to decide what to fetch and filter; the
// switcher in the app header writes it. Title-detail and reader locale
// still travel via the URL (?lang=…) so a deep link / library card keeps
// its own language regardless of the global pick.

import { writable } from 'svelte/store';
import { DEFAULT_LANG, LANGUAGES } from './lang';

const STORAGE_KEY = 'frank.lang';

function initialLang(): string {
  if (typeof localStorage === 'undefined') return DEFAULT_LANG;
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved && LANGUAGES.some(l => l.code === saved)) return saved;
  return DEFAULT_LANG;
}

export const selectedLang = writable<string>(initialLang());

/** Set the active browse language and persist it across launches. */
export function setSelectedLang(code: string): void {
  selectedLang.set(code);
  try {
    localStorage.setItem(STORAGE_KEY, code);
  } catch {
    // Private-mode / quota errors are non-fatal — the in-memory store
    // still drives the current session; we just don't remember next time.
  }
}
