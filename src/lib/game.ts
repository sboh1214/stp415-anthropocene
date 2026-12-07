/** Game numbers are fictional balancing values, never environmental measurements. */
export type Mode = "demo" | "full";
export type Category = "strata" | "system" | "life";
export type Specimen = {
  id: string;
  name: string;
  subtitle: string;
  era: string;
  category: Category;
  quote: string;
  description: string;
  concept: string;
  sourceId: string;
  color: string;
};
export type Card = {
  id: string;
  specimenId: string;
  name: string;
  description: string;
  category: Category;
  cost: number;
  power: number;
  upgraded?: boolean;
};
export type Opponent = {
  id: string;
  name: string;
  role: string;
  quote: string;
  criterion: string;
  preferred: Category;
  resolve: number;
  portrait: string;
};
export type Source = {
  id: string;
  title: string;
  author: string;
  url: string;
  note: string;
};

export const CATEGORY_LABELS: Record<Category, string> = {
  strata: "지층의 증거",
  system: "얽힌 시스템",
  life: "살아 있는 관계",
};

export const SOURCES: Source[] = [
  {
    id: "latour",
    title: "Politics of Nature: How to Bring the Sciences into Democracy",
    author: "Bruno Latour, 2004 (영역본)",
    url: "https://www.jstor.org/stable/j.ctv1bzfprt",
    note: "인간과 비인간이 함께 이루는 집합체를 통해 자연과 사회, 사실과 가치의 분리를 다시 묻는다. 대표단 구성과 배제의 비용을 설계하는 이론적 배경이다.",
  },
  {
    id: "simons",
    title:
      "The Parliament of Things and the Anthropocene: How to Listen to Quasi-Objects",
    author: "Massimiliano Simons, 2017",
    url: "https://doi.org/10.5840/techne201752464",
    note: "사물의 의회를 해석하며 통제의 기술에서 협상의 기술로 이동할 것을 논한다. 비인간을 듣고 대변한다는 문제와 연결된다.",
  },
  {
    id: "doubt-book",
    title: "Merchants of Doubt · 의혹을 팝니다",
    author: "Naomi Oreskes · Erik M. Conway, 2010",
    url: "https://www.bloomsbury.com/us/merchants-of-doubt-9781608193943/",
    note: "담배와 기후변화 등의 사례에서 과학적 합의에 의혹을 퍼뜨리는 전략을 분석한다. 의혹 카드의 배경이다. 링크는 2011년 페이퍼백 판본이다.",
  },
  {
    id: "embassy",
    title: "Route 2030: Listening / Speaking / Negotiating",
    author: "Embassy of the North Sea",
    url: "https://embassyofthenorthsea.com/route-2030/",
    note: "북해와 그 안의 생명을 듣고, 대변하고, 협상하는 세 단계의 실천 계획. 게임의 세 막은 이 접근에서 출발했다.",
  },
  {
    id: "ics",
    title: "인류세 공식 지질시대 제안의 부결",
    author: "IUGS · ICS, 2024",
    url: "https://stratigraphy.org/news/152",
    note: "2024년 공식 세(epoch) 제안은 부결되었다. 인간의 지구 영향이나 인류세 개념의 유용성을 부정한 결정은 아니다.",
  },
  {
    id: "awg",
    title: "크로퍼드 호수와 1952년 경계 제안",
    author: "Anthropocene Working Group, 2023",
    url: "https://quaternary.stratigraphy.org/working-groups/anthropocene",
    note: "AWG는 플루토늄 증가를 주요 표지로 1952년 경계를 제안했다. 핵실험 낙진의 최대치와 제안된 시작 경계는 구별해야 한다.",
  },
  {
    id: "event",
    title: "The Anthropocene Is More Than a Time Interval",
    author: "Edgeworth et al., 2024",
    url: "https://doi.org/10.1029/2024EF004831",
    note: "인류세를 지역과 시간에 따라 다르게 펼쳐지는 지구적 변화의 사건으로 보자는 논의.",
  },
  {
    id: "epoch",
    title: "The Anthropocene Is a Time Interval, and More Besides",
    author: "Zalasiewicz et al., 2025",
    url: "https://doi.org/10.1029/2024EF005612",
    note: "지구 시스템의 변화와 명확한 시간 구간을 함께 다뤄야 한다는 반론. 사건론과 함께 읽을 수 있다.",
  },
  {
    id: "plastic",
    title: "The geological cycle of plastics",
    author: "Zalasiewicz et al., 2016",
    url: "https://doi.org/10.1016/j.ancene.2016.01.002",
    note: "플라스틱의 이동·퇴적·보존 가능성과 층서 지표로서의 의미를 검토한다.",
  },
  {
    id: "ash",
    title: "Spheroidal Carbonaceous Fly Ash Particles",
    author: "Neil L. Rose, 2015",
    url: "https://doi.org/10.1021/acs.est.5b00543",
    note: "고온 화석연료 연소에서 생긴 구상 탄소질 입자. 최초 출현의 지역차와 20세기 중반의 넓은 증가 양상을 구별한다.",
  },
  {
    id: "chicken",
    title: "The broiler chicken as a signal of a human reconfigured biosphere",
    author: "Bennett et al., 2018",
    url: "https://doi.org/10.1098/rsos.180325",
    note: "육계의 뼈·식이·유전적 변화로 인간이 생물권을 재편한 흔적을 읽는다.",
  },
  {
    id: "techno",
    title: "Scale and diversity of the physical technosphere",
    author: "Zalasiewicz et al., 2017",
    url: "https://doi.org/10.1177/2053019616677743",
    note: "기술을 개별 장치가 아니라 물질·에너지·생명과 연결된 시스템으로 살핀다.",
  },
  {
    id: "bird",
    title: "황해·보하이만 철새 서식지",
    author: "UNESCO World Heritage Centre",
    url: "https://whc.unesco.org/en/list/1606/",
    note: "갯벌은 동아시아–대양주 이동 경로의 철새에게 먹이와 휴식 공간을 제공한다.",
  },
  {
    id: "capital",
    title: "The Capitalocene, Part I",
    author: "Jason W. Moore, 2017",
    url: "https://doi.org/10.1080/03066150.2016.1235036",
    note: "책임의 주체를 동질적인 인류 대신 자본·권력·생산의 역사에서 찾는 사회이론적 해석. 공식 지질시대 명칭은 아니다.",
  },
];

