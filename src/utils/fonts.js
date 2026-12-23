/**
 * Typography options for TabQuest.
 * Anthropic Sans / Serif / Mono are bundled under /public/fonts and
 * declared with @font-face in src/index.css.
 */
export const FONT_OPTIONS = [
  {
    key: 'anthropic_sans',
    label: 'Anthropic Sans',
    description: 'Clean, modern grotesk',
    family: '"Anthropic Sans", "Outfit", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  },
  {
    key: 'anthropic_serif',
    label: 'Anthropic Serif',
    description: 'Editorial, warm serif',
    family: '"Anthropic Serif", Georgia, "Times New Roman", serif',
  },
  {
    key: 'anthropic_mono',
    label: 'Anthropic Mono',
    description: 'Technical monospace',
    family: '"Anthropic Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
  },
  {
    key: 'outfit',
    label: 'Outfit (Classic)',
    description: 'The original TabQuest font',
    family: '"Outfit", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  },
];

export const DEFAULT_FONT = 'anthropic_sans';

export const getFontOption = (key) =>
  FONT_OPTIONS.find((font) => font.key === key) ??
  FONT_OPTIONS.find((font) => font.key === DEFAULT_FONT);

export const getFontFamily = (key) => getFontOption(key).family;
