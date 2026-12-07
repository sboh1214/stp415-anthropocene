import type {
  AnswerRecord,
  CampaignState,
  Challenge,
  Evidence,
  EvidenceId,
  Faction,
  Juror,
  MiniKind,
  MiniResult,
  PlayMode,
  ResponseStance,
  Source,
} from "./tribunal-types.ts";

/** The council, marks and laboratory diagrams are fictional teaching devices.
 * The cited observations and competing interpretations below are distinguished
 * from the game's deliberately public scoring rubric. */
export const SOURCES: Source[] = [
  {
    title:
      "The Anthropocene Epoch and Crawfordian Age: Part 2, proposed Crawford Lake GSSP",
    author: "Anthropocene Working Group",
    year: "2024",
    url: "https://doi.org/10.31223/X5RD71",
  },
  {
    title: "The Anthropocene: IUGS–ICS Statement",
    author: "IUGS · ICS",
    year: "2024",
    url: "https://www.iugs.org/the-anthropocene-iugs-ics-statement/",
  },
  {
    title: "The Anthropocene Is More Than a Time Interval",
    author: "Edgeworth et al.",
    year: "2024",
    url: "https://doi.org/10.1029/2024EF004831",
  },
  {
    title: "The trajectory of the Anthropocene: The Great Acceleration",
    author: "Steffen et al.",
    year: "2015",
    url: "https://doi.org/10.1177/2053019614564785",
  },
  {
    title: "The geology of mankind? A critique of the Anthropocene narrative",
    author: "Malm · Hornborg",
    year: "2014",
    url: "https://doi.org/10.1177/2053019613516291",
  },
  {
    title:
      "Spheroidal Carbonaceous Fly Ash Particles Provide a Globally Synchronous Stratigraphic Marker",
    author: "Neil L. Rose",
    year: "2015",
    url: "https://doi.org/10.1021/acs.est.5b00543",
  },
  {
    title:
      "The geological cycle of plastics and their use as a stratigraphic indicator",
    author: "Zalasiewicz et al.",
    year: "2016",
    url: "https://doi.org/10.1016/j.ancene.2016.01.002",
  },
  {
    title:
      "Reply to Edgeworth et al. (2024): The Anthropocene Is a Time Interval, and More Besides",
    author: "Zalasiewicz et al.",
    year: "2025",
    url: "https://doi.org/10.1029/2024EF005612",
  },
];

export const EVIDENCE: Evidence[] = [
  {
    id: "fallout",
    name: "핵실험 낙진",
    short: "경계를 맞추는 표지",
    fact: "AWG는 크로퍼드호의 플루토늄 증가를 주요 표지로 삼아 새 세(epoch)의 하한을 1952년으로 제안했습니다.",
    limit:
      "대비 가능한 표지가 곧 인간 영향의 최초 시점이나 책임의 척도는 아닙니다.",
    source: 0,
    symbol: "Pu",
    color: "#ddba78",
  },
  {
    id: "ash",
    name: "산업 비산재",
    short: "연소가 남긴 입자",
    fact: "구형 탄소질 입자는 고온 화석연료 연소의 흔적이며, 여러 호수 기록에서 1950년 무렵 급증이 보고됐습니다.",
    limit:
      "모든 재를 산업 입자로 볼 수 없고, 모든 지점의 최초 출현이 같다는 뜻도 아닙니다.",
    source: 5,
    symbol: "SCP",
    color: "#b7b9cc",
  },
  {
    id: "plastic",
    name: "플라스틱",
    short: "널리 남는 새 물질",
    fact: "대량생산된 플라스틱은 퇴적물의 인공 물질 표지가 될 수 있습니다.",
    limit:
      "운반·퇴적의 차이 때문에 첫 출현이 완벽히 같은 시점을 가리키지는 않습니다.",
    source: 6,
    symbol: "PE",
    color: "#ed967e",
  },
  {
    id: "history",
    name: "오래된 인간의 흔적",
    short: "여러 시간의 시작",
    fact: "Edgeworth 등의 사건론은 인간 활동과 자연 과정이 얽혀 여러 장소와 시간에서 전개·강화되는 물질적 변화로 인류세를 봅니다.",
    limit:
      "사건론도 대가속을 최근의 강한 변화로 인정합니다. 긴 역사와 최근의 강화는 함께 설명해야 합니다.",
    source: 2,
    symbol: "TIME",
    color: "#a6ba80",
  },
  {
    id: "acceleration",
    name: "대가속 곡선",
    short: "변화의 규모와 속도",
    fact: "Steffen 등의 자료는 20세기 중반 이후 여러 사회경제·지구 시스템 지표의 급격한 변화를 함께 보여줍니다.",
    limit:
      "여러 곡선의 가속이 모든 과정의 동일한 시작일이나 모든 집단의 같은 기여를 뜻하지는 않습니다.",
    source: 3,
    symbol: "1950",
    color: "#8bbccb",
  },
  {
    id: "inequality",
    name: "불균등한 책임",
    short: "인류라는 합계의 안쪽",
    fact: "Malm과 Hornborg는 화석경제를 인류 전체의 동일한 선택으로 설명하면 권력과 책임의 차이가 가려진다고 비판합니다.",
    limit:
      "책임의 불평등에 대한 비판은 물리적 변화의 존재나 층서 표지 자체를 반박하지는 않습니다.",
    source: 4,
    symbol: "≠",
    color: "#bf9cd2",
  },
];

