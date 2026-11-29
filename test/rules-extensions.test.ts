// The format's additions for rules that were prose (November 2026): weights
// (a mount's +10, Archeotech's power difficulty), the Emperor's Blessing's
// stat re-roll, a roll's repeats (may / reroll / or another table) and
// adjust (up to N, or N in full), a roll into an item (a helm's
// autosenses), and powers of one discipline. What the book says the player
// "may" do is declined at random and when nothing answers it (an old
// record): never left open.
import { test } from "node:test";
import assert from "node:assert/strict";
import { build, type RollFn } from "../src/shared/engine/build.ts";
import { newRecord, type CharacterRecord } from "../src/shared/engine/record.ts";
import { seededRoller } from "../src/shared/engine/rng.ts";
import { buildCompendium } from "../src/shared/rules/compendium.ts";
import { checkCompendium } from "../src/shared/rules/compendium.ts";
import { Entry, Pack } from "../src/shared/rules/schema.ts";
import { toSheetCharacter } from "../src/shared/sheet-map.ts";
import * as ops from "../src/client/builder/ops.ts";

const src = { page: 1 };
const stats = { WS: "40+D10", BS: 50, S: 50, T: 50, I: 50, Wp: 50, Sg: 50, Nv: 50, Ld: 50 };
const power = (id: string, group: string, difficulty: number | string = 5) => ({ id, kind: "power", name: id, group, difficulty, source: src, text: "." });
const item = (id: string, x: Record<string, unknown> = {}) => ({ id, kind: "item", name: id, group: "Gear", source: src, ...x });
const row = (range: [number, number], label: string, effects: unknown[] = []) => ({ range, label, effects });
const archetype = (id: string, effects: unknown[]) => ({
  id,
  kind: "archetype",
  name: id,
  source: src,
  subtypes: [{ id: "fighter", name: "Fighter", stats }],
  sections: [{ name: "Everything", effects }],
});
const table = (id: string, die: string, rows: unknown[]) => ({ id, kind: "table", name: id, source: src, die, rows });