/** Quotes are fictional translations written for the game, not source quotations. */
export const SPECIMENS: Specimen[] = [
  {
    id: "plutonium",
    name: "플루토늄",
    subtitle: "핵실험이 남긴 시계",
    era: "1952년 이후",
    category: "strata",
    quote: "너희가 하늘에 남긴 흔적을, 호수는 한 해씩 접어 두었다.",
    description:
      "대기권 핵실험의 낙진은 멀리 떨어진 퇴적층에도 흔적을 남겼다. 크로퍼드 호수의 플루토늄 증가는 1952년을 경계로 삼자는 제안의 핵심 증거였다.",
    concept: "동시성 · 지층 경계 · 대가속",
    sourceId: "awg",
    color: "#b9cd91",
  },
  {
    id: "plastic",
    name: "플라스틱",
    subtitle: "끝나지 않은 일회용",
    era: "20세기 중반 이후",
    category: "system",
    quote: "한 번 쓰였지만, 한 번의 생으로 끝나지 않았다.",
    description:
      "플라스틱은 조각나고 이동하며 퇴적층에 들어간다. 같은 물질도 생산·소비·폐기의 경로에 따라 서로 다른 장소와 시간에 도착한다.",
    concept: "테크노화석 · 물질의 순환",
    sourceId: "plastic",
    color: "#e6a478",
  },
  {
    id: "ash",
    name: "비산재",
    subtitle: "굴뚝 밖으로 흐른 역사",
    era: "산업화 이후",
    category: "strata",
    quote: "내가 처음 쌓인 해는, 모든 땅에서 같지 않았다.",
    description:
      "고온의 석탄·석유 연소는 구상 탄소질 입자를 남긴다. 지역마다 다른 산업화의 시작과 20세기 중반의 광범위한 증가를 함께 읽어야 한다.",
    concept: "화석연료 · 지역차와 동시성",
    sourceId: "ash",
    color: "#a7b1b8",
  },
  {
    id: "chicken",
    name: "닭뼈",
    subtitle: "생산된 생명의 형태",
    era: "20세기 중반 이후",
    category: "life",
    quote: "우리의 뼈를 읽는다면, 우리를 만든 세계도 읽어라.",
    description:
      "육계의 몸은 선택 육종과 산업적 사육으로 크게 달라졌다. 뼈의 형태와 성분은 인간이 생물권을 재편한 과정을 보여 주는 단서다.",
    concept: "다종관계 · 산업적 생명",
    sourceId: "chicken",
    color: "#e5cc9b",
  },
  {
    id: "silicon",
    name: "실리콘 칩",
    subtitle: "비물질적이지 않은 데이터",
    era: "20세기 후반 이후",
    category: "system",
    quote: "구름이라 불렸지만, 나는 광산과 물과 전기로 만들어졌다.",
    description:
      "디지털 장치도 물질적 기술권의 일부다. 칩 하나를 따라가면 채굴, 제조, 전력, 폐기물의 관계가 보인다. 편리함의 비용은 같은 곳에 머물지 않는다.",
    concept: "테크노스피어 · 연결된 책임",
    sourceId: "techno",
    color: "#a9b7d1",
  },
  {
    id: "bird",
    name: "도요새와 갯벌",
    subtitle: "국경을 모르는 관계",
    era: "매년 되풀이되는 이동",
    category: "life",
    quote: "지도에 빈 땅으로 그려진 곳이, 내게는 다음 비행이었다.",
    description:
      "황해 갯벌은 이동하는 새들의 먹이터이자 중간 기착지다. 서식지 하나의 상실은 국경을 넘는 이동 경로의 관계를 끊을 수 있다.",
    concept: "다종관계 · 비인간의 대변",
    sourceId: "bird",
    color: "#93b6b0",
  },
];
export const REPRESENTATIVES = SPECIMENS;

