export function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function mergeUnique(...lists) {
  const seen = new Set();
  const result = [];

  for (const list of lists) {
    for (const item of list || []) {
      const cleaned = String(item || '').trim();
      if (!cleaned) continue;
      const key = normalizeText(cleaned);
      if (!seen.has(key)) {
        seen.add(key);
        result.push(cleaned);
      }
    }
  }

  return result;
}

export function filterSuggestions(options, query, limit = 8) {
  const term = normalizeText(query);
  if (!term) {
    return options.slice(0, limit);
  }

  const startsWith = [];
  const includes = [];

  for (const option of options) {
    const normalized = normalizeText(option);
    if (normalized.startsWith(term)) {
      startsWith.push(option);
    } else if (normalized.includes(term)) {
      includes.push(option);
    }
  }

  return [...startsWith, ...includes].slice(0, limit);
}