const entries = [
  // weights
  archetype("rifleman", [{ item: "rifle" }, { item: "bayonet" }, { item: "archeotech" }]),
  item("rifle", { group: "Ranged Weapons", profile: { Type: "Basic", Rng: "50", Mode: "S", Acc: "+0", Dam: "D10", Shots: "10", Rld: "1", Wt: "20" } }),
  item("bayonet", {
    profile: { Reach: "1", Damage: "D6", "Parry Penalty": "-20" },
    effects: [{ id: "mount", pick: 1, pool: "item", filter: { owned: true, group: ["Ranged Weapons"] }, into: "self", required: true }, { weight: { add: 10, on: "mount" } }],
  }),
  item("archeotech", { effects: [{ id: "power", pick: 1, pool: "power", into: "self" }, { weight: { difficulty: "power" } }] }),
  power("lidless-stare", "Telepathy", 7),
  power("whisper", "Telepathy", "TT/2"),
  power("fire", "Pyromancy"),
  power("flame", "Pyromancy"),
  // the Emperor's Blessing
  archetype("blessed", [{ id: "blessing", reroll: { stats: 2 } }]),
  // repeats and adjust
  archetype("traits", [{ id: "traits", roll: "traits-table", times: 2, repeats: "may" }]),
  table("traits-table", "D6", [row([1, 3], "Born Warrior", [{ stat: "WS", add: 5 }]), row([4, 6], "Eagle Eyes", [{ stat: "BS", add: 5 }])]),
  archetype("disciplines", [{ id: "psychic", roll: "disc-table", times: 3, repeats: "reroll" }]),
  table("disc-table", "D6", [row([1, 2], "Biomancy"), row([3, 4], "Telepathy"), row([5, 6], "Pyromancy")]),
  archetype("hunter", [{ id: "abilities", roll: "abilities-table", times: 2, rerollDuplicates: true, repeats: { or: "alien-table" } }]),
  table("abilities-table", "D6", [row([1, 3], "+10 WS", [{ stat: "WS", add: 10 }]), row([4, 6], "Dodge", [{ talent: "dodge" }])]),
  table("alien-table", "D6", [row([1, 6], "Claws", [{ talent: "claws" }])]),
  { id: "dodge", kind: "talent", name: "Dodge", source: src, text: "." },
  { id: "claws", kind: "talent", name: "Claws", source: src, text: "." },
  archetype("scavvy", [{ id: "mutation", roll: "hundred", adjust: { by: 10 } }]),
  archetype("tracker", [{ id: "skills", roll: "hundred", adjust: [{ when: { subtype: ["rookie"] }, by: 20, full: true }, { by: 10, full: true }] }]),
  table("hundred", "D100", [row([1, 30], "Low"), row([31, 40], "Mid"), row([41, 50], "High"), row([51, 100], "Top")]),
  // into an item
  archetype("helmed", [{ item: "helm" }, { id: "senses", roll: "senses", times: 2, repeats: "reroll", into: "helm" }]),
  item("helm"),
  item("eye"),
  table("senses", "D6", [row([1, 3], "Hearing", [{ item: "eye", variant: "Hearing" }]), row([4, 6], "Right eye", [{ item: "eye", variant: "Right eye" }])]),
  // one discipline
  archetype("psyker", [
    {
      id: "bonuses",
      pick: 2,
      sameDiscipline: true,
      from: [
        { id: "power-1", name: "Psychic Power", effects: [{ id: "power-1-pick", pick: 1, pool: "power" }] },
        { id: "power-2", name: "Psychic Power", effects: [{ id: "power-2-pick", pick: 1, pool: "power" }] },
      ],
    },
  ]),
].map((e) => Entry.parse(e));
const c = buildCompendium([{ pack: Pack.parse({ id: "t", name: "T" }), entries }]);
const rec = (archetype: string, patch: Partial<CharacterRecord> = {}): CharacterRecord => ({ ...newRecord(["t"], archetype, "fighter"), ...patch });
const THROW: RollFn = () => {
  throw new Error("rolled a die the record should have had");
};
/** Rolls the given faces in order, then 1s. */
const faces = (...fs: number[]): RollFn => {
  const q = [...fs];
  return () => q.shift() ?? 1;
};
const replays = (r: CharacterRecord) => assert.deepEqual(build(c, r, { mode: "random", roll: THROW }).record, r);

test("the test pack checks", () => {
  assert.deepEqual(checkCompendium(c), []);
});

test("a mounted item adds to its host's weight; Archeotech weighs its power's difficulty (a formula as it is)", () => {
  const b = build(c, rec("rifleman", { choices: { "archeotech/power": ["lidless-stare"] } }), { mode: "random", roll: seededRoller(1) });
  assert.deepEqual(b.warnings, []);
  const items = new Map(b.character.items.map((i) => [i.id, i]));
  assert.equal(items.get("rifle")?.weight, "30");
  assert.equal(items.get("bayonet")?.weight, undefined);
  assert.equal(items.get("archeotech")?.weight, "7");
  const sheet = toSheetCharacter(b.character, c);
  assert.equal(sheet.firearms.find((f) => f.name === "rifle")?.enc, "30");
  assert.ok(sheet.other.includes("archeotech (lidless-stare) Enc 7"), sheet.other.join("|"));
  const f = build(c, rec("rifleman", { choices: { "archeotech/power": ["whisper"] } }), { mode: "random", roll: seededRoller(1) });
  assert.equal(f.character.items.find((i) => i.id === "archeotech")?.weight, "TT/2");
});

