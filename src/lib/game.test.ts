import test from "node:test";
import assert from "node:assert/strict";
import {
  SPECIMENS,
  CARDS,
  NAMINGS,
  SOURCES,
  OPPONENTS,
  buildDeck,
  createDebate,
  playCard,
  endTurn,
  removeDoubt,
  getCurrentOpponent,
  getCardPower,
  getOpponents,
  getAvailableNamings,
  getOutcome,
} from "./game.ts";
import type { DebateState, Mode } from "./game.ts";

function finishStrategically(
  initial: DebateState,
  exaggerate = false,
): DebateState {
  let state = initial;
  for (let i = 0; !state.finished && i < 150; i++) {
    const opponent = getCurrentOpponent(state)!;
    const playable = state.hand
      .filter((id) => id !== "doubt" && CARDS[id].cost <= state.energy)
      .sort(
        (a, b) =>
          getCardPower(b, opponent) / CARDS[b].cost -
          getCardPower(a, opponent) / CARDS[a].cost,
      );
    state = playable.length
      ? playCard(state, playable[0], exaggerate)
      : endTurn(state);
    assert.ok(state.energy >= 0 && state.energy <= 3);
    assert.ok(state.hand.length <= 5);
    assert.ok(state.trust >= 0 && state.trust <= 100);
    assert.ok(state.resolve >= 0);
  }
  assert.equal(state.finished, true, "Every legal run must terminate");
  return state;
}

test("all playable artifacts and naming claims have a cited source", () => {
  const sources = new Set(SOURCES.map((s) => s.id));
  for (const item of [...SPECIMENS, ...NAMINGS])
    assert.ok(sources.has(item.sourceId));
  for (const source of SOURCES)
    assert.equal(new URL(source.url).protocol, "https:");
});

test("deck building excludes removed representatives and upgrades only selected testimony", () => {
  const deck = buildDeck(["plutonium", "bird"], ["bird"]);
  assert.equal(deck.length, 4);
  assert.ok(
    deck
      .filter((id) => CARDS[id].specimenId === "bird")
      .every((id) => CARDS[id].upgraded),
  );
  assert.ok(
    deck.every((id) => ["bird", "plutonium"].includes(CARDS[id].specimenId)),
  );
  assert.throws(() => createDebate([], "demo"));
  assert.throws(() => createDebate(["unknown"], "demo"));
});

test("three distinct categories can persuade the entire short council without exaggeration", () => {
  const state = finishStrategically(
    createDebate(buildDeck(["plutonium", "plastic", "bird"]), "demo"),
  );
  assert.equal(state.votes, 3);
  assert.equal(state.trust, 100);
  assert.equal(getOutcome(state).representation, 50);
  assert.equal(getOutcome(state).passed, true);
});

test("full six-representative council can finish with high inclusion and fidelity", () => {
  const state = finishStrategically(
    createDebate(buildDeck(SPECIMENS.map((s) => s.id)), "full"),
  );
  assert.equal(state.results.length, 5);
  assert.equal(getOutcome(state).passed, true);
  assert.equal(getOutcome(state).representation, 100);
  assert.equal(getOutcome(state).fidelity, 100);
});

test("a narrow evidence type cannot automatically win every intellectual disagreement", () => {
  const state = finishStrategically(
    createDebate(buildDeck(["plutonium"]), "full"),
  );
  assert.equal(state.votes, 1);
  assert.equal(getOutcome(state).passed, false);
});

test("ending every turn without testimony reaches a real 0-vote loss", () => {
  let state = createDebate(buildDeck(["plutonium", "bird"]), "demo");
  for (let i = 0; i < 9; i++) state = endTurn(state);
  assert.equal(state.finished, true);
  assert.equal(state.votes, 0);
  assert.equal(state.results.length, 3);
  assert.ok(
    state.results.every((result) => result.rounds === 3 && !result.won),
  );
  assert.equal(getOutcome(state).passed, false);
});

test("unsupported, missing, unaffordable, and post-game actions leave the state untouched", () => {
  const initial = createDebate(buildDeck(["plutonium"]), "demo");
  assert.equal(playCard(initial, "unrecognized"), initial);
  assert.equal(playCard(initial, "bird-route"), initial);
  assert.equal(playCard({ ...initial, energy: 0 }, initial.hand[0]).energy, 0);
  assert.equal(removeDoubt(initial), initial);
  const finished = finishStrategically(initial);
  assert.equal(endTurn(finished), finished);
  assert.equal(playCard(finished, "plutonium-signal"), finished);
});

test("playing a card does not mutate previous state or its arrays", () => {
  const state = createDebate(buildDeck(["plutonium", "bird"]), "demo");
  const saved = JSON.stringify(state);
  const next = playCard(state, state.hand[0]);
  assert.notEqual(next, state);
  assert.equal(JSON.stringify(state), saved);
});

test("a matching evidence criterion has a visible mechanical advantage", () => {
  const opponent = OPPONENTS[0];
  assert.equal(getCardPower("plutonium-signal", opponent), 6);
  assert.equal(getCardPower("bird-route", opponent), 1);
  assert.equal(getCardPower("plutonium-signal", opponent, true), 12);
});

