/**
 * Visual design styles & desktop viewport profiles.
 */
export const DESIGN_STYLES = [
  {
    key: 'classic',
    label: 'Classic Glass',
    description: 'Crisp, focused glass surfaces',
  },
  {
    key: 'fluid',
    label: 'Glassmorphic Fluid',
    description: 'Liquid glass, drifting light and glow',
  },
];

export const DEFAULT_DESIGN_STYLE = 'classic';

export const resolveDesignStyle = (key) =>
  DESIGN_STYLES.some((style) => style.key === key) ? key : DEFAULT_DESIGN_STYLE;

export const VIEWPORT_PROFILES = {
  compact: { name: 'compact', scale: 0.92 },
  standard: { name: 'standard', scale: 1 },
  large: { name: 'large', scale: 1.06 },
  ultrawide: { name: 'ultrawide', scale: 1.12 },
};

/**
 * Pick an adaptive UI scale for the current desktop viewport.
 * Compact  -> small laptops / split-screen windows
 * Standard -> common 1080p desktops
 * Large    -> 1440p / tall displays
 * Ultrawide-> 21:9, super-ultrawide and 4K displays
 */
export const getViewportProfile = (width, height) => {
  if (!Number.isFinite(width) || !Number.isFinite(height)) {
    return VIEWPORT_PROFILES.standard;
  }

  if (width < 960 || height < 600) {
    return { name: 'compact', scale: 0.84 };
  }
  if (width < 1280 || height < 720) {
    return { name: 'compact', scale: 0.92 };
  }
  if (width >= 3000) {
    return { name: 'ultrawide', scale: 1.2 };
  }
  if (width >= 2200) {
    return VIEWPORT_PROFILES.ultrawide;
  }
  if (width >= 1700 || height >= 1050) {
    return VIEWPORT_PROFILES.large;
  }
  return VIEWPORT_PROFILES.standard;
};