test("the Emperor's Blessing: declined at random and when nothing answers; chosen stats are rolled again, the new result kept", () => {
  const r = build(c, rec("blessed"), { mode: "random", roll: faces(3) });
  assert.deepEqual(r.record.choices["blessed/blessing"], []);
  assert.equal(r.character.stats.WS.base, 43);
  replays(r.record);
  const old = build(c, rec("blessed", { dice: { "blessed/@stats:WS": [3] } }), { mode: "freeform", roll: THROW });
  assert.deepEqual(old.pending, []);
  assert.equal(old.character.stats.WS.final, 43);
  const chosen = build(c, rec("blessed", { dice: { "blessed/@stats:WS": [3] }, choices: { "blessed/blessing": ["WS"] } }), { mode: "freeform", roll: faces(9) });
  assert.deepEqual(chosen.record.dice["blessed/blessing:WS"], [9]);
  assert.equal(chosen.character.stats.WS.base, 49);
  replays(chosen.record);
  // only characteristics the stat line rolls are offered, at most two
  const p = ops.choiceOptions(c, chosen.record, "blessed/blessing");
  assert.deepEqual(p?.options.map((o) => o.id), ["WS"]);
  assert.equal(p?.min, 0);
});

test("repeats: may: a trait rolled twice is kept at random and when nothing answers; re-rolled when chosen", () => {
  const r = build(c, rec("traits"), { mode: "random", roll: faces(5, 1, 1) });
  assert.deepEqual(r.character.rolls.map((x) => x.label), ["Born Warrior", "Born Warrior"]);
  assert.deepEqual(r.record.choices["traits/traits#2:again"], ["no"]);
  assert.equal(r.character.stats.WS.final, 55);
  replays(r.record);
  const old = build(c, rec("traits", { dice: { "traits/@stats:WS": [5], "traits/traits#1": [1], "traits/traits#2": [2] } }), { mode: "freeform", roll: THROW });
  assert.deepEqual(old.pending, []);
  assert.equal(old.character.stats.WS.final, 55);
  // changing it: the options are there (it is never open), and "yes" rolls again
  const p = ops.choiceOptions(c, old.record, "traits/traits#2:again");
  assert.deepEqual(p?.options.map((o) => o.id), ["yes", "no"]);
  const yes = ops.choose(c, old.record, "traits/traits#2:again", ["yes"], { roll: faces(6) });
  const y = build(c, yes, { mode: "freeform", roll: THROW });
  assert.deepEqual(y.character.rolls.map((x) => x.label), ["Born Warrior", "Eagle Eyes"]);
  assert.ok(y.log.some((l) => l.key === "traits/traits#2" && l.rerolled));
});

test("repeats: reroll: D3 different results", () => {
  const r = build(c, rec("disciplines"), { mode: "random", roll: faces(5, 1, 2, 3, 1, 5) });
  assert.deepEqual(r.character.rolls.map((x) => x.label), ["Biomancy", "Telepathy", "Pyromancy"]);
  replays(r.record);
});

test("repeats: { or }: the same result (or a duplicate) rolls again, or on the other table instead", () => {
  // the second is a duplicate: random mode rolls again (as nothing
  // answering does, so "choose at random", which never sees it, agrees)
  const seen = new Set<string>();
  for (let s = 1; s <= 30; s++) {
    const r = build(c, rec("hunter", { dice: { "hunter/@stats:WS": [5], "hunter/abilities#1": [4], "hunter/abilities#2": [5] } }), { mode: "random", roll: seededRoller(s) });
    seen.add(r.record.choices["hunter/abilities#2:again"]?.[0] ?? "");
    replays(r.record);
  }
  assert.deepEqual([...seen].sort(), ["again"]);
  // nothing answering (an old record): rolled again, as before
  const old = build(c, rec("hunter", { dice: { "hunter/@stats:WS": [5], "hunter/abilities#1": [1], "hunter/abilities#2": [2], "hunter/abilities#2~2": [6] } }), { mode: "freeform", roll: THROW });
  assert.deepEqual(old.pending, []);
  assert.deepEqual(old.character.talents.map((t) => t.id), ["dodge"]);
  const or = build(c, { ...old.record, choices: { ...old.record.choices, "hunter/abilities#2:again": ["or"] } }, { mode: "freeform", roll: faces(3) });
  assert.deepEqual(or.character.talents.map((t) => t.id), ["claws"]);
  assert.deepEqual(or.record.dice["hunter/abilities#2:or"], [3]);
  replays(or.record);
});