const BASE_CARDS: Card[] = [
  {
    id: "plutonium-signal",
    specimenId: "plutonium",
    name: "같은 하늘의 낙진",
    description: "멀리 떨어진 지층을 연결하는 표지를 제시한다.",
    category: "strata",
    cost: 1,
    power: 3,
  },
  {
    id: "plutonium-boundary",
    specimenId: "plutonium",
    name: "경계에 꽂힌 핀",
    description: "1952년 경계 제안의 근거와 한계를 함께 밝힌다.",
    category: "strata",
    cost: 2,
    power: 6,
  },
  {
    id: "plastic-cycle",
    specimenId: "plastic",
    name: "한 번 쓰고, 오래 남다",
    description: "생산에서 바다까지 이어지는 물질의 경로를 복원한다.",
    category: "system",
    cost: 1,
    power: 3,
  },
  {
    id: "plastic-route",
    specimenId: "plastic",
    name: "서로 다른 도착 시간",
    description: "동일한 물질이 모든 곳에 동시에 쌓이지는 않음을 보인다.",
    category: "system",
    cost: 2,
    power: 6,
  },
  {
    id: "ash-marker",
    specimenId: "ash",
    name: "굴뚝의 서명",
    description: "고온의 화석연료 연소가 남긴 구상 입자를 제출한다.",
    category: "strata",
    cost: 1,
    power: 3,
  },
  {
    id: "ash-history",
    specimenId: "ash",
    name: "엇갈린 산업화",
    description: "지역의 첫 출현과 넓은 증가 양상을 구분해 읽는다.",
    category: "system",
    cost: 2,
    power: 6,
  },
  {
    id: "chicken-bone",
    specimenId: "chicken",
    name: "몸에 쓰인 산업",
    description: "생산 체계가 바꾼 뼈의 형태를 증언으로 삼는다.",
    category: "life",
    cost: 1,
    power: 3,
  },
  {
    id: "chicken-voice",
    specimenId: "chicken",
    name: "숫자 너머의 생명",
    description: "생산량으로만 읽히던 존재의 관계를 되묻는다.",
    category: "life",
    cost: 2,
    power: 6,
  },
  {
    id: "silicon-network",
    specimenId: "silicon",
    name: "구름 아래의 광산",
    description: "기술의 물질적 기반과 배분된 비용을 연결한다.",
    category: "system",
    cost: 1,
    power: 3,
  },
  {
    id: "silicon-account",
    specimenId: "silicon",
    name: "연결망의 장부",
    description: "편리함을 누리는 곳과 부담을 지는 곳을 함께 기록한다.",
    category: "system",
    cost: 2,
    power: 6,
  },
  {
    id: "bird-route",
    specimenId: "bird",
    name: "날갯짓의 지도",
    description: "갯벌과 먹이와 이동을 하나의 관계로 제시한다.",
    category: "life",
    cost: 1,
    power: 3,
  },
  {
    id: "bird-seat",
    specimenId: "bird",
    name: "빈 땅은 없다",
    description: "개발 지도 밖에 남은 비인간의 자리를 요구한다.",
    category: "life",
    cost: 2,
    power: 6,
  },
];
export const CARD_LIST: Card[] = [
  ...BASE_CARDS,
  ...BASE_CARDS.map((card) => ({
    ...card,
    id: `${card.id}-plus`,
    name: `${card.name} +`,
    power: card.power + 2,
    upgraded: true,
  })),
  {
    id: "doubt",
    specimenId: "",
    name: "만들어진 의혹",
    description:
      "손패 한 칸을 막는다. 발언권 1을 써서 출처를 확인하면 제거된다.",
    category: "system",
    cost: 1,
    power: 0,
  },
];
export const CARDS: Record<string, Card> = Object.fromEntries(
  CARD_LIST.map((card) => [card.id, card]),
);

