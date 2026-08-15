const STORAGE_KEY = "crypto-dashboard:active-user";

export function getActiveUser() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setActiveUser(user) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
}

export function clearActiveUser() {
  localStorage.removeItem(STORAGE_KEY);
}
