/**
 * OUTSIDE — a deterministic, browser-independent material loop.
 * Coordinates are logical pixels; time is seconds. stepGame returns a fresh
 * state, while identities and histories survive every production/use cycle.
 * Counts and timings are game rules, not a quantitative environmental model.
 */
export type OutsideMode = "probe" | "demo";
export type OutsideStage = "learning" | "connections" | "rush" | "settling";
export const INITIAL_CONTAINER_COUNT = 4;
export type ItemKind = "container" | "residue";
export type ItemStatus =
  "stock" | "transit" | "using" | "falling" | "ground" | "cargo" | "stored";
export type EventType =
  | "produce"
  | "deliver"
  | "release"
  | "catch"
  | "miss"
  | "recover"
  | "return"
  | "batch"
  | "store"
  | "end";
export type Rect = { x: number; y: number; width: number; height: number };
export const BOARD = { width: 1200, height: 720, groundY: 650 } as const;
export const FACTORY: Rect = { x: 60, y: 100, width: 280, height: 210 };
export const CONSUMER: Rect = { x: 800, y: 100, width: 310, height: 210 };
export const DOCK: Rect = { x: 105, y: 325, width: 200, height: 100 };
export const TRAY = {
  width: 190,
  height: 90,
  opening: 30,
  capacity: 3,
} as const;
export const OUTLETS = [850, 1030] as const;
export const ITEM_RADIUS = 15;
export const RETURN_HOLD = 0.4;
export const RECOVERY_HOLD = 0.45;
const TRANSIT_TIME = 1.6;
const FIXED_STEP = 1 / 60;

export type ItemTrace = {
  at: number;
  event: string;
  place: "factory" | "consumer" | "downstream" | "recovery" | "storage";
};
export type OutsideItem = {
  id: string;
  kind: ItemKind;
  status: ItemStatus;
  x: number;
  y: number;
  vx: number;
  vy: number;
  timer: number;
  travelTime: number;
  cycles: number;
  outlet: number;
  pickup: number;
  history: ItemTrace[];
};
export type OutsideEvent = {
  id: number;
  type: EventType;
  at: number;
  x: number;
  y: number;
  amount: number;
  itemIds: string[];
  message: string;
};
export type OutsideStats = {
  produced: number;
  delivered: number;
  returned: number;
  caught: number;
  missed: number;
  recovered: number;
  stored: number;
  batches: number;
  bestBatch: number;
  stalledTime: number;
};
export type OutsideState = {
  mode: OutsideMode;
  seed: number;
  time: number;
  duration: number;
  ended: boolean;
  tray: { x: number; y: number; cargo: string[]; dockProgress: number };
  items: OutsideItem[];
  stats: OutsideStats;
  events: OutsideEvent[];
  eventSeq: number;
  nextProduction: number;
  productionLimit: number;
  productionStopped: boolean;
  residueReserve: number;
  initialResidueReserve: number;
};
export type OutsideInput = { x?: number; y?: number; paused?: boolean };
export type OutsideResult = {
  duration: number;
  delivered: number;
  returned: number;
  caught: number;
  missed: number;
  recovered: number;
  stored: number;
  onGround: number;
  containersOnGround: number;
  residueOnGround: number;
  inTransit: number;
  bestBatch: number;
  batches: number;
  cycles: number;
  records: {
    id: string;
    kind: ItemKind;
    status: ItemStatus;
    cycles: number;
    history: ItemTrace[];
  }[];
};

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}
function finite(value: number | undefined, fallback: number) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}
function trace(
  item: OutsideItem,
  time: number,
  event: string,
  place: ItemTrace["place"],
) {
  item.history.push({ at: Math.round(time * 100) / 100, event, place });
}
function emit(
  state: OutsideState,
  type: EventType,
  message: string,
  x: number,
  y: number,
  ids: string[] = [],
  amount = 1,
) {
  state.events.push({
    id: ++state.eventSeq,
    type,
    at: state.time,
    x,
    y,
    amount,
    itemIds: ids,
    message,
  });
  if (state.events.length > 32)
    state.events.splice(0, state.events.length - 32);
}