export const OPPONENTS: Opponent[] = [
  {
    id: "stratigrapher",
    name: "층서학자",
    role: "경계를 묻는 위원",
    quote: "어디서나 비교할 수 있는 경계를 보여 주세요.",
    criterion: "지층의 증거에 설득 +3. 다른 범주는 설득 −2.",
    preferred: "strata",
    resolve: 18,
    portrait: "strata",
  },
  {
    id: "event-theorist",
    name: "사건론자",
    role: "하나의 시작을 의심하는 위원",
    quote: "한 줄의 경계가 오래된 변화를 가리지 않습니까?",
    criterion: "얽힌 시스템에 설득 +3. 다른 범주는 설득 −2.",
    preferred: "system",
    resolve: 20,
    portrait: "event",
  },
  {
    id: "lobbyist",
    name: "의혹의 로비스트",
    role: "확실성을 끝없이 요구하는 위원",
    quote: "아직 불확실하지 않나요? 결정을 미루죠.",
    criterion: "얽힌 시스템에 설득 +3. 의혹 카드 2장이 손패를 막는다.",
    preferred: "system",
    resolve: 18,
    portrait: "doubt",
  },
  {
    id: "multispecies",
    name: "다종의 대변인",
    role: "빠진 목소리를 찾는 위원",
    quote: "당신의 지층에는 누가 살아 있었나요?",
    criterion: "살아 있는 관계에 설득 +3. 다른 범주는 설득 −2.",
    preferred: "life",
    resolve: 18,
    portrait: "life",
  },
  {
    id: "future",
    name: "미래세대",
    role: "결정의 이후를 사는 위원",
    quote: "그 이름이 물려줄 책임까지 말해 주세요.",
    criterion: "살아 있는 관계에 설득 +3. 과장한 증언은 신뢰를 깎는다.",
    preferred: "life",
    resolve: 20,
    portrait: "future",
  },
];

