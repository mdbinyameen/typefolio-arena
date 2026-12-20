// Set this to the hosted HTTPS service for static or Android releases.
const endpoint = "./arena";
const locals = load("profiles", []);
if (!locals.length) locals.push(Arena.create("Rookie", [...collected]));
let localIndex = load("active", 0),
  player = locals[localIndex] || locals[0];
let token = "",
  peers = [],
  invites = [],
  busy = false,
  screen = "",
  result = null,
  opponent = "",
  disconnected = false;
const profileKey = () => (token ? "online." : "local.") + player.name;
function refresh() {
  collected = new Set(Object.keys(player.cards).map(Number));
  favorites = new Set(
    load(
      "stars." + profileKey(),
      !token && localIndex === 0 ? load("favorites", []) : [],
    ),
  );
  if (!token) {
    save("profiles", locals);
    save("active", localIndex);
  }
}
function local(i) {
  token = "";
  peers = [];
  invites = [];
  disconnected = false;
  player = locals[(localIndex = i)];
  refresh();
  panel("");
}
const btn = (label, cmd, value = "", disabled = false) =>
  `<button class="chip" data-cmd="${cmd}" data-val="${esc(value)}" ${disabled ? "disabled" : ""}>${esc(label)}</button>`;
const lookup = get("lookup"),
  term = get("term");
