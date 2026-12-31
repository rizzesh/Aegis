export const perplexityConfig = {
  apiKey: import.meta.env.VITE_PERPLEXITY_API_KEY || '',
  apiUrl:
    import.meta.env.VITE_PERPLEXITY_API_URL ||
    'https://api.perplexity.ai/chat/completions',
  model: import.meta.env.VITE_PERPLEXITY_MODEL || 'sonar',
};

export const isPerplexityConfigured = (): boolean =>
  Boolean(perplexityConfig.apiKey.trim());
