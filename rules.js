const Arena = (() => {
  const list =
    typeof module === "undefined" ? POKEMON : require("./pokemon-data.js");
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const species = (id) => list[id - 1];
  const generation = (id) =>
    1 +
    [151, 251, 386, 493, 649, 721, 809, 905, 1025].findIndex((n) => id <= n);
  const types = [...new Set(list.flatMap((p) => p.types))];
  function check(ok, message = "Invalid move") {
    if (!ok) throw Error(message);
  }
  function create(name, ids = []) {
    check(
      typeof name === "string" && /^[a-zA-Z0-9_-]{2,16}$/.test(name),
      "Use 2–16 letters, digits, _ or -",
    );
    const s = {
      name,
      cards: {},
      points: 0,
      wins: 0,
      streak: 0,
      best: 0,
      correct: 0,
      played: 0,
      history: [],
      trades: 0,
    };
    for (const id of ids) if (species(id)) s.cards[id] = "Classic";
    while (Object.keys(s.cards).length < 3) award(s);
    return s;
  }
  function missing(s) {
    return list.filter((p) => !s.cards[p.id]);
  }
  function award(s, tier = "Classic") {
    const p = pick(missing(s));
    check(p, "Index complete");
    s.cards[p.id] = tier;
    return p.id;
  }
  function log(s, msg) {
    s.history.unshift(msg);
    s.history.length = Math.min(6, s.history.length);
  }
  function question(kind) {
    const p = pick(list),
      stat = Math.floor(Math.random() * 6);
    if (kind === "stat") {
      const q = pick(list.filter((x) => x.stats[stat] !== p.stats[stat]));
      return {
        kind,
        id: p.id,
        stat,
        other: q.id,
        choices: [p.name, q.name],
        correct: p.stats[stat] > q.stats[stat] ? p.name : q.name,
      };
    }
    check(["generation", "type"].includes(kind));
    const correct = kind === "type" ? p.types[0] : "Gen " + generation(p.id);
    const pool =
      kind === "type"
        ? types
        : Array.from({ length: 9 }, (_, i) => "Gen " + (i + 1));
    const choices = [correct];
    while (choices.length < 4)
      choices.push(pick(pool.filter((t) => !choices.includes(t))));
    const j = Math.floor(Math.random() * 4);
    [choices[0], choices[j]] = [choices[j], choices[0]];
    return { kind, id: p.id, correct, choices };
  }
  function deduct(s, amount) {
    const cost = Math.min(s.points, amount);
    s.points -= cost;
    return cost;
  }
  function duel(a, b, x, y, stat) {
    check(Number.isInteger(stat) && stat >= 0 && stat < 6);
    const score = (id) =>
      species(id).stats[stat] + Math.floor(Math.random() * 41);
    const left = score(x),
      right = score(y);
    const result = { x, y, stat, left, right };
    for (const [s, diff, opponent] of [
      [a, left - right, b?.name || "CPU"],
      [b, right - left, a.name],
    ]) {
      if (!s) continue;
      let message = diff > 0 ? "Victory +25" : diff === 0 ? "Tie" : "Defeat";
      if (diff < 0) message += " −" + deduct(s, 10) + " pts";
      if (diff > 0) {
        s.points += 25;
        if (++s.wins % 5 === 0 && missing(s).length) {
          const tier = s.wins % 10 === 0 ? "Premium" : "Gold";
          const id = award(s, tier);
          message += " · " + tier + " " + species(id).name;
          result[s === a ? "reward" : "otherReward"] = id;
        }
      }
      log(s, message + " vs " + opponent);
    }
    return result;
  }
  function play(s, m) {
    const { op, id } = m;
    if (op === "ask") {
      s.quiz = question(m.kind);
      return;
    }
    if (op === "answer") {
      const q = s.quiz;
      check(q && q.choices.includes(m.answer), "Question expired");
      delete s.quiz;
      s.played++;
      if (q.correct === m.answer) {
        s.points += 10;
        s.correct++;
        s.best = Math.max(s.best, ++s.streak);
      } else {
        s.streak = 0;
        const cost = deduct(s, 5);
        log(s, "Wrong answer −" + cost + " pts");
        return { ...q, answer: m.answer, cost };
      }
      return { ...q, answer: m.answer };
    }
    if (op === "checkin") {
      const day = Math.floor(Date.now() / 86400000);
      check(s.daily === undefined || s.daily < day, "Already claimed today");
      s.daily = day;
      s.points += 5;
      log(s, "Daily check-in +5");
      return;
    }
    if (op === "choose") {
      check(
        Number.isInteger(id) && species(id) && !s.cards[id],
        "Choose a missing species",
      );
      check(s.points >= 450, "Earn more points first");
      s.cards[id] = "Classic";
      s.points -= 450;
      log(s, "Selected " + species(id).name + " −450");
      return { card: id };
    }
    if (op === "buy") {
      const price = m.premium ? 500 : 150;
      check(s.points >= price, "Earn more points first");
      const tier = m.premium ? "Premium" : "Classic";
      const count = m.premium ? 2 : 3;
      check(missing(s).length >= count, "Too few missing cards for this pack");
      const cards = Array.from({ length: count }, () => award(s, tier));
      s.points -= price;
      log(s, tier + " · " + count + " cards −" + price + " pts");
      return { card: cards[0], cards };
    }
    if (op === "backout") {
      check(s.cpu?.mode === "trade", "No trade to decline");
      delete s.cpu;
      delete s.tradeOffer;
      const cost = deduct(s, 2);
      log(s, "Trade declined · kept your card −" + cost + " pts");
      return { cost };
    }
    if (op === "offer") {
      check(m.mode === "battle" || m.mode === "trade");
      if (s.cpu?.mode === "trade") s.tradeOffer = s.cpu;
      if (m.mode === "trade" && s.tradeOffer && !s.cards[s.tradeOffer.id]) {
        s.cpu = s.tradeOffer;
        return;
      }
      s.cpu = {
        mode: m.mode,
        id: pick(m.mode === "battle" ? list : missing(s))?.id,
        stat: Math.floor(Math.random() * 6),
      };
      check(s.cpu.id, "Index complete");
      return;
    }
    check(Number.isInteger(id) && s.cards[id], "Select an owned card");
    const cpu = s.cpu;
    check(cpu && cpu.mode === op, "Get a new matchup");
    if (op === "battle") {
      delete s.cpu;
      return duel(s, null, id, cpu.id, cpu.stat);
    }
    check(
      op === "trade" && s.cards[id] === "Classic" && !s.cards[cpu.id],
      "Trade Classic cards only",
    );
    delete s.cpu;
    delete s.tradeOffer;
    delete s.cards[id];
    s.cards[cpu.id] = "Classic";
    log(
      s,
      "Traded " +
        species(id).name +
        " for " +
        species(cpu.id).name +
        " −" + deduct(s, 5) + " pts",
    );
    return { card: cpu.id };
  }
  function resolve(a, b, invite, y) {
    const { id: x, mode, stat } = invite;
    check(
      Number.isInteger(x) && Number.isInteger(y) && a.cards[x] && b.cards[y],
      "Card unavailable",
    );
    if (mode === "battle") return duel(a, b, x, y, stat);
    check(
      mode === "trade" &&
        a.cards[x] === "Classic" &&
        b.cards[y] === "Classic" &&
        !a.cards[y] &&
        !b.cards[x],
      "Choose different, unowned Classic cards",
    );
    for (const [s, out, incoming] of [
      [a, x, y],
      [b, y, x],
    ]) {
      delete s.cards[out];
      s.cards[incoming] = "Classic";
      log(
        s,
        "Received " +
          species(incoming).name +
          " for " +
          species(out).name +
          " −" + deduct(s, 5) + " pts",
      );
    }
    return { card: x };
  }
  return { create, play, resolve, check };
})();
if (typeof module !== "undefined") module.exports = Arena;
