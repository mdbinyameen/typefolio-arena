"use strict";
const TYPES = {
  grass: ["#72b656", "#315e38", "#d6f6b8", "#244a26", "✳"],
  poison: ["#b77ac4", "#5b3769", "#ecdaf3", "#633b70", "✣"],
  fire: ["#e9863f", "#9a422e", "#ffe0b6", "#74381c", "▲"],
  water: ["#5298ce", "#24577e", "#cce9ff", "#275579", "≈"],
  bug: ["#8fba4e", "#506d28", "#e4efbc", "#485d20", "✦"],
  flying: ["#94a6ce", "#52648a", "#e3e9fb", "#47577b", "⌁"],
  normal: ["#a4ae9b", "#5d6d5d", "#e2e9db", "#415742", "○"],
  electric: ["#e2b93b", "#81631a", "#ffed9c", "#4d3e05", "ϟ"],
  ground: ["#c2a05f", "#7c582c", "#f4e3b6", "#654820", "◭"],
  fairy: ["#db91b9", "#a25582", "#f7d9e9", "#86365f", "❋"],
  fighting: ["#c16a54", "#743c32", "#ffd9cf", "#7d352a", "◆"],
  psychic: ["#d16e9c", "#8b3968", "#ffdaeb", "#90365b", "◎"],
  rock: ["#b4a06e", "#736641", "#e9dfbe", "#64532d", "⬡"],
  steel: ["#829da4", "#455e67", "#dce9ee", "#3d555e", "▦"],
  ice: ["#79c7d2", "#3f7e8b", "#ddf6fc", "#225e6b", "❄"],
  ghost: ["#887ebf", "#514773", "#e8e0fd", "#544575", "◐"],
  dragon: ["#7377c8", "#423f86", "#e1e2fd", "#413d86", "◇"],
  dark: ["#7a7884", "#3d414b", "#dfdce5", "#48434e", "◒"],
};
const STATS = ["HP", "Attack", "Defense", "Sp. Attack", "Sp. Defense", "Speed"],
  GENERATIONS = [0, 151, 251, 386, 493, 649, 721, 809, 905, 1025];