test("adjust: up to N either way offers each row once; random mode and old records leave the roll", () => {
  const r = build(c, rec("scavvy"), { mode: "random", roll: faces(5, 35) });
  assert.deepEqual(r.character.rolls.map((x) => x.label), ["Mid"]);
  assert.deepEqual(r.record.choices["scavvy/mutation:adjust"], ["0"]);
  replays(r.record);
  const p = ops.choiceOptions(c, r.record, "scavvy/mutation:adjust");
  assert.deepEqual(p?.options, [
    { id: "-5", label: "Low" },
    { id: "0", label: "Mid" },
    { id: "+6", label: "High" },
  ]);
  const moved = build(c, { ...r.record, choices: { "scavvy/mutation:adjust": ["+6"] } }, { mode: "freeform", roll: THROW });
  assert.deepEqual(moved.character.rolls.map((x) => x.label), ["High"]);
  const old = build(c, rec("scavvy", { dice: { "scavvy/@stats:WS": [5], "scavvy/mutation": [35] } }), { mode: "freeform", roll: THROW });
  assert.deepEqual(old.pending, []);
  assert.deepEqual(old.character.rolls.map((x) => x.label), ["Mid"]);
});

test("adjust in full: exactly N or nothing, past the die's top landing on the last row", () => {
  const r = build(c, rec("tracker"), { mode: "random", roll: faces(5, 95) });
  // 95: -10 is 85 (Top again), +10 is past 100 (Top): one row, nothing to choose
  assert.equal(r.record.choices["tracker/skills:adjust"], undefined);
  assert.equal(ops.choiceOptions(c, r.record, "tracker/skills:adjust"), null);
  const at = build(c, rec("tracker"), { mode: "random", roll: faces(5, 41) });
  assert.deepEqual(ops.choiceOptions(c, at.record, "tracker/skills:adjust")?.options, [
    { id: "-10", label: "Mid" },
    { id: "0", label: "High" },
    { id: "+10", label: "Top" },
  ]);
});

test("a roll into an item: its rows' labels go on the item, nothing is granted", () => {
  const r = build(c, rec("helmed"), { mode: "random", roll: faces(5, 1, 2, 6) });
  assert.deepEqual(r.warnings, []);
  assert.deepEqual(r.character.items.map((i) => i.id), ["helm"]);
  assert.deepEqual(r.character.items[0].chosen?.map((x) => x.name), ["Hearing", "Right eye"]);
  assert.ok(toSheetCharacter(r.character, c).other.includes("helm (Hearing, Right eye)"));
  replays(r.record);
});

test("sameDiscipline: the first power taken fixes the discipline of the others", () => {
  const first = build(c, rec("psyker", { choices: { "psyker/bonuses": ["power-1", "power-2"], "psyker/power-1-pick": ["fire"] } }), { mode: "freeform", roll: faces(5) });
  // (Pyromancy's other power is the only one left: taken without asking)
  assert.deepEqual(first.pending, []);
  assert.deepEqual(first.character.powers.map((x) => x.id), ["fire", "flame"]);
  const tele = build(c, rec("psyker", { choices: { "psyker/bonuses": ["power-1", "power-2"], "psyker/power-1-pick": ["whisper"] } }), { mode: "freeform", roll: faces(5) });
  assert.deepEqual(tele.character.powers.map((x) => x.id).sort(), ["lidless-stare", "whisper"]);
  for (let s = 1; s <= 40; s++) {
    const r = build(c, rec("psyker"), { mode: "random", roll: seededRoller(s) });
    assert.deepEqual(r.warnings, [], `${s}`);
    assert.equal(new Set(r.character.powers.map((x) => c.powers.get(x.id)?.group)).size, 1, `${s}`);
  }
  // an override still bends it
  const o = build(c, rec("psyker", { choices: { "psyker/bonuses": ["power-1", "power-2"], "psyker/power-1-pick": ["fire"] }, overrides: [{ op: "choice", key: "psyker/power-2-pick", value: ["whisper"] }] }), { mode: "freeform", roll: faces(5) });
  assert.deepEqual(o.character.powers.map((x) => x.id).sort(), ["fire", "whisper"]);
});
