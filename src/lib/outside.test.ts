import test from "node:test";
import assert from "node:assert/strict";
import {
  BOARD,
  DOCK,
  INITIAL_CONTAINER_COUNT,
  ITEM_RADIUS,
  RECOVERY_HOLD,
  RETURN_HOLD,
  TRAY,
  createGame,
  getResult,
  getStage,
  isDocked,
  stepGame,
} from "./outside.ts";
import type { OutsideState } from "./outside.ts";

function assertConserved(state: OutsideState) {
  assert.equal(
    state.items.filter((item) => item.kind === "container").length,
    INITIAL_CONTAINER_COUNT,
  );
  assert.equal(
    new Set(state.items.map((item) => item.id)).size,
    state.items.length,
  );
  assert.equal(
    state.items.filter((item) => item.kind === "residue").length +
      state.residueReserve,
    state.initialResidueReserve,
  );
  assert.ok(state.tray.cargo.length <= TRAY.capacity);
  assert.equal(new Set(state.tray.cargo).size, state.tray.cargo.length);
  assert.deepEqual(
    state.items
      .filter((item) => item.status === "cargo")
      .map((item) => item.id)
      .sort(),
    [...state.tray.cargo].sort(),
  );
  for (const item of state.items) {
    assert.ok(Number.isFinite(item.x) && Number.isFinite(item.y));
    assert.ok(item.history.length > 0);
    assert.ok(item.cycles >= 0);
    assert.ok(item.timer >= 0);
  }
}

function moveToward(
  state: OutsideState,
  x: number,
  y: number,
  dt = 1 / 60,
  speed = 1200,
) {
  const dx = x - state.tray.x,
    dy = y - state.tray.y;
  const distance = Math.hypot(dx, dy);
  const ratio = Math.min(1, (speed * dt) / (distance || 1));
  return stepGame(state, dt, {
    x: state.tray.x + dx * ratio,
    y: state.tray.y + dy * ratio,
  });
}

function playActive(initial: OutsideState) {
  let state = initial;
  let returning = false;
  for (let i = 0; !state.ended && i < initial.duration * 60 + 5; i++) {
    const falling = state.items
      .filter((item) => item.status === "falling")
      .sort((a, b) => b.y - a.y)[0];
    const ground = state.items.find((item) => item.status === "ground");
    if (
      state.tray.cargo.length >= 2 ||
      (state.tray.cargo.length && !falling && !ground)
    )
      returning = true;
    if (!state.tray.cargo.length) returning = false;
    if (returning) state = moveToward(state, DOCK.x + 5, DOCK.y + 5);
    else if (falling)
      state = moveToward(
        state,
        falling.x - TRAY.width / 2,
        Math.min(540, Math.max(340, falling.y + 65 - TRAY.opening)),
      );
    else if (ground) state = moveToward(state, ground.x - TRAY.width / 2, 570);
    else state = stepGame(state, 1 / 60);
    assertConserved(state);
  }
  return state;
}

test("an unattended run reaches its exact endpoint and preserves every leftover", () => {
  const initial = createGame("probe");
  initial.tray.x = 440;
  initial.tray.y = 100;
  const state = stepGame(initial, 45);
  assert.equal(state.ended, true);
  assert.equal(state.time, 45);
  assert.equal(state.stats.delivered, INITIAL_CONTAINER_COUNT);
  assert.equal(state.stats.returned, 0);
  assert.equal(
    state.items.filter((item) => item.status === "ground").length,
    INITIAL_CONTAINER_COUNT + 1,
  );
  assertConserved(state);
  assert.strictEqual(stepGame(state, 20), state);
  assert.equal(state.events.filter((event) => event.type === "end").length, 1);
});