test("exaggeration buys power at a cumulative fidelity cost and triggers source scrutiny", () => {
  let state = createDebate(buildDeck(["plutonium", "plastic", "bird"]), "demo");
  state = { ...state, hand: ["bird-route", "plastic-cycle"], resolve: 18 };
  const first = playCard(state, "bird-route", true);
  assert.equal(first.trust, 86);
  assert.equal(first.resolve, 16);
  const second = playCard(first, "plastic-cycle", true);
  assert.equal(second.trust, 72);
  assert.equal(second.resolve, 18);
  assert.match(second.lastEvent, /출처 추궁/);
  const outcome = getOutcome(
    finishStrategically(
      createDebate(buildDeck(["plutonium", "plastic", "bird"]), "demo"),
      true,
    ),
  );
  assert.ok(outcome.fidelity < 58);
  assert.match(outcome.title, /목소리는 흐려졌다/);
});

test("the lobbyist adds obstruction that can be removed at a real action cost", () => {
  let state = createDebate(buildDeck(["plutonium", "plastic", "bird"]), "demo");
  while (state.opponentIndex === 0) state = endTurn(state);
  assert.equal(getCurrentOpponent(state)?.id, "lobbyist");
  assert.equal(state.hand.filter((id) => id === "doubt").length, 2);
  const next = removeDoubt(state);
  assert.equal(next.energy, 2);
  assert.equal(next.hand.filter((id) => id === "doubt").length, 1);
  assert.equal(next.hand.length, 5);
  assert.equal(state.hand.filter((id) => id === "doubt").length, 2);
});

test("available names follow the actual retained evidence, not the original collection", () => {
  assert.deepEqual(
    getAvailableNamings(buildDeck(["plutonium"])).map((n) => n.id),
    ["epoch"],
  );
  assert.deepEqual(
    getAvailableNamings(buildDeck(["chicken", "bird"])).map((n) => n.id),
    ["event"],
  );
  assert.deepEqual(
    getAvailableNamings(buildDeck(["plastic", "bird"])).map((n) => n.id),
    ["event", "capital"],
  );
  assert.deepEqual(
    getAvailableNamings(buildDeck(["plutonium", "plastic", "bird"])).map(
      (n) => n.id,
    ),
    ["epoch", "event", "capital"],
  );
});

test("every representative combination finishes deterministically with valid state bounds", () => {
  for (const mode of ["demo", "full"] as Mode[]) {
    for (let mask = 1; mask < 64; mask++) {
      const ids = SPECIMENS.filter((_, index) => mask & (1 << index)).map(
        (s) => s.id,
      );
      const initial = createDebate(buildDeck(ids, ids.slice(0, 2)), mode);
      const result = finishStrategically(initial);
      assert.equal(result.results.length, getOpponents(mode).length);
      assert.deepEqual(finishStrategically(initial), result);
      assert.ok(result.votes <= getOpponents(mode).length);
    }
  }
});

test("JSON-persisted mid-negotiation state resumes with the same future outcome", () => {
  let original = createDebate(
    buildDeck(["plutonium", "plastic", "bird"], ["bird"]),
    "full",
  );
  original = playCard(original, original.hand[0], true);
  original = endTurn(original);
  const restored = JSON.parse(JSON.stringify(original)) as DebateState;
  assert.deepEqual(
    finishStrategically(restored),
    finishStrategically(original),
  );
});

test("two identical doubt slots clear one at a time and never charge more than one action each", () => {
  let state = createDebate(buildDeck(["plutonium", "plastic", "bird"]), "demo");
  while (state.opponentIndex === 0) state = endTurn(state);
  const once = removeDoubt(state);
  const twice = removeDoubt(once);
  assert.equal(once.hand.filter((id) => id === "doubt").length, 1);
  assert.equal(twice.hand.filter((id) => id === "doubt").length, 0);
  assert.equal(twice.energy, 1);
  assert.equal(removeDoubt(twice), twice);
});

test("every allowed two-representative assembly has at least one possible naming", () => {
  for (let a = 0; a < SPECIMENS.length; a++) {
    for (let b = a + 1; b < SPECIMENS.length; b++) {
      assert.ok(
        getAvailableNamings(buildDeck([SPECIMENS[a].id, SPECIMENS[b].id]))
          .length >= 1,
      );
    }
  }
});

test("long full-mode sessions retain their opening testimony in the exported council history", () => {
  let state = createDebate(
    buildDeck(SPECIMENS.map((specimen) => specimen.id)),
    "full",
  );
  const opening = state.log[0];
  for (let i = 0; !state.finished && i < 150; i++) {
    const cheap = state.hand.find(
      (id) => id !== "doubt" && CARDS[id].cost === 1 && state.energy >= 1,
    );
    state = cheap ? playCard(state, cheap) : endTurn(state);
  }
  assert.equal(state.finished, true);
  assert.ok(
    state.log.length > 40,
    "This run must exercise the old truncation boundary",
  );
  assert.equal(state.log[0], opening);
  for (const opponent of getOpponents("full")) {
    assert.ok(
      state.log.some((line) => line.startsWith(`${opponent.name}의 발언.`)),
    );
  }
});