export type Naming = {
  id: "epoch" | "event" | "capital";
  title: string;
  subtitle: string;
  period: string;
  description: string;
  requirement: string;
  sourceId: string;
};
export const NAMINGS: Naming[] = [
  {
    id: "epoch",
    title: "인류세",
    subtitle: "하나의 지질학적 경계",
    period: "1952년부터",
    description:
      "전 지구적 표지를 기준으로 새로운 세(epoch)를 제안한다. 실제로 2024년 공식화는 부결되었다. 이 의회의 결정은 가상의 재심이다.",
    requirement: "플루토늄 대표의 증거 필요",
    sourceId: "epoch",
  },
  {
    id: "event",
    title: "인류세 사건",
    subtitle: "다르게 시작되어 얽힌 변화",
    period: "단일한 시작점 없음",
    description:
      "한 날짜보다 지역마다 다르게 펼쳐진 변화의 과정을 강조한다. 시간 구간을 중시하는 입장과 논쟁하는 해석이다.",
    requirement: "서로 다른 대표 2종 이상의 증언",
    sourceId: "event",
  },
  {
    id: "capital",
    title: "자본세",
    subtitle: "누가 변화를 만들었는가",
    period: "장기적 자본주의 형성 과정",
    description:
      "동질적인 인류보다 생산·이윤·권력의 역사와 불균등한 책임에 초점을 맞춘다. 공식 지질시대 단위가 아닌 사회이론적 명명이다.",
    requirement: "시스템 범주 카드와 생명 범주 카드",
    sourceId: "capital",
  },
];

export type DebateResult = { opponentId: string; won: boolean; rounds: number };
export type DebateState = {
  mode: Mode;
  deck: string[];
  hand: string[];
  drawPile: string[];
  discardPile: string[];
  opponentIndex: number;
  round: number;
  energy: number;
  resolve: number;
  votes: number;
  trust: number;
  exaggerations: number;
  results: DebateResult[];
  finished: boolean;
  log: string[];
  lastEvent: string;
  shuffleCount: number;
};

export function getOpponents(mode: Mode): Opponent[] {
  return mode === "demo"
    ? OPPONENTS.filter((o) =>
        ["stratigrapher", "lobbyist", "multispecies"].includes(o.id),
      )
    : OPPONENTS;
}
export function getCurrentOpponent(state: DebateState): Opponent | undefined {
  return state.finished
    ? undefined
    : getOpponents(state.mode)[state.opponentIndex];
}
export function buildDeck(
  specimenIds: string[],
  upgradedIds: string[] = [],
): string[] {
  const included = new Set(specimenIds);
  const upgrades = new Set(upgradedIds);
  return BASE_CARDS.filter((c) => included.has(c.specimenId)).map((c) =>
    upgrades.has(c.specimenId) || upgrades.has(c.id) ? `${c.id}-plus` : c.id,
  );
}
export function getAvailableNamings(deck: string[]): Naming[] {
  const cards = deck
    .map((id) => CARDS[id])
    .filter((c) => c && c.id !== "doubt");
  const categories = new Set(cards.map((c) => c.category));
  return NAMINGS.filter((n) => {
    if (n.id === "epoch")
      return cards.some((c) => c.specimenId === "plutonium");
    if (n.id === "event")
      return new Set(cards.map((c) => c.specimenId)).size >= 2;
    return categories.has("system") && categories.has("life");
  });
}

