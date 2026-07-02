const STORAGE_KEY = 'ecorabat_v1';

function defaultProfile(userId) {
  return {
    userId,
    displayName: '',
    points: 0,
    totalEarned: 0,
    rewards: [],
    history: [],
  };
}

export function loadRaw() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { profiles: {} };
    const data = JSON.parse(raw);
    if (!data.profiles || typeof data.profiles !== 'object') return { profiles: {} };
    return data;
  } catch {
    return { profiles: {} };
  }
}

function saveRaw(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function persistProfile(userId, updater) {
  const data = loadRaw();
  const prev = data.profiles[userId] || defaultProfile(userId);
  const next = typeof updater === 'function' ? updater({ ...prev }) : { ...prev, ...updater };
  data.profiles[userId] = next;
  saveRaw(data);
  window.dispatchEvent(new CustomEvent('ecorabat-storage'));
  return next;
}

export function getProfile(userId) {
  if (!userId?.trim()) return null;
  const data = loadRaw();
  return data.profiles[userId.trim()] || null;
}

export function ensureProfile(userId, displayName = '') {
  const id = userId.trim();
  if (!id) return null;
  const data = loadRaw();
  if (!data.profiles[id]) {
    data.profiles[id] = { ...defaultProfile(id), displayName };
    saveRaw(data);
    window.dispatchEvent(new CustomEvent('ecorabat-storage'));
  } else if (displayName) {
    data.profiles[id].displayName = displayName;
    saveRaw(data);
    window.dispatchEvent(new CustomEvent('ecorabat-storage'));
  }
  return data.profiles[id];
}

export function addPointsForDeposit(userId, { itemType, depositId }) {
  const id = userId.trim();
  if (!id) return { ok: false, error: 'Identifiant manquant' };
  ensureProfile(id);
  const existing = getProfile(id);
  if (existing?.history?.some((h) => h.id === depositId)) {
    return { ok: false, error: 'Ce dépôt a déjà été crédité' };
  }
  return persistProfile(id, (p) => {
    const entry = {
      id: depositId,
      itemType,
      date: new Date().toISOString(),
      points: 1,
    };
    return {
      ...p,
      points: p.points + 1,
      totalEarned: p.totalEarned + 1,
      history: [entry, ...p.history].slice(0, 200),
    };
  });
}

export function redeemReward(userId, rewardType) {
  const id = userId.trim();
  const profile = getProfile(id);
  if (!profile || profile.points < 10) return { ok: false, error: 'Points insuffisants (10 requis)' };
  const allowed = ['transport', 'cafe', 'recharge'];
  if (!allowed.includes(rewardType)) return { ok: false, error: 'Récompense invalide' };
  persistProfile(id, (p) => ({
    ...p,
    points: p.points - 10,
    rewards: [
      { type: rewardType, date: new Date().toISOString() },
      ...p.rewards,
    ].slice(0, 100),
  }));
  return { ok: true };
}

export function isVip(profile) {
  if (!profile) return false;
  return profile.totalEarned >= 50;
}