export function createGame(
  mode: OutsideMode = "probe",
  seed = 1,
): OutsideState {
  const initialResidueReserve = mode === "probe" ? 7 : 22;
  const items: OutsideItem[] = Array.from(
    { length: INITIAL_CONTAINER_COUNT },
    (_, index) => ({
      id: `C${String(index + 1).padStart(2, "0")}`,
      kind: "container",
      status: "stock",
      x: 108 + index * 42,
      y: 235,
      vx: 0,
      vy: 0,
      timer: 0,
      travelTime: TRANSIT_TIME,
      cycles: 0,
      outlet: index % 2,
      pickup: 0,
      history: [{ at: 0, event: "사용 가능한 용기", place: "factory" }],
    }),
  );
  return {
    mode,
    seed: Number.isFinite(seed) ? Math.trunc(seed) : 1,
    time: 0,
    duration: mode === "probe" ? 45 : 150,
    ended: false,
    tray: { x: 780, y: 430, cargo: [], dockProgress: 0 },
    items,
    stats: {
      produced: 0,
      delivered: 0,
      returned: 0,
      caught: 0,
      missed: 0,
      recovered: 0,
      stored: 0,
      batches: 0,
      bestBatch: 0,
      stalledTime: 0,
    },
    events: [],
    eventSeq: 0,
    nextProduction: 0.35,
    productionLimit: mode === "probe" ? 21 : 66,
    productionStopped: false,
    residueReserve: initialResidueReserve,
    initialResidueReserve,
  };
}

/** Docking tests the tray centre, with a generous 20px magnetic margin. */
export function isDocked(tray: Pick<OutsideState["tray"], "x" | "y">): boolean {
  const cx = tray.x + TRAY.width / 2;
  const cy = tray.y + TRAY.height / 2;
  return (
    cx >= DOCK.x - 20 &&
    cx <= DOCK.x + DOCK.width + 20 &&
    cy >= DOCK.y - 20 &&
    cy <= DOCK.y + DOCK.height + 20
  );
}

export function getStage(
  state: Pick<OutsideState, "mode" | "time">,
): OutsideStage {
  if (state.mode === "probe") {
    if (state.time < 12) return "learning";
    if (state.time < 28) return "connections";
    return "rush";
  }
  if (state.time < 45) return "learning";
  if (state.time < 95) return "connections";
  if (state.time < 135) return "rush";
  return "settling";
}
function productionInterval(state: OutsideState): number {
  const stage = getStage(state);
  if (stage === "learning") return state.mode === "demo" ? 2.8 : 2.5;
  if (stage === "connections") return 2.5;
  // The final wave changes spacing, never exceeding the probe's peak frequency.
  const pattern = [2.1, 2.8, 2.3, 2.1];
  return pattern[
    (state.stats.produced + Math.abs(state.seed)) % pattern.length
  ];
}
function consumeTime(state: OutsideState, item: OutsideItem): number {
  if (item.id === "C01" && item.cycles === 1) return 0.7;
  if (getStage(state) === "learning") return 2.2;
  // Delayed and quick uses create visibly overlapping returns later in the run.
  return state.stats.produced % 3 === 0 ? 3.6 : 2.2;
}
function releaseResidue(state: OutsideState) {
  if (state.residueReserve <= 0) return;
  const number = state.initialResidueReserve - state.residueReserve + 1;
  state.residueReserve--;
  const item: OutsideItem = {
    id: `R${String(number).padStart(2, "0")}`,
    kind: "residue",
    status: "falling",
    x: 300,
    y: 320,
    vx: 8,
    vy: 25,
    timer: 0,
    travelTime: TRANSIT_TIME,
    cycles: 0,
    outlet: 0,
    pickup: 0,
    history: [{ at: state.time, event: "생산 잔여물 배출", place: "factory" }],
  };
  state.items.push(item);
  emit(state, "release", "생산 뒤에도 남는 것", item.x, item.y, [item.id]);
}
function catchItem(state: OutsideState, item: OutsideItem, recovered: boolean) {
  item.status = "cargo";
  item.vx = 0;
  item.vy = 0;
  item.pickup = 0;
  state.tray.cargo.push(item.id);
  if (recovered) {
    state.stats.recovered++;
    trace(item, state.time, "하류에서 다시 수거", "recovery");
    emit(state, "recover", "다시 가져왔습니다", item.x, item.y, [item.id]);
  } else {
    state.stats.caught++;
    trace(item, state.time, "회수 창에서 받음", "recovery");
    emit(
      state,
      "catch",
      state.tray.cargo.length > 1
        ? `${state.tray.cargo.length}개 모았습니다`
        : "받았습니다",
      item.x,
      item.y,
      [item.id],
    );
  }
}
function unload(state: OutsideState) {
  const cargo = state.tray.cargo
    .map((id) => state.items.find((item) => item.id === id)!)
    .filter(Boolean);
  if (!cargo.length) return;
  const containers = cargo.filter((item) => item.kind === "container");
  const residue = cargo.filter((item) => item.kind === "residue");
  for (const item of containers) {
    item.status = "stock";
    item.x =
      108 + ((Number(item.id.slice(1)) - 1) % INITIAL_CONTAINER_COUNT) * 42;
    item.y = 235;
    item.timer = 0;
    trace(item, state.time, "생산 구역으로 반환", "factory");
  }
  for (const item of residue) {
    item.status = "stored";
    item.x = 76 + (state.stats.stored % 8) * 27;
    item.y = 290;
    state.stats.stored++;
    trace(item, state.time, "잔여물 보관 — 소멸하지 않음", "storage");
  }
  state.stats.returned += containers.length;
  state.stats.bestBatch = Math.max(state.stats.bestBatch, cargo.length);
  if (cargo.length >= 2) {
    state.stats.batches++;
    emit(
      state,
      "batch",
      `${cargo.length}개 한 번에 반환`,
      state.tray.x + TRAY.width / 2,
      state.tray.y,
      cargo.map((i) => i.id),
      cargo.length,
    );
  } else if (containers.length) {
    emit(
      state,
      "return",
      "같은 용기로 다음 주문",
      state.tray.x + TRAY.width / 2,
      state.tray.y,
      containers.map((i) => i.id),
    );
  }
  if (residue.length)
    emit(
      state,
      "store",
      "보관되었습니다 · 사라지지 않았습니다",
      DOCK.x + DOCK.width / 2,
      DOCK.y,
      residue.map((i) => i.id),
      residue.length,
    );
  state.tray.cargo = [];
  state.tray.dockProgress = 0;
}

