const COINGECKO_BASE = "https://api.coingecko.com/api/v3";

// --- backend (perfiles + preferencias) ---

async function request(url, options) {
  const res = await fetch(url, options);
  if (!res.ok) {
    let error;
    try {
      error = (await res.json())?.error;
    } catch {
      // ignore body parse errors
    }
    throw new Error(error || `request_failed_${res.status}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

export function listUsers() {
  return request("/api/users");
}

export function createUser(name) {
  return request("/api/users", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });
}

export function listUserCoins(userId) {
  return request(`/api/users/${userId}/coins`);
}

export function addUserCoin(userId, coinId) {
  return request(`/api/users/${userId}/coins`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ coin_id: coinId }),
  });
}

export function removeUserCoin(userId, coinId) {
  return request(`/api/users/${userId}/coins/${encodeURIComponent(coinId)}`, {
    method: "DELETE",
  });
}

export function setFavorite(userId, coinId, isFavorite) {
  return request(
    `/api/users/${userId}/coins/${encodeURIComponent(coinId)}/favorite`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_favorite: isFavorite }),
    }
  );
}

export function reorderUserCoins(userId, coinIds) {
  return request(`/api/users/${userId}/coins/reorder`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ coin_ids: coinIds }),
  });
}

// --- CoinGecko ---

export async function searchCoins(query) {
  const res = await fetch(
    `${COINGECKO_BASE}/search?query=${encodeURIComponent(query)}`
  );
  if (!res.ok) throw new Error(`coingecko_search_failed_${res.status}`);
  const data = await res.json();
  return data.coins ?? [];
}

export async function fetchPrices(coinIds) {
  if (coinIds.length === 0) return {};
  const ids = coinIds.map(encodeURIComponent).join(",");
  const res = await fetch(
    `${COINGECKO_BASE}/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`
  );
  if (!res.ok) throw new Error(`coingecko_price_failed_${res.status}`);
  return res.json();
}
