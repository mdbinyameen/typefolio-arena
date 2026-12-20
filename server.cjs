const { DatabaseSync } = require("node:sqlite");
const { randomUUID } = require("node:crypto");
const { readFileSync } = require("node:fs");
const { create, play, resolve, check } = require("./rules.js");
const db = new DatabaseSync(process.env.DB || "arena.sqlite");
db.exec(
  "CREATE TABLE IF NOT EXISTS players(name TEXT PRIMARY KEY COLLATE NOCASE, token TEXT UNIQUE, state TEXT, seen INTEGER)",
);
const byToken = db.prepare("SELECT state FROM players WHERE token=?");
const online = db.prepare("SELECT name,state FROM players WHERE seen>?");
const save = db.prepare("UPDATE players SET state=? WHERE name=?");
const invites = new Map();
function api(m, token) {
  const now = Date.now();
  if (m.op === "join") {
    const player = create(m.name);
    token = randomUUID();
    check(
      db
        .prepare("INSERT OR IGNORE INTO players VALUES(?,?,?,?)")
        .run(player.name, token, JSON.stringify(player), now).changes,
      "Name already taken",
    );
  }
  const row = byToken.get(token || "");
  check(row, "Sign in again");
  const s = JSON.parse(row.state);
  db.prepare("UPDATE players SET seen=? WHERE token=?").run(
    m.op === "leave" ? 0 : now,
    token,
  );
  const peers = online
    .all(now - 18000)
    .filter((r) => r.name !== s.name)
    .map((r) => JSON.parse(r.state));
  for (const [key, v] of invites) if (v.until < now) invites.delete(key);
  let result;
  if (m.op === "invite") {
    const peer = peers.find((p) => p.name === m.to);
    check(
      peer && Number.isInteger(m.id) && s.cards[m.id],
      "Player or card unavailable",
    );
    check(
      m.mode === "battle" ||
        (m.mode === "trade" &&
          s.cards[m.id] === "Classic" &&
          Number.isInteger(m.want) &&
          peer.cards[m.want] === "Classic" &&
          !s.cards[m.want] &&
          !peer.cards[m.id]),
      "Choose unique Classic cards",
    );
    invites.set(s.name, {
      from: s.name,
      to: m.to,
      id: m.id,
      want: m.want,
      mode: m.mode,
      stat: Math.floor(Math.random() * 6),
      until: now + 60000,
      key: randomUUID(),
    });
  } else if (["accept", "dismiss"].includes(m.op)) {
    const v = invites.get(m.from);
    check(
      v &&
        v.key === m.key &&
        (v.to === s.name || (m.op === "dismiss" && v.from === s.name)),
      "Invitation expired",
    );
    if (m.op === "accept") {
      const peer = peers.find((p) => p.name === v.from);
      check(peer, "Trainer went offline");
      result = resolve(peer, s, v, v.mode === "trade" ? v.want : m.id);
      save.run(JSON.stringify(peer), peer.name);
    }
    invites.delete(v.from);
  } else if (m.op === "leave") {
    for (const [k, v] of invites)
      if ([v.from, v.to].includes(s.name)) invites.delete(k);
  } else if (!["sync", "join"].includes(m.op)) result = play(s, m);
  save.run(JSON.stringify(s), s.name);
  if (s.quiz) delete s.quiz.correct;
  return {
    token,
    s,
    result,
    peers: peers.map(({ name, cards }) => ({ name, cards })),
    invites: [...invites.values()].filter((v) =>
      [v.from, v.to].includes(s.name),
    ),
  };
}
const mime = {
  html: "text/html",
  js: "text/javascript",
  css: "text/css",
  png: "image/png",
  woff2: "font/woff2",
  webmanifest: "application/manifest+json",
};
require("node:http")
  .createServer(async (req, res) => {
    const path = req.url.split("?")[0];
    if (path === "/arena") {
      res.setHeader("Content-Type", "application/json");
      res.setHeader("Cache-Control", "no-store");
      if (
        [
          "https://appassets.androidplatform.net",
          process.env.WEB_ORIGIN,
        ].includes(req.headers.origin) &&
        req.headers.origin
      ) {
        res.setHeader("Access-Control-Allow-Origin", req.headers.origin);
        res.setHeader(
          "Access-Control-Allow-Headers",
          "Authorization, Content-Type",
        );
        res.setHeader("Access-Control-Allow-Methods", "POST");
      }
      if (req.method === "OPTIONS") return res.end();
      try {
        check(
          req.method === "POST" &&
            req.headers["content-type"] === "application/json",
        );
        let data = "";
        for await (const part of req) {
          data += part;
          check(data.length < 2048);
        }
        const m = JSON.parse(data);
        db.exec("BEGIN IMMEDIATE");
        try {
          const response = api(m, req.headers.authorization?.slice(7));
          db.exec("COMMIT");
          res.end(JSON.stringify(response));
        } catch (e) {
          db.exec("ROLLBACK");
          throw e;
        }
      } catch (e) {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: e.message }));
      }
      return;
    }
    const file = path === "/" ? "index.html" : path.slice(1);
    if (
      !/^(league\.woff2|index\.html|(?:app|pokemon-data|rules|arena|sw)\.js|styles\.css|manifest\.webmanifest|icon-(192|512)\.png)$/.test(
        file,
      )
    ) {
      res.statusCode = 404;
      return res.end();
    }
    res.setHeader("Content-Type", mime[file.split(".").pop()]);
    res.end(readFileSync(__dirname + "/" + file));
  })
  .listen(process.env.PORT || 8787, "127.0.0.1");
