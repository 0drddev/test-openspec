import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  listUsers,
  findUserByName,
  createUser,
  findUserById,
  listUserCoins,
  findUserCoin,
  addUserCoin,
  removeUserCoin,
  setFavorite,
  reorderUserCoins,
} from "./repository.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp() {
  const app = express();
  app.use(express.json());

  function requireUser(req, res, next) {
    const userId = Number(req.params.id);
    const user = findUserById(userId);
    if (!user) {
      return res.status(404).json({ error: "user_not_found" });
    }
    req.user = user;
    next();
  }

  // --- users ---

  app.get("/api/users", (req, res) => {
    res.json(listUsers());
  });

  app.post("/api/users", (req, res) => {
    const name = (req.body?.name ?? "").trim();
    if (!name) {
      return res.status(400).json({ error: "name_required" });
    }
    if (findUserByName(name)) {
      return res.status(409).json({ error: "name_taken" });
    }
    const user = createUser(name);
    res.status(201).json(user);
  });

  // --- user coins ---

  app.get("/api/users/:id/coins", requireUser, (req, res) => {
    res.json(listUserCoins(req.user.id));
  });

  app.post("/api/users/:id/coins", requireUser, (req, res) => {
    const coinId = (req.body?.coin_id ?? "").trim();
    if (!coinId) {
      return res.status(400).json({ error: "coin_id_required" });
    }
    if (findUserCoin(req.user.id, coinId)) {
      return res.status(409).json({ error: "coin_already_added" });
    }
    const coin = addUserCoin(req.user.id, coinId);
    res.status(201).json(coin);
  });

  app.delete("/api/users/:id/coins/:coinId", requireUser, (req, res) => {
    const removed = removeUserCoin(req.user.id, req.params.coinId);
    if (!removed) {
      return res.status(404).json({ error: "coin_not_found" });
    }
    res.status(204).end();
  });

  app.patch("/api/users/:id/coins/:coinId/favorite", requireUser, (req, res) => {
    const isFavorite = !!req.body?.is_favorite;
    const updated = setFavorite(req.user.id, req.params.coinId, isFavorite);
    if (!updated) {
      return res.status(404).json({ error: "coin_not_found" });
    }
    res.json(findUserCoin(req.user.id, req.params.coinId));
  });

  app.patch("/api/users/:id/coins/reorder", requireUser, (req, res) => {
    const orderedCoinIds = req.body?.coin_ids;
    if (!Array.isArray(orderedCoinIds)) {
      return res.status(400).json({ error: "coin_ids_required" });
    }
    reorderUserCoins(req.user.id, orderedCoinIds);
    res.json(listUserCoins(req.user.id));
  });

  // --- static frontend build ---
  app.use(express.static(path.join(__dirname, "..", "public")));

  return app;
}