export const JURORS: Juror[] = [
  {
    id: "boundary",
    name: "한서진",
    role: "층서 연구자 · 가상 인물",
    concern:
      "서로 다른 지층을 맞출 수 있는가? 표지와 시대의 의미를 구분하는 근거를 봅니다.",
    color: "#ddba78",
    portrait: 0,
  },
  {
    id: "record",
    name: "윤가람",
    role: "퇴적물 연구자 · 가상 인물",
    concern:
      "관측과 해석을 구분했는가? 한 표본을 전체 기록으로 확대하지 않는지 봅니다.",
    color: "#b7b9cc",
    portrait: 1,
  },
  {
    id: "time",
    name: "정이든",
    role: "환경사 연구자 · 가상 인물",
    concern:
      "어떤 시간이 빠졌는가? 긴 역사와 최근의 가속을 함께 설명하는지 봅니다.",
    color: "#a6ba80",
    portrait: 2,
  },
  {
    id: "justice",
    name: "김서우",
    role: "환경정의 연구자 · 가상 인물",
    concern:
      "누구의 책임인가? 지구적 현상을 인간 모두의 같은 책임으로 환산하지 않는지 봅니다.",
    color: "#bf9cd2",
    portrait: 3,
  },
  {
    id: "meaning",
    name: "오지안",
    role: "과학박물관 기획자 · 가상 인물",
    concern:
      "이 이름이 무엇을 설명하는가? 공식 분류와 사회적 쓰임을 구분하는지 봅니다.",
    color: "#8bbccb",
    portrait: 4,
  },
];

export const ROUNDS: {
  id: number;
  title: string;
  subtitle: string;
  question: string;
  minis: MiniKind[];
}[] = [
  {
    id: 0,
    title: "경계의 증거",
    subtitle: "관측된 흔적은 어디까지 말할 수 있을까",
    question: "공통의 표지가 하나의 시대를 뜻하는가?",
    minis: ["core", "timeline"],
  },
  {
    id: 1,
    title: "시간과 책임",
    subtitle: "같은 곡선 아래 다른 역사가 있다",
    question: "언제 시작했으며, 누가 변화를 만들었는가?",
    minis: ["core", "audit"],
  },
  {
    id: 2,
    title: "명명의 효용",
    subtitle: "이름을 결정해도 논쟁은 끝나지 않는다",
    question: "공식 지질시대라는 이름은 무엇을 가능하게 하는가?",
    minis: ["timeline", "audit"],
  },
];