const TYPE_EFFECT = {
  normal: { half: ["rock", "steel"], zero: ["ghost"] },
  fire: {
    double: ["grass", "ice", "bug", "steel"],
    half: ["fire", "water", "rock", "dragon"],
  },
  water: {
    double: ["fire", "ground", "rock"],
    half: ["water", "grass", "dragon"],
  },
  electric: {
    double: ["water", "flying"],
    half: ["electric", "grass", "dragon"],
    zero: ["ground"],
  },
  grass: {
    double: ["water", "ground", "rock"],
    half: ["fire", "grass", "poison", "flying", "bug", "dragon", "steel"],
  },
  ice: {
    double: ["grass", "ground", "flying", "dragon"],
    half: ["fire", "water", "ice", "steel"],
  },
  fighting: {
    double: ["normal", "ice", "rock", "dark", "steel"],
    half: ["poison", "flying", "psychic", "bug", "fairy"],
    zero: ["ghost"],
  },
  poison: {
    double: ["grass", "fairy"],
    half: ["poison", "ground", "rock", "ghost"],
    zero: ["steel"],
  },
  ground: {
    double: ["fire", "electric", "poison", "rock", "steel"],
    half: ["grass", "bug"],
    zero: ["flying"],
  },
  flying: {
    double: ["grass", "fighting", "bug"],
    half: ["electric", "rock", "steel"],
  },
  psychic: {
    double: ["fighting", "poison"],
    half: ["psychic", "steel"],
    zero: ["dark"],
  },
  bug: {
    double: ["grass", "psychic", "dark"],
    half: ["fire", "fighting", "poison", "flying", "ghost", "steel", "fairy"],
  },
  rock: {
    double: ["fire", "ice", "flying", "bug"],
    half: ["fighting", "ground", "steel"],
  },
  ghost: { double: ["psychic", "ghost"], half: ["dark"], zero: ["normal"] },
  dragon: { double: ["dragon"], half: ["steel"], zero: ["fairy"] },
  dark: { double: ["psychic", "ghost"], half: ["fighting", "dark", "fairy"] },
  steel: {
    double: ["ice", "rock", "fairy"],
    half: ["fire", "water", "electric", "steel"],
  },
  fairy: {
    double: ["fighting", "dragon", "dark"],
    half: ["fire", "poison", "steel"],
  },
};
const get = (id) => document.getElementById(id),
  esc = (v) =>
    String(v ?? "").replace(
      /[&<>"']/g,
      (s) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[s],
    ),
  cap = (v) =>
    String(v ?? "")
      .replace(/-/g, " ")
      .replace(/^./, (c) => c.toUpperCase()),
  pretty = (v) =>
    String(v ?? "")
      .replace(/^(.)|-(.)/g, (_, a, b) => " " + (a || b).toUpperCase())
      .trim();
const num = (id) => "#" + String(id).padStart(4, "0"),
  gen = (id) => GENERATIONS.findIndex((n) => id <= n),
  total = (p) => p.stats.reduce((a, b) => a + b, 0);
const byId = new Map(POKEMON.map((p) => [p.id, p])),
  typeNames = Object.keys(TYPES);
function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem("typefolio." + key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function save(key, val) {
  try {
    localStorage.setItem("typefolio." + key, JSON.stringify(val));
  } catch {}
}
function applyTheme(dark) {
  const theme = dark ? "dark" : "light";
  document.documentElement.dataset.theme = theme;
  const button = get("theme");
  button.setAttribute("aria-pressed", String(dark));
  button.title = dark ? "Use light theme" : "Use dark theme";
  button.innerHTML = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">${dark ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>' : '<path d="M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z"/>'}</svg><span>${dark ? "Light" : "Dark"}</span>`;
  document.querySelector('meta[name="theme-color"]').content = dark
    ? "#1b1918"
    : "#f6f1e6";
}
applyTheme(load("theme", "light") === "dark");
get("theme").onclick = () => {
  const dark = document.documentElement.dataset.theme !== "dark";
  applyTheme(dark);
  save("theme", dark ? "dark" : "light");
};
let collected = new Set(load("collected", []).filter((id) => byId.has(id))),
  favorites = new Set(load("favorites", []).filter((id) => byId.has(id)));
let current = byId.has(load("current", 1)) ? load("current", 1) : 1,
  page = "deck",
  filter = { query: "", type: "all", gen: "all" },
  pageLimit = 60,
  collectionTab = "collected",
  deckIds = POKEMON.map((p) => p.id),
  animation = "",
  toastTimer;
let profileToken = 0;
const cache = new Map();
function rand(list) {
  return list[Math.floor(Math.random() * list.length)];
}
function shuffle(list) {
  return list
    .map((v) => [Math.random(), v])
    .sort((a, b) => a[0] - b[0])
    .map((a) => a[1]);
}
function toast(message) {
  const t = get("toast");
  t.textContent = message;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}
function typeChip(type) {
  let c = TYPES[type] || TYPES.normal;
  return (
    '<span class="type" style="--tc:' +
    c[2] +
    ";--tf:" +
    c[3] +
    '"><span>' +
    c[4] +
    "</span>" +
    esc(type) +
    "</span>"
  );
}
function typeRow(p) {
  return '<div class="type-row">' + p.types.map(typeChip).join("") + "</div>";
}
function go(id, opts = {}) {
  if (!byId.has(id)) return;
  current = id;
  save("current", id);
  if (!deckIds.includes(id) || opts.reset) deckIds = POKEMON.map((p) => p.id);
  animation = opts.animation || "";
  switchPage("deck");
}
function switchPage(next) {
  if (next !== "deck" && get("sheet").open) get("sheet").close();
  get("main").dataset.page = next;
  page = next;
  document.querySelectorAll(".bottom-nav button").forEach((b) => {
    b.classList.toggle("active", b.dataset.page === next);
    if (b.dataset.page === next) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  });
  render();
  window.scrollTo(0, 0);
}
function persistCollection() {
  save("stars." + profileKey(), [...favorites]);
}
function toggleCollect(id) {
  route(collected.has(id) ? "mine" : "play");
  if (!collected.has(id)) panel("shop");
}
function toggleFavorite(id) {
  if (favorites.has(id)) {
    favorites.delete(id);
    toast("Removed from favourites");
  } else {
    favorites.add(id);
    toast("Added to favourites");
  }
  persistCollection();
  if (page === "deck") renderDeck();
  else if (page === "collection") renderCollection();
  updateSheetButtons(id);
}
function updateSheetButtons(id) {
  const btn = get("sheetCollect");
  if (btn && +btn.dataset.id === id)
    btn.textContent = collected.has(id) ? "✓ My index" : "Card shop";
  const fav = get("sheetFavorite");
  if (fav && +fav.dataset.id === id)
    fav.textContent = favorites.has(id)
      ? "♥ Saved to favourites"
      : "♡ Add to favourites";
}
function summary(p) {
  const top = p.stats.indexOf(Math.max(...p.stats)),
    typing = p.types.map(cap).join(" / ");
  return (
    typing +
    " Pokémon from Generation " +
    gen(p.id) +
    ". Its highest base stat is " +
    STATS[top].toLowerCase() +
    " (" +
    p.stats[top] +
    "), with a base stat total of " +
    total(p) +
    "."
  );
}
function navigateDeck(step) {
  const i = deckIds.indexOf(current),
    target = deckIds[i + step];
  if (target) go(target, { animation: step > 0 ? "in-next" : "in-prev" });
  else toast(step > 0 ? "End of this deck" : "Start of this deck");
}
function randomDeck() {
  go(rand(deckIds), { animation: "in-next" });
}
const wide = () =>
  typeof matchMedia !== "undefined" && matchMedia("(min-width: 600px)").matches;
function picture(p, small = false) {
  const src =
    "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/";
  return (
    '<img draggable="false" class="' +
    (small ? "thumb" : "portrait") +
    '" alt="' +
    esc(p.name) +
    '" ' +
    (small ? 'loading="lazy" ' : "") +
    'src="' +
    src +
    (small ? "" : "other/official-artwork/") +
    p.id +
    '.png">'
  );
}
function renderDeck() {
  const p = byId.get(current),
    c = TYPES[p.types[0]],
    i = deckIds.indexOf(current);
  get("main").innerHTML =
    `<article id="swipeCard" class="field ${animation}" style="--tone:${c[0]};--deep:${c[1]};--tint:${c[2]}">
 <section class="vista"><div class="sun"></div><div class="hills"></div><div class="hill2"></div>
 <div class="stamp">${num(p.id)}</div>
 <button class="heart" aria-label="Toggle favourite" data-action="favorite" data-id="${p.id}" aria-pressed="${favorites.has(p.id)}">${favorites.has(p.id) ? "♥" : "♡"}</button>
 ${picture(p)}</section>
 <section class="bio"><div class="region">GEN ${gen(p.id)} &nbsp; / &nbsp; ${["", "Kanto", "Johto", "Hoenn", "Sinnoh", "Unova", "Kalos", "Alola", "Galar & Hisui", "Paldea"][gen(p.id)]}</div>
 <h1>${esc(p.name)}</h1>${typeRow(p)}
 <p class="overview">${esc(summary(p))}</p>
 <div class="tools"><button data-action="collect" data-id="${p.id}">${collected.has(p.id) ? "✓ In my index" : "Card shop"}</button><button data-action="detail" data-id="${p.id}">Full profile</button><button data-action="playHere">Arena</button></div>
 <div class="pager"><button aria-label="Previous card" data-action="prev" ${i === 0 ? "disabled" : ""}>↑</button><span>${i + 1} / ${deckIds.length.toLocaleString()} · Swipe up for next</span><button aria-label="Next card" data-action="next" ${i === deckIds.length - 1 ? "disabled" : ""}>↓</button></div>
 </section></article>`;
  animation = "";
  let start;
  const card = get("swipeCard");
  card.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button") || !e.isPrimary) return;
    start = e;
    card.setPointerCapture(e.pointerId);
  });
  card.addEventListener("pointercancel", () => (start = null));
  card.addEventListener("pointerup", (e) => {
    if (!start) return;
    let x = e.clientX - start.clientX,
      y = e.clientY - start.clientY;
    start = null;
    if (Math.max(Math.abs(x), Math.abs(y)) < 40) return;
    if (Math.abs(x) > Math.abs(y)) x > 0 ? showMenu() : profileView();
    else navigateDeck(y < 0 ? 1 : -1);
  });
  if (
    wide() &&
    (!get("sheet").open || get("sheet").dataset.id !== String(current))
  )
    openProfile(current);
}
function profileView() {
  if (wide()) {
    get("sheet").scrollTop = 0;
    get("sheet").focus();
  } else openProfile(current);
}
function showMenu() {
  get("drawer").showModal();
}
function route(key) {
  if (get("drawer").open) get("drawer").close();
  if (key === "random") {
    deckIds = POKEMON.map((p) => p.id);
    randomDeck();
    return;
  }
  if (key === "mine" || key === "fav") {
    collectionTab = key === "mine" ? "collected" : "favorites";
    switchPage("collection");
    return;
  }
  if (key === "index") {
    filter = { query: "", type: "all", gen: "all" };
    pageLimit = 60;
  }
  if (key === "deck") deckIds = POKEMON.map((p) => p.id);
  if (key === "play") screen = "";
  switchPage(key);
}
function matchIndex(p) {
  let q = filter.query.trim().toLowerCase().replace(/^#/, ""),
    n = q.replace(/^0+/, "");
  return (
    (!q || p.name.toLowerCase().includes(q) || String(p.id) === n) &&
    (filter.type === "all" || p.types.includes(filter.type)) &&
    (filter.gen === "all" || gen(p.id) === +filter.gen)
  );
}
function miniCard(p) {
  const c = TYPES[p.types[0]] || TYPES.normal;
  return (
    '<button class="index-card ' +
    (player.cards[p.id] || "") +
    '" style="--ic:' +
    c[0] +
    '" data-action="open-card" data-id="' +
    p.id +
    '"><div class="card-no">' +
    num(p.id) +
    '<span class="card-status">' +
    (collected.has(p.id)
      ? player.cards[p.id]
      : favorites.has(p.id)
        ? "♥"
        : "") +
    "</span></div>" +
    picture(p, true) +
    '<div class="card-label">' +
    esc(p.name) +
    '</div><div class="small-types">' +
    p.types.join(" · ") +
    "</div></button>"
  );
}
function renderIndex() {
  get("main").innerHTML =
    '<h1 class="page-title">National index</h1><p class="subtext">Search all ' +
    POKEMON.length.toLocaleString() +
    ' Pokémon and open any card.</p><input class="input" id="search" type="search" aria-label="Search Pokémon" placeholder="Search name or Pokédex number" value="' +
    esc(filter.query) +
    '"><div class="filters"><select class="select" id="typeFilter" aria-label="Filter by type"><option value="all">All types</option>' +
    typeNames
      .slice()
      .sort()
      .map(
        (t) =>
          '<option value="' +
          t +
          '" ' +
          (filter.type === t ? "selected" : "") +
          ">" +
          cap(t) +
          "</option>",
      )
      .join("") +
    '</select><select class="select" id="genFilter" aria-label="Filter by generation"><option value="all">All generations</option>' +
    Array.from(
      { length: 9 },
      (_, i) =>
        '<option value="' +
        (i + 1) +
        '" ' +
        (filter.gen === String(i + 1) ? "selected" : "") +
        ">Generation " +
        (i + 1) +
        "</option>",
    ).join("") +
    '</select></div><div id="indexResults"></div>';
  get("search").addEventListener("input", (e) => {
    filter.query = e.target.value;
    pageLimit = 60;
    renderIndexResults();
  });
  get("typeFilter").addEventListener("change", (e) => {
    filter.type = e.target.value;
    pageLimit = 60;
    renderIndexResults();
  });
  get("genFilter").addEventListener("change", (e) => {
    filter.gen = e.target.value;
    pageLimit = 60;
    renderIndexResults();
  });
  renderIndexResults();
}
function renderIndexResults() {
  const matches = POKEMON.filter(matchIndex),
    out = get("indexResults");
  out.innerHTML =
    '<div class="filter-summary">' +
    matches.length.toLocaleString() +
    " matching cards</div>" +
    (matches.length
      ? '<div class="index-grid">' +
        matches.slice(0, pageLimit).map(miniCard).join("") +
        "</div>" +
        (matches.length > pageLimit
          ? '<button class="secondary load-more" data-action="load-more">Show next ' +
            Math.min(60, matches.length - pageLimit) +
            " cards</button>"
          : "")
      : '<div class="notice"><strong>No cards found</strong>Try another name, number, or filter.</div>');
}
function renderCollection() {
  const list = POKEMON.filter((p) =>
    (collectionTab === "collected" ? collected : favorites).has(p.id),
  );
  get("main").innerHTML =
    '<h1 class="page-title">My index</h1><p class="subtext">' +
    esc(player.name) +
    " · " +
    (token ? "Online" : "Offline") +
    ' collection</p><div class="profile-progress"><span class="muted">National deck completion</span><h2>' +
    collected.size +
    ' <span style="font-size:20px;letter-spacing:0;color:#a8c5a3">/ ' +
    POKEMON.length +
    '</span></h2><span class="muted">' +
    ((collected.size / POKEMON.length) * 100).toFixed(1) +
    '% collected</span><div class="progress-track"><i style="width:' +
    (collected.size / POKEMON.length) * 100 +
    '%"></i></div></div><div class="collection-tabs"><button class="tab-btn ' +
    (collectionTab === "collected" ? "active" : "") +
    '" data-action="collection-tab" data-tab="collected">Collected (' +
    collected.size +
    ')</button><button class="tab-btn ' +
    (collectionTab === "favorites" ? "active" : "") +
    '" data-action="collection-tab" data-tab="favorites">Favourites (' +
    favorites.size +
    ")</button></div>" +
    (list.length
      ? '<div class="index-grid">' + list.map(miniCard).join("") + "</div>"
      : '<div class="notice"><strong>' +
        (collectionTab === "collected"
          ? "Your album is empty"
          : "No favourites yet") +
        "</strong>" +
        (collectionTab === "collected"
          ? "Open mystery packs in the Arena."
          : "Tap the heart on a card to save it here.") +
        '<button class="primary" style="width:100%;margin-top:14px" data-action="deck">Explore deck</button></div>');
}
function effectiveness(attack, defenders) {
  const e = TYPE_EFFECT[attack] || {};
  return defenders.reduce(
    (m, d) =>
      m *
      ((e.zero || []).includes(d)
        ? 0
        : (e.double || []).includes(d)
          ? 2
          : (e.half || []).includes(d)
            ? 0.5
            : 1),
    1,
  );
}
function matchups(types) {
  let groups = {};
  for (const a of typeNames) {
    let n = effectiveness(a, types);
    if (n !== 1) (groups[n] ??= []).push(a);
  }
  return groups;
}
function fact(label, value) {
  return (
    '<div class="fact"><small>' +
    esc(label) +
    "</small><strong>" +
    esc(value ?? "Unknown") +
    "</strong></div>"
  );
}
function statRows(stats) {
  return (
    '<div class="sheet-section"><h3>Base stats · ' +
    stats.reduce((a, b) => a + b, 0) +
    "</h3>" +
    stats
      .map(
        (s, i) =>
          '<div class="stat-line"><span>' +
          STATS[i] +
          '</span><div class="stat-bar"><i style="width:' +
          Math.min((s / 255) * 100, 100) +
          '%"></i></div><strong>' +
          s +
          "</strong></div>",
      )
      .join("") +
    "</div>"
  );
}
function matchupRows(types) {
  let g = matchups(types);
  return (
    '<div class="sheet-section"><h3>Defensive type matchups</h3>' +
    [4, 2, 0.5, 0.25, 0]
      .filter((n) => g[n])
      .map(
        (n) =>
          '<div style="margin-bottom:12px"><p class="muted" style="font-size:13px;margin:0 0 6px">' +
          (n === 0
            ? "Immune"
            : n > 1
              ? "Weakness " + n + "×"
              : "Resistance " + n + "×") +
          '</p><div class="type-row">' +
          g[n].map(typeChip).join("") +
          "</div></div>",
      )
      .join("") +
    '<p class="muted" style="font-size:12px">Standard type chart, without ability or battle-specific modifiers.</p></div>'
  );
}
function openProfile(id) {
  const p = byId.get(id);
  if (!p) return;
  const theme = TYPES[p.types[0]];
  get("sheet").style.cssText =
    "--shade:" +
    theme[1] +
    ";--light:" +
    theme[2] +
    ";--hue:" +
    theme[0] +
    ";--second:" +
    TYPES[p.types.at(-1)][1];
  const token = ++profileToken;
  get("sheetContent").innerHTML =
    '<div class="sheet-body" id="profileBody"><div class="sheet-kicker">' +
    num(id) +
    " · Generation " +
    gen(id) +
    '</div><h2 class="sheet-title">' +
    esc(p.name) +
    "</h2>" +
    typeRow(p) +
    '<p class="summary" style="color:var(--muted);margin-top:10px">' +
    esc(summary(p)) +
    '</p><div class="card-actions" style="margin-top:15px"><button class="tab-btn" id="sheetFavorite" data-action="favorite" data-id="' +
    id +
    '">' +
    (favorites.has(id) ? "♥ Saved to favourites" : "♡ Add to favourites") +
    '</button><button class="tab-btn active" id="sheetCollect" data-action="collect" data-id="' +
    id +
    '">' +
    (collected.has(id) ? "✓ My index" : "Card shop") +
    '</button></div><div id="profileStats">' +
    statRows(p.stats) +
    matchupRows(p.types) +
    '</div><div id="onlineProfile" class="detail-status">Loading extended profile…</div><div class="sources">Offline index and base stats: <a href="https://pokemondb.net/pokedex/all" target="_blank" rel="noopener">Pokémon Database</a>. Extended information: <a href="https://pokeapi.co/" target="_blank" rel="noopener">PokéAPI</a>. This is an unofficial informational companion; reference artwork via PokéAPI. Pokémon belongs to its respective owners.</div></div>';
  const sheet = get("sheet");
  sheet.dataset.id = String(id);
  if (!sheet.open) {
    if (wide()) sheet.show();
    else sheet.showModal();
  }
  get("sheet").scrollTop = 0;
  loadProfile(id, token);
}
async function request(url) {
  if (!/^https:\/\/pokeapi\.co\/api\/v2\//.test(url))
    throw Error("Unexpected data source");
  if (cache.has(url)) return cache.get(url);
  if (cache.size > 80) cache.delete(cache.keys().next().value);
  const ac = new AbortController(),
    timer = setTimeout(() => ac.abort(), 10000);
  try {
    const r = await fetch(url, { signal: ac.signal });
    if (!r.ok) throw Error("Network " + r.status);
    const data = await r.json();
    cache.set(url, data);
    return data;
  } finally {
    clearTimeout(timer);
  }
}
const API = "https://pokeapi.co/api/v2/";
async function loadProfile(id, token, variantUrl) {
  const p = byId.get(id);
  try {
    const species = await request(API + "pokemon-species/" + id + "/");
    const v =
      variantUrl ||
      species.varieties?.find((x) => x.is_default)?.pokemon.url ||
      API + "pokemon/" + id + "/";
    const [form, evo] = await Promise.all([
      request(v),
      species.evolution_chain
        ? request(species.evolution_chain.url).catch(() => null)
        : null,
    ]);
    if (token !== profileToken || !get("onlineProfile")) return;
    const types = form.types.map((t) => t.type.name),
      stats = form.stats.map((t) => t.base_stat);
    get("profileStats").innerHTML = statRows(stats) + matchupRows(types);
    const varieties = species.varieties || [],
      genus = species.genera?.find((x) => x.language.name === "en")?.genus,
      abilityList = form.abilities
        .map(
          (a) =>
            '<span class="data-chip">' +
            esc(pretty(a.ability.name)) +
            (a.is_hidden ? " (hidden)" : "") +
            "</span>",
        )
        .join("");
    const moves = form.moves.map((m) => m.move.name).sort(),
      gender =
        species.gender_rate === -1
          ? "Genderless"
          : typeof species.gender_rate === "number"
            ? Math.round((species.gender_rate / 8) * 100) + "% female"
            : "Unknown";
    function flatten(node, list = []) {
      if (!node) return list;
      const sid = Number(node.species.url.match(/(\d+)\/$/)?.[1]);
      if (byId.has(sid))
        list.push({
          id: sid,
          detail: node.evolution_details
            ?.map((x) =>
              [
                x.trigger?.name,
                x.min_level != null ? "Lv. " + x.min_level : "",
                x.item?.name,
                x.held_item?.name,
                x.min_happiness != null ? "Happiness " + x.min_happiness : "",
                x.time_of_day || "",
              ]
                .filter(Boolean)
                .map(cap)
                .join(" · "),
            )
            .filter(Boolean)
            .join(" / "),
        });
      for (const n of node.evolves_to || []) flatten(n, list);
      return list;
    }
    const nodes = evo ? flatten(evo.chain) : [];
    const facts = [
      fact("Category", genus || "Unknown"),
      fact("Height", form.height / 10 + " m"),
      fact("Weight", form.weight / 10 + " kg"),
      fact("Base experience", form.base_experience ?? "Unknown"),
      fact("Catch rate", species.capture_rate ?? "Unknown"),
      fact("Base happiness", species.base_happiness ?? "Unknown"),
      fact("Gender", gender),
      fact(
        "Egg groups",
        species.egg_groups?.map((x) => pretty(x.name)).join(", ") || "Unknown",
      ),
      fact("Growth rate", pretty(species.growth_rate?.name || "Unknown")),
      fact("Habitat", pretty(species.habitat?.name || "Unknown")),
      fact("Legendary", species.is_legendary ? "Yes" : "No"),
      fact("Mythical", species.is_mythical ? "Yes" : "No"),
    ];
    get("onlineProfile").className = "";
    get("onlineProfile").innerHTML =
      '<div class="sheet-section"><h3>Forms & varieties</h3>' +
      (varieties.length > 1
        ? '<select class="select" id="variantSelect" aria-label="Select Pokémon form">' +
          varieties
            .map(
              (x) =>
                '<option value="' +
                esc(x.pokemon.url) +
                '" ' +
                (x.pokemon.url === v ? "selected" : "") +
                ">" +
                esc(pretty(x.pokemon.name)) +
                "</option>",
            )
            .join("") +
          "</select>"
        : '<div class="muted" style="font-size:14px">Default form</div>') +
      typeRow({ types }) +
      '</div><div class="sheet-section"><h3>Species details</h3><div class="fact-grid">' +
      facts.join("") +
      '</div></div><div class="sheet-section"><h3>Abilities</h3><div class="chip-list">' +
      abilityList +
      '</div></div><div class="sheet-section"><h3>Evolution family</h3>' +
      (nodes.length
        ? '<div class="evolution-grid">' +
          nodes
            .map(
              (x) =>
                '<button data-action="evolution" data-id="' +
                x.id +
                '"><small>' +
                num(x.id) +
                "</small>" +
                esc(byId.get(x.id).name) +
                "</button>",
            )
            .join("") +
          '</div><div class="muted" style="font-size:12px;line-height:1.5;margin-top:8px">' +
          nodes
            .filter((x) => x.detail)
            .map((x) => esc(byId.get(x.id).name) + ": " + esc(x.detail))
            .join("<br>") +
          "</div>"
        : '<div class="muted">Evolution data unavailable.</div>') +
      '</div><div class="sheet-section"><h3>Move catalogue (' +
      moves.length +
      ')</h3><details class="details-list"><summary>Show moves across game versions</summary><div class="chip-list">' +
      moves
        .map((m) => '<span class="data-chip">' + esc(pretty(m)) + "</span>")
        .join("") +
      '</div></details></div><div class="sheet-section"><h3>Encounters</h3><button class="tab-btn" data-action="encounters" data-url="' +
      esc(form.location_area_encounters) +
      '" id="encountersButton">Load recorded locations</button><div id="encountersList" class="muted" style="font-size:13px;line-height:1.5;margin-top:10px"></div></div>';
    const vs = get("variantSelect");
    if (vs)
      vs.addEventListener("change", (e) => {
        const value = e.target.value;
        get("onlineProfile").innerHTML =
          '<div class="detail-status">Loading selected form…</div>';
        loadProfile(id, token, value);
      });
  } catch (e) {
    if (token !== profileToken || !get("onlineProfile")) return;
    get("onlineProfile").className = "detail-status";
    get("onlineProfile").innerHTML =
      'Expanded profile is offline or unavailable. Core types, stats and matchups remain available. <button data-action="retry-profile" data-id="' +
      id +
      '">Retry</button>';
  }
}
async function loadEncounters(url) {
  let target = get("encountersList");
  if (!target) return;
  target.textContent = "Loading encounter data…";
  try {
    let entries = await request(url);
    if (get("encountersList") !== target) return;
    target.textContent = entries.length
      ? entries
          .map(
            (e) =>
              pretty(e.location_area.name) +
              " (" +
              e.version_details.map((v) => pretty(v.version.name)).join(", ") +
              ")",
          )
          .join(" · ")
      : "No recorded wild encounters in this dataset.";
  } catch {
    target.textContent = "Encounter data unavailable. Please try again online.";
  }
}
function render() {
  if (page === "deck") renderDeck();
  else if (page === "index") renderIndex();
  else if (page === "collection") renderCollection();
  else renderPlay();
}
function action(e) {
  const b = e.target.closest("[data-action]");
  if (!b || b.disabled) return;
  const a = b.dataset.action,
    id = +b.dataset.id;
  switch (a) {
    case "deck":
      switchPage("deck");
      break;
    case "index":
      switchPage("index");
      break;
    case "next":
      navigateDeck(1);
      break;
    case "prev":
      navigateDeck(-1);
      break;
    case "playHere":
      route("play");
      break;
    case "detail":
      profileView();
      break;
    case "collect":
      toggleCollect(id);
      break;
    case "favorite":
      toggleFavorite(id);
      break;
    case "open-card":
      if (page === "index")
        deckIds = POKEMON.filter(
          (p) =>
            (filter.type === "all" || p.types.includes(filter.type)) &&
            (filter.gen === "all" || gen(p.id) === +filter.gen),
        ).map((p) => p.id);
      else if (page === "collection")
        deckIds = POKEMON.filter((p) =>
          (collectionTab === "collected" ? collected : favorites).has(p.id),
        ).map((p) => p.id);
      else deckIds = POKEMON.map((p) => p.id);
      go(id);
      break;
    case "load-more":
      pageLimit += 60;
      renderIndexResults();
      break;
    case "collection-tab":
      collectionTab = b.dataset.tab;
      renderCollection();
      break;
    case "retry-profile":
      openProfile(id);
      break;
    case "evolution":
      go(id, { reset: true });
      if (!wide()) openProfile(id);
      break;
    case "encounters":
      loadEncounters(b.dataset.url);
      break;
  }
}
document.addEventListener("click", action);
document
  .querySelectorAll(".bottom-nav button")
  .forEach((b) =>
    b.addEventListener("click", () => switchPage(b.dataset.page)),
  );
get("random").addEventListener("click", randomDeck);
get("home").addEventListener("click", () => route("play"));
get("closeSheet").addEventListener("click", () => get("sheet").close());
get("sheet").addEventListener("close", () => {
  if (!get("sheet").open) profileToken++;
});
get("sheet").addEventListener("click", (e) => {
  if (!wide() && e.target === get("sheet")) get("sheet").close();
});
document.addEventListener("keydown", (e) => {
  if (
    page !== "deck" ||
    get("drawer").open ||
    (!wide() && get("sheet").open) ||
    e.target.closest("button,input,select")
  )
    return;
  if (e.key === "ArrowDown" || e.key === "ArrowRight") {
    e.preventDefault();
    navigateDeck(1);
  } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
    e.preventDefault();
    navigateDeck(-1);
  }
});
get("menu").onclick = showMenu;
document.addEventListener(
  "touchstart",
  (e) => {
    const t = e.touches[0];
    if (!t || e.target.closest("#swipeCard")) {
      window.edgeStart = null;
      return;
    }
    window.edgeStart = [t.clientX, t.clientY];
  },
  { passive: true },
);
document.addEventListener(
  "touchend",
  (e) => {
    const t = e.changedTouches[0],
      a = window.edgeStart;
    if (!a || !t) return;
    window.edgeStart = null;
    const dx = t.clientX - a[0];
    if (Math.abs(dx) < 65 || Math.abs(dx) < Math.abs(t.clientY - a[1]) * 1.5)
      return;
    if (get("drawer").open && dx < 0) get("drawer").close();
    else if (get("sheet").open && !wide() && dx > 0) get("sheet").close();
    else if (page !== "deck" && dx > 0 && a[0] < 55 && !get("drawer").open)
      showMenu();
  },
  { passive: true },
);
get("dismiss").onclick = () => get("drawer").close();
get("games").onclick = () => route("play");
get("drawer").onclick = (e) => {
  if (e.target.dataset.route) route(e.target.dataset.route);
  else if (e.target === get("drawer")) e.target.close();
};
if (typeof matchMedia !== "undefined") {
  matchMedia("(min-width: 600px)").addEventListener("change", () => {
    if (page === "deck") {
      if (get("sheet").open) get("sheet").close();
      renderDeck();
    }
  });
  document.addEventListener(
    "error",
    (e) => {
      const img = e.target;
      if (img.tagName !== "IMG" || !img.classList.contains("portrait")) return;
      if (!img.dataset.retry) {
        img.dataset.retry = "1";
        img.src = img.src.replace("other/official-artwork/", "");
      } else img.alt = "Artwork unavailable offline";
    },
    true,
  );
}
if (
  "serviceWorker" in navigator &&
  window.isSecureContext &&
  location.hostname !== "appassets.androidplatform.net"
)
  navigator.serviceWorker.register("./sw.js").catch(() => {});
