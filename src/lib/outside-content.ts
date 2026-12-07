/** Presentation copy shared by the game and its source panel. */
export const OUTSIDE_COPY = {
  title: "바깥은 없다",
  subtitle: "OUTSIDE.exe",
  tagline: "여기서 끝낸 일이, 다른 곳에서 시작된다.",
  intro:
    "회수 창을 움직여 물건을 받고, 생산 창으로 돌려보내세요. 한 번에 모아 옮길수록 왕복을 줄일 수 있습니다.",
  probeLabel: "45초 조작 실험",
  demoLabel: "150초 전체 플레이",
  start: "작업 시작",
  retry: "다시 시작",
  resume: "계속하기",
  paused: "작업 일시정지",
  controls: {
    drag: "회수 창을 끌어 물건 받기",
    return: "생산 창의 반환구에 대고 기다리기",
    recover: "하류에 남은 물건도 다시 건지기",
    pause: "Space · 일시정지",
    restart: "R · 다시 시작",
  },
  windows: {
    production: "생산 · 출고",
    consumption: "사용 · 반환",
    recovery: "회수 작업대",
    downstream: "하류",
    storage: "잔여물 보관",
  },
  hints: {
    catch: "떨어지는 물건 아래로 회수 창을 옮겨보세요.",
    return: "받은 물건을 생산 창의 반환구로 가져가세요.",
    batch: "여유가 있다면 두 개를 모아 한 번에 반환해보세요.",
    full: "작업대가 찼습니다. 먼저 반환하세요.",
    ground: "놓친 물건은 하류에서 다시 건질 수 있습니다.",
    noStock: "생산에 쓸 용기가 없습니다. 사용한 용기를 돌려보내세요.",
    lastReturn: "새 출고가 끝났습니다. 남아 있는 물건을 회수하세요.",
  },
  result: {
    title: "당신의 작업이 남긴 것",
    subtitle: "다음 교대는 여기서 시작됩니다.",
    deliveries: "처리한 주문",
    returns: "용기 반환 횟수",
    recovered: "하류에서 다시 건진 물건",
    stored: "보관한 잔여물",
    remaining: "하류에 남은 물건",
    inTransit: "이동·사용 중인 물건",
    identity: "같은 물건의 이동 기록",
    note:
      "반환은 물건을 다시 쓰는 일입니다. 보관은 잔여물을 한곳에 모으는 일입니다. 둘 다 화면 밖으로 삭제하지 않습니다.",
  },
  sourceLabel: "이 게임의 질문과 참고자료",
  modelLabel: "게임이 단순화한 것",
  aiDisclosure:
    "기획 조사 보조, 코드 구현, 문구 초안과 자동 검사에 생성형 AI(Codex)가 사용되었습니다.",
} as const;

/** Work targets for game balance; not environmental or ethical ratings. */
export const OUTSIDE_ORDER_TARGETS = { probe: 12, demo: 40 } as const;

export type OutsideAct = {
  id: "dispatch" | "elsewhere" | "return";
  from: number;
  until: number;
  eyebrow: string;
  title: string;
  line: string;
};

/** Timed captions for demo mode. They should not interrupt the simulation. */
export const OUTSIDE_ACTS: readonly OutsideAct[] = [
  {
    id: "dispatch",
    from: 0,
    until: 45,
    eyebrow: "첫 번째 교대",
    title: "출고 완료",
    line: "물건을 받고, 모아서, 다시 보내세요.",
  },
  {
    id: "elsewhere",
    from: 45,
    until: 95,
    eyebrow: "연결된 작업장",
    title: "다른 곳의 시작",
    line: "출고가 끝난 물건이 다른 작업대에 도착합니다.",
  },
  {
    id: "return",
    from: 95,
    until: 150,
    eyebrow: "이어지는 교대",
    title: "돌아오는 일",
    line: "한번 쓴 물건으로 다음 주문을 이어갑니다.",
  },
];

export const OUTSIDE_MODEL_NOTES = [
  "창은 서로 다른 작업 범위와 장소를 나타냅니다. 창의 이동은 운송·회수 관계를 조작하는 비유입니다.",
  "물건의 수, 처리 시간과 이동 경로는 게임을 위해 설계한 값입니다. 실제 폐기물 처리나 생태계의 예측 모형이 아닙니다.",
  "재사용 용기와 남는 잔여물을 구분합니다. 잔여물을 보관해도 물질이 없어진 것으로 계산하지 않습니다.",
  "플레이어 한 명에게 여러 작업의 조작권을 모았습니다. 실제 사회의 노동, 권한과 책임 차이는 이 화면보다 복잡합니다.",
  "이 게임은 인류세의 공식 지질시대 여부를 판정하지 않습니다. 물질의 지속과 작업 경계 바깥으로 넘겨지는 부담을 다룹니다.",
] as const;

export const OUTSIDE_SOURCES = [
  {
    id: "malm-hornborg",
    author: "Andreas Malm · Alf Hornborg",
    year: "2014",
    title: "The geology of mankind? A critique of the Anthropocene narrative",
    url: "https://portal.research.lu.se/en/publications/the-geology-of-mankind-a-critique-of-the-anthropocene-narrative/",
    connection:
      "인류 내부의 불평등을 지우지 않아야 한다는 비판을 참고했습니다. 이 게임에서도 출고와 처리의 업무 범위를 구분합니다.",
  },
  {
    id: "molleindustria",
    author: "Molleindustria",
    year: "제작 후기",
    title: "Oiligarchy Postmortem",
    url: "https://www.molleindustria.org/oiligarchy-postmortem/",
    connection:
      "게임의 규칙과 가치 판단을 설명하는 제작 후기를 참고했습니다. 본 작품도 모형의 가정과 단순화를 공개합니다.",
  },
  {
    id: "nicoll",
    author: "Benjamin Nicoll",
    year: "2024 · 온라인 2023",
    title:
      "Enjoyment in the Anthropocene: the extimacy of ecological catastrophe in Donut County",
    url: "https://www.tandfonline.com/doi/full/10.1080/1600910X.2023.2188439",
    connection:
      "환경 문제와 플레이의 즐거움을 함께 다룬 작품 해석을 참고했습니다. 본 게임의 학습 효과를 검증한 연구는 아닙니다.",
  },
] as const;