function advance(state: OutsideState, dt: number) {
  const before = state.time;
  state.time = Math.min(state.duration, state.time + dt);
  const elapsed = state.time - before;
  if (elapsed <= 0) return;
  const tray = state.tray;
  const opening = tray.y + TRAY.opening;

  state.productionStopped =
    getStage(state) === "settling" ||
    state.stats.produced >= state.productionLimit;
  if (state.time >= state.nextProduction && !state.productionStopped) {
    const stock = state.items.find(
      (item) => item.kind === "container" && item.status === "stock",
    );
    if (stock) {
      stock.status = "transit";
      stock.travelTime = state.stats.produced === 0 ? 0.8 : TRANSIT_TIME;
      stock.timer = stock.travelTime;
      stock.x = FACTORY.x + FACTORY.width - 15;
      stock.y = 188;
      stock.cycles++;
      // A seed changes the outlet order without altering material quantities.
      stock.outlet =
        getStage(state) === "learning"
          ? Math.abs(state.seed - 1) % 2
          : (state.stats.produced + Math.abs(state.seed - 1)) % 2;
      state.stats.produced++;
      trace(stock, state.time, `출고 ${stock.cycles}회차`, "factory");
      emit(state, "produce", "출고", stock.x, stock.y, [stock.id]);
      state.nextProduction = state.time + productionInterval(state);
      if (state.stats.produced % 3 === 0) releaseResidue(state);
    } else {
      state.stats.stalledTime += elapsed;
    }
  }

  for (const item of state.items) {
    if (item.status === "transit") {
      item.timer = Math.max(0, item.timer - elapsed);
      const progress = 1 - item.timer / item.travelTime;
      item.x = 325 + (OUTLETS[item.outlet] - 325) * progress;
      item.y = 188 - Math.sin(progress * Math.PI) * 50;
      if (item.timer === 0) {
        item.status = "using";
        item.timer = consumeTime(state, item);
        item.x = OUTLETS[item.outlet];
        item.y = 245;
        state.stats.delivered++;
        trace(item, state.time, "주문 도착 · 사용 시작", "consumer");
        emit(state, "deliver", "주문 완료", item.x, 200, [item.id]);
      }
    } else if (item.status === "using") {
      item.timer = Math.max(0, item.timer - elapsed);
      if (item.timer === 0) {
        item.status = "falling";
        item.x = OUTLETS[item.outlet];
        item.y = 320;
        item.vx = item.outlet === 0 ? 8 : -8;
        item.vy = 25;
        trace(item, state.time, "사용 후 배출", "consumer");
        emit(
          state,
          "release",
          "사용은 끝났지만, 용기는 남습니다",
          item.x,
          item.y,
          [item.id],
        );
      }
    } else if (item.status === "falling") {
      const previousY = item.y;
      item.vy += 110 * elapsed;
      item.x = clamp(
        item.x + item.vx * elapsed,
        ITEM_RADIUS,
        BOARD.width - ITEM_RADIUS,
      );
      item.y += item.vy * elapsed;
      const withinOpening =
        item.x >= tray.x + 12 && item.x <= tray.x + TRAY.width - 12;
      const crossedOpening =
        previousY + ITEM_RADIUS <= opening + 8 &&
        item.y + ITEM_RADIUS >= opening;
      const touchingOpening = Math.abs(item.y + ITEM_RADIUS - opening) <= 12;
      if (
        tray.cargo.length < TRAY.capacity &&
        withinOpening &&
        (crossedOpening || touchingOpening)
      ) {
        catchItem(state, item, false);
      } else if (item.y >= BOARD.groundY - ITEM_RADIUS) {
        item.status = "ground";
        item.y = BOARD.groundY - ITEM_RADIUS;
        item.vx = 0;
        item.vy = 0;
        item.pickup = 0;
        state.stats.missed++;
        trace(item, state.time, "하류에 남음", "downstream");
        emit(state, "miss", "화면 밖도 누군가의 공간", item.x, item.y, [
          item.id,
        ]);
      }
    } else if (item.status === "ground") {
      const insideTray =
        item.x >= tray.x + 12 &&
        item.x <= tray.x + TRAY.width - 12 &&
        item.y >= opening - 16 &&
        item.y <= tray.y + TRAY.height + 12;
      if (insideTray && tray.cargo.length < TRAY.capacity) {
        item.pickup += elapsed;
        if (item.pickup >= RECOVERY_HOLD) catchItem(state, item, true);
      } else item.pickup = 0;
    }
  }

  for (let index = 0; index < tray.cargo.length; index++) {
    const item = state.items.find(
      (candidate) => candidate.id === tray.cargo[index],
    );
    if (item) {
      item.x = tray.x + 40 + index * 54;
      item.y = tray.y + 62;
    }
  }
  if (tray.cargo.length && isDocked(tray)) {
    tray.dockProgress += elapsed;
    if (tray.dockProgress >= RETURN_HOLD) unload(state);
  } else tray.dockProgress = 0;
  if (state.duration - state.time < 1e-8) {
    state.time = state.duration;
    state.ended = true;
    emit(
      state,
      "end",
      "작업은 끝났습니다. 물질은 남아 있습니다.",
      BOARD.width / 2,
      BOARD.groundY,
    );
  }
}

