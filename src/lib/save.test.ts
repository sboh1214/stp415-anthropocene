import test from "node:test";
import assert from "node:assert/strict";
import { parseSavedSession } from "./save.ts";
import type { Session } from "./save.ts";
import {
  SPECIMENS,
  CARDS,
  buildDeck,
  createDebate,
  getCurrentOpponent,
  getCardPower,
  playCard,
  endTurn,
  removeDoubt,
} from "./game.ts";
import type { Mode } from "./game.ts";

const collected = SPECIMENS.map((specimen) => specimen.id);
function session(
  mode: Mode = "demo",
  representatives = ["plutonium", "plastic", "bird"],
): Session {
  return {
    version: 1,
    stage: "negotiate",
    mode,
    collected,
    representatives,
    upgraded: [],
    debate: createDebate(buildDeck(representatives), mode),
    naming: "",
    puzzleSolved: true,
  };
}

test("valid early stages and real serialized council states are accepted", () => {
  const saved = session();
  assert.deepEqual(parseSavedSession(JSON.stringify(saved)), saved);
  const listen: Session = {
    ...saved,
    stage: "listen",
    collected: [],
    representatives: [],
    debate: null,
    puzzleSolved: false,
  };
  assert.deepEqual(parseSavedSession(JSON.stringify(listen)), listen);
  const speak: Session = { ...saved, stage: "speak", debate: null };
  assert.deepEqual(parseSavedSession(JSON.stringify(speak)), speak);
});

test("malformed JSON, unsupported versions, invalid enums and non-object saves are ignored", () => {
  for (const raw of ["", "{", "null", "[]", "42", '"listen"'])
    assert.equal(parseSavedSession(raw), null);
  const saved = session();
  for (const patch of [
    { version: 2 },
    { stage: "home" },
    { stage: ["negotiate"] },
    { mode: "turbo" },
    { puzzleSolved: "yes" },
  ]) {
    assert.equal(
      parseSavedSession(JSON.stringify({ ...saved, ...patch })),
      null,
    );
  }
});

test("representative and upgrade consistency cannot be forged by corrupted storage", () => {
  const saved = session();
  for (const patch of [
    { collected: ["unknown"] },
    { collected: ["bird", "bird", "bird"] },
    { collected: ["bird", "plastic", "chicken"] },
    { representatives: ["bird", "bird"] },
    { upgraded: ["bird", "plastic", "plutonium"] },
    { upgraded: ["silicon"] },
    { puzzleSolved: false },
    { naming: "unknown" },
  ])
    assert.equal(
      parseSavedSession(JSON.stringify({ ...saved, ...patch })),
      null,
    );
});

test("incomplete and out-of-bounds debate payloads do not reach React rendering", () => {
  const saved = session();
  for (const patch of [
    { mode: "full" },
    { deck: [] },
    { deck: ["__proto__"] },
    { hand: ["unknown"] },
    { hand: Array(6).fill("doubt") },
    { results: undefined },
    { log: null },
    { round: 0 },
    { energy: -1 },
    { energy: 4 },
    { resolve: 999 },
    { trust: 101 },
    { trust: 71 },
    { exaggerations: -1 },
    { votes: 3 },
    { opponentIndex: 2 },
    { finished: true },
    { drawPile: [saved.debate!.hand[0], ...saved.debate!.drawPile] },
  ])
    assert.equal(
      parseSavedSession(
        JSON.stringify({ ...saved, debate: { ...saved.debate, ...patch } }),
      ),
      null,
    );
  assert.equal(
    parseSavedSession(JSON.stringify({ ...saved, debate: null })),
    null,
  );
});

test("naming and ending require a completed debate and an actually unlocked proposal", () => {
  const saved = session("demo", ["plastic", "bird"]);
  assert.equal(
    parseSavedSession(JSON.stringify({ ...saved, stage: "naming" })),
    null,
  );
  while (!saved.debate!.finished) saved.debate = endTurn(saved.debate!);
  assert.ok(parseSavedSession(JSON.stringify({ ...saved, stage: "naming" })));
  assert.equal(
    parseSavedSession(JSON.stringify({ ...saved, stage: "ending" })),
    null,
  );
  assert.equal(
    parseSavedSession(
      JSON.stringify({ ...saved, stage: "ending", naming: "epoch" }),
    ),
    null,
  );
  assert.ok(
    parseSavedSession(
      JSON.stringify({ ...saved, stage: "ending", naming: "event" }),
    ),
  );
});

test("duplicate doubt cards are legitimate, and each valid removal still restores", () => {
  const saved = session();
  while (saved.debate!.opponentIndex === 0)
    saved.debate = endTurn(saved.debate!);
  assert.equal(saved.debate!.hand.filter((id) => id === "doubt").length, 2);
  assert.ok(parseSavedSession(JSON.stringify(saved)));
  saved.debate = removeDoubt(saved.debate!);
  assert.ok(parseSavedSession(JSON.stringify(saved)));
  saved.debate = removeDoubt(saved.debate!);
  assert.ok(parseSavedSession(JSON.stringify(saved)));
});

test("all allowed assemblies restore correctly throughout both engine modes", () => {
  for (const mode of ["demo", "full"] as Mode[]) {
    for (let mask = 1; mask < 64; mask++) {
      const ids = SPECIMENS.filter((_, index) => mask & (1 << index)).map(
        (specimen) => specimen.id,
      );
      if (ids.length < 2) continue;
      const saved = session(mode, ids);
      saved.upgraded = ids.slice(0, 2);
      saved.debate = createDebate(buildDeck(ids, saved.upgraded), mode);
      for (let count = 0; !saved.debate.finished && count < 150; count++) {
        assert.ok(
          parseSavedSession(JSON.stringify(saved)),
          `${mode}/${mask} cannot restore turn ${count}`,
        );
        const opponent = getCurrentOpponent(saved.debate)!;
        const hand = saved.debate.hand
          .filter(
            (id) => id !== "doubt" && CARDS[id].cost <= saved.debate!.energy,
          )
          .sort(
            (a, b) =>
              getCardPower(b, opponent) / CARDS[b].cost -
              getCardPower(a, opponent) / CARDS[a].cost,
          );
        saved.debate = hand.length
          ? playCard(saved.debate, hand[0], count % 3 === 1)
          : endTurn(saved.debate);
      }
      assert.ok(parseSavedSession(JSON.stringify(saved)));
      assert.ok(
        parseSavedSession(
          JSON.stringify({ ...saved, stage: "ending", naming: "event" }),
        ),
      );
    }
  }
});
