const KEY = 'apfel-memory';

export function loadMemory() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

export function saveMemory(items) {
  localStorage.setItem(KEY, JSON.stringify(items));
}

export function addMemoryItem(items, { label, content }) {
  const item = {
    id: crypto.randomUUID(),
    label: label.trim(),
    content: content.trim(),
    tokens: estimateTokens(content),
    enabled: true,
  };
  const next = [...items, item];
  saveMemory(next);
  return next;
}

export function updateMemoryItem(items, id, patch) {
  const next = items.map((item) => {
    if (item.id !== id) return item;
    const updated = { ...item, ...patch };
    if (patch.content !== undefined) updated.tokens = estimateTokens(patch.content);
    return updated;
  });
  saveMemory(next);
  return next;
}

export function removeMemoryItem(items, id) {
  const next = items.filter((item) => item.id !== id);
  saveMemory(next);
  return next;
}

export function estimateTokens(text) {
  return Math.max(1, Math.round((text || '').length / 4));
}

export function buildMemorySystemPrompt(items) {
  const enabled = items.filter((i) => i.enabled && i.content.trim());
  if (!enabled.length) return null;
  const lines = enabled.map((i) =>
    i.label ? `[${i.label}]\n${i.content}` : i.content
  );
  return `You have access to the following persistent context:\n\n${lines.join('\n\n')}`;
}

export function totalMemoryTokens(items) {
  return items.filter((i) => i.enabled).reduce((sum, i) => sum + i.tokens, 0);
}

// Hard cap — don't let memory eat more than this many tokens
export const MEMORY_TOKEN_CAP = 800;