function shuffle(cards: string[], seed: number): string[] {
  const result = [...cards];
  let x = seed >>> 0;
  for (let i = result.length - 1; i > 0; i--) {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    const j = x % (i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
function logEvent(state: DebateState, text: string): DebateState {
  return { ...state, lastEvent: text, log: [...state.log, text] };
}
function drawHand(state: DebateState): DebateState {
  let drawPile = [...state.drawPile];
  let discardPile = [...state.discardPile];
  const hand: string[] = [];
  let shuffleCount = state.shuffleCount;
  for (let i = 0; i < 5; i++) {
    if (!drawPile.length && discardPile.length) {
      shuffleCount++;
      drawPile = shuffle(
        discardPile,
        415 + shuffleCount * 31 + state.opponentIndex * 11,
      );
      discardPile = [];
    }
    const card = drawPile.shift();
    if (!card) break;
    hand.push(card);
  }
  return { ...state, drawPile, discardPile, hand, shuffleCount };
}
function beginOpponent(state: DebateState): DebateState {
  const opponent = getCurrentOpponent(state);
  if (!opponent)
    return { ...state, finished: true, hand: [], energy: 0, resolve: 0 };
  const shuffled = shuffle(state.deck, 415 + state.opponentIndex * 37);
  // Doubt has no scientific status; it is an obstruction with a visible action cost.
  if (opponent.id === "lobbyist") shuffled.unshift("doubt", "doubt");
  const next = drawHand({
    ...state,
    drawPile: shuffled,
    discardPile: [],
    hand: [],
    round: 1,
    energy: 3,
    resolve: opponent.resolve + (state.mode === "full" ? 3 : 0),
  });
  return logEvent(
    next,
    `${opponent.name}의 발언. 핵심 기준: ${CATEGORY_LABELS[opponent.preferred]}.`,
  );
}
export function createDebate(deck: string[], mode: Mode): DebateState {
  const validDeck = [...new Set(deck)].filter(
    (id) => CARDS[id] && id !== "doubt",
  );
  if (!validDeck.length)
    throw new Error("대표단을 한 명 이상 선택해 증거 덱을 구성해야 합니다.");
  return beginOpponent({
    mode,
    deck: validDeck,
    hand: [],
    drawPile: [],
    discardPile: [],
    opponentIndex: 0,
    round: 1,
    energy: 3,
    resolve: 0,
    votes: 0,
    trust: 100,
    exaggerations: 0,
    results: [],
    finished: false,
    log: [],
    lastEvent: "",
    shuffleCount: 0,
  });
}
function concludeOpponent(state: DebateState, won: boolean): DebateState {
  const opponent = getCurrentOpponent(state);
  if (!opponent) return state;
  const resultText = won
    ? `${opponent.name}의 찬성표를 얻었습니다.`
    : `${opponent.name}의 동의를 얻지 못했습니다. 다른 목소리로 의회를 이어갑니다.`;
  const next = logEvent(
    {
      ...state,
      votes: state.votes + (won ? 1 : 0),
      results: [
        ...state.results,
        { opponentId: opponent.id, won, rounds: state.round },
      ],
      opponentIndex: state.opponentIndex + 1,
    },
    resultText,
  );
  if (next.opponentIndex >= getOpponents(state.mode).length) {
    return logEvent(
      { ...next, finished: true, resolve: 0, hand: [], energy: 0 },
      `협상 종료. ${next.votes}/${getOpponents(state.mode).length}표를 얻었습니다. 이제 지층의 이름을 결정하세요.`,
    );
  }
  const started = beginOpponent(next);
  return { ...started, lastEvent: `${resultText} ${started.lastEvent}` };
}
export function getCardPower(
  cardOrId: Card | string,
  opponent: Opponent,
  exaggerate = false,
): number {
  const card = typeof cardOrId === "string" ? CARDS[cardOrId] : cardOrId;
  if (!card || card.id === "doubt") return 0;
  const effective =
    card.category === opponent.preferred
      ? card.power + 3
      : Math.max(1, card.power - 2);
  return effective * (exaggerate ? 2 : 1);
}
export function playCard(
  state: DebateState,
  cardId: string,
  exaggerate = false,
): DebateState {
  const opponent = getCurrentOpponent(state);
  const card = CARDS[cardId];
  const index = state.hand.indexOf(cardId);
  if (
    !opponent ||
    !card ||
    cardId === "doubt" ||
    index < 0 ||
    state.energy < card.cost
  )
    return state;
  const hand = [...state.hand];
  hand.splice(index, 1);
  const power = getCardPower(card, opponent, exaggerate);
  const exaggerations = state.exaggerations + (exaggerate ? 1 : 0);
  const challenged = exaggerate && exaggerations % 2 === 0;
  const restoration = challenged ? 4 : 0;
  const next = logEvent(
    {
      ...state,
      hand,
      discardPile: [...state.discardPile, cardId],
      energy: state.energy - card.cost,
      resolve: Math.min(
        opponent.resolve + (state.mode === "full" ? 3 : 0),
        Math.max(0, state.resolve - power + restoration),
      ),
      trust: Math.max(0, state.trust - (exaggerate ? 14 : 0)),
      exaggerations,
    },
    `${card.name}: 설득 ${power}.${exaggerate ? " 과장으로 충실성 −14." : ""}${challenged ? " 출처 추궁! 위원의 의심이 4 회복되었습니다." : ""}`,
  );
  return next.resolve <= 0 ? concludeOpponent(next, true) : next;
}
export function removeDoubt(state: DebateState): DebateState {
  const index = state.hand.indexOf("doubt");
  if (state.finished || state.energy < 1 || index < 0) return state;
  const hand = [...state.hand];
  hand.splice(index, 1);
  // Recover the obstructed slot without cycling a removed doubt back into the deck.
  const drawPile = [...state.drawPile];
  const replacement = drawPile.shift();
  if (replacement) hand.push(replacement);
  return logEvent(
    { ...state, hand, drawPile, energy: state.energy - 1 },
    "출처를 확인해 의혹 1장을 제거했습니다. 발언권 −1.",
  );
}
export function endTurn(state: DebateState): DebateState {
  if (state.finished) return state;
  if (state.round >= 3) return concludeOpponent(state, false);
  const next = drawHand({
    ...state,
    discardPile: [...state.discardPile, ...state.hand],
    hand: [],
    round: state.round + 1,
    energy: 3,
  });
  return logEvent(
    next,
    `${next.round}번째 발언. 새 증언을 5장까지 펼쳤습니다. 남은 발언 ${4 - next.round}회.`,
  );
}

export type Outcome = {
  representation: number;
  fidelity: number;
  consensus: number;
  title: string;
  description: string;
  passed: boolean;
  excluded: string[];
};
export function getOutcome(
  state: DebateState,
  representedIds?: string[],
): Outcome {
  const represented = new Set(
    representedIds ??
      state.deck.map((id) => CARDS[id]?.specimenId).filter(Boolean),
  );
  const count = getOpponents(state.mode).length;
  const passed = state.finished && state.votes >= Math.ceil(count * 0.6);
  const representation = Math.round(
    (SPECIMENS.filter((s) => represented.has(s.id)).length / SPECIMENS.length) *
      100,
  );
  const fidelity = state.trust;
  const consensus = Math.round((state.votes / count) * 100);
  const excluded = SPECIMENS.filter((s) => !represented.has(s.id)).map(
    (s) => s.name,
  );
  let title = "이 의회는 아직 끝나지 않았다";
  let description =
    "충분한 합의를 얻지 못했다. 그러나 부결은 인간의 흔적이 사라졌다는 뜻이 아니다. 누구의 증언을 더 듣고, 어떤 근거로 다시 말할까?";
  if (passed && fidelity < 58) {
    title = "이름은 남고, 목소리는 흐려졌다";
    description =
      "표는 모았지만, 과장된 번역이 증언의 충실성을 깎았다. 비인간을 대신 말하는 일이 나의 주장을 그들에게 덧씌우는 일은 아니었을까?";
  } else if (passed && representation < 67) {
    title = "짧은 명단, 선명한 이름";
    description =
      "압축된 덱이 의회를 설득했다. 하지만 이름을 얻는 동안 의회 밖에 남은 존재들이 있다. 효율적인 결정의 빈자리를 기억하자.";
  } else if (passed) {
    title = "함께 남긴 지층의 이름";
    description =
      "서로 다른 목소리를 품고, 증거의 한계를 지키며 합의했다. 이 이름도 마지막 답은 아니다. 새 증언이 도착하면 의회는 다시 열려야 한다.";
  }
  return {
    representation,
    fidelity,
    consensus,
    title,
    description,
    passed,
    excluded,
  };
}