const ratify: Challenge[] = [
  {
    id: "ratify-0-0",
    round: 0,
    speaker: "유보 측 대변인",
    claim:
      "인간은 1952년 전에도 환경을 바꿨습니다. 그러니 그해의 경계를 세울 이유가 없습니다.",
    question: "오래된 영향과 경계 표지의 관계를 답하십시오.",
    target: 0,
    stance: "qualify",
    required: ["fallout", "history"],
    explanation:
      "앞선 역사를 인정하되, 경계는 모든 영향의 최초 시점과 다르다고 구분했습니다. 공식화 측은 고정된 시간틀이 지역과 시기 사이의 일관된 정량 비교를 돕는다고 주장합니다.",
    limitation:
      "표지를 찾았다는 사실만으로 공식 시대 채택이 자동 결정되지는 않습니다.",
    opponentUse:
      "사건론은 여러 기원·상호작용과 변화의 속도를 추적하는 데 단일 시작일이 충분한지 물을 수 있습니다.",
  },
  {
    id: "ratify-0-1",
    round: 0,
    speaker: "유보 측 증인",
    claim:
      "퇴적물의 검은 입자는 자연 화재로도 생깁니다. 산업 활동의 증거라고 할 수 없습니다.",
    question: "제출된 자료는 일반적인 검댕인가, 특정 입자인가?",
    target: 1,
    stance: "challenge",
    required: ["ash"],
    explanation:
      "이 카드의 대상은 고온 산업 연소에서 생기는 구형 탄소질 입자입니다. 일반 검댕과 구분해야 합니다.",
    limitation:
      "입자의 출처를 식별해도 모든 지점의 연대가 같아지는 것은 아닙니다.",
    opponentUse:
      "상대는 지역별 최초 출현과 급증 시점을 나누어 검토하자고 요구할 수 있습니다.",
  },
  {
    id: "ratify-0-2",
    round: 0,
    speaker: "유보 측 대변인",
    claim:
      "플라스틱이 널리 남더라도, 최초 출현만으로 세계의 정확히 같은 연도를 찍기는 어렵습니다.",
    question: "자신에게 유리한 증거의 한계도 인정하시겠습니까?",
    target: 2,
    stance: "concede",
    required: ["plastic"],
    explanation:
      "맞는 한계를 인정했습니다. 널리 남는 물질과 정밀한 동시 표지는 같은 조건이 아닙니다.",
    limitation: "이 한계가 플라스틱의 층서적 가치를 전부 없애지는 않습니다.",
    opponentUse:
      "상대는 넓은 분포만으로 날카로운 경계선을 주장할 수 없다고 지적할 수 있습니다.",
  },
  {
    id: "ratify-0-3",
    round: 0,
    speaker: "채택 측 증인",
    claim: "변화가 지구적이라면, 인류 모두에게 같은 책임이 있다고 써도 됩니다.",
    question: "같은 편의 과장에도 이의를 제기하시겠습니까?",
    target: 3,
    stance: "challenge",
    required: ["inequality"],
    explanation:
      "변화의 공간적 규모와 책임의 분배를 구분했습니다. 자기 진영의 과장도 심사 대상입니다.",
    limitation: "책임을 나누는 논의가 물리적 흔적의 존재를 없애지는 않습니다.",
    opponentUse:
      "상대는 이름이 불균등한 권력과 책임을 가리는지 물을 수 있습니다.",
  },
  {
    id: "ratify-1-0",
    round: 1,
    speaker: "유보 측 대변인",
    claim:
      "1952년을 경계로 정하더라도, 그보다 오래된 인간의 토지 변화와 역사는 남습니다.",
    question: "자료가 말하는 오래된 시간을 인정하십시오.",
    target: 2,
    stance: "concede",
    required: ["history"],
    explanation:
      "경계 제안은 이전 역사가 없었다는 선언이 아닙니다. 반대 측의 유효한 지적을 인정했습니다.",
    limitation: "오래된 시작만으로 최근 변화의 규모를 설명할 수는 없습니다.",
    opponentUse:
      "상대는 긴 변화를 하나의 시작일로 축소하지 말자고 주장할 수 있습니다.",
  },
  {
    id: "ratify-1-1",
    round: 1,
    speaker: "유보 측 증인",
    claim:
      "오래된 인간 영향이 있으니, 20세기 중반 이후 변화의 규모와 속도를 특별히 구별할 필요는 없습니다.",
    question: "긴 역사만으로 최근 변화까지 충분히 설명되는지 검토하십시오.",
    target: 1,
    stance: "challenge",
    required: ["acceleration"],
    explanation:
      "대가속 자료는 여러 사회경제·지구 시스템 지표에서 최근 변화의 규모와 속도를 보여줍니다. Zalasiewicz 등(2025)은 홀로세 조건에서 벗어난 변화의 특수성을 강조하며 공식화를 주장합니다.",
    limitation:
      "최근 변화의 특수성을 인정해도 모든 곡선이 같은 날 시작되거나 공식화가 자동 결정되지는 않습니다.",
    opponentUse:
      "사건론도 대가속을 인정하면서, 그것이 긴 과정의 강화라는 다른 설명을 제시할 수 있습니다.",
  },
  {
    id: "ratify-1-2",
    round: 1,
    speaker: "채택 측 증인",
    claim:
      "낙진이 세계에 퍼졌으니, 낙진층을 측정하면 모든 사회의 책임도 알 수 있습니다.",
    question: "측정되는 것과 추론하는 것을 나누십시오.",
    target: 3,
    stance: "qualify",
    required: ["fallout", "inequality"],
    explanation:
      "낙진은 지층 대비에 쓰일 수 있지만, 책임을 배분하려면 별도의 역사·사회적 근거가 필요합니다.",
    limitation: "동일한 표지의 분포를 동일한 가해 책임으로 환산할 수 없습니다.",
    opponentUse:
      "상대는 지질적 동시성과 정치적 책임을 분리하자고 요구할 수 있습니다.",
  },
  {
    id: "ratify-1-3",
    round: 1,
    speaker: "채택 측 증인",
    claim:
      "비산재는 산업 연소의 흔적입니다. 그러니 이것 하나면 지구 시스템 전체의 변화를 설명하기에 충분합니다.",
    question: "한 표지를 더 넓은 변화와 어떻게 연결하시겠습니까?",
    target: 4,
    stance: "qualify",
    required: ["ash", "acceleration"],
    explanation:
      "연소의 흔적을 여러 변화 지표와 함께 놓았습니다. 한 입자가 모든 과정을 대신 설명하지는 않습니다.",
    limitation:
      "상관된 변화들을 제시하는 것과 모든 인과관계를 입증하는 것은 다릅니다.",
    opponentUse:
      "상대는 특정 산업 표지에서 전체 지구 상태로 넘어가는 추론을 점검할 수 있습니다.",
  },
  {
    id: "ratify-2-0",
    round: 2,
    speaker: "방청석의 질문",
    claim:
      "2024년에 공식 시대 제안이 부결됐으니, 인간이 지구를 크게 바꿨다는 증거도 무효 아닙니까?",
    question: "제도적 결정과 관측을 구분하십시오.",
    target: 0,
    stance: "challenge",
    required: ["acceleration"],
    optional: ["history"],
    explanation:
      "공식 단위의 채택 여부가 관측된 변화의 존재를 결정하지는 않습니다. IUGS·ICS의 2024년 결정도 구분해 읽어야 합니다.",
    limitation:
      "변화가 실재한다는 사실만으로 특정 시대 제안의 승인이 보장되지는 않습니다.",
    opponentUse:
      "상대도 인간 영향을 인정하면서 공식 단위의 유용성에 반대할 수 있습니다.",
  },
  {
    id: "ratify-2-1",
    round: 2,
    speaker: "유보 측 대변인",
    claim:
      "1952년 경계는 AWG가 낸 제안입니다. 실제 2024년 심사에서는 채택되지 않았습니다.",
    question: "자신의 권고와 실제 제도적 지위를 구분하십시오.",
    target: 2,
    stance: "concede",
    required: ["fallout"],
    explanation:
      "제안의 내용과 2024년의 부결을 인정했습니다. 이 게임의 가상 권고안은 실제 지질연대표를 변경하지 않습니다.",
    limitation:
      "실제 부결을 인정해도 제안의 과학적 장단점을 토론할 수 있습니다.",
    opponentUse:
      "상대는 표지의 존재와 제도적 채택을 동일시하지 말라고 요구할 수 있습니다.",
  },
  {
    id: "ratify-2-2",
    round: 2,
    speaker: "채택 측 증인",
    claim:
      "공식 경계는 시기를 나눕니다. 따라서 그 이전의 역사는 인류세 논의에서 모두 제외하면 됩니다.",
    question: "시대 구분과 더 넓은 해석의 범위를 조정하십시오.",
    target: 4,
    stance: "qualify",
    required: ["fallout", "history"],
    explanation:
      "공식화 측도 긴 인간 영향의 역사를 인정합니다. Zalasiewicz 등(2025)은 정확한 시간 단위와 긴 변형 과정이 서로 보완할 수 있다고 설명합니다.",
    limitation:
      "두 접근은 긴 과정의 가치를 인정하면서도 무엇에 인류세라는 이름을 붙일지, 어떤 시간틀이 유용할지 다툽니다.",
    opponentUse:
      "상대는 공식 경계 이전의 기원과 진행 중인 변화를 함께 탐구하는 사건 개념의 효용을 강조할 수 있습니다.",
  },
  {
    id: "ratify-2-3",
    round: 2,
    speaker: "채택 측 증인",
    claim:
      "공식 명명은 논의의 틀이 될 수 있습니다. 그러면 책임의 불평등도 해결됩니다.",
    question: "명명이 해낼 수 있는 일의 범위를 밝히십시오.",
    target: 3,
    stance: "qualify",
    required: ["inequality"],
    explanation:
      "이름은 논의를 조직할 수 있지만, 책임과 권한의 차이를 해결하려면 별도의 정치적 결정이 필요합니다.",
    limitation:
      "명명에서 제도적 해결까지 자동으로 이어지는 효과를 약속할 수 없습니다.",
    opponentUse:
      "상대는 명명의 효용과 실제 책임 배분의 변화를 구별하라고 요구할 수 있습니다.",
  },
];

