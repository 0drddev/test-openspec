import * as api from "./api.js";
import { getActiveUser, setActiveUser, clearActiveUser } from "./session.js";

const app = document.getElementById("app");

let currentUser = getActiveUser();
let coins = []; // [{ coin_id, position, is_favorite }]
let prices = {}; // { [coin_id]: { usd, usd_24h_change } | undefined }
let dashboardError = null;
let searchResults = [];
let searchError = null;
let searchQuery = "";
let searchTimer = null;
let dragState = null; // { coinId, group }

function h(tag, attrs = {}, children = []) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === "class") el.className = value;
    else if (key.startsWith("on") && typeof value === "function") {
      el.addEventListener(key.slice(2), value);
    } else if (key === "draggable") {
      el.setAttribute("draggable", value ? "true" : "false");
    } else if (value !== null && value !== undefined) {
      el.setAttribute(key, value);
    }
  }
  for (const child of [].concat(children)) {
    if (child === null || child === undefined) continue;
    el.append(child instanceof Node ? child : document.createTextNode(child));
  }
  return el;
}

// ---------- boot ----------

async function boot() {
  if (!currentUser) {
    await renderProfilePicker();
  } else {
    await renderDashboard();
  }
}

// ---------- profile picker (5.1, 5.2) ----------

async function renderProfilePicker() {
  app.replaceChildren(h("p", { class: "loading" }, "Cargando perfiles..."));

  let users = [];
  let loadError = null;
  try {
    users = await api.listUsers();
  } catch (err) {
    loadError = err.message;
  }

  let nameValue = "";

  const nameInput = h("input", {
    type: "text",
    placeholder: "Nombre nuevo",
    oninput: (e) => {
      nameValue = e.target.value;
    },
  });

  const createError = h("p", { class: "error hidden" }, "");

  const createButton = h(
    "button",
    {
      onclick: async () => {
        const name = nameValue.trim();
        if (!name) return;
        createError.textContent = "";
        createError.classList.add("hidden");
        try {
          const user = await api.createUser(name);
          setActiveUser(user);
          currentUser = user;
          await renderDashboard();
        } catch (err) {
          const message =
            err.message === "name_taken"
              ? "Ese nombre ya está en uso."
              : "No se pudo crear el perfil.";
          createError.textContent = message;
          createError.classList.remove("hidden");
        }
      },
    },
    "Crear perfil"
  );

  const usersList = h(
    "ul",
    { class: "profile-list" },
    users.map((user) =>
      h(
        "li",
        {},
        h(
          "button",
          {
            class: "profile-option",
            onclick: async () => {
              setActiveUser(user);
              currentUser = user;
              await renderDashboard();
            },
          },
          user.name
        )
      )
    )
  );

  app.replaceChildren(
    h("div", { class: "profile-picker" }, [
      h("h1", {}, "Crypto Dashboard"),
      loadError
        ? h("p", { class: "error" }, "No se pudieron cargar los perfiles.")
        : null,
      users.length > 0 ? h("h2", {}, "Elegí tu perfil") : null,
      users.length > 0 ? usersList : null,
      h("h2", {}, "Crear un perfil nuevo"),
      h("div", { class: "create-profile" }, [nameInput, createButton]),
      createError,
    ])
  );
}

// ---------- dashboard ----------

async function renderDashboard() {
  app.replaceChildren(h("p", { class: "loading" }, "Cargando..."));
  try {
    coins = await api.listUserCoins(currentUser.id);
  } catch (err) {
    dashboardError = "No se pudo cargar tu lista de monedas.";
    coins = [];
  }

  if (coins.length > 0) {
    await loadPrices();
  } else {
    prices = {};
  }

  renderDashboardView();
}

async function loadPrices() {
  try {
    const ids = coins.map((c) => c.coin_id);
    prices = await api.fetchPrices(ids);
    dashboardError = null;
  } catch {
    dashboardError =
      "No se pudieron actualizar los precios. Mostrando los últimos datos disponibles.";
    // keep previous `prices` as-is (last valid data)
  }
}

function switchProfile() {
  clearActiveUser();
  currentUser = null;
  coins = [];
  prices = {};
  dashboardError = null;
  boot();
}

function renderDashboardView() {
  const favorites = coins.filter((c) => c.is_favorite);
  const others = coins.filter((c) => !c.is_favorite);

  const header = h("header", { class: "dashboard-header" }, [
    h("h1", {}, "Crypto Dashboard"),
    h("div", { class: "header-actions" }, [
      h("span", { class: "user-name" }, `Perfil: ${currentUser.name}`),
      h(
        "button",
        { class: "secondary", onclick: switchProfile },
        "Cambiar perfil"
      ),
    ]),
  ]);

  const searchSection = renderSearchSection();

  const errorBanner = dashboardError
    ? h("p", { class: "error" }, dashboardError)
    : null;

  const refreshButton = h(
    "button",
    {
      onclick: async () => {
        if (coins.length === 0) return;
        refreshButton.disabled = true;
        refreshButton.textContent = "Actualizando...";
        await loadPrices();
        renderDashboardView();
      },
    },
    "Actualizar"
  );

  const listSection =
    coins.length === 0
      ? h(
          "p",
          { class: "empty-state" },
          "Todavía no agregaste ninguna moneda. Buscá una arriba para empezar."
        )
      : h("div", { class: "coin-groups" }, [
          favorites.length > 0
            ? h("section", {}, [
                h("h2", {}, "Favoritas"),
                renderCoinGroup(favorites, "favorites"),
              ])
            : null,
          others.length > 0
            ? h("section", {}, [
                h("h2", {}, favorites.length > 0 ? "Otras" : "Monedas"),
                renderCoinGroup(others, "others"),
              ])
            : null,
        ]);

  app.replaceChildren(
    h("div", { class: "dashboard" }, [
      header,
      searchSection,
      h("div", { class: "toolbar" }, [refreshButton]),
      errorBanner,
      listSection,
    ])
  );
}

