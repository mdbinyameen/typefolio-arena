const assert = require("node:assert/strict");
const { create, play, resolve } = require("../rules.js");
const s = create("Rookie", [1, 2, 3]);
assert.throws(() => play(s, { op: "buy" }));
s.points = 50;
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
  "PASS: trade costs, replay rejection, battle milestones, premium pack",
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

const p = create("Tester", [1, 2, 3]);
p.points = 675;
for (const premium of [false, true]) {
  const { cards } = play(p, {op:"buy", premium});
  assert.equal(new Set(cards).size, premium ? 2 : 3);
  assert.ok(cards.every(id => p.cards[id] === (premium ? "Premium" : "Classic")));
}
assert.equal(Object.keys(p.cards).length, 8);
assert.equal(p.points, 25);
play(p, {op:"ask", kind:"type"});
play(p, {op:"answer", answer:p.quiz.choices.find(v => v !== p.quiz.correct)});
assert.equal(p.points, 20);
play(p, {op:"offer", mode:"trade"});
const offered = p.cpu.id;
play(p, {op:"offer", mode:"battle"});
play(p, {op:"offer", mode:"trade"});
assert.equal(p.cpu.id, offered);
const before = {...p.cards};
play(p, {op:"backout"});
assert.deepEqual(p.cards, before);
assert.equal(p.points, 18);
assert.throws(() => play(p, {op:"backout"}));
const loser = create("Bravo2", [292,3,4]);
loser.points = 13;
for (const balance of [3, 0]) {
  loser.cpu = {mode:"battle", id:242, stat:0};
  play(loser,{op:"battle", id:292});
  assert.equal(loser.points, balance);
}
const other = create("Other", [4,5,6]);
other.points = 7;
const first = create("First", [1,2,3]);
first.points = 9;
resolve(first, other, {mode:"trade",id:1}, 4);
assert.equal(other.points,2);
assert.equal(first.points,4);
for(let i=1;i<=1024;i++) p.cards[i]="Classic";
p.points=500;
assert.throws(()=>play(p,{op:"buy",premium:true}));
assert.equal(p.points,500);
assert.equal(p.cards[1025],undefined);
