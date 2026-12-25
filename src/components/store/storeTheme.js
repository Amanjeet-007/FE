// Must match the defaults in backend/src/utils/storeDesign.js (TOKENS). Used so every variable always has a value.
const DEFAULT_VARS = {
  "--store-brand": "#d9532f",
  "--store-on-brand": "#ffffff",
  "--store-bg": "#faf9f6",
  "--store-surface": "#ffffff",
  "--store-text": "#121417",
  "--store-muted": "#6b7280",
  "--store-border": "#e5e7eb",
  "--store-radius": "16px",
  "--store-font": '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  "--store-columns": "4",
};

export const themeVars = (design) => ({ ...DEFAULT_VARS, ...(design?.vars || {}) });