get("find").onclick = () => {
  term.value = "";
  get("suggest").innerHTML = "";
  lookup.showModal();
  term.focus();
};
term.oninput = () => {
  const q = term.value.trim().toLowerCase().replace(/^#/, "");
  const matches = q
    ? POKEMON.filter(
        (p) => p.name.toLowerCase().includes(q) || p.id === Number(q),
      ).slice(0, 8)
    : [];
  get("suggest").innerHTML =
    matches
      .map(
        (p) =>
          `<button data-hit="${p.id}">${picture(p, true)}${num(p.id)} · ${esc(p.name)}</button>`,
      )
      .join("") || (q ? "No matches" : "");
};
lookup.onclick = (e) => {
  const hit = e.target.closest("[data-hit]");
  if (hit) {
    lookup.close();
    go(+hit.dataset.hit, { reset: true });
  }
};
term.onkeydown = (e) => {
  if (e.key === "Enter") get("suggest").querySelector("button")?.click();
};
async function move(m, key = token) {
  if (busy) return;
  busy = true;
  try {
    if (key || m.op === "join") {
      if (
        endpoint === "./arena" &&
        ["appassets.androidplatform.net", "mdbinyameen.github.io"].includes(
          location.hostname,
        )
      )
        throw Error("Online server not configured for this build");
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + key,
        },
        body: JSON.stringify(m),
        signal: AbortSignal.timeout(8000),
      });
      if (!response.headers.get("content-type")?.includes("application/json"))
        throw Error("Online service unavailable. Use offline play.");
      const data = await response.json();
      if (data.error) throw Error(data.error);
      if (m.op === "leave") return;
      if (m.op === "accept" || m.op === "dismiss")
        get("toast").classList.remove("show");
      const signingIn = !token;
      const changed =
        signingIn ||
        disconnected ||
        JSON.stringify([player, peers, invites]) !==
          JSON.stringify([data.s, data.peers, data.invites]);
      disconnected = false;
      if (
        !signingIn &&
        data.invites.some(
          (v) => v.to === player.name && !invites.some((i) => i.key === v.key),
        )
      )
        toast("New invitation · Open Online arena");
      player = data.s;
      token = data.token;
      peers = data.peers;
      invites = data.invites;
      if (m.op === "join")
        save("accounts", [
          ...load("accounts", []),
          { name: player.name, key: token },
        ]);
      if (m.op === "sync" && !signingIn) {
        if (changed) {
          refresh();
          if (
            page === "play" &&
            ["", "lobby", "profiles", "shop"].includes(screen) &&
            !get("trainer")?.matches(":focus")
          )
            renderPlay();
          else if (page === "collection") renderCollection();
        }
        return;
      }
      result = data.result;
    } else result = Arena.play(player, m);
    refresh();
    if (page !== "play") return;
    if (["answer", "ask"].includes(m.op)) screen = "quiz";
    else if (m.op === "offer") screen = "cpu";
    else if (["invite", "dismiss"].includes(m.op)) screen = "lobby";
    else if (m.op === "join" || m.op === "sync") screen = "lobby";
    else screen = result ? "reward" : "";
    renderPlay();
  } catch (e) {
    if (m.op === "sync" && token) {
      disconnected = true;
      if (get("presence")) get("presence").textContent = "Reconnecting…";
    } else toast(e.message);
  } finally {
    busy = false;
    if (m.op === "leave") local(localIndex);
  }
}
function panel(name) {
  screen = name;
  result = null;
  renderPlay();
  window.scrollTo(0, 0);
}
function selector(cards, id, classic = false) {
  const options = Object.keys(cards).filter(
    (k) => !classic || cards[k] === "Classic",
  );
  return `<select class="select" aria-label="${id === "mine" ? "Your card" : "Requested card"}" id="${id}">${options.map((k) => `<option value="${k}">${esc(byId.get(+k).name)} · ${cards[k]}</option>`).join("")}</select>`;
}
function portrait(id) {
  const p = byId.get(id);
  return `<figure style="--color:${TYPES[p.types[0]][0]}">${picture(p)}<figcaption>${esc(p.name)}</figcaption></figure>`;
}
function quiz() {
  const q = result || player.quiz;
  if (!q) return hub();
  return `<div class="game-question"><div class="pair">${portrait(q.id)}${q.other ? portrait(q.other) : ""}</div><h3>${q.other ? "Which has higher " + STATS[q.stat] + "?" : q.kind === "type" ? "What is its primary type?" : "Which generation introduced it?"}</h3>Streak ${player.streak} · Best ${player.best}</div><div class="answer-grid">${q.choices.map((c) => `<button class="answer ${result ? (c === q.correct ? "correct" : c === q.answer ? "wrong" : "") : ""}" data-cmd="answer" data-val="${esc(c)}" ${result ? "disabled" : ""}>${esc(cap(c))}${result && q.other ? " · " + byId.get(c === byId.get(q.id).name ? q.id : q.other).stats[q.stat] : ""}</button>`).join("")}</div>${result ? `<h3>${q.answer === q.correct ? "Correct! +10 points" : "Answer · " + esc(cap(q.correct))}</h3>${btn("Next question", "ask", q.kind)}` : ""}`;
}
function hub() {
  const modes = [
    ["⚔", "Battle", "Beat the computer · +25", "offer", "battle", "#ff997c"],
    [
      "⇄",
      "Trade",
      "Swap a Classic · +10 up to 3/day",
      "offer",
      "trade",
      "#71ebcd",
    ],
    [
      "✦",
      "Pack shop",
      "Random reveals from 150 pts",
      "panel",
      "shop",
      "#ffdb66",
    ],
    [
      "◎",
      "Online arena",
      token
        ? peers.length +
          (peers.length === 1 ? " trainer online" : " trainers online")
        : "Connect with other trainers",
      "panel",
      token ? "lobby" : "profiles",
      "#a1caff",
    ],
    [
      "ϟ",
      "Type trial",
      "Guess the primary type · +10",
      "ask",
      "type",
      "#c7ee76",
    ],
    ["≋", "Stat duel", "Compare two cards · +10", "ask", "stat", "#9bdffa"],
    [
      "#",
      "Generation",
      "Identify the debut generation · +10",
      "ask",
      "generation",
      "#ffc4df",
    ],
    [
      "✎",
      "Color studio",
      "Match the palette or draw freely",
      "panel",
      "paint",
      "#c3b0ff",
    ],
  ];
  return `<div class="hero"><small>SEASON 01　/　TRAINER LEAGUE</small><h1>Battle for ${player.wins % 10 >= 5 ? "Premium" : "Gold"}</h1><p>${5 - (player.wins % 5)} more wins to unlock a special card</p><progress max="5" value="${player.wins % 5}"></progress><div>${btn("My index · " + collected.size, "index")}${btn("Switch trainer", "panel", "profiles")}</div></div><div class="game-grid">${modes.map(([icon, title, desc, cmd, v, c]) => `<button class="game-card" data-cmd="${cmd}" data-val="${v}" style="--game-bg:${c}"><span class="game-icon">${icon}</span><div><h3>${title}</h3><p>${desc}</p></div></button>`).join("")}</div>${player.history.length ? "<h3>Recent activity</h3>" + player.history.map((t) => "<p>" + esc(t) + "</p>").join("") : ""}`;
}
function lobby() {
  return `<h2>Online arena</h2>${invites.map((v) => `<div class="notice">${esc(v.from)} → ${esc(v.to)} · ${v.mode === "trade" ? esc(byId.get(v.id).name) + " for " + esc(byId.get(v.want).name) : "Battle · " + STATS[v.stat] + " · " + esc(byId.get(v.id).name)} ${v.to === player.name ? btn("Accept", "accept", v.key) : ""}${btn("Cancel", "dismiss", v.key)}</div>`).join("")}<p>Your card for challenges and battle replies</p>${selector(player.cards, "mine")}<p>Trades require two unique Classic cards. Both trainers must agree.</p>${peers.map((p) => `<section class="notice"><h3>● ${esc(p.name)}</h3>${selector(p.cards, "want" + p.name, true)}${btn("Offer trade", "trade", p.name)}${btn("Challenge", "battle", p.name)}</section>`).join("") || "Waiting for another trainer…"}`;
}
function body() {
  switch (screen) {
    case "quiz":
      return quiz();
    case "lobby":
      return lobby() + btn("Go offline", "leave");
    case "profiles":
      return `<h2>Trainer profiles</h2><p>Offline · saved here</p>${locals.map((p, i) => btn(p.name, "local", i)).join("")}<p>Online · access saved in this browser</p>${load(
        "accounts",
        [],
      )
        .map((a, i) => btn(a.name, "login", i))
        .join(
          "",
        )}${token ? btn("Go offline", "leave") : '<h3>New trainer</h3><input class="input" maxlength="16" id="trainer" placeholder="Trainer name">' + btn("Create offline", "create") + btn("Join online", "join")}<p>Online and offline collections are separate. Anyone using this browser can access these profiles.</p>`;
    case "shop":
      return `<h2>Pack shop</h2><p>Each pack reveals one random missing card. No duplicates.</p><div class="pair">${[150, 500].map((cost, i) => `<div class="pack ${i ? "Premium" : ""}"><strong>✦</strong><h2>${i ? "Premium" : "Classic"}</h2>${btn("Buy · " + cost + " pts", "buy", i, player.points < cost || collected.size === POKEMON.length)}</div>`).join("")}</div><p>Earn 10 per quiz answer, 25 per win and 10 for each of your first three daily trades.</p>`;
    case "cpu": {
      const c = player.cpu,
        battle = c.mode === "battle";
      return `<div class="game-question"><h2>CPU ${c.mode}</h2>${portrait(c.id)}<p>${battle ? STATS[c.stat] + " · " + byId.get(c.id).stats[c.stat] + " base. Both roll +0 to 40." : "Exchange one Classic for this card. The swap is final."}</p>${selector(player.cards, "mine", !battle)}${btn(battle ? "Fight" : "Confirm trade", "cpu")}</div>`;
    }
    case "reward":
      return `<div class="game-question reveal">${result.x ? `<div class="pair">${portrait(result.x)}${portrait(result.y)}</div><h2>${STATS[result.stat]} · ${result.left} vs ${result.right}</h2>` : ""}<h3>${esc(player.history[0])}</h3>${[
        result.card,
        result.reward,
        result.otherReward,
      ]
        .filter((id) => player.cards[id])
        .map(
          (id) =>
            `<div class="${player.cards[id]}">${portrait(id)}${player.cards[id]} · Added to My index</div>`,
        )
        .join("")}${btn("My index", "index")}</div>`;
    case "paint":
      return studio();
    default:
      return hub();
  }
}
function renderPlay() {
  get("main").innerHTML =
    `<div class="arena"><div class="row">${screen ? btn("‹ Arena", "panel") : btn(player.name, "panel", "profiles")}<span id="presence">${disconnected ? "Reconnecting…" : token ? "● Online" : "Offline"}</span><b>✦ ${player.points} pts</b></div>${body()}</div>`;
  if (screen === "paint") paint();
  if (screen === "cpu" && player.cpu.mode === "battle") {
    for (const option of get("mine").options)
      option.textContent +=
        " · " + byId.get(+option.value).stats[player.cpu.stat];
  }
}
document.addEventListener("click", async (e) => {
  const target = e.target.closest("[data-cmd]");
  if (!target) return;
  const { cmd, val } = target.dataset;
  const id = Number(get("mine")?.value);
  if (cmd === "panel") return panel(val);
  if (cmd === "index") return route("mine");
  if (busy) return;
  if (cmd === "leave") return move({ op: "leave" });
  if (cmd === "local") {
    if (token) await move({ op: "leave" });
    return local(+val);
  }
  if (cmd === "login") {
    if (token) await move({ op: "leave" });
    return move({ op: "sync" }, load("accounts", [])[val].key);
  }
  if (cmd === "create") {
    try {
      const s = Arena.create(get("trainer").value.trim());
      Arena.check(!locals.some((p) => p.name === s.name), "Name already taken");
      locals.push(s);
      local(locals.length - 1);
    } catch (e) {
      toast(e.message);
    }
    return;
  }
  if (cmd === "join")
    return move({ op: cmd, name: get("trainer").value.trim() });
  if (cmd === "battle" || cmd === "trade")
    return move({
      op: "invite",
      mode: cmd,
      id,
      to: val,
      want: Number(get("want" + val).value),
    });
  if (["dismiss", "accept"].includes(cmd))
    return move({
      op: cmd,
      key: val,
      from: invites.find((v) => v.key === val)?.from,
      id,
    });
  if (cmd === "cpu") return move({ op: player.cpu.mode, id });
  move({ op: cmd, kind: val, answer: val, mode: val, premium: val === "1" });
});
setInterval(() => {
  if (token && !document.hidden) move({ op: "sync" });
}, 5000);
refresh();
switchPage("play");
const inks = [
  "#ef5665",
  "#ffbc36",
  "#61dab4",
  "#7895f7",
  "#ae77dd",
  "#fffaf2",
  "#27314b",
];
function studio() {
  return `<h2>Color studio</h2><p>Match the numbered wings of the moon moth. Pick a color, then tap a region.</p>
<div id="palette">${inks.map((color, i) => `<button style="background:${color}" aria-label="Color ${i + 1}">${i + 1}</button>`).join("")}</div>
<svg id="moth" viewBox="0 0 320 244" fill="white" stroke="#202940" stroke-width="4" stroke-linejoin="round">
<path fill="none" d="M160 88Q157 35 128 22M160 88Q163 35 192 22"/>
${[1, -1]
  .map(
    (dir) => `<g transform="translate(160 0) scale(${dir} 1)">
<path d="M0 130Q-135 92 -112 211Q-35 239 0 130Z"/>
<path d="M0 130Q-8 55 -140 31Q-156 158 0 150Z"/>
<circle cx="-81" cy="95" r="25"/>
<path d="M-81 76L-76 90L-62 95L-76 100L-81 114L-86 100L-100 95L-86 90Z"/>
<circle cx="-74" cy="181" r="16"/></g>`,
  )
  .join("")}
<ellipse cx="160" cy="146" rx="23" ry="61"/><circle cx="160" cy="90" r="31"/>
<path fill="#202940" d="M147 84v9m26-9v9" stroke-linecap="round"/>
<path fill="none" d="M154 100q6 8 12 0"/>
</svg><div id="progress" role="status"></div>
<button class="chip" id="resetPaint">New puzzle</button>
<label class="chip">Load your line art<input hidden id="upload" type="file" accept="image/png,image/jpeg"></label>
<canvas hidden id="paper" width="640" height="640"></canvas>`;
}
function paint() {
  let ink = 0;
  const colors = [...get("palette").children];
  colors.forEach(
    (b, i) =>
      (b.onclick = () => {
        ink = i;
        colors.forEach((c) => c.setAttribute("aria-pressed", c === b));
      }),
  );
  colors[0].click();
  const parts = [...get("moth").querySelectorAll("g > *,ellipse,svg > circle")];
  const targets = shuffle([0, 1, 2, 3, 4]);
  const centers = [
    [105, 185],
    [122, 112],
    [79, 75],
    [79, 98],
    [86, 184],
    [215, 185],
    [198, 112],
    [241, 75],
    [241, 98],
    [234, 184],
    [160, 154],
    [160, 77],
  ];
  const update = () => {
    const n = parts.filter((p) => p.dataset.done).length;
    get("progress").textContent =
      n === parts.length
        ? "Perfect match!"
        : n + " / " + parts.length + " matched";
  };
  parts.forEach((part, i) => {
    const label = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "text",
    );
    const goal = targets[i % 5];
    label.setAttribute("x", centers[i][0]);
    label.setAttribute("y", centers[i][1]);
    label.textContent = goal + 1;
    get("moth").append(label);
    part.onclick = () => {
      part.setAttribute("fill", inks[ink]);
      if (ink === goal) part.dataset.done = "yes";
      else delete part.dataset.done;
      label.style.display = part.dataset.done ? "none" : "";
      update();
    };
  });
  update();
  get("resetPaint").onclick = () => panel("paint");
  const paper = get("paper"),
    ctx = paper.getContext("2d");
  get("upload").onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const img = await createImageBitmap(file);
      const scale = 640 / Math.max(img.width, img.height);
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, 640, 640);
      ctx.drawImage(
        img,
        (640 - img.width * scale) / 2,
        (640 - img.height * scale) / 2,
        img.width * scale,
        img.height * scale,
      );
      img.close();
      get("moth").style.display = "none";
      paper.hidden = false;
      get("progress").textContent =
        "Free paint · drag on your image to color it";
    } catch {
      toast("Choose a PNG or JPEG image");
    }
  };
  paper.onpointerdown = (e) => {
    paper.setPointerCapture(e.pointerId);
    ctx.beginPath();
    ctx.lineWidth = 16;
    ctx.lineCap = "round";
    ctx.strokeStyle = inks[ink];
    paper.onpointermove(e);
  };
  paper.onpointermove = (e) => {
    if (!paper.hasPointerCapture(e.pointerId)) return;
    ctx.lineTo(
      (e.offsetX * 640) / paper.clientWidth,
      (e.offsetY * 640) / paper.clientHeight,
    );
    ctx.stroke();
  };
}
