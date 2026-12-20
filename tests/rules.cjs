const assert = require("node:assert/strict");
const { create, play, resolve } = require("../rules.js");
const s = create("Rookie", [1, 2, 3]);
assert.throws(() => play(s, { op: "buy" }));
for (let i = 0; i < 4; i++) {
  play(s, { op: "offer", mode: "trade" });
  const id = +Object.keys(s.cards)[0];
  play(s, { op: "trade", id });
  assert.ok(!s.cards[id]);
  assert.throws(() => play(s, { op: "trade", id }));
}
assert.equal(s.points, 30);
const a = create("Alpha", [242, 1, 2]),
  b = create("Bravo", [292, 3, 4]);
for (let i = 0; i < 10; i++)
  resolve(a, b, { id: 242, mode: "battle", stat: 0 }, 292);
assert.equal(a.wins, 10);
assert.equal(a.points, 250);
assert.ok(Object.values(a.cards).includes("Gold"));
assert.ok(Object.values(a.cards).includes("Premium"));
assert.throws(() => play(a, { op: "buy", premium: true }));
for (let i = 0; i < 10; i++)
  resolve(a, b, { id: 242, mode: "battle", stat: 0 }, 292);
const { card } = play(a, { op: "buy", premium: true });
assert.equal(a.cards[card], "Premium");
assert.equal(a.points, 0);
assert.throws(() => resolve(a, b, { id: card, mode: "trade" }, 3));
console.log(
  "PASS: trade limits, replay rejection, battle milestones, premium pack",
);
const buyer = create("Buyer", [1, 2, 3]);
play(buyer, { op: "checkin" });
assert.equal(buyer.points, 5);
assert.throws(() => play(buyer, { op: "checkin" }));
buyer.daily--;
play(buyer, { op: "checkin" });
assert.equal(buyer.points, 10);
assert.throws(() => play(buyer, { op: "choose", id: 25 }));
buyer.points = 900;
for (const id of [0, -1, 1, "25", 1026])
  assert.throws(() => play(buyer, { op: "choose", id }));
assert.equal(play(buyer, { op: "choose", id: 25 }).card, 25);
assert.equal(buyer.cards[25], "Classic");
assert.throws(() => play(buyer, { op: "choose", id: 25 }));
assert.equal(buyer.points, 450);
console.log(
  "PASS: daily reset, duplicate and price protections, targeted purchase",
);
