import test from "node:test";
import assert from "node:assert/strict";
import {
  CHALLENGES,
  EVIDENCE,
  JURORS,
  ROUNDS,
  SOURCES,
  advanceRound,
  answerChallenge,
  createCampaign,
  getChallenges,
  getVerdict,
  recordResearch,
  validateSave,
} from "./tribunal.ts";
import type {
  CampaignState,
  Faction,
  MiniResult,
  PlayMode,
  ResponseStance,
} from "./tribunal-types.ts";

const factions: Faction[] = ["ratify", "defer"];
function researchRound(state: CampaignState, score = 8): CampaignState {
  for (const kind of ROUNDS[state.round].minis) {
    const result: MiniResult = {
      kind,
      score,
      maxScore: 10,
      evidence:
        kind === "core"
          ? ["fallout", "ash", "plastic"]
          : kind === "timeline"
            ? ["history", "acceleration"]
            : ["inequality"],
      detail: "모식 자료를 비교한 연습 결과",
    };
    state = recordResearch(state, result);
  }
  return state;
}
function answerRound(
  state: CampaignState,
  correct: boolean | ((index: number) => boolean),
): CampaignState {
  for (const [index, challenge] of getChallenges(
    state.faction,
    state.round,
    state.mode,
  ).entries()) {
    const yes = typeof correct === "function" ? correct(index) : correct;
    state = answerChallenge(
      state,
      challenge.id,
      challenge.stance,
      yes ? challenge.required : [],
    ).state;
  }
  return state;
}
function finish(
  faction: Faction,
  mode: PlayMode,
  correct: boolean | ((index: number) => boolean),
): CampaignState {
  let state = createCampaign(faction, mode, 415);
  for (let round = 0; round < (mode === "demo" ? 1 : 3); round++) {
    state = answerRound(researchRound(state), correct);
    if (!state.completed) state = advanceRound(state);
  }
  return state;
}

// These tests validate the disclosed game rubric, not a scientifically correct
// political outcome. Both factions must have real winning and losing paths.
test("the evidence and every public challenge have valid source and juror references", () => {
  assert.equal(EVIDENCE.length, 6);
  assert.equal(JURORS.length, 5);
  for (const card of EVIDENCE) {
    assert.ok(SOURCES[card.source]);
    assert.ok(card.fact && card.limit);
  }
  for (const source of SOURCES)
    assert.equal(new URL(source.url).protocol, "https:");
  for (const faction of factions) {
    assert.equal(CHALLENGES[faction].length, 12);
    assert.equal(
      new Set(CHALLENGES[faction].map((challenge) => challenge.id)).size,
      12,
    );
    for (const challenge of CHALLENGES[faction]) {
      assert.ok(JURORS[challenge.target]);
      assert.ok(
        challenge.required.length >= 1 && challenge.required.length <= 2,
      );
      assert.ok(
        [...challenge.required, ...(challenge.optional ?? [])].every((id) =>
          EVIDENCE.some((card) => card.id === id),
        ),
      );
      assert.ok(
        challenge.explanation && challenge.limitation && challenge.opponentUse,
      );
    }
  }
});

test("both factions start with the same neutral panel and one fixed vote on each side", () => {
  for (const faction of factions) {
    const state = createCampaign(faction, "campaign", 7);
    assert.deepEqual(state.jurors, [0, 0, 0, 0, 0]);
    assert.deepEqual(state.evidence, {});
    assert.deepEqual(getVerdict(state), {
      player: 1,
      opponent: 1,
      abstain: 5,
      outcome: "review",
      ratify: 1,
      defer: 1,
    });
    assert.ok(validateSave(state));
  }
  assert.equal(createCampaign("ratify", "demo", NaN).seed, 1);
});

test("a supported response adds two only to its targeted juror without mutating the input", () => {
  const state = createCampaign("ratify", "demo", 1);
  const before = structuredClone(state);
  const challenge = getChallenges(state.faction, 0, state.mode)[0];
  const result = answerChallenge(
    state,
    challenge.id,
    challenge.stance,
    challenge.required,
  );
  assert.equal(result.record.correct, true);
  assert.equal(result.state.jurors[challenge.target], 2);
  assert.deepEqual(state, before);
  assert.equal(result.state.jurors.filter((n) => n !== 0).length, 1);
  result.record.evidence.length = 0;
  assert.ok(
    result.state.answers[0].evidence.length > 0,
    "returned record must not alias the saved record",
  );
});

test("relevant evidence, not merely the correct response button, determines support", () => {
  const state = createCampaign("ratify", "demo", 1);
  const challenge = getChallenges(state.faction, 0, state.mode)[0];
  const result = answerChallenge(state, challenge.id, challenge.stance, [
    "plastic",
  ]);
  assert.equal(result.record.correct, false);
  assert.equal(result.state.jurors[challenge.target], -1);
  assert.match(result.record.explanation, /이번 연습의 심사 기준/);
});

