export function normalizeText(value?: string | null): string {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function mergeUnique(...lists: Array<Array<string | null | undefined> | undefined>): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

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

export function filterSuggestions(options: string[], query: string, limit = 8): string[] {
  const term = normalizeText(query);
  if (!term) {
    return options.slice(0, limit);
  }

  const startsWith: string[] = [];
  const includes: string[] = [];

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
