import { db } from "./db.js";

// --- users ---

export function listUsers() {
  return db.prepare("SELECT id, name, created_at FROM users ORDER BY name").all();
}

export function findUserByName(name) {
  return db.prepare("SELECT id, name, created_at FROM users WHERE name = ?").get(name);
}

export function findUserById(id) {
  return db.prepare("SELECT id, name, created_at FROM users WHERE id = ?").get(id);
}

export function createUser(name) {
  const { lastInsertRowid } = db
    .prepare("INSERT INTO users (name) VALUES (?)")
    .run(name);
  return findUserById(lastInsertRowid);
}

// --- user coins ---

export function listUserCoins(userId) {
  return db
    .prepare(
      `SELECT id, coin_id, position, is_favorite, added_at
       FROM user_coins
       WHERE user_id = ?
       ORDER BY is_favorite DESC, position ASC`
    )
    .all(userId)
    .map((row) => ({ ...row, is_favorite: !!row.is_favorite }));
}

export function findUserCoin(userId, coinId) {
  return db
    .prepare("SELECT * FROM user_coins WHERE user_id = ? AND coin_id = ?")
    .get(userId, coinId);
}

export function addUserCoin(userId, coinId) {
  const { maxPosition } = db
    .prepare(
      "SELECT COALESCE(MAX(position), -1) AS maxPosition FROM user_coins WHERE user_id = ?"
    )
    .get(userId);
  const nextPosition = maxPosition + 1;
  db.prepare(
    "INSERT INTO user_coins (user_id, coin_id, position, is_favorite) VALUES (?, ?, ?, 0)"
  ).run(userId, coinId, nextPosition);
  return findUserCoin(userId, coinId);
}

export function removeUserCoin(userId, coinId) {
  const result = db
    .prepare("DELETE FROM user_coins WHERE user_id = ? AND coin_id = ?")
    .run(userId, coinId);
  return result.changes > 0;
}

export function setFavorite(userId, coinId, isFavorite) {
  const result = db
    .prepare(
      "UPDATE user_coins SET is_favorite = ? WHERE user_id = ? AND coin_id = ?"
    )
    .run(isFavorite ? 1 : 0, userId, coinId);
  return result.changes > 0;
}

export const reorderUserCoins = db.transaction((userId, orderedCoinIds) => {
  const update = db.prepare(
    "UPDATE user_coins SET position = ? WHERE user_id = ? AND coin_id = ?"
  );
  orderedCoinIds.forEach((coinId, index) => {
    update.run(index, userId, coinId);
  });
});
