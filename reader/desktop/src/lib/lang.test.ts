import { describe, it, expect } from 'vitest';
import {
  langCode,
  countryFor,
  titleHref,
  LANGUAGES,
  DEFAULT_LANG,
  DEFAULT_CLANG,
  DEFAULT_COUNTRY,
} from './lang';

describe('langCode', () => {
  it('maps the known enum values (verified against the live API)', () => {
    expect(langCode(0)).toBe('eng');
    expect(langCode(1)).toBe('esp');
    expect(langCode(2)).toBe('fra');
    expect(langCode(3)).toBe('ind');
    expect(langCode(4)).toBe('ptb');
    expect(langCode(5)).toBe('rus');
    expect(langCode(6)).toBe('tha');
    expect(langCode(7)).toBe('deu');
    expect(langCode(9)).toBe('vie');
  });

  it('falls back to the default for unknown values', () => {
    expect(langCode(8)).toBe('eng'); // gap in the enum
    expect(langCode(999)).toBe('eng');
    expect(langCode(-1)).toBe('eng');
  });
});

describe('LANGUAGES', () => {
  it('offers Portuguese (BR) as ptb/BR', () => {
    const ptb = LANGUAGES.find(l => l.code === 'ptb');
    expect(ptb).toBeDefined();
    expect(ptb?.country).toBe('BR');
  });

  it('only lists codes that langCode can round-trip', () => {
    // Every offered code must be a value the enum map knows, otherwise a
    // title fetched in that language couldn't be linked back correctly.
    const codes = new Set(Object.values({
      0: 'eng', 1: 'esp', 2: 'fra', 3: 'ind', 4: 'ptb', 5: 'rus', 6: 'tha', 7: 'deu', 9: 'vie',
    }));
    for (const l of LANGUAGES) expect(codes.has(l.code)).toBe(true);
  });
});

describe('countryFor', () => {
  it('returns the configured country for a known code', () => {
    expect(countryFor('ptb')).toBe('BR');
    expect(countryFor('eng')).toBe('US');
  });

  it('falls back to the default country for an unknown code', () => {
    expect(countryFor('zzz')).toBe(DEFAULT_COUNTRY);
  });
});

describe('titleHref', () => {
  it('carries lang, clang and country so the detail+reader inherit the locale', () => {
    const href = titleHref(500009, 'ptb');
    expect(href.startsWith('/title/500009?')).toBe(true);
    const qs = new URLSearchParams(href.split('?')[1]);
    expect(qs.get('lang')).toBe('ptb');
    expect(qs.get('clang')).toBe('ptb');
    expect(qs.get('country')).toBe('BR');
  });
});

describe('defaults', () => {
  it('exposes the locale defaults the desktop ships with', () => {
    expect(DEFAULT_LANG).toBe('eng');
    expect(DEFAULT_CLANG).toBe('eng');
    expect(DEFAULT_COUNTRY).toBe('US');
  });
});