const defer: Challenge[] = [
  {
    id: "defer-0-0",
    round: 0,
    speaker: "채택 측 대변인",
    claim:
      "낙진의 대비 신호가 뚜렷하므로, 새 시대의 공식 채택은 자동으로 따라옵니다.",
    question: "좋은 표지와 채택의 충분조건을 구분하십시오.",
    target: 0,
    stance: "qualify",
    required: ["fallout"],
    explanation:
      "표지는 시간 대비의 근거입니다. 공식화 측은 홀로세와 다른 지구 상태를 안정된 시간틀에서 비교하자는 장점도 제시하지만, 이 근거들이 어떤 단위를 정당화하는지는 심의가 필요합니다.",
    limitation:
      "채택을 유보하려고 대비 신호의 유용성 자체를 부정할 필요는 없습니다.",
    opponentUse:
      "상대는 일관된 정량 비교, 홀로세 조건에서의 이탈, 명칭의 혼란 감소를 공식화의 장점으로 제시할 수 있습니다.",
  },
  {
    id: "defer-0-1",
    round: 0,
    speaker: "유보 측 증인",
    claim:
      "산업의 시작이 지역마다 다르니, 비산재 기록에 넓게 공유되는 변화는 전혀 없습니다.",
    question: "시간 차이를 이유로 공통 신호까지 없애도 됩니까?",
    target: 1,
    stance: "challenge",
    required: ["ash"],
    explanation:
      "최초 출현의 차이와 여러 기록에서 관측된 급증을 구분했습니다. 자기 진영의 과도한 부정도 바로잡았습니다.",
    limitation:
      "공통된 급증이 각 지점의 모든 퇴적 조건을 같게 만들지는 않습니다.",
    opponentUse:
      "상대는 산업 연소의 넓은 신호를 보조 표지로 사용할 수 있습니다.",
  },
  {
    id: "defer-0-2",
    round: 0,
    speaker: "채택 측 대변인",
    claim:
      "플라스틱은 완벽한 동시 표지는 아니어도, 인공 물질이 남은 지층을 식별하는 데 쓸 수 있습니다.",
    question: "반대편에게 유리한 관측도 인정하시겠습니까?",
    target: 2,
    stance: "concede",
    required: ["plastic"],
    explanation:
      "플라스틱의 층서적 가능성을 인정했습니다. 유보의 근거는 모든 흔적의 부정일 필요가 없습니다.",
    limitation: "넓은 분포와 정밀한 동시 경계는 구별해야 합니다.",
    opponentUse:
      "상대는 기존과 구별되는 물질 기록이 남는다는 점을 강조할 수 있습니다.",
  },
  {
    id: "defer-0-3",
    round: 0,
    speaker: "유보 측 증인",
    claim:
      "책임이 불평등하므로, 지구적 변화가 일어났다는 자료도 믿을 수 없습니다.",
    question: "책임에 대한 비판으로 관측 자체를 지울 수 있습니까?",
    target: 3,
    stance: "challenge",
    required: ["inequality", "acceleration"],
    explanation:
      "책임의 분배와 변화의 관측은 다른 질문입니다. 불평등을 인정하면서 물리적 변화도 인정했습니다.",
    limitation:
      "인간 영향을 인정해도 모든 인간의 기여가 같아지는 것은 아닙니다.",
    opponentUse:
      "상대는 불평등 비판과 지구 시스템 변화의 인정을 함께 유지할 수 있습니다.",
  },
  {
    id: "defer-1-0",
    round: 1,
    speaker: "채택 측 증인",
    claim:
      "1952년 경계가 적절하다면, 의미 있는 인간 영향도 그때 처음 시작했다고 봐야 합니다.",
    question: "경계의 정의와 인간 영향의 기원을 구분하십시오.",
    target: 2,
    stance: "challenge",
    required: ["history"],
    optional: ["fallout"],
    explanation:
      "분류의 경계는 모든 영향의 최초 발생일이 아닙니다. 그 이전의 서로 다른 역사를 지울 수 없습니다.",
    limitation: "긴 역사를 복원해도 최근 가속이 사라지는 것은 아닙니다.",
    opponentUse:
      "상대는 기원과 경계를 구분하면서 최근의 뚜렷한 변화를 강조할 수 있습니다.",
  },
  {
    id: "defer-1-1",
    round: 1,
    speaker: "채택 측 대변인",
    claim:
      "20세기 중반 이후 여러 지표의 가속은 홀로세의 상태와 오늘의 변화를 비교할 중요한 근거입니다.",
    question: "유보를 위해 이 자료까지 부정할 필요가 있습니까?",
    target: 1,
    stance: "concede",
    required: ["acceleration"],
    explanation:
      "최근 변화의 중요성을 인정했습니다. 공식화 측은 비교를 위한 안정된 시간틀을 제안하며, 사건론은 같은 대가속을 긴 과정의 강화로 설명합니다.",
    limitation:
      "여러 가속 곡선이 하나의 정확한 날짜를 자동 지정하지는 않습니다.",
    opponentUse:
      "상대는 홀로세와 다른 상태를 일관된 시간 단위로 비교하는 과학적 효용을 주장할 수 있습니다.",
  },
  {
    id: "defer-1-2",
    round: 1,
    speaker: "채택 측 증인",
    claim:
      "하나의 지구적 곡선으로 나타나므로, 각 사회의 기여도 같은 몫으로 나눌 수 있습니다.",
    question: "합계 곡선 아래 가려진 차이를 지적하십시오.",
    target: 3,
    stance: "challenge",
    required: ["inequality"],
    optional: ["acceleration"],
    explanation:
      "전체의 변화와 각 집단의 몫을 구분했습니다. 합계가 같다는 방식으로 책임을 균등 배분할 수는 없습니다.",
    limitation: "책임의 차이를 설명하려면 집단별·역사별 자료가 필요합니다.",
    opponentUse:
      "상대는 합계 자료를 버리지 않고 분해 자료를 함께 사용하자고 답할 수 있습니다.",
  },
  {
    id: "defer-1-3",
    round: 1,
    speaker: "채택 측 증인",
    claim:
      "플라스틱은 인공 물질의 흔적입니다. 따라서 첫 층만으로 모든 장소의 시작 연도를 맞출 수 있습니다.",
    question: "유용한 흔적의 정밀도를 제한하십시오.",
    target: 4,
    stance: "qualify",
    required: ["plastic"],
    optional: ["history"],
    explanation:
      "플라스틱이 남는다는 점과 운반·퇴적에 따른 시간 차이를 함께 보았습니다.",
    limitation:
      "시간 차이를 지적하는 것만으로 물질적 표지의 가치를 전부 없애서는 안 됩니다.",
    opponentUse:
      "상대는 플라스틱을 단독 경계가 아닌 다른 증거의 보조 자료로 사용할 수 있습니다.",
  },
  {
    id: "defer-2-0",
    round: 2,
    speaker: "채택 측 증인",
    claim:
      "공식 지질시대가 아니라면 인류세라는 개념은 아무 현상도 가리킬 수 없습니다.",
    question: "공식 시간 단위 밖의 설명 방식이 있습니까?",
    target: 0,
    stance: "challenge",
    required: ["history"],
    explanation:
      "Edgeworth 등(2024)의 사건론은 공식 시간 단위와 별개로 전개·강화되는 물질적 변화를 설명합니다. 사건을 시간 간격 자체와 동일시하지 않습니다.",
    limitation:
      "대안 개념도 무엇을 설명하고 무엇을 놓치는지 평가받아야 합니다.",
    opponentUse:
      "상대는 긴 과정의 유효성을 인정하면서도, 인류세라는 이름을 홀로세와 구별되는 시간 단위에 써야 비교와 소통이 명확해진다고 주장할 수 있습니다.",
  },
  {
    id: "defer-2-1",
    round: 2,
    speaker: "채택 측 대변인",
    claim:
      "공식 채택을 유보해도, 낙진 표지가 퇴적 기록을 대비하는 데 유용하다는 점은 남습니다.",
    question: "자신의 결론과 다른 쪽의 좋은 근거를 함께 유지하십시오.",
    target: 2,
    stance: "concede",
    required: ["fallout"],
    explanation:
      "제도적 유보와 표지의 유용성을 구분했습니다. 좋은 증거를 인정해도 같은 권고안에 도달할 필요는 없습니다.",
    limitation: "유보는 데이터의 삭제나 인간 영향의 부정을 뜻하지 않습니다.",
    opponentUse:
      "상대는 정밀한 표지를 공식 단위의 장점으로 계속 제시할 수 있습니다.",
  },
  {
    id: "defer-2-2",
    round: 2,
    speaker: "채택 측 대변인",
    claim:
      "인류세라는 이름을 쓰더라도, 인간 집단 사이의 권력과 책임 차이는 따로 설명해야 합니다.",
    question: "상대가 제시한 타당한 구분을 인정하십시오.",
    target: 3,
    stance: "concede",
    required: ["inequality"],
    explanation:
      "명칭만으로 책임을 균등화하지 않겠다는 제한을 인정했습니다. 논쟁의 공통 바탕을 확보했습니다.",
    limitation:
      "그 약속이 실제 설명과 정책에서도 지켜지는지는 계속 검토해야 합니다.",
    opponentUse:
      "상대는 공식 명명과 책임의 차별적 설명이 양립 가능하다고 주장할 수 있습니다.",
  },
  {
    id: "defer-2-3",
    round: 2,
    speaker: "유보 측 증인",
    claim:
      "변화에 오래된 뿌리가 있으니, 최근의 가속은 따로 설명할 필요가 없습니다.",
    question: "자기 진영의 긴 시간 설명도 충분한지 검토하십시오.",
    target: 4,
    stance: "challenge",
    required: ["history", "acceleration"],
    explanation:
      "Edgeworth 등(2024)도 대가속을 인류세 사건의 최근 강화로 받아들입니다. 오래된 과정과 최근의 규모·속도 변화를 함께 설명해야 합니다.",
    limitation: "각 과정의 시간과 규모를 구분하는 설명이 필요합니다.",
    opponentUse:
      "상대는 최근 가속의 특수성을 시대 구분의 이유로 강조할 수 있습니다.",
  },
];

