import {
  BOARD,
  DOCK,
  OUTLETS,
  TRAY,
  isDocked,
  type OutsideItem,
  type OutsideState,
} from "./outside.ts";

const MOVE_SPEED = 560;
type Point = { x: number; y: number };

function bound(point: Point): Point {
  return {
    x: Math.max(12, Math.min(BOARD.width - TRAY.width - 12, point.x)),
    y: Math.max(90, Math.min(BOARD.height - TRAY.height - 20, point.y)),
  };
}

function pickupPoint(item: OutsideItem): Point {
  return bound({
    x: item.x - TRAY.width / 2,
    y:
      item.status === "ground"
        ? BOARD.groundY - TRAY.height + 30
        : Math.min(590, Math.max(325, item.y + 20 - TRAY.opening)),
  });
}

/**
 * A visible demonstration driver, not a human playtest or a scoring shortcut.
 * It reads the same material state used by the scene and supplies only a tray
 * position. Catching, pickup delays, capacity, docking and production remain
 * the engine's responsibility. No persistent controller state is needed, so
 * taking over manually or restarting cannot leave an old route queued.
 */
export function getAutoplayTarget(game: OutsideState, dt: number): Point {
  const current = { x: game.tray.x, y: game.tray.y };
  if (game.ended || !Number.isFinite(dt) || dt <= 0) return current;

  const cargo = game.tray.cargo.length;
  const loose = game.items.filter(
    (item) => item.status === "falling" || item.status === "ground",
  );
  const incoming = game.items
    .filter((item) => item.status === "using" || item.status === "transit")
    .sort(
      (a, b) =>
        a.timer + (a.status === "transit" ? 2.2 : 0) -
        (b.timer + (b.status === "transit" ? 2.2 : 0)),
    );

  // Two objects usually make a useful combined trip. A third may be caught
  // on the way. Return partial loads when no further material is on its way,
  // or near the end, instead of waiting forever for a full tray.
  const returning =
    cargo >= 2 ||
    (cargo > 0 &&
      (isDocked(game.tray) ||
        (!loose.length && !incoming.length) ||
        game.duration - game.time < 3));

  let destination: Point;
  if (returning) {
    destination = {
      x: DOCK.x + DOCK.width / 2 - TRAY.width / 2,
      y: DOCK.y + DOCK.height / 2 - TRAY.height / 2,
    };
  } else if (loose.length) {
    // Prefer a nearby airborne object, but keep residue and missed objects
    // eligible. This demonstrates recovery instead of abandoning the floor.
    const ranked = loose.map((item) => {
      const point = pickupPoint(item);
      const distance = Math.hypot(point.x - current.x, point.y - current.y);
      return {
        point,
        score:
          item.status === "falling" ? distance * 0.6 - 150 : distance + 150,
      };
    });
    ranked.sort((a, b) => a.score - b.score);
    destination = ranked[0].point;
  } else if (incoming.length) {
    destination = {
      x: OUTLETS[incoming[0].outlet] - TRAY.width / 2,
      y: 345,
    };
  } else if (game.productionStopped) {
    destination = {
      x: DOCK.x + DOCK.width / 2 - TRAY.width / 2,
      y: DOCK.y + DOCK.height / 2 - TRAY.height / 2,
    };
  } else {
    destination = current;
  }

  destination = bound(destination);
  const dx = destination.x - current.x;
  const dy = destination.y - current.y;
  const distance = Math.hypot(dx, dy);
  const fraction = distance ? Math.min(1, (MOVE_SPEED * dt) / distance) : 0;
  return { x: current.x + dx * fraction, y: current.y + dy * fraction };
}