test("a wrong stance and a timed-out empty submission lose one point", () => {
  const state = createCampaign("defer", "demo", 1);
  const challenge = getChallenges(state.faction, 0, state.mode)[0];
  const wrongStance: ResponseStance =
    challenge.stance === "challenge" ? "concede" : "challenge";
  assert.equal(
    answerChallenge(state, challenge.id, wrongStance, challenge.required).record
      .correct,
    false,
  );
  const timedOut = answerChallenge(state, challenge.id, "challenge", []);
  assert.equal(timedOut.state.jurors[challenge.target], -1);
});

test("submissions cannot stack cards, duplicate a card or use an unknown id", () => {
  const state = createCampaign("ratify", "demo", 1);
  const challenge = getChallenges(state.faction, 0, state.mode)[0];
  assert.throws(
    () =>
      answerChallenge(state, challenge.id, challenge.stance, [
        "fallout",
        "history",
        "ash",
      ]),
    RangeError,
  );
  assert.throws(
    () =>
      answerChallenge(state, challenge.id, challenge.stance, [
        "fallout",
        "fallout",
      ]),
    RangeError,
  );
  assert.throws(
    () =>
      answerChallenge(state, challenge.id, challenge.stance, [
        "unknown" as "fallout",
      ]),
    RangeError,
  );
  assert.equal(state.answers.length, 0);
});

test("demo questions cover three distinct jurors and require all three kinds of response", () => {
  for (const faction of factions) {
    const questions = getChallenges(faction, 0, "demo");
    assert.deepEqual(
      questions.map((question) => question.target),
      [0, 2, 3],
    );
    assert.deepEqual(
      new Set(questions.map((question) => question.stance)),
      new Set(["challenge", "qualify", "concede"]),
    );
    let state = createCampaign(faction, "demo", 1);
    for (const question of questions)
      state = answerChallenge(
        state,
        question.id,
        "challenge",
        question.required,
      ).state;
    assert.notEqual(
      getVerdict(state).outcome,
      "win",
      "Blindly objecting is not a winning policy",
    );
  }
});

test("duplicate responses are idempotent and a finished hearing cannot accept a new answer", () => {
  const state = finish("ratify", "demo", true);
  const question = getChallenges("ratify", 0, "demo")[0];
  const repeated = answerChallenge(
    state,
    question.id,
    question.stance,
    question.required,
  );
  assert.strictEqual(repeated.state, state);
  assert.equal(repeated.state.answers.length, 3);
  assert.throws(
    () => answerChallenge(state, "ratify-1-0", "concede", ["history"]),
    RangeError,
  );
  assert.strictEqual(advanceRound(state), state);
});

test("future or other-faction challenges cannot affect the current hearing", () => {
  const state = createCampaign("ratify", "campaign", 1);
  assert.throws(
    () => answerChallenge(state, "ratify-1-0", "concede", ["history"]),
    RangeError,
  );
  assert.throws(
    () => answerChallenge(state, "defer-0-0", "qualify", ["fallout"]),
    RangeError,
  );
  assert.equal(state.answers.length, 0);
});

test("research strengthens documents and review tokens without awarding votes", () => {
  const state = createCampaign("ratify", "demo", 1);
  const partial = recordResearch(state, {
    kind: "core",
    score: 5,
    maxScore: 10,
    evidence: ["fallout"],
    detail: "모식 비교",
  });
  assert.equal(partial.evidence.fallout, 1);
  assert.equal(partial.reviewTokens, 1);
  assert.deepEqual(partial.jurors, state.jurors);
  const strong = recordResearch(partial, {
    kind: "timeline",
    score: 10,
    maxScore: 10,
    evidence: ["history"],
    detail: "시간 비교",
  });
  assert.equal(strong.evidence.history, 2);
  assert.equal(strong.reviewTokens, 2);
  const duplicate = recordResearch(strong, {
    kind: "timeline",
    score: 10,
    maxScore: 10,
    evidence: ["history"],
    detail: "중복",
  });
  assert.strictEqual(duplicate, strong);
  assert.strictEqual(
    recordResearch(state, {
      kind: "core",
      score: 20,
      maxScore: 10,
      evidence: [],
      detail: "잘못된 점수",
    }),
    state,
  );
});

test("review tokens cap at three, while spent tokens remain valid in a save", () => {
  let state = answerRound(
    researchRound(createCampaign("defer", "campaign", 1)),
    true,
  );
  state = researchRound(advanceRound(state));
  assert.equal(state.reviewTokens, 3);
  assert.ok(validateSave({ ...state, reviewTokens: 0 }));
  assert.equal(validateSave({ ...state, reviewTokens: 4 }), null);
  assert.equal(
    validateSave({ ...createCampaign("defer", "demo", 1), reviewTokens: 1 }),
    null,
  );
});

test("rounds cannot be skipped and only the final hearing completes a campaign", () => {
  const initial = createCampaign("ratify", "campaign", 1);
  assert.strictEqual(advanceRound(initial), initial);
  let state = answerRound(researchRound(initial), true);
  assert.equal(state.completed, false);
  state = advanceRound(state);
  assert.equal(state.round, 1);
  state = advanceRound(answerRound(researchRound(state), true));
  assert.equal(state.round, 2);
  state = answerRound(researchRound(state), true);
  assert.equal(state.completed, true);
  assert.equal(state.answers.length, 12);
});