export const CHALLENGES: Record<Faction, Challenge[]> = { ratify, defer };
const evidenceIds = EVIDENCE.map((card) => card.id);
const stances: ResponseStance[] = ["challenge", "qualify", "concede"];
const clamp = (n: number) => Math.max(-3, Math.min(3, n));
const same = (a: unknown, b: unknown) =>
  JSON.stringify(a) === JSON.stringify(b);
const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const isInt = (v: unknown, lo: number, hi: number): v is number =>
  Number.isInteger(v) && (v as number) >= lo && (v as number) <= hi;
const isEvidence = (v: unknown): v is EvidenceId =>
  typeof v === "string" && evidenceIds.includes(v as EvidenceId);

export function getChallenges(
  faction: Faction,
  round: number,
  mode: PlayMode,
): Challenge[] {
  if (
    !Object.hasOwn(CHALLENGES, faction) ||
    !(["campaign", "demo"] as unknown[]).includes(mode) ||
    !Number.isInteger(round) ||
    round < 0 ||
    round > 2 ||
    (mode === "demo" && round !== 0)
  )
    return [];
  const challenges = CHALLENGES[faction].filter(
    (challenge) => challenge.round === round,
  );
  const selected =
    mode === "demo"
      ? [challenges[0], challenges[2], challenges[3]]
      : challenges;
  return selected.map((challenge) => ({
    ...challenge,
    required: [...challenge.required],
    optional: challenge.optional ? [...challenge.optional] : undefined,
  }));
}