test("catching needs a physical opening intersection; a remote tray cannot catch", () => {
  const base = createGame();
  base.nextProduction = 99;
  const item = base.items[0];
  Object.assign(item, { status: "falling", x: 850, y: 388, vy: 100 });
  const distant = stepGame(base, 0.1, { x: 100, y: 380 });
  assert.equal(distant.items[0].status, "falling");
  const caught = stepGame(base, 0.1, { x: 770, y: 380 });
  assert.equal(caught.items[0].status, "cargo");
  assert.deepEqual(caught.tray.cargo, [item.id]);
  assert.equal(
    base.items[0].status,
    "falling",
    "stepGame must not mutate the caller's state",
  );
  assertConserved(caught);
});

test("a full recovery window leaves the fourth object in the world", () => {
  const base = createGame();
  base.nextProduction = 99;
  base.tray = {
    x: 770,
    y: 380,
    cargo: base.items.slice(0, 3).map((item) => item.id),
    dockProgress: 0,
  };
  base.items.slice(0, 3).forEach((item) => {
    item.status = "cargo";
  });
  Object.assign(base.items[3], { status: "falling", x: 850, y: 388, vy: 100 });
  const state = stepGame(base, 3);
  assert.equal(state.items[3].status, "ground");
  assert.equal(state.items.length, INITIAL_CONTAINER_COUNT);
  assertConserved(state);
});

test("ground recovery takes a short deliberate hold and can undo a miss", () => {
  const base = createGame();
  base.nextProduction = 99;
  base.tray.x = 770;
  base.tray.y = 570;
  Object.assign(base.items[0], {
    status: "ground",
    x: 850,
    y: BOARD.groundY - ITEM_RADIUS,
  });
  const brief = stepGame(base, RECOVERY_HOLD / 2, { x: 770, y: 570 });
  assert.equal(brief.items[0].status, "ground");
  const interrupted = stepGame(brief, 0.1, { x: 400, y: 570 });
  assert.equal(interrupted.items[0].pickup, 0);
  const movedBack = stepGame(interrupted, 0.1, {
    x: 770,
    y: 570,
  });
  assert.equal(movedBack.items[0].status, "ground");
  const recovered = stepGame(movedBack, RECOVERY_HOLD + 0.05);
  assert.equal(recovered.items[0].status, "cargo");
  assert.equal(recovered.stats.recovered, 1);
  assert.equal(recovered.stats.caught, 0);
  assertConserved(recovered);
});

test("the same drag catches the same object at 5, 10, 20, 30 and 60 FPS", () => {
  const catches: number[] = [];
  for (const fps of [60, 30, 20, 10, 5]) {
    let state = createGame();
    state.nextProduction = 99;
    state.tray = { x: 500, y: 390, cargo: [], dockProgress: 0 };
    Object.assign(state.items[0], {
      status: "falling", x: 850, y: 380, vy: 100, vx: 0,
    });
    const dt = 1 / fps;
    for (let frame = 1; frame <= Math.round(0.4 * fps); frame++) {
      state = stepGame(state, dt, { x: 500 + 2000 * frame * dt, y: 390 });
      assertConserved(state);
    }
    assert.equal(state.items[0].status, "cargo", `The ${fps} FPS drag must not tunnel past its catch`);
    catches.push(state.items[0].history.find((entry) => entry.event === "회수 창에서 받음")!.at);
  }
  assert.equal(new Set(catches).size, 1, "Catch timing is independent of sampled frame rate for the same linear path");
});

test("a long input frame counts travel as motion, not as a full docking hold", () => {
  const initial = createGame();
  initial.nextProduction = 99;
  initial.items[0].status = "cargo";
  initial.tray.cargo = [initial.items[0].id];
  const arrived = stepGame(initial, RETURN_HOLD, { x: DOCK.x + 5, y: DOCK.y + 5 });
  assert.ok(isDocked(arrived.tray));
  assert.equal(arrived.tray.cargo.length, 1, "Crossing the board cannot instantly complete the destination hold");
  assert.ok(arrived.tray.dockProgress < RETURN_HOLD);
  const returned = stepGame(arrived, RETURN_HOLD);
  assert.equal(returned.stats.returned, 1);
  assert.equal(returned.tray.cargo.length, 0);
  assertConserved(returned);
});

