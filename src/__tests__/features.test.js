import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  SEARCH_ENGINES,
  resolveSearchEngine,
  buildSearchUrl,
} from '../utils/search';
import {
  resolveThemeKey,
  buildCustomTheme,
  hexToRgb,
  getThemeTokens,
  CUSTOM_THEME_KEY,
  CUSTOM_PALETTES,
} from '../utils/themes';
import {
  FONT_OPTIONS,
  DEFAULT_FONT,
  getFontOption,
  getFontFamily,
} from '../utils/fonts';
import {
  DESIGN_STYLES,
  resolveDesignStyle,
  getViewportProfile,
} from '../utils/designStyles';
import settingsReducer, {
  updateAppearance,
  updateGreeting,
  updateCustomTheme,
  updateTheme,
  updateSearchPreferences,
  saveSettingsToStorage,
  SETTINGS_STORAGE_KEY,
} from '../utils/redux/settingsSlice';
import { mergePersistedSettings } from '../utils/settingsSync';
import AnalogClock from '../components/AnalogClock';

describe('integrated search engines', () => {
  test('supports Google, DuckDuckGo, Bing, Brave and YouTube', () => {
    expect(SEARCH_ENGINES).toEqual(['Google', 'DuckDuckGo', 'Bing', 'Brave', 'YouTube']);
  });

  test('builds encoded search URLs for every engine', () => {
    const query = 'open source browser tools';
    expect(buildSearchUrl('Google', query)).toBe(
      'https://www.google.com/search?q=open%20source%20browser%20tools'
    );
    expect(buildSearchUrl('DuckDuckGo', query)).toBe(
      'https://duckduckgo.com/?q=open%20source%20browser%20tools'
    );
    expect(buildSearchUrl('Bing', query)).toBe(
      'https://www.bing.com/search?q=open%20source%20browser%20tools'
    );
    expect(buildSearchUrl('Brave', query)).toBe(
      'https://search.brave.com/search?q=open%20source%20browser%20tools'
    );
    expect(buildSearchUrl('YouTube', query)).toBe(
      'https://www.youtube.com/results?search_query=open%20source%20browser%20tools'
    );
  });

  test('trims queries and falls back to Google for unknown engines', () => {
    expect(resolveSearchEngine('Nope')).toBe('Google');
    expect(resolveSearchEngine('Brave')).toBe('Brave');
    expect(buildSearchUrl('Nope', '  tabquest  ')).toBe(
      'https://www.google.com/search?q=tabquest'
    );
  });
});