export function createCampaign(
  faction: Faction,
  mode: PlayMode,
  seed: number,
  automated = false,
): CampaignState {
  if (
    !(["ratify", "defer"] as unknown[]).includes(faction) ||
    !(["campaign", "demo"] as unknown[]).includes(mode)
  )
    throw new RangeError("Unknown campaign configuration");
  return {
    version: 1,
    faction,
    mode,
    seed: Number.isSafeInteger(seed) ? seed : 1,
    round: 0,
    evidence: {},
    jurors: Array(5).fill(0),
    research: [],
    answers: [],
    reviewTokens: 0,
    completed: false,
    automated,
  };
}
function validResearch(result: unknown): result is MiniResult {
  if (
    !isObject(result) ||
    !(["core", "timeline", "audit"] as unknown[]).includes(result.kind)
  )
    return false;
  return (
    typeof result.score === "number" &&
    Number.isFinite(result.score) &&
    typeof result.maxScore === "number" &&
    Number.isFinite(result.maxScore) &&
    result.maxScore > 0 &&
    result.score >= 0 &&
    result.score <= result.maxScore &&
    Array.isArray(result.evidence) &&
    result.evidence.length <= 6 &&
    result.evidence.every(isEvidence) &&
    new Set(result.evidence).size === result.evidence.length &&
    typeof result.detail === "string" &&
    result.detail.length <= 1000
  );
}
export function recordResearch(
  state: CampaignState,
  result: MiniResult,
): CampaignState {
  if (state.completed || !validResearch(result)) return state;
  const offset = state.research.length - state.round * 2;
  if (
    offset < 0 ||
    offset >= 2 ||
    result.kind !== ROUNDS[state.round].minis[offset]
  )
    return state;
  const quality = result.score / result.maxScore;
  const level = quality >= 0.8 ? 2 : quality > 0 ? 1 : 0;
  const evidence = { ...state.evidence };
  for (const id of result.evidence)
    evidence[id] = Math.max(evidence[id] ?? 0, level);
  return {
    ...state,
    evidence,
    research: [
      ...state.research,
      { ...result, evidence: [...result.evidence] },
    ],
    reviewTokens: Math.min(3, state.reviewTokens + (quality >= 0.5 ? 1 : 0)),
  };
}
function matches(
  challenge: Challenge,
  stance: ResponseStance,
  evidence: EvidenceId[],
): boolean {
  const allowed = [...challenge.required, ...(challenge.optional ?? [])];
  return (
    stance === challenge.stance &&
    evidence.length >= 1 &&
    evidence.length <= 2 &&
    new Set(evidence).size === evidence.length &&
    challenge.required.every((id) => evidence.includes(id)) &&
    evidence.every((id) => allowed.includes(id))
  );
}
export function answerChallenge(
  state: CampaignState,
  challengeId: string,
  stance: ResponseStance,
  evidence: EvidenceId[],
): { state: CampaignState; record: AnswerRecord } {
  const existing = state.answers.find(
    (answer) => answer.challengeId === challengeId,
  );
  if (existing)
    return { state, record: { ...existing, evidence: [...existing.evidence] } };
  if (state.completed) throw new RangeError("This hearing has finished");
  const challenge = getChallenges(state.faction, state.round, state.mode).find(
    (entry) => entry.id === challengeId,
  );
  if (!challenge)
    throw new RangeError("Challenge is not in the current hearing");
  if (
    !stances.includes(stance) ||
    !Array.isArray(evidence) ||
    evidence.length > 2 ||
    !evidence.every(isEvidence) ||
    new Set(evidence).size !== evidence.length
  )
    throw new RangeError(
      "Choose one stance and at most two distinct evidence cards",
    );
  const correct = matches(challenge, stance, evidence);
  const reinforced =
    correct && challenge.required.some((id) => (state.evidence[id] ?? 0) === 2);
  const explanation = correct
    ? challenge.explanation +
      (reinforced ? ` 보강 자료의 한계: ${challenge.limitation}` : "")
    : `이번 연습의 심사 기준: ${challenge.explanation} 필요한 자료: ${challenge.required.map((id) => EVIDENCE.find((card) => card.id === id)!.name).join(" · ")}.`;
  const record: AnswerRecord = {
    challengeId,
    stance,
    evidence: [...evidence],
    correct,
    explanation,
    target: challenge.target,
  };
  const jurors = [...state.jurors];
  jurors[challenge.target] = clamp(
    jurors[challenge.target] + (correct ? 2 : -1),
  );
  const answers = [...state.answers, record];
  const allAnswered = getChallenges(
    state.faction,
    state.round,
    state.mode,
  ).every((entry) => answers.some((answer) => answer.challengeId === entry.id));
  const finalRound = state.mode === "demo" || state.round === ROUNDS.length - 1;
  return {
    state: { ...state, jurors, answers, completed: allAnswered && finalRound },
    record: { ...record, evidence: [...record.evidence] },
  };
}
export function advanceRound(state: CampaignState): CampaignState {
  if (state.completed) return state;
  const ready = getChallenges(state.faction, state.round, state.mode).every(
    (challenge) =>
      state.answers.some((answer) => answer.challengeId === challenge.id),
  );
  if (!ready) return state;
  if (state.mode === "demo" || state.round >= ROUNDS.length - 1)
    return { ...state, completed: true };
  return { ...state, round: state.round + 1 };
}
export function getVerdict(state: CampaignState): {
  player: number;
  opponent: number;
  abstain: number;
  outcome: "win" | "loss" | "review";
  ratify: number;
  defer: number;
} {
  const player = 1 + state.jurors.filter((value) => value > 0).length;
  const opponent = 1 + state.jurors.filter((value) => value < 0).length;
  const abstain = state.jurors.filter((value) => value === 0).length;
  return {
    player,
    opponent,
    abstain,
    outcome: player >= 4 ? "win" : opponent >= 4 ? "loss" : "review",
    ratify: state.faction === "ratify" ? player : opponent,
    defer: state.faction === "defer" ? player : opponent,
  };
}

