/**
 * Integrated search engines supported by TabQuest.
 */
export const SEARCH_ENGINES = ['Google', 'DuckDuckGo', 'Bing', 'Brave', 'YouTube'];

export const DEFAULT_SEARCH_ENGINE = 'Google';

const SEARCH_URLS = {
  Google: (q) => `https://www.google.com/search?q=${q}`,
  DuckDuckGo: (q) => `https://duckduckgo.com/?q=${q}`,
  Bing: (q) => `https://www.bing.com/search?q=${q}`,
  Brave: (q) => `https://search.brave.com/search?q=${q}`,
  YouTube: (q) => `https://www.youtube.com/results?search_query=${q}`,
};

export const resolveSearchEngine = (engine) =>
  SEARCH_ENGINES.includes(engine) ? engine : DEFAULT_SEARCH_ENGINE;

export const buildSearchUrl = (engine, searchTerm) => {
  const query = encodeURIComponent((searchTerm || '').trim());
  const builder = SEARCH_URLS[resolveSearchEngine(engine)];
  return builder(query);
};
