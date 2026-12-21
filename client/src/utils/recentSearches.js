const STORAGE_KEY = 'exploria_recent_searches';
const MAX_ITEMS = 3;

export function getRecentSearches() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((s) => typeof s === 'string' && s.trim()).slice(0, MAX_ITEMS) : [];
  } catch {
    return [];
  }
}

export function addRecentSearch(term) {
  const cleaned = String(term || '').trim();
  if (!cleaned) return getRecentSearches();
  const existing = getRecentSearches().filter((s) => s.toLowerCase() !== cleaned.toLowerCase());
  const next = [cleaned, ...existing].slice(0, MAX_ITEMS);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}

export function removeRecentSearch(term) {
  const next = getRecentSearches().filter((s) => s.toLowerCase() !== String(term || '').toLowerCase());
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}