/** Reject corrupted/forged saved scores by replaying the public rubric. */
export function validateSave(value: unknown): CampaignState | null {
  if (
    !isObject(value) ||
    value.version !== 1 ||
    !(["ratify", "defer"] as unknown[]).includes(value.faction) ||
    !(["campaign", "demo"] as unknown[]).includes(value.mode) ||
    !Number.isSafeInteger(value.seed) ||
    !isInt(value.round, 0, value.mode === "demo" ? 0 : 2) ||
    typeof value.completed !== "boolean" ||
    typeof value.automated !== "boolean" ||
    !isObject(value.evidence) ||
    !Array.isArray(value.jurors) ||
    value.jurors.length !== 5 ||
    !value.jurors.every((n) => isInt(n, -3, 3)) ||
    !Array.isArray(value.research) ||
    value.research.length > (value.round + 1) * 2 ||
    !value.research.every(validResearch) ||
    !Array.isArray(value.answers) ||
    value.answers.length > (value.mode === "demo" ? 3 : 12) ||
    !isInt(value.reviewTokens, 0, 3)
  )
    return null;
  if (
    Object.entries(value.evidence).some(
      ([id, level]) => !isEvidence(id) || !isInt(level, 0, 2),
    )
  )
    return null;
  const faction = value.faction as Faction,
    mode = value.mode as PlayMode;
  const research = value.research as MiniResult[];
  const evidence: Partial<Record<EvidenceId, number>> = {};
  let earnedTokens = 0;
  for (let index = 0; index < research.length; index++) {
    const result = research[index];
    if (result.kind !== ROUNDS[Math.floor(index / 2)].minis[index % 2])
      return null;
    const quality = result.score / result.maxScore;
    const level = quality >= 0.8 ? 2 : quality > 0 ? 1 : 0;
    for (const id of result.evidence)
      evidence[id] = Math.max(evidence[id] ?? 0, level);
    if (quality >= 0.5) earnedTokens++;
  }
  if (
    !same(
      Object.entries(evidence).sort(),
      Object.entries(value.evidence).sort(),
    ) ||
    value.reviewTokens > Math.min(3, earnedTokens)
  )
    return null;
  const jurors = Array(5).fill(0) as number[];
  const answers: AnswerRecord[] = [];
  let lastRound = 0;
  for (const raw of value.answers) {
    if (
      !isObject(raw) ||
      typeof raw.challengeId !== "string" ||
      !stances.includes(raw.stance as ResponseStance) ||
      !Array.isArray(raw.evidence) ||
      raw.evidence.length > 2 ||
      !raw.evidence.every(isEvidence) ||
      new Set(raw.evidence).size !== raw.evidence.length ||
      typeof raw.correct !== "boolean" ||
      typeof raw.explanation !== "string" ||
      raw.explanation.length > 2500
    )
      return null;
    const challenge = CHALLENGES[faction].find(
      (entry) => entry.id === raw.challengeId,
    );
    if (
      !challenge ||
      challenge.round > value.round ||
      challenge.round < lastRound ||
      !getChallenges(faction, challenge.round, mode).some(
        (entry) => entry.id === challenge.id,
      ) ||
      raw.target !== challenge.target ||
      answers.some((answer) => answer.challengeId === challenge.id)
    )
      return null;
    if (
      challenge.round > lastRound &&
      !getChallenges(faction, lastRound, mode).every((entry) =>
        answers.some((answer) => answer.challengeId === entry.id),
      )
    )
      return null;
    lastRound = challenge.round;
    const correct = matches(
      challenge,
      raw.stance as ResponseStance,
      raw.evidence as EvidenceId[],
    );
    if (correct !== raw.correct) return null;
    jurors[challenge.target] = clamp(
      jurors[challenge.target] + (correct ? 2 : -1),
    );
    answers.push({
      challengeId: raw.challengeId,
      stance: raw.stance as ResponseStance,
      evidence: [...raw.evidence] as EvidenceId[],
      correct,
      explanation: raw.explanation,
      target: challenge.target,
    });
  }
  for (let round = 0; round < value.round; round++)
    if (
      !getChallenges(faction, round, mode).every((challenge) =>
        answers.some((answer) => answer.challengeId === challenge.id),
      )
    )
      return null;
  if (!same(jurors, value.jurors)) return null;
  const allCurrent = getChallenges(faction, value.round, mode).every(
    (challenge) =>
      answers.some((answer) => answer.challengeId === challenge.id),
  );
  const shouldBeComplete = allCurrent && (mode === "demo" || value.round === 2);
  if (value.completed !== shouldBeComplete) return null;
  return {
    version: 1,
    faction,
    mode,
    seed: value.seed as number,
    round: value.round,
    evidence,
    jurors,
    research: research.map((result) => ({
      ...result,
      evidence: [...result.evidence],
    })),
    answers,
    reviewTokens: value.reviewTokens,
    completed: shouldBeComplete,
    automated: value.automated,
  };
}