// ---------- search (6.1 - 6.4) ----------

function renderSearchSection() {
  const input = h("input", {
    type: "text",
    placeholder: "Buscar moneda (nombre o símbolo)...",
    value: searchQuery,
    oninput: (e) => {
      searchQuery = e.target.value;
      clearTimeout(searchTimer);
      searchTimer = setTimeout(runSearch, 300);
    },
  });

  const resultsList = h(
    "ul",
    { class: "search-results" },
    searchQuery.trim() === ""
      ? []
      : searchResults.length === 0 && !searchError
      ? [h("li", { class: "empty-state" }, "Sin resultados.")]
      : searchResults.map((coin) =>
          h("li", {}, [
            h("span", {}, `${coin.name} (${coin.symbol?.toUpperCase()})`),
            h(
              "button",
              {
                onclick: async () => {
                  await addCoin(coin.id);
                },
              },
              coins.some((c) => c.coin_id === coin.id) ? "Agregada" : "Agregar"
            ),
          ])
        )
  );

  return h("section", { class: "search-section" }, [
    h("h2", {}, "Buscar y agregar monedas"),
    input,
    searchError ? h("p", { class: "error" }, searchError) : null,
    resultsList,
  ]);
}

async function runSearch() {
  const query = searchQuery.trim();
  if (!query) {
    searchResults = [];
    searchError = null;
    renderDashboardView();
    return;
  }
  try {
    searchResults = await api.searchCoins(query);
    searchError = null;
  } catch {
    searchResults = [];
    searchError = "No se pudo completar la búsqueda. Probá de nuevo.";
  }
  renderDashboardView();
}

async function addCoin(coinId) {
  if (coins.some((c) => c.coin_id === coinId)) return;
  try {
    await api.addUserCoin(currentUser.id, coinId);
    coins = await api.listUserCoins(currentUser.id);
    await loadPrices();
  } catch {
    dashboardError = "No se pudo agregar la moneda.";
  }
  renderDashboardView();
}

// ---------- coin list, favorites, drag & drop (7.1 - 7.5) ----------

function renderCoinGroup(groupCoins, groupName) {
  const list = h("ul", { class: "coin-list" });

  for (const coin of groupCoins) {
    const priceInfo = prices[coin.coin_id];
    const price = priceInfo?.usd;
    const change = priceInfo?.usd_24h_change;

    const priceEl =
      price === undefined
        ? h("span", { class: "coin-price no-data" }, "sin datos")
        : h("span", { class: "coin-price" }, `$${price.toLocaleString()}`);

    const changeEl =
      change === undefined
        ? null
        : h(
            "span",
            { class: change >= 0 ? "coin-change positive" : "coin-change negative" },
            `${change >= 0 ? "+" : ""}${change.toFixed(2)}%`
          );

    const favoriteButton = h(
      "button",
      {
        class: "icon-button",
        title: coin.is_favorite ? "Quitar de favoritas" : "Marcar favorita",
        onclick: async () => {
          try {
            await api.setFavorite(currentUser.id, coin.coin_id, !coin.is_favorite);
            coins = await api.listUserCoins(currentUser.id);
          } catch {
            dashboardError = "No se pudo actualizar la moneda favorita.";
          }
          renderDashboardView();
        },
      },
      coin.is_favorite ? "★" : "☆"
    );

    const removeButton = h(
      "button",
      {
        class: "icon-button",
        title: "Quitar moneda",
        onclick: async () => {
          try {
            await api.removeUserCoin(currentUser.id, coin.coin_id);
            coins = await api.listUserCoins(currentUser.id);
            if (coins.length > 0) {
              await loadPrices();
            } else {
              prices = {};
            }
          } catch {
            dashboardError = "No se pudo quitar la moneda.";
          }
          renderDashboardView();
        },
      },
      "✕"
    );

    const item = h(
      "li",
      {
        class: "coin-item",
        draggable: true,
        ondragstart: (e) => {
          dragState = { coinId: coin.coin_id, group: groupName };
          e.dataTransfer.effectAllowed = "move";
        },
        ondragover: (e) => {
          if (dragState?.group !== groupName) return;
          e.preventDefault();
        },
        ondrop: async (e) => {
          e.preventDefault();
          if (!dragState || dragState.group !== groupName) return;
          await reorderWithinGroup(groupCoins, dragState.coinId, coin.coin_id);
          dragState = null;
        },
      },
      [
        h("span", { class: "drag-handle" }, "⋮⋮"),
        h("span", { class: "coin-id" }, coin.coin_id),
        priceEl,
        changeEl,
        favoriteButton,
        removeButton,
      ]
    );

    list.append(item);
  }

  return list;
}

async function reorderWithinGroup(groupCoins, draggedCoinId, targetCoinId) {
  if (draggedCoinId === targetCoinId) return;
  const ids = groupCoins.map((c) => c.coin_id);
  const fromIndex = ids.indexOf(draggedCoinId);
  const toIndex = ids.indexOf(targetCoinId);
  if (fromIndex === -1 || toIndex === -1) return;

  ids.splice(fromIndex, 1);
  ids.splice(toIndex, 0, draggedCoinId);

  try {
    await api.reorderUserCoins(currentUser.id, ids);
    coins = await api.listUserCoins(currentUser.id);
  } catch {
    dashboardError = "No se pudo guardar el nuevo orden.";
  }
  renderDashboardView();
}

boot();
