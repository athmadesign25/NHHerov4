// Framer Motion needs concrete colours for the first stop of the library's
// scroll transition. Static hero controls use the same palette as CSS variables.
export const libraryHeroControls = {
  "--dyn-search-bg": "rgba(255, 255, 255, 0.08)",
  "--dyn-search-border": "rgba(255, 255, 255, 0.26)",
  "--dyn-search-border-hover": "rgba(255, 255, 255, 0.42)",
  "--dyn-search-border-focus": "rgba(255, 255, 255, 0.48)",
  "--dyn-search-placeholder": "rgba(255, 255, 255, 0.78)",
  "--dyn-filter-text": "rgba(255, 255, 255, 0.88)",
} as const;
