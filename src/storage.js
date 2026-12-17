function storageGet(key, fallback = 0) {
  try {
    const raw = localStorage.getItem(key);
    const n = Number(raw);
    return raw !== null && Number.isSafeInteger(n) && n >= 0 ? n : fallback;
  } catch (_) { return fallback; }
}
function storageSet(key, value) {
  try { localStorage.setItem(key, String(value)); } catch (_) {}
}
fasesLiberadas = Math.min(FASES.length - 1, storageGet('copy_bird_fases_liberadas'));
