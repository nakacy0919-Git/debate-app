const key = 'debate-local-records-v1';
export function readRecords(topicId, difficulty, mode = 'area', timed = false, rounds = 1, images = false, stance = 'affirmative') {
  try {
    const records = JSON.parse(localStorage.getItem(key) || '[]');
    if (!Array.isArray(records)) return [];
    return records.filter(r => r && r.topicId === topicId && r.difficulty === difficulty &&
      r.stance === stance && r.mode === mode && r.timed === timed && r.rounds === rounds && r.images === images &&
      Number.isFinite(r.score) && r.score >= 0 && typeof r.date === 'string')
      .sort((a, b) => b.score - a.score).slice(0, 10);
  } catch { return []; }
}
export function saveRecord(settings, score) {
  if (!Number.isFinite(score) || score < 0) return [];
  const { topicId, difficulty, mode, timed, rounds, images, stance } = settings;
  try {
    const current = JSON.parse(localStorage.getItem(key) || '[]');
    const clean = Array.isArray(current) ? current.filter(r => r && typeof r === 'object') : [];
    clean.push({ ...settings, score, id: globalThis.crypto.randomUUID(), date: new Date().toISOString().slice(0, 10) });
    localStorage.setItem(key, JSON.stringify(clean.slice(-300)));
  } catch { /* private browsing or full storage: play remains available */ }
  return readRecords(topicId, difficulty, mode, timed, rounds, images, stance);
}
