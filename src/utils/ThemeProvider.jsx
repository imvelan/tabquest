import React, { useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import {
  getThemeTokens,
  resolveThemeKey,
  getTheme,
  buildCustomTheme,
  CUSTOM_THEME_KEY,
} from './themes';
import { DEFAULT_FONT, getFontFamily } from './fonts';
import { resolveDesignStyle } from './designStyles';
import useAdaptiveLayout from './hooks/useAdaptiveLayout';
import FluidBackdrop from '../components/FluidBackdrop';

/**
 * ThemeProvider
 * ─────────────
 * Reads the current theme, typography, design style and adaptive layout
 * preferences from Redux and injects every design token as a CSS
 * custom-property on the root `.tabquest-app` container.
 */
const ThemeProvider = ({ children }) => {
  const selectedTheme = useSelector((state) => state.settings.theme) || 'midnight_default';
  const customThemeSettings = useSelector((state) => state.settings.customTheme) || {};
  const fontFamilyKey = useSelector((state) => state.settings.fontFamily) || DEFAULT_FONT;
  const designStyle = resolveDesignStyle(
    useSelector((state) => state.settings.designStyle)
  );
  const adaptiveLayout = useSelector((state) => state.settings.adaptiveLayout ?? true);

  const resolvedKey = useMemo(() => resolveThemeKey(selectedTheme), [selectedTheme]);
  const isCustomTheme = resolvedKey === CUSTOM_THEME_KEY;

  const customTheme = useMemo(
    () => buildCustomTheme(customThemeSettings),
    [customThemeSettings.accent, customThemeSettings.secondary]
  );

  const theme = useMemo(
    () => (isCustomTheme ? customTheme : getTheme(resolvedKey)),
    [isCustomTheme, customTheme, resolvedKey]
  );
  const tokens = useMemo(
    () => (isCustomTheme ? customTheme.tokens : getThemeTokens(resolvedKey)),
    [isCustomTheme, customTheme, resolvedKey]
  );

  const fontFamily = useMemo(() => getFontFamily(fontFamilyKey), [fontFamilyKey]);
  const viewportProfile = useAdaptiveLayout(adaptiveLayout);

  const customBackground = isCustomTheme
    ? (customThemeSettings.backgroundImage || '').trim()
    : '';
  const customBackgroundStyle = customBackground
    ? {
        backgroundImage: `linear-gradient(180deg, rgba(4,7,18,0.62), rgba(4,7,18,0.82)), url("${customBackground.replace(/"/g, '%22')}")`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }
    : {};

  // Apply CSS custom properties to the root app element
  useEffect(() => {
    const root = document.querySelector('.tabquest-app');
    if (!root) return;

    Object.entries(tokens).forEach(([prop, value]) => {
      root.style.setProperty(prop, value);
    });

    // Set the data-theme attribute for any remaining CSS selectors
    root.setAttribute('data-theme', resolvedKey);
  }, [tokens, resolvedKey]);

  // Auto-adapt overall UI scale to the current desktop viewport
  useEffect(() => {
    const html = document.documentElement;
    const previous = html.style.fontSize;

    if (adaptiveLayout) {
      html.style.fontSize = `${(16 * viewportProfile.scale).toFixed(2)}px`;
    } else {
      html.style.removeProperty('font-size');
    }

    return () => {
      if (previous) html.style.fontSize = previous;
      else html.style.removeProperty('font-size');
    };
  }, [adaptiveLayout, viewportProfile.scale]);

  const rootStyle = {
    ...tokens,
    '--tq-font-family': fontFamily,
    ...customBackgroundStyle,
  };

  return (
    <div
      data-theme={resolvedKey}
      data-design={designStyle}
      data-viewport={viewportProfile.name}
      data-adaptive={adaptiveLayout ? 'on' : 'off'}
      className={`tabquest-app bg-gradient-to-b ${theme.bgGradient} text-white min-h-screen h-screen flex flex-col overflow-hidden relative`}
      style={rootStyle}
    >
      {designStyle === 'fluid' && <FluidBackdrop />}
      {children}
    </div>
  );
};

export default ThemeProvider;
