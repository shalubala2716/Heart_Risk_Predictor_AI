const KEY = "heartPredictionHistory";

export function loadHistory() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

export function saveToHistory(entry) {
  const history = loadHistory();
  history.unshift(entry);
  // Keep it bounded so localStorage doesn't explode.
  const max = 50;
  const trimmed = history.slice(0, max);
  localStorage.setItem(KEY, JSON.stringify(trimmed));
}

export function clearHistory() {
  localStorage.removeItem(KEY);
}

