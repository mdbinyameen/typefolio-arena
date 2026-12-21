const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict"),
  path = require("node:path");
const dir = process.argv[2] || path.join(__dirname, "../app/src/main/assets");
const map = new Map(),
  storage = new Map();
function element(id) {
  if (!map.has(id))
    map.set(id, {
      id,
      value: "",
      innerHTML: "",
      textContent: "",
      dataset: {},
      style: {},
      open: false,
      classList: { add() {}, remove() {}, toggle() {} },
      addEventListener() {},
      setAttribute() {},
      removeAttribute() {},
      showModal() {
        this.open = true;
      },
      close() {
        this.open = false;
      },
    });
  return map.get(id);
}
const context = vm.createContext({
  console,
  Map,
  Set,
  Math,
  Number,
  Date,
  JSON,
  AbortController,
  fetch: async () => {
    throw Error("offline");
  },
  setInterval: () => 0,
  setTimeout: () => 0,
  clearTimeout() {},
  window: { scrollTo() {} },
  document: {
    documentElement: element("root"),
    querySelector: () => element("themeMeta"),
    getElementById: element,
    querySelectorAll: () => [],
    addEventListener() {},
  },
  navigator: {},
  location: { protocol: "https:", hostname: "appassets.androidplatform.net" },
  localStorage: {
    getItem: (key) => storage.get(key) || null,
    setItem: (key, value) => storage.set(key, value),
  },
  assert,
});
vm.runInContext(
  fs.readFileSync(path.join(dir, "pokemon-data.js"), "utf8"),
  context,
);
for (const file of ["rules.js", "app.js", "arena.js"])
  vm.runInContext(fs.readFileSync(path.join(dir, file), "utf8"), context);
(async () => {
  await vm.runInContext(
    `(async()=>{
  get("theme").onclick();assert.equal(load("theme"),"dark");get("theme").onclick();assert.equal(load("theme"),"light")
  assert.equal(POKEMON.length,1025);assert.equal(new Set(POKEMON.map(p=>p.id)).size,1025);
  assert.ok(POKEMON.every((p,i)=>p.id===i+1&&p.name.length&&p.types.length&&p.types.every(t=>TYPES[t])&&p.stats.length===6&&p.stats.every(s=>Number.isInteger(s)&&s>=1&&s<=255)));
  assert.equal(byId.get(1).name,"Bulbasaur");assert.equal(byId.get(1025).name,"Pecharunt");assert.equal(total(byId.get(1)),318);
  assert.match(get("main").innerHTML,/Battle for Gold/);go(1);assert.match(get("main").innerHTML,/Bulbasaur/);navigateDeck(1);assert.equal(current,2);navigateDeck(-1);assert.equal(current,1);
  go(25);assert.match(get("main").innerHTML,/Pikachu/);
  let initial=collected.size; toggleCollect(25);assert.equal(collected.size,initial)
  toggleFavorite(25);assert.ok(favorites.has(25))
  term.value="pika";term.oninput();assert.match(get("suggest").innerHTML,/Pikachu/)
  filter.query="#0025";assert.equal(POKEMON.filter(matchIndex).length,1);assert.equal(POKEMON.filter(matchIndex)[0].id,25);
  filter.query="";filter.gen="1";assert.equal(POKEMON.filter(matchIndex).length,151);
  filter.gen="all";filter.type="electric";assert.ok(POKEMON.filter(matchIndex).every(p=>p.types.includes("electric")));
  assert.equal(effectiveness("electric",["water","flying"]),4);assert.equal(effectiveness("normal",["ghost"]),0);
  switchPage("collection");assert.match(get("main").innerHTML,/My index/);
  switchPage("play")
  for(const kind of ["type","generation","stat"]){
   await move({op:"ask",kind});assert.match(get("main").innerHTML,/portrait/)
   await move({op:"answer",answer:player.quiz.correct})
  }
  assert.equal(player.points,30)
  for(let i=0;i<12;i++){await move({op:"ask",kind:"type"});await move({op:"answer",answer:player.quiz.correct})}
  await move({op:"buy"});assert.equal(screen,"sealed");assert.match(get("main").innerHTML,/Tap to reveal/);screen="reward";renderPlay();assert.match(get("main").innerHTML,/Added to My index/);assert.equal(player.points,0);assert.equal(collected.size,initial+3);assert.equal(result.cards.length,3)
  const oldProgress=JSON.stringify(locals), oldCount=locals.length;
  const raw=decodeProgress(oldProgress);
  assert.equal(raw[0].trainer.name,"Rookie_2");
  const snapshot=progressText();
  const rows=decodeProgress(snapshot);
  assert.equal(JSON.stringify(rows[0].trainer.cards),JSON.stringify(player.cards));
  assert.equal(rows[0].trainer.points,player.points);
  assert.deepEqual([...rows[0].stars],[...favorites]);
  assert.throws(()=>decodeProgress('[{"name":"Bad","cards":{"5000":"Gold"}}]'));
  assert.throws(()=>decodeProgress('[{"name":"Bad","cards":{"2":"Bogus"}}]'));
  assert.equal(JSON.stringify(locals),oldProgress);
  restoreProgress(rows);
  assert.equal(locals.length,oldCount*2);
  assert.equal(JSON.stringify(locals.slice(0,oldCount)),oldProgress);
  assert.equal(JSON.parse(localStorage.getItem("typefolio.profiles")).length,locals.length);
  go(1,{reset:true});openProfile(1);assert.match(get("sheetContent").innerHTML,/Base stats/);
  await Promise.resolve();await Promise.resolve();
  console.log("PASS: all 1,025 entries, offline stats, navigation, search/filters, collection, favourites, type matchups, three quizzes and reward draw.");
 })()`,
    context,
  );
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
