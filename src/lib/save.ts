import {
  CARDS,
  SPECIMENS,
  NAMINGS,
  buildDeck,
  getOpponents,
  getAvailableNamings,
} from "./game.ts";
import type { Mode, DebateState } from "./game.ts";

export type Stage =
  "home" | "listen" | "speak" | "negotiate" | "naming" | "ending";
export type Session = {
  version: 1;
  stage: Stage;
  mode: Mode;
  collected: string[];
  representatives: string[];
  upgraded: string[];
  debate: DebateState | null;
  naming: string;
  puzzleSolved: boolean;
};

type ObjectValue = Record<string, unknown>;
const object = (value: unknown): value is ObjectValue =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const integer = (value: unknown, min: number, max: number): value is number =>
  typeof value === "number" &&
  Number.isInteger(value) &&
  value >= min &&
  value <= max;
const strings = (value: unknown, max: number): value is string[] =>
  Array.isArray(value) &&
  value.length <= max &&
  value.every((item) => typeof item === "string");
const unique = (value: string[]) => new Set(value).size === value.length;
const specimenIds = new Set(SPECIMENS.map((item) => item.id));
const validSpecimens = (value: unknown): value is string[] =>
  strings(value, 6) &&
  unique(value) &&
  value.every((id) => specimenIds.has(id));
const validCards = (value: unknown, max: number): value is string[] =>
  strings(value, max) && value.every((id) => Object.hasOwn(CARDS, id));

function validDebate(
  value: unknown,
  mode: Mode,
  representatives: string[],
  upgraded: string[],
): value is DebateState {
  if (
    !object(value) ||
    value.mode !== mode ||
    typeof value.finished !== "boolean"
  )
    return false;
  if (
    !validCards(value.deck, 12) ||
    !value.deck.length ||
    !unique(value.deck) ||
    value.deck.includes("doubt")
  )
    return false;
  const expectedDeck = buildDeck(representatives, upgraded);
  if (
    value.deck.length !== expectedDeck.length ||
    !value.deck.every((id) => expectedDeck.includes(id))
  )
    return false;
  if (
    !validCards(value.hand, 5) ||
    !validCards(value.drawPile, 14) ||
    !validCards(value.discardPile, 14)
  )
    return false;
  const opponents = getOpponents(mode);
  const total = opponents.length;
  if (
    !integer(value.opponentIndex, 0, total) ||
    !integer(value.round, 1, 3) ||
    !integer(value.energy, 0, 3)
  )
    return false;
  if (
    !integer(value.votes, 0, total) ||
    !integer(value.trust, 0, 100) ||
    !integer(value.exaggerations, 0, 45)
  )
    return false;
  if (value.trust !== Math.max(0, 100 - value.exaggerations * 14)) return false;
  if (!integer(value.shuffleCount, 0, 100)) return false;
  if (typeof value.lastEvent !== "string" || value.lastEvent.length > 2000)
    return false;
  if (
    !strings(value.log, 200) ||
    !value.log.length ||
    value.log.some((line) => line.length > 2000)
  )
    return false;
  if (
    !Array.isArray(value.results) ||
    value.results.length !== value.opponentIndex
  )
    return false;
  if (
    !value.results.every(
      (result, index) =>
        object(result) &&
        result.opponentId === opponents[index]?.id &&
        typeof result.won === "boolean" &&
        integer(result.rounds, 1, 3),
    )
  )
    return false;
  if (value.votes !== value.results.filter((result) => result.won).length)
    return false;
  if (value.finished !== (value.opponentIndex === total)) return false;
  const current = opponents[value.opponentIndex];
  if (value.finished) {
    if (value.resolve !== 0 || value.energy !== 0 || value.hand.length !== 0)
      return false;
  } else if (
    !current ||
    !integer(value.resolve, 1, current.resolve + (mode === "full" ? 3 : 0))
  )
    return false;
  const inventory = [...value.hand, ...value.drawPile, ...value.discardPile];
  const ordinary = inventory.filter((id) => id !== "doubt");
  if (
    !unique(ordinary) ||
    !ordinary.every(
      (id) => value.deck instanceof Array && value.deck.includes(id),
    )
  )
    return false;
  if (inventory.filter((id) => id === "doubt").length > 2) return false;
  if (!value.finished && ordinary.length !== value.deck.length) return false;
  if (
    !value.finished &&
    current.id !== "lobbyist" &&
    inventory.includes("doubt")
  )
    return false;
  return true;
}

/** Treat browser storage as optional, untrusted input. Never throw while loading. */
export function parseSavedSession(raw: string): Session | null {
  try {
    const value: unknown = JSON.parse(raw);
    if (!object(value) || value.version !== 1) return null;
    if (value.mode !== "demo" && value.mode !== "full") return null;
    if (
      typeof value.stage !== "string" ||
      !["listen", "speak", "negotiate", "naming", "ending"].includes(
        value.stage,
      )
    )
      return null;
    if (
      !validSpecimens(value.collected) ||
      !validSpecimens(value.representatives) ||
      !validSpecimens(value.upgraded)
    )
      return null;
    const { collected, representatives, upgraded } = value;
    if (
      !representatives.every((id) => collected.includes(id)) ||
      upgraded.length > 2 ||
      !upgraded.every((id) => representatives.includes(id))
    )
      return null;
    if (
      typeof value.puzzleSolved !== "boolean" ||
      (collected.includes("plutonium") && !value.puzzleSolved)
    )
      return null;
    if (
      typeof value.naming !== "string" ||
      (value.naming !== "" && !NAMINGS.some((name) => name.id === value.naming))
    )
      return null;
    if (
      value.stage !== "listen" &&
      collected.length < (value.mode === "demo" ? 3 : 5)
    )
      return null;
    if (["negotiate", "naming", "ending"].includes(String(value.stage))) {
      if (
        representatives.length < 2 ||
        !validDebate(value.debate, value.mode, representatives, upgraded)
      )
        return null;
      if (
        (value.stage === "naming" || value.stage === "ending") &&
        !value.debate.finished
      )
        return null;
      if (
        value.naming &&
        !getAvailableNamings(value.debate.deck).some(
          (name) => name.id === value.naming,
        )
      )
        return null;
      if (value.stage === "ending" && !value.naming) return null;
    } else if (value.debate !== null || value.naming !== "") return null;
    return value as unknown as Session;
  } catch {
    return null;
  }
}