test("docking returns the same container identities and records a combined trip", () => {
  const base = createGame();
  base.nextProduction = 99;
  base.items.slice(0, 2).forEach((item) => {
    item.status = "cargo";
  });
  base.tray.cargo = ["C01", "C02"];
  const brief = stepGame(base, RETURN_HOLD / 2, {
    x: DOCK.x + 5,
    y: DOCK.y + 5,
  });
  assert.ok(isDocked(brief.tray));
  assert.equal(brief.tray.cargo.length, 2);
  const state = stepGame(brief, RETURN_HOLD);
  assert.equal(state.stats.returned, 2);
  assert.equal(state.stats.batches, 1);
  assert.equal(state.stats.bestBatch, 2);
  assert.equal(state.items[0].status, "stock");
  assert.equal(state.items[0].history.at(-1)?.event, "생산 구역으로 반환");
  assertConserved(state);
});

test("active recovery outperforms passively holding a window and recirculates material", () => {
  const active = playActive(createGame("probe"));
  const passive = stepGame(createGame("probe"), 45);
  assert.equal(active.ended, true);
  assert.ok(
    active.stats.delivered > passive.stats.delivered,
    `${active.stats.delivered} active vs ${passive.stats.delivered} passive deliveries`,
  );
  assert.ok(
    active.items.some((item) => item.kind === "container" && item.cycles > 1),
  );
  assert.ok(active.stats.returned >= 5);
  const result = getResult(active);
  assert.equal(result.records.length, active.items.length);
  assert.ok(result.cycles > 0);
});

test("all materials survive a 150 second session, including stored residue", () => {
  const state = playActive(createGame("demo", 2));
  assert.equal(state.ended, true);
  assert.equal(state.time, 150);
  assertConserved(state);
  assert.equal(
    state.stats.stored,
    state.items.filter(
      (item) => item.kind === "residue" && item.status === "stored",
    ).length,
  );
  assert.ok(
    state.items.every((item) =>
      item.history.every(
        (entry, i, history) => !i || entry.at >= history[i - 1].at,
      ),
    ),
  );
});

test("pause, malformed input and long frames cannot change the game clock incorrectly", () => {
  const base = createGame();
  assert.strictEqual(stepGame(base, 10, { paused: true }), base);
  assert.strictEqual(stepGame(base, NaN), base);
  assert.strictEqual(stepGame(base, -1), base);
  const bounded = stepGame(base, 0.1, { x: Infinity, y: -10000 });
  assert.equal(bounded.tray.x, base.tray.x);
  assert.equal(bounded.tray.y, 90);
  const long = stepGame(base, 999);
  assert.equal(long.time, 45);
  assert.equal(long.ended, true);
});

test("a predictable schedule is reproducible with identical inputs", () => {
  const one = playActive(createGame("probe", 3));
  const two = playActive(createGame("probe", 3));
  assert.deepEqual(one, two);
  assert.equal(one.events.length <= 32, true);
  assert.equal(
    new Set(one.events.map((event) => event.id)).size,
    one.events.length,
  );
});

test("presentation pacing opens a second outlet and leaves 15 seconds to recover", () => {
  assert.equal(getStage({ mode: "probe", time: 11 }), "learning");
  assert.equal(getStage({ mode: "probe", time: 12 }), "connections");
  assert.equal(getStage({ mode: "demo", time: 44 }), "learning");
  assert.equal(getStage({ mode: "demo", time: 45 }), "connections");
  assert.equal(getStage({ mode: "demo", time: 95 }), "rush");
  assert.equal(getStage({ mode: "demo", time: 135 }), "settling");
  const first = stepGame(createGame("probe"), 2.1, { x: 400, y: 90 });
  assert.equal(
    first.items[0].status,
    "falling",
    "The first object is available to catch after about two seconds",
  );
  const last = createGame("demo");
  last.time = 135;
  last.nextProduction = 135;
  const settled = stepGame(last, 15);
  assert.equal(
    settled.stats.produced,
    0,
    "Fresh production stops even with available stock",
  );
  assert.equal(settled.productionStopped, true);
  assert.equal(settled.ended, true);
});