test("each faction has genuine demo win, loss and review outcomes", () => {
  for (const faction of factions) {
    const win = getVerdict(finish(faction, "demo", true));
    const loss = getVerdict(finish(faction, "demo", false));
    const review = getVerdict(finish(faction, "demo", (i) => i < 2));
    assert.deepEqual(
      [win.player, win.opponent, win.abstain, win.outcome],
      [4, 1, 2, "win"],
    );
    assert.deepEqual(
      [loss.player, loss.opponent, loss.abstain, loss.outcome],
      [1, 4, 2, "loss"],
    );
    assert.deepEqual(
      [review.player, review.opponent, review.abstain, review.outcome],
      [3, 2, 2, "review"],
    );
    assert.equal(win.ratify, faction === "ratify" ? 4 : 1);
    assert.equal(win.defer, faction === "defer" ? 4 : 1);
  }
});

test("both factions can win or lose a full campaign and every panel stays in bounds", () => {
  for (const faction of factions) {
    for (const correct of [true, false]) {
      const state = finish(faction, "campaign", correct);
      assert.equal(getVerdict(state).outcome, correct ? "win" : "loss");
      assert.ok(state.jurors.every((n) => n >= -3 && n <= 3));
      assert.ok(
        state.jurors.some((n) => n === (correct ? 3 : -3)),
        "Repeated arguments saturate the declared range",
      );
      assert.ok(validateSave(state));
    }
  }
});

test("a review outcome is reachable in a full campaign without fabricating votes", () => {
  for (const faction of factions) {
    let found: CampaignState | undefined;
    // Exhaust the public 12-answer rubric; no hidden persuasion rolls exist.
    for (let mask = 0; mask < 4096 && !found; mask++) {
      let state = createCampaign(faction, "campaign", 1);
      let index = 0;
      for (let round = 0; round < 3; round++) {
        state = researchRound(state);
        for (const challenge of getChallenges(faction, round, "campaign")) {
          state = answerChallenge(
            state,
            challenge.id,
            challenge.stance,
            mask & (1 << index++) ? challenge.required : [],
          ).state;
        }
        if (!state.completed) state = advanceRound(state);
      }
      if (getVerdict(state).outcome === "review") found = state;
    }
    assert.ok(found);
    assert.ok(validateSave(found));
  }
});

test("valid partial and complete sessions survive JSON serialization without aliasing", () => {
  for (const faction of factions) {
    let state = createCampaign(faction, "campaign", 1);
    for (let round = 0; round < 3; round++) {
      state = researchRound(state);
      for (const challenge of getChallenges(faction, round, "campaign")) {
        assert.deepEqual(
          validateSave(JSON.parse(JSON.stringify(state))),
          state,
        );
        state = answerChallenge(
          state,
          challenge.id,
          challenge.stance,
          challenge.required,
        ).state;
      }
      if (!state.completed) state = advanceRound(state);
    }
    const restored = validateSave(state)!;
    restored.jurors[0] = -3;
    restored.research[0].evidence.length = 0;
    assert.notEqual(restored.jurors[0], state.jurors[0]);
    assert.ok(state.research[0].evidence.length > 0);
  }
});

test("corrupted saves cannot forge jurors, correctness, evidence, rounds or completions", () => {
  const valid = finish("ratify", "demo", true);
  const corrupted: unknown[] = [
    null,
    [],
    "bad",
    { ...valid, version: 2 },
    { ...valid, round: 2 },
    { ...valid, jurors: [3, 3, 3, 3, 3] },
    { ...valid, completed: false },
    { ...valid, evidence: { fallout: 999 } },
    { ...valid, answers: [...valid.answers, valid.answers[0]] },
    {
      ...valid,
      answers: valid.answers.map((answer, index) =>
        index ? answer : { ...answer, correct: false },
      ),
    },
    {
      ...valid,
      answers: valid.answers.map((answer, index) =>
        index ? answer : { ...answer, target: 4 },
      ),
    },
    { ...valid, research: [{ ...valid.research[0], score: NaN }] },
    {
      ...valid,
      answers: valid.answers.map((answer, index) =>
        index ? answer : { ...answer, evidence: ["unknown"] },
      ),
    },
  ];
  for (const value of corrupted) assert.equal(validateSave(value), null);
});

test("optional context is accepted only with the required evidence and reinforcement awards no extra vote", () => {
  let state = createCampaign("defer", "campaign", 1);
  state = advanceRound(answerRound(researchRound(state), true));
  state = researchRound(state);
  const challenge = getChallenges("defer", 1, "campaign")[0];
  const base = state.jurors[challenge.target];
  const result = answerChallenge(state, challenge.id, challenge.stance, [
    ...challenge.required,
    ...challenge.optional!,
  ]);
  assert.equal(result.record.correct, true);
  assert.equal(result.state.jurors[challenge.target], Math.min(3, base + 2));
  assert.match(result.record.explanation, /보강 자료의 한계/);
  assert.equal(
    answerChallenge(state, challenge.id, challenge.stance, challenge.optional!)
      .record.correct,
    false,
  );
});