describe('dynamic custom themes', () => {
  test('resolves custom and legacy theme keys', () => {
    expect(resolveThemeKey(CUSTOM_THEME_KEY)).toBe(CUSTOM_THEME_KEY);
    expect(resolveThemeKey('aurora_borealis')).toBe('aurora_borealis');
    expect(resolveThemeKey('slate_ocean')).toBe('midnight_default');
    expect(resolveThemeKey('unknown')).toBe('midnight_default');
  });

  test('normalizes hex colours and derives accent tokens', () => {
    expect(hexToRgb('#abc')).toBe('170,187,204');
    expect(hexToRgb('#ff0088')).toBe('255,0,136');
    expect(hexToRgb('not-a-colour', '1,2,3')).toBe('1,2,3');

    const theme = buildCustomTheme({ accent: '#abc', secondary: '#123456' });
    expect(theme.isCustom).toBe(true);
    expect(theme.accents).toEqual({ accent: '#aabbcc', secondary: '#123456' });
    expect(theme.tokens['--tq-accent']).toBe('#aabbcc');
    expect(theme.tokens['--tq-accent-rgb']).toBe('170,187,204');
    expect(theme.tokens['--tq-accent-secondary']).toBe('#123456');
    expect(theme.tokens['--tq-accent-sec-rgb']).toBe('18,52,86');
  });

  test('falls back to the default custom palette for invalid values', () => {
    const theme = buildCustomTheme({ accent: 'oops', secondary: null });
    expect(theme.tokens['--tq-accent']).toBe('#8b5cf6');
    expect(theme.tokens['--tq-accent-secondary']).toBe('#22d3ee');
    expect(theme.tokens['--tq-accent-rgb']).toBe('139,92,246');
  });

  test('ships curated custom palettes with valid colours', () => {
    expect(CUSTOM_PALETTES.length).toBeGreaterThanOrEqual(4);
    CUSTOM_PALETTES.forEach((palette) => {
      expect(palette.accent).toMatch(/^#[0-9a-f]{6}$/i);
      expect(palette.secondary).toMatch(/^#[0-9a-f]{6}$/i);
    });
  });

  test('still exposes built-in theme tokens', () => {
    expect(getThemeTokens('midnight_default')['--tq-accent']).toBe('#10b981');
  });
});

describe('typography options', () => {
  test('offers Anthropic Sans, Serif, Mono and classic Outfit', () => {
    expect(FONT_OPTIONS.map((font) => font.label)).toEqual(
      expect.arrayContaining(['Anthropic Sans', 'Anthropic Serif', 'Anthropic Mono'])
    );
    expect(DEFAULT_FONT).toBe('anthropic_sans');
  });

  test('resolves font families with a safe fallback', () => {
    expect(getFontFamily('anthropic_serif')).toContain('Anthropic Serif');
    expect(getFontFamily('anthropic_mono')).toContain('Anthropic Mono');
    expect(getFontOption('missing').key).toBe('anthropic_sans');
  });
});

describe('design styles and adaptive desktop profiles', () => {
  test('supports classic and glassmorphic fluid styles', () => {
    expect(DESIGN_STYLES.map((style) => style.key)).toEqual(['classic', 'fluid']);
    expect(resolveDesignStyle('fluid')).toBe('fluid');
    expect(resolveDesignStyle('nonsense')).toBe('classic');
  });

  test('picks viewport profiles for laptop, desktop, ultrawide and 4K sizes', () => {
    expect(getViewportProfile(800, 600)).toMatchObject({ name: 'compact', scale: 0.84 });
    expect(getViewportProfile(1366, 768)).toMatchObject({ name: 'standard', scale: 1 });
    expect(getViewportProfile(1920, 1080)).toMatchObject({ name: 'large', scale: 1.06 });
    expect(getViewportProfile(2560, 1440)).toMatchObject({ name: 'ultrawide', scale: 1.12 });
    expect(getViewportProfile(3840, 2160)).toMatchObject({ name: 'ultrawide', scale: 1.2 });
    expect(getViewportProfile(NaN, 1000)).toMatchObject({ name: 'standard', scale: 1 });
  });
});

describe('settings persistence slice', () => {
  const initial = settingsReducer(undefined, { type: '@@INIT' });

  test('ships the new appearance, greeting and custom theme defaults', () => {
    expect(initial).toMatchObject({
      fontFamily: 'anthropic_sans',
      designStyle: 'classic',
      adaptiveLayout: true,
      clockStyle: 'digital',
      greetingEnabled: true,
      greetingMessage: '',
      greetingName: '',
      showQuickApps: true,
    });
    expect(initial.customTheme).toEqual({
      accent: '#8b5cf6',
      secondary: '#22d3ee',
      backgroundImage: '',
    });
  });

  test('updates search engine without clobbering the weather location', () => {
    const state = settingsReducer(initial, updateSearchPreferences({ searchEngine: 'Brave' }));
    expect(state.searchEngine).toBe('Brave');
    expect(state.weatherLocation).toBe(initial.weatherLocation);
    expect(state.hideSeconds).toBe(initial.hideSeconds);
  });

  test('updates appearance, greeting and custom theme independently', () => {
    let state = settingsReducer(
      initial,
      updateAppearance({
        fontFamily: 'anthropic_serif',
        designStyle: 'fluid',
        adaptiveLayout: false,
        clockStyle: 'analog',
        showQuickApps: false,
      })
    );
    expect(state).toMatchObject({
      fontFamily: 'anthropic_serif',
      designStyle: 'fluid',
      adaptiveLayout: false,
      clockStyle: 'analog',
      showQuickApps: false,
    });

    state = settingsReducer(
      state,
      updateGreeting({
        greetingEnabled: true,
        greetingMessage: 'Welcome back',
        greetingName: 'Ada',
      })
    );
    expect(state).toMatchObject({
      greetingMessage: 'Welcome back',
      greetingName: 'Ada',
    });

    state = settingsReducer(state, updateCustomTheme({ accent: '#ff0088' }));
    expect(state.customTheme.accent).toBe('#ff0088');
    expect(state.customTheme.secondary).toBe('#22d3ee');

    state = settingsReducer(state, updateTheme('custom'));
    expect(state.theme).toBe('custom');
    state = settingsReducer(state, updateTheme('legacy_theme'));
    expect(state.theme).toBe('midnight_default');
  });
});

describe('settings persistence safeguards', () => {
  test('syncs persisted preference fields without erasing unsaved drafts', () => {
    const previous = {
      userName: 'user_name',
      theme: 'midnight_default',
      fontFamily: 'anthropic_sans',
      customTheme: { accent: '#8b5cf6', secondary: '#22d3ee', backgroundImage: '' },
    };
    const next = {
      ...previous,
      fontFamily: 'anthropic_serif',
      customTheme: { ...previous.customTheme, accent: '#ff0088' },
    };
    const formWithDrafts = {
      ...previous,
      userName: 'Draft Name',
      greetingMessage: 'Draft greeting',
      bookmarks: [{ name: 'Draft bookmark', url: 'https://example.com' }],
    };

    const merged = mergePersistedSettings(formWithDrafts, previous, next);

    expect(merged.fontFamily).toBe('anthropic_serif');
    expect(merged.customTheme.accent).toBe('#ff0088');
    expect(merged.userName).toBe('Draft Name');
    expect(merged.greetingMessage).toBe('Draft greeting');
    expect(merged.bookmarks).toEqual(formWithDrafts.bookmarks);
  });

  test('returns the unchanged form when settings are identical', () => {
    const settings = { theme: 'midnight_default', fontFamily: 'anthropic_sans' };
    const form = { ...settings, userName: 'Draft' };
    expect(mergePersistedSettings(form, settings, settings)).toBe(form);
  });

  test('reports storage writes and surfaces quota failures', () => {
    const setItem = jest.spyOn(Storage.prototype, 'setItem');
    try {
      localStorage.removeItem(SETTINGS_STORAGE_KEY);
      const saved = saveSettingsToStorage({ theme: 'midnight_default' });
      expect(saved).toEqual({ ok: true });
      expect(JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY))).toEqual({
        theme: 'midnight_default',
      });

      setItem.mockImplementation(() => {
        throw new DOMException('Quota exceeded', 'QuotaExceededError');
      });
      const failed = saveSettingsToStorage({ theme: 'midnight_default' });
      expect(failed.ok).toBe(false);
      expect(failed.error.name).toBe('QuotaExceededError');
    } finally {
      setItem.mockRestore();
      localStorage.removeItem(SETTINGS_STORAGE_KEY);
    }
  });
});

describe('analog clock seconds preference', () => {
  const time = new Date(2026, 0, 1, 15, 4, 5);

  test('draws the seconds hand by default', () => {
    const markup = renderToStaticMarkup(React.createElement(AnalogClock, { time }));
    expect(markup).toContain('analog-seconds-hand');
  });

  test('omits the seconds hand when Hide seconds is enabled', () => {
    const markup = renderToStaticMarkup(
      React.createElement(AnalogClock, { time, hideSeconds: true })
    );
    expect(markup).not.toContain('analog-seconds-hand');
    expect(markup).toContain('aria-label="Analog clock"');
  });
});