/**
 * Frame-rate-independent stepping. Long frames are subdivided (not discarded),
 * and paused/finished runs preserve their state. Invalid input never injects NaN.
 */
export function stepGame(
  previous: OutsideState,
  dt: number,
  input: OutsideInput = {},
): OutsideState {
  if (previous.ended || input.paused || !Number.isFinite(dt) || dt <= 0)
    return previous;
  const state: OutsideState = {
    ...previous,
    tray: { ...previous.tray, cargo: [...previous.tray.cargo] },
    stats: { ...previous.stats },
    events: [...previous.events],
    items: previous.items.map((item) => ({
      ...item,
      history: [...item.history],
    })),
  };
  const startX = state.tray.x;
  const startY = state.tray.y;
  const targetX = clamp(
    finite(input.x, startX),
    12,
    BOARD.width - TRAY.width - 12,
  );
  const targetY = clamp(
    finite(input.y, startY),
    90,
    BOARD.height - TRAY.height - 20,
  );
  let remaining = Math.min(dt, state.duration - state.time);
  let travelledTime = 0;
  while (remaining > 1e-9 && !state.ended) {
    const slice = Math.min(remaining, FIXED_STEP);
    travelledTime += slice;
    // Input describes the endpoint of this frame's motion. Visiting that
    // endpoint before every physics substep lets low-FPS drags tunnel past
    // falling objects and incorrectly counts travel time as dock/recovery hold.
    const progress = dt - travelledTime < 1e-9 ? 1 : travelledTime / dt;
    state.tray.x = startX + (targetX - startX) * progress;
    state.tray.y = startY + (targetY - startY) * progress;
    advance(state, slice);
    remaining -= slice;
  }
  return state;
}

export function getResult(state: OutsideState): OutsideResult {
  const ground = state.items.filter((item) => item.status === "ground");
  return {
    duration: state.time,
    delivered: state.stats.delivered,
    returned: state.stats.returned,
    caught: state.stats.caught,
    missed: state.stats.missed,
    recovered: state.stats.recovered,
    stored: state.stats.stored,
    onGround: ground.length,
    containersOnGround: ground.filter((item) => item.kind === "container")
      .length,
    residueOnGround: ground.filter((item) => item.kind === "residue").length,
    inTransit: state.items.filter(
      (item) => item.status === "transit" || item.status === "using",
    ).length,
    bestBatch: state.stats.bestBatch,
    batches: state.stats.batches,
    cycles: state.items
      .filter((item) => item.kind === "container")
      .reduce((sum, item) => sum + Math.max(0, item.cycles - 1), 0),
    records: state.items.map((item) => ({
      id: item.id,
      kind: item.kind,
      status: item.status,
      cycles: item.cycles,
      history: item.history.map((entry) => ({ ...entry })),
    })),
  };
}
