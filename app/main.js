// Friday Radar main: filter state, sorting, list rendering and hash routing.
// State lives in the URL query string so a filtered view is a real address
// (and so a screenshot of a filtered view shows a real filtered state).

import { DEALS, STORES, CATEGORIES, CHECKED_AT, CHECKED_NOTE } from "./data.js";
import { discountPct, savingDollars, dealCard, dealDetail, escapeHtml } from "./views.js";

const app = document.getElementById("app");
const countEl = document.getElementById("count");
const searchEl = document.getElementById("search");
const sortEl = document.getElementById("sort");
const storeEl = document.getElementById("store");
const catsEl = document.getElementById("cats");
const statsEl = document.getElementById("stats");

function readState() {
  const params = new URLSearchParams(window.location.search);
  return {
    q: (params.get("q") || "").trim(),
    sort: params.get("sort") || "discount",
    store: params.get("store") || "",
    band: Number(params.get("discount") || 0),
    cat: params.get("cat") || "",
  };
}

function writeState(state) {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.sort !== "discount") params.set("sort", state.sort);
  if (state.store) params.set("store", state.store);
  if (state.band) params.set("discount", String(state.band));
  if (state.cat) params.set("cat", state.cat);
  const query = params.toString();
  const hash = window.location.hash;
  history.replaceState(null, "", window.location.pathname + (query ? "?" + query : "") + hash);
}

function sortDeals(list, sort) {
  const copy = list.slice();
  if (sort === "discount") {
    copy.sort((a, b) => discountPct(b) - discountPct(a) || savingDollars(b) - savingDollars(a));
  } else if (sort === "saving") {
    copy.sort((a, b) => savingDollars(b) - savingDollars(a));
  } else if (sort === "price-asc") {
    copy.sort((a, b) => a.sale - b.sale);
  } else if (sort === "price-desc") {
    copy.sort((a, b) => b.sale - a.sale);
  } else if (sort === "name") {
    copy.sort((a, b) => a.name.localeCompare(b.name));
  }
  return copy;
}

function applyFilters(state) {
  const q = state.q.toLowerCase();
  return DEALS.filter((deal) => {
    if (state.band && discountPct(deal) < state.band) return false;
    if (state.cat && deal.category !== state.cat) return false;
    if (state.store && deal.store !== state.store) return false;
    if (q) {
      const hay = (deal.name + " " + deal.store + " " + deal.category).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function renderStats() {
  const maxPct = Math.max.apply(null, DEALS.map(discountPct));
  const totalSaving = DEALS.reduce((sum, d) => sum + savingDollars(d), 0);
  const storeCount = new Set(DEALS.map((d) => d.store)).size;
  const catCount = new Set(DEALS.map((d) => d.category)).size;
  statsEl.innerHTML =
    "<span class='stat'><b>" +
    DEALS.length +
    "</b> deals checked</span>" +
    "<span class='stat'><b>" +
    storeCount +
    "</b> stores</span>" +
    "<span class='stat'><b>" +
    catCount +
    "</b> categories</span>" +
    "<span class='stat'>up to <b>-" +
    maxPct +
    "%</b></span>" +
    "<span class='stat'><b>$" +
    Math.round(totalSaving).toLocaleString("en-US") +
    "</b> total savings</span>";
}

function renderToolbar(state) {
  searchEl.value = state.q;
  sortEl.value = state.sort;
  storeEl.value = state.store;
  document.querySelectorAll(".chip[data-band]").forEach((chip) => {
    chip.classList.toggle("active", Number(chip.dataset.band) === state.band);
  });
  document.querySelectorAll(".chip[data-cat]").forEach((chip) => {
    chip.classList.toggle("active", chip.dataset.cat === state.cat);
  });
}

function renderList(state) {
  const filtered = sortDeals(applyFilters(state), state.sort);
  const shown = filtered.length;
  countEl.textContent =
    shown +
    " of " +
    DEALS.length +
    " deals" +
    (state.band ? " · " + state.band + "%+ off" : "") +
    (state.cat ? " · " + state.cat : "") +
    (state.store ? " · " + state.store : "") +
    (state.q ? ' · matching "' + state.q + '"' : "") +
    " · " +
    CHECKED_NOTE;
  if (shown === 0) {
    app.innerHTML = '<p class="empty">No deals match those filters. Loosen the discount band or clear the search.</p>';
    return;
  }
  app.innerHTML =
    '<div class="grid">' + filtered.map((d) => dealCard(d, CHECKED_AT)).join("") + "</div>";
}

function renderRoute() {
  const state = readState();
  const hash = window.location.hash;
  const match = hash.match(/^#\/deal\/([\w-]+)$/);
  if (match) {
    const deal = DEALS.find((d) => d.id === match[1]);
    if (deal) {
      countEl.textContent = "";
      app.innerHTML = dealDetail(deal, CHECKED_AT);
      window.scrollTo(0, 0);
      return;
    }
  }
  renderToolbar(state);
  renderList(state);
}

function buildStoreOptions() {
  STORES.forEach((store) => {
    const opt = document.createElement("option");
    opt.value = store;
    opt.textContent = store;
    storeEl.appendChild(opt);
  });
}

function buildCategoryChips() {
  const all = document.createElement("button");
  all.type = "button";
  all.className = "chip";
  all.dataset.cat = "";
  all.textContent = "All categories";
  catsEl.appendChild(all);
  CATEGORIES.forEach((cat) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip";
    chip.dataset.cat = cat;
    chip.textContent = cat;
    catsEl.appendChild(chip);
  });
}

function bindEvents() {
  searchEl.addEventListener("input", () => {
    const state = readState();
    state.q = searchEl.value.trim();
    writeState(state);
    renderList(state);
  });
  sortEl.addEventListener("change", () => {
    const state = readState();
    state.sort = sortEl.value;
    writeState(state);
    renderList(state);
  });
  storeEl.addEventListener("change", () => {
    const state = readState();
    state.store = storeEl.value;
    writeState(state);
    renderList(state);
  });
  document.querySelectorAll(".chip[data-band]").forEach((chip) => {
    chip.addEventListener("click", () => {
      const state = readState();
      state.band = Number(chip.dataset.band);
      writeState(state);
      renderToolbar(state);
      renderList(state);
    });
  });
  catsEl.addEventListener("click", (event) => {
    const chip = event.target.closest(".chip[data-cat]");
    if (!chip) return;
    const state = readState();
    state.cat = chip.dataset.cat;
    writeState(state);
    renderToolbar(state);
    renderList(state);
  });
  window.addEventListener("hashchange", renderRoute);
}

buildStoreOptions();
buildCategoryChips();
renderStats();
bindEvents();
renderRoute();
