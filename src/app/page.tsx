"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import TribunalMiniGames from "@/components/TribunalMiniGames";
import TribunalHearing from "@/components/TribunalHearing";
import TribunalPortrait from "@/components/TribunalPortrait";
import TribunalReflection, {
  reflectionCaseIds,
  type ReflectionRecord,
} from "@/components/TribunalReflection";
import {
  advanceRound,
  answerChallenge,
  createCampaign,
  EVIDENCE,
  getChallenges,
  getVerdict,
  JURORS,
  recordResearch,
  ROUNDS,
  SOURCES,
  validateSave,
} from "@/lib/tribunal";
import type {
  AnswerRecord,
  CampaignState,
  EvidenceId,
  Faction,
  MiniKind,
  MiniResult,
  PlayMode,
  ResponseStance,
} from "@/lib/tribunal-types";

type Screen =
  | "home"
  | "setup"
  | "brief"
  | "research"
  | "debrief"
  | "hearing"
  | "recess"
  | "verdict";
type Modal = "library" | "rules" | "history" | "sources" | "reflection" | null;
type Save = {
  game: CampaignState;
  screen: Screen;
  miniIndex: number;
  reviewedChallengeIds: string[];
  reflection: ReflectionRecord | null;
  savedAt: string;
};
type RecordItem = {
  seed: number;
  faction: Faction;
  mode: PlayMode;
  outcome: string;
  player: number;
  opponent: number;
  correct: number;
  total: number;
  automated: boolean;
  date: string;
};
const SAVE_KEY = "strata-tribunal-campaign-v1",
  HISTORY_KEY = "strata-tribunal-history-v1";
const names = { ratify: "공식화 찬성", defer: "공식화 유보" };
const miniNames: Record<MiniKind, string> = {
  core: "지층 수술",
  timeline: "시간 지도",
  audit: "동료 심사",
};
const asset = (path: string) =>
  `${process.env.NEXT_PUBLIC_BASE_PATH || ""}${path}`;
const styleVariables = {
  "--portrait-url": `url("${asset("/art/tribunal-portraits.png")}")`,
} as React.CSSProperties;

function normalizeSave(value: unknown): Save | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const raw = value as Record<string, unknown>;
  const game = validateSave(raw.game);
  if (!game) return null;
  const current = getChallenges(game.faction, game.round, game.mode);
  const answered = new Set(game.answers.map((answer) => answer.challengeId));
  const currentAnswered = current.filter((challenge) =>
    answered.has(challenge.id),
  ).length;
  const researchCount = game.research.length - game.round * 2;
  if (researchCount < 0 || researchCount > 2) return null;

  // The envelope is a presentation hint, never authority to skip an activity.
  let screen: Screen;
  let miniIndex = researchCount > 0 ? Math.min(1, researchCount - 1) : 0;
  if (game.completed) screen = "verdict";
  else if (currentAnswered === current.length) screen = "recess";
  else if (currentAnswered > 0) {
    screen = "hearing";
    miniIndex = 1;
  } else if (researchCount === 2) {
    screen =
      raw.screen === "debrief" && raw.miniIndex === 1 ? "debrief" : "hearing";
    miniIndex = 1;
  } else if (researchCount === 1) {
    const report = raw.screen === "debrief" && raw.miniIndex === 0;
    screen = report ? "debrief" : "research";
    miniIndex = report ? 0 : 1;
  } else screen = raw.screen === "brief" ? "brief" : "research";

  const pendingId = current.find(
    (challenge) => !answered.has(challenge.id),
  )?.id;
  const eligibleIds = new Set(
    ROUNDS.slice(0, game.round + 1)
      .flatMap((round) => getChallenges(game.faction, round.id, game.mode))
      .filter(
        (challenge) => answered.has(challenge.id) || challenge.id === pendingId,
      )
      .map((challenge) => challenge.id),
  );
  const earned = game.research.filter(
    (result) => result.score / result.maxScore >= 0.5,
  ).length;
  const spentLimit = Math.max(0, earned - game.reviewTokens);
  const reviewedChallengeIds = Array.isArray(raw.reviewedChallengeIds)
    ? [
        ...new Set(
          raw.reviewedChallengeIds.filter(
            (id): id is string => typeof id === "string" && eligibleIds.has(id),
          ),
        ),
      ].slice(0, spentLimit)
    : [];
  const rawReflection = raw.reflection as Partial<ReflectionRecord> | null;
  const reflection =
    rawReflection &&
    typeof rawReflection.caseId === "string" &&
    reflectionCaseIds.includes(rawReflection.caseId) &&
    typeof rawReflection.revised === "boolean"
      ? { caseId: rawReflection.caseId, revised: rawReflection.revised }
      : null;
  return {
    game,
    screen,
    miniIndex,
    reviewedChallengeIds,
    reflection,
    savedAt: typeof raw.savedAt === "string" ? raw.savedAt : "",
  };
}
function readSave(): Save | null {
  try {
    return normalizeSave(JSON.parse(localStorage.getItem(SAVE_KEY) ?? "null"));
  } catch {
    return null;
  }
}
function readHistory(): RecordItem[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]");
    if (!Array.isArray(data)) return [];
    return data
      .filter(
        (r): r is RecordItem =>
          !!r &&
          typeof r === "object" &&
          ["ratify", "defer"].includes(r.faction) &&
          ["campaign", "demo"].includes(r.mode) &&
          typeof r.date === "string" &&
          [r.seed, r.player, r.opponent, r.correct, r.total].every(
            Number.isFinite,
          ) &&
          typeof r.outcome === "string",
      )
      .slice(0, 12);
  } catch {
    return [];
  }
}

function EvidenceIcon({ id }: { id: EvidenceId }) {
  const e = EVIDENCE.find((item) => item.id === id)!;
  return (
    <span
      className="specimen-emblem"
      style={{ "--specimen-color": e.color } as React.CSSProperties}
    >
      <span>{e.symbol}</span>
      <svg viewBox="0 0 100 70" aria-hidden="true">
        <path d="M5 55H95M10 54l10-4 10 2 10-30 10 20 10-12 10 18 10-5 10 10" />
        <circle cx="40" cy="22" r="4" />
      </svg>
    </span>
  );
}

export default function Home() {
  const [screen, setScreen] = useState<Screen>("home");
  const [mode, setMode] = useState<PlayMode>("campaign");
  const [faction, setFaction] = useState<Faction>("ratify");
  const [automatic, setAutomatic] = useState(false);
  const [game, setGame] = useState<CampaignState>(() =>
    createCampaign("ratify", "campaign", 1),
  );
  const gameRef = useRef(game);
  const [miniIndex, setMiniIndex] = useState(0);
  const [reviewedChallengeIds, setReviewedChallengeIds] = useState<string[]>(
    [],
  );
  const reviewedRef = useRef<string[]>([]);
  const [reflection, setReflection] = useState<ReflectionRecord | null>(null);
  const [paused, setPaused] = useState(false);
  const [modal, setModal] = useState<Modal>(null);
  const [muted, setMuted] = useState(true);
  const [saved, setSaved] = useState<Save | null>(null);
  const [history, setHistory] = useState<RecordItem[]>([]);
  const [modalEvidence, setModalEvidence] = useState<EvidenceId>("fallout");
  const [juryFocus, setJuryFocus] = useState<number | null>(null);
  const audio = useRef<AudioContext | null>(null),
    recorded = useRef("");
  const stageRef = useRef<HTMLElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const playing = !["home", "setup", "verdict"].includes(screen);
  const round = ROUNDS[game.round];
  const challenges = useMemo(
    () => getChallenges(game.faction, game.round, game.mode),
    [game.faction, game.round, game.mode],
  );
  const verdict = getVerdict(game);
  const latestResearch = game.research.at(-1);
  const updateGame = useCallback((next: CampaignState) => {
    gameRef.current = next;
    setGame(next);
  }, []);

  const sound = useCallback(
    (kind: "good" | "bad" | "tick") => {
      if (muted) return;
      try {
        const a = audio.current ?? (audio.current = new AudioContext());
        if (a.state === "suspended") void a.resume();
        const o = a.createOscillator(),
          g = a.createGain();
        o.connect(g);
        g.connect(a.destination);
        o.type = kind === "bad" ? "triangle" : "sine";
        o.frequency.setValueAtTime(
          kind === "good" ? 520 : kind === "bad" ? 180 : 340,
          a.currentTime,
        );
        o.frequency.exponentialRampToValueAtTime(
          kind === "good" ? 900 : 150,
          a.currentTime + 0.16,
        );
        g.gain.setValueAtTime(0.07, a.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 0.28);
        o.start();
        o.stop(a.currentTime + 0.3);
        o.onended = () => {
          o.disconnect();
          g.disconnect();
        };
      } catch {
        /* Sound is optional. */
      }
    },
    [muted],
  );

  useEffect(() => {
    setSaved(readSave());
    setHistory(readHistory());
  }, []);
  useEffect(() => {
    if (["home", "setup"].includes(screen)) return;
    const envelope = normalizeSave({
      game,
      screen,
      miniIndex,
      reviewedChallengeIds,
      reflection,
      savedAt: new Date().toISOString(),
    });
    if (!envelope) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(envelope));
      setSaved(envelope);
    } catch {
      /* Play remains available without storage. */
    }
  }, [game, screen, miniIndex, reviewedChallengeIds, reflection]);
  useEffect(() => {
    if (screen !== "verdict" || !game.completed) return;
    const fingerprint = `${game.seed}-${game.faction}-${game.mode}`;
    if (recorded.current === fingerprint) return;
    recorded.current = fingerprint;
    const item: RecordItem = {
      seed: game.seed,
      faction: game.faction,
      mode: game.mode,
      outcome: verdict.outcome,
      player: verdict.player,
      opponent: verdict.opponent,
      correct: game.answers.filter((x) => x.correct).length,
      total: game.answers.length,
      automated: game.automated,
      date: new Date().toISOString(),
    };
    const entries = [
      item,
      ...readHistory().filter(
        (x) => `${x.seed}-${x.faction}-${x.mode}` !== fingerprint,
      ),
    ].slice(0, 12);
    setHistory(entries);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(entries));
    } catch {}
  }, [screen, game, verdict.player, verdict.opponent, verdict.outcome]);
  useEffect(() => {
    if (!["research", "hearing"].includes(screen)) return;
    const stop = () => setPaused(true);
    const hidden = () => {
      if (document.hidden) stop();
    };
    const keys = (e: KeyboardEvent) => {
      if (e.repeat || modal || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === "Escape") {
        e.preventDefault();
        setPaused((p) => !p);
        return;
      }
      if (
        (e.target as Element)?.closest(
          "button,a,input,textarea,select,[contenteditable=true]",
        )
      )
        return;
      if (e.code === "Space" && screen === "hearing") {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    window.addEventListener("blur", stop);
    document.addEventListener("visibilitychange", hidden);
    window.addEventListener("keydown", keys);
    return () => {
      window.removeEventListener("blur", stop);
      document.removeEventListener("visibilitychange", hidden);
      window.removeEventListener("keydown", keys);
    };
  }, [screen, modal]);
  useEffect(() => {
    if (screen !== "home") stageRef.current?.focus({ preventScroll: true });
  }, [screen]);
  useEffect(() => {
    if (!modal) return;
    const previous = document.activeElement as HTMLElement | null;
    const box = dialogRef.current;
    box?.querySelector<HTMLElement>("button")?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.code === "Escape") {
        e.preventDefault();
        e.stopImmediatePropagation();
        setModal(null);
      }
      if (e.code !== "Tab" || !box) return;
      const items = Array.from(
        box.querySelectorAll<HTMLElement>(
          'button:not(:disabled),a[href],[tabindex="0"]',
        ),
      );
      const first = items[0],
        last = items.at(-1);
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    window.addEventListener("keydown", key, true);
    return () => {
      window.removeEventListener("keydown", key, true);
      previous?.focus();
    };
  }, [modal]);

  const openModal = (m: Modal) => {
    if (playing) setPaused(true);
    setModal(m);
  };
  const nextFromBrief = useCallback(() => {
    setScreen("research");
    setPaused(false);
  }, []);
  const nextFromResearch = useCallback(() => {
    if (miniIndex === 0) {
      setMiniIndex(1);
      setScreen("research");
    } else setScreen("hearing");
    setPaused(false);
  }, [miniIndex]);
  const nextRound = useCallback(() => {
    const next = advanceRound(gameRef.current);
    updateGame(next);
    setMiniIndex(0);
    setScreen("brief");
    setPaused(false);
  }, [updateGame]);
  useEffect(() => {
    if (!automatic || paused || modal) return;
    const next =
      screen === "brief"
        ? nextFromBrief
        : screen === "debrief"
          ? nextFromResearch
          : screen === "recess"
            ? nextRound
            : null;
    if (!next) return;
    const id = setTimeout(next, screen === "brief" ? 4500 : 3200);
    return () => clearTimeout(id);
  }, [
    automatic,
    paused,
    modal,
    screen,
    nextFromBrief,
    nextFromResearch,
    nextRound,
  ]);

  const start = (
    selectedFaction = faction,
    selectedMode = mode,
    auto = automatic,
  ) => {
    const next = createCampaign(
      selectedFaction,
      selectedMode,
      Math.floor(Date.now() % 1e9),
      auto,
    );
    reviewedRef.current = [];
    setReviewedChallengeIds([]);
    setReflection(null);
    updateGame(next);
    setFaction(selectedFaction);
    setMode(selectedMode);
    setAutomatic(auto);
    setMiniIndex(0);
    setPaused(false);
    setModal(null);
    setScreen("brief");
    sound("good");
  };
  const resume = () => {
    const restored = normalizeSave(saved);
    if (!restored) return;
    reviewedRef.current = restored.reviewedChallengeIds;
    setReviewedChallengeIds(restored.reviewedChallengeIds);
    setReflection(restored.reflection);
    updateGame(restored.game);
    setMode(restored.game.mode);
    setFaction(restored.game.faction);
    setMiniIndex(restored.miniIndex);
    setAutomatic(false);
    setScreen(restored.screen);
    setPaused(["research", "hearing"].includes(restored.screen));
  };
  const researchDone = useCallback(
    (result: MiniResult) => {
      updateGame(recordResearch(gameRef.current, result));
      setScreen("debrief");
      sound("good");
    },
    [updateGame, sound],
  );
  const submitAnswer = useCallback(
    (
      id: string,
      stance: ResponseStance,
      evidence: EvidenceId[],
    ): AnswerRecord => {
      const result = answerChallenge(gameRef.current, id, stance, evidence);
      updateGame(result.state);
      return result.record;
    },
    [updateGame],
  );
  const review = useCallback(
    (challengeId: string) => {
      const g = gameRef.current;
      const pending = getChallenges(g.faction, g.round, g.mode).find(
        (challenge) =>
          !g.answers.some((answer) => answer.challengeId === challenge.id),
      );
      if (
        g.completed ||
        g.reviewTokens <= 0 ||
        pending?.id !== challengeId ||
        reviewedRef.current.includes(challengeId)
      )
        return;
      const reviewed = [...reviewedRef.current, challengeId];
      reviewedRef.current = reviewed;
      setReviewedChallengeIds(reviewed);
      updateGame({ ...g, reviewTokens: g.reviewTokens - 1 });
    },
    [updateGame],
  );
  const hearingDone = useCallback(() => {
    setScreen(gameRef.current.completed ? "verdict" : "recess");
  }, []);
  const saveRecord = () => {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            title: "지층의 의회: 이의 있습니다!",
            exportedAt: new Date().toISOString(),
            game,
            reviewedChallengeIds,
            reflection,
            result: verdict,
            inputMode: game.automated ? "automated" : "manual",
            sources: SOURCES,
            notice:
              "가상 워킹그룹의 권고안 표결입니다. 실제 기관의 결정이나 학습 효과 평가를 뜻하지 않습니다.",
            ai: "기획 보조·코드·문구·삽화·검사에 생성형 AI 사용",
          },
          null,
          2,
        ),
      ],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob),
      link = document.createElement("a");
    link.href = url;
    link.download = `tribunal-${game.faction}-${game.seed}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <main className={`tribunal-app screen-${screen}`} style={styleVariables}>
      <header className="masthead">
        <button
          className="wordmark"
          aria-label="처음 화면"
          onClick={() => {
            setScreen("home");
            setPaused(false);
          }}
        >
          <span className="brand-mark">§</span>
          <span>
            지층의 의회<small>THE ANTHROPOCENE HEARINGS</small>
          </span>
        </button>
        <div className="edition">가상 워킹그룹 · 심의 기록 2026</div>
        <nav>
          <button onClick={() => openModal("library")}>증거 도감</button>
          <button onClick={() => openModal("rules")}>진행 안내</button>
          <button onClick={() => openModal("sources")}>작품 노트</button>
          <button
            aria-label={muted ? "소리 켜기" : "소리 끄기"}
            onClick={() => {
              if (muted) {
                try {
                  const a =
                    audio.current ?? (audio.current = new AudioContext());
                  void a.resume();
                } catch {}
              }
              setMuted((m) => !m);
            }}
          >
            {muted ? "♪ OFF" : "♪ ON"}
          </button>
        </nav>
      </header>

      {screen === "home" ? (
        <>
          <section
            className="cover"
            style={{
              backgroundImage: `linear-gradient(90deg,rgba(27,17,30,.55),transparent 70%),url("${asset("/art/tribunal-cover.png")}")`,
            }}
          >
            <div className="cover-copy">
              <span className="eyebrow light">
                A GAME OF EVIDENCE & PERSUASION
              </span>
              <h1>
                지층의 의회<span>이의 있습니다!</span>
              </h1>
              <p>
                같은 지구. 같은 증거.
                <br />
                <strong>그래서, 같은 결론일까요?</strong>
              </p>
              <div className="cover-actions">
                <button
                  className="primary large"
                  onClick={() => {
                    setMode("campaign");
                    setAutomatic(false);
                    setScreen("setup");
                  }}
                >
                  새 심의 시작<span>일반 캠페인 · 3차 심의</span>
                </button>
                <button
                  className="outline light"
                  onClick={() => {
                    setMode("demo");
                    setAutomatic(false);
                    setScreen("setup");
                  }}
                >
                  발표 모드<span>핵심 공방 · 약 2–3분</span>
                </button>
              </div>
              {saved && (
                <button className="resume-link" onClick={resume}>
                  {saved.game.completed
                    ? "지난 표결 다시 보기"
                    : `${saved.game.round + 1}차 심의 이어하기`}{" "}
                  <span>단계별 자동 저장</span>
                </button>
              )}
            </div>
            <div className="cover-seal">
              <span>PUBLIC</span>
              <strong>HEARING</strong>
              <span>증거는 모두에게 공개됩니다</span>
            </div>
          </section>
          <section className="home-bottom">
            <p>
              <b>7명의 위원, 4표의 동의.</b> 시료를 조사하고, 반론에 답하고,
              당신의 권고안을 통과시키세요.
            </p>
            <button onClick={() => openModal("history")}>
              나의 심의 기록 <span>{history.length}건</span>
            </button>
          </section>
          <section className="home-chapters">
            {ROUNDS.map((r) => (
              <div key={r.id}>
                <span>0{r.id + 1}</span>
                <h3>{r.title}</h3>
                <p>{r.question}</p>
              </div>
            ))}
          </section>
        </>
      ) : (
        <section className="stage" ref={stageRef} tabIndex={-1}>
          {screen === "setup" ? (
            <div className="setup-panel">
              <div className="section-intro">
                <span className="eyebrow">CHOOSE YOUR POSITION</span>
                <h1>
                  어떤 권고안을
                  <br />
                  제출하시겠습니까?
                </h1>
                <p>
                  두 진영 모두 인간이 지구를 크게 바꾸었다는 사실을 인정합니다.
                  <br />
                  다투는 것은 <b>공식 지질시대로 구분할 것인가</b>입니다.
                </p>
              </div>
              <div className="faction-options">
                {(["ratify", "defer"] as Faction[]).map((f) => (
                  <button
                    key={f}
                    className={`faction-card ${f} ${faction === f ? "chosen" : ""}`}
                    onClick={() => setFaction(f)}
                    aria-pressed={faction === f}
                  >
                    <span className="faction-number">
                      {f === "ratify" ? "01 / FORMALIZE" : "02 / RECONSIDER"}
                    </span>
                    <strong>{names[f]}</strong>
                    <p>
                      {f === "ratify"
                        ? "뚜렷한 변화와 표지를 공식 경계로 삼자."
                        : "변화는 인정한다. 하나의 공식 시대로 묶는 일은 재검토하자."}
                    </p>
                    <span className="faction-foot">
                      {f === "ratify"
                        ? "경계의 유용성을 논증하세요"
                        : "단일 경계의 한계를 논증하세요"}
                      <b>{faction === f ? "선택됨" : "선택"}</b>
                    </span>
                  </button>
                ))}
              </div>
              <div className="setup-footer">
                <div className="mode-switch">
                  <button
                    className={mode === "campaign" ? "active" : ""}
                    onClick={() => setMode("campaign")}
                  >
                    일반 캠페인 <small>약 8–12분 · 3차 심의</small>
                  </button>
                  <button
                    className={mode === "demo" ? "active" : ""}
                    onClick={() => setMode("demo")}
                  >
                    발표 모드 <small>약 2–3분 · 1차 심의</small>
                  </button>
                </div>
                <label className="auto-check">
                  <input
                    type="checkbox"
                    checked={automatic}
                    onChange={(e) => setAutomatic(e.target.checked)}
                  />{" "}
                  설명용 자동시연{" "}
                  <small>자동 조작이 화면과 기록에 표시됩니다</small>
                </label>
                <button className="primary large" onClick={() => start()}>
                  심의를 시작합니다
                </button>
              </div>
              <p className="fiction-note">
                등장인물·표결 규칙·조사 도표는 교육을 위한 허구입니다. 실제
                AWG의 구성이나 절차를 재현하지 않습니다.
              </p>
            </div>
          ) : (
            <>
              <div className="session-bar">
                <div>
                  <span className={`faction-tag ${game.faction}`}>
                    {names[game.faction]}
                  </span>
                  <b>
                    {game.mode === "campaign"
                      ? `${game.round + 1}차 심의 / 3`
                      : "발표 모드"}
                  </b>
                  <span>{round.title}</span>
                  {game.automated && (
                    <em className="auto-tag">
                      {automatic ? "자동시연 중" : "자동 조작 포함"}
                    </em>
                  )}
                </div>
                <div>
                  {automatic && (
                    <button onClick={() => setAutomatic(false)}>
                      직접 조작하기
                    </button>
                  )}
                  {["research", "hearing"].includes(screen) && (
                    <button onClick={() => setPaused((p) => !p)}>
                      {paused ? "계속하기" : "일시정지"}
                      <kbd>ESC</kbd>
                    </button>
                  )}
                </div>
              </div>
              {screen !== "brief" && (
                <div className="council-strip" aria-label="위원들의 현재 입장">
                  <div className="fixed-seat player">
                    <span>확정 의석</span>
                    <strong>나의 진영</strong>
                    <b>1표</b>
                  </div>
                  {JURORS.map((j, i) => (
                    <button
                      key={j.id}
                      onClick={() => setJuryFocus(juryFocus === i ? null : i)}
                      className={`juror-seat ${game.jurors[i] > 0 ? "player" : game.jurors[i] < 0 ? "opponent" : "undecided"}`}
                      aria-label={`${j.name}, ${game.jurors[i] > 0 ? "내 권고안 지지" : game.jurors[i] < 0 ? "상대 권고안 지지" : "판단 보류"}`}
                    >
                      <TribunalPortrait index={j.portrait} />
                      <span>
                        {j.name}
                        <small>{j.role.split(" ·")[0]}</small>
                      </span>
                      <i>
                        {game.jurors[i] > 0
                          ? "동의"
                          : game.jurors[i] < 0
                            ? "반대"
                            : "미정"}
                      </i>
                    </button>
                  ))}
                  <div className="fixed-seat opponent">
                    <span>확정 의석</span>
                    <strong>상대 진영</strong>
                    <b>1표</b>
                  </div>
                </div>
              )}
              {juryFocus !== null && screen !== "brief" && (
                <div className="juror-detail">
                  <strong>{JURORS[juryFocus].name}의 심사 기준</strong>
                  <span>{JURORS[juryFocus].concern}</span>
                  <button
                    onClick={() => setJuryFocus(null)}
                    aria-label="위원 설명 닫기"
                  >
                    ×
                  </button>
                </div>
              )}
              {screen === "brief" && (
                <div className="round-brief">
                  <div className="round-number">0{game.round + 1}</div>
                  <div>
                    <span className="eyebrow">THE NEXT HEARING</span>
                    <h1>{round.title}</h1>
                    <p className="brief-question">{round.question}</p>
                    <p>
                      {round.subtitle}. 당신의 입장에 유리한 자료도, 불리한
                      자료도 공개 기록에 남습니다.
                    </p>
                    <div className="research-route">
                      {round.minis.map((kind, i) => (
                        <span key={kind}>
                          <small>조사 0{i + 1}</small>
                          <b>{miniNames[kind]}</b>
                        </span>
                      ))}
                      <span>
                        <small>공개 심의</small>
                        <b>청문회 공방</b>
                      </span>
                    </div>
                    <div className="brief-action">
                      <button className="primary large" onClick={nextFromBrief}>
                        조사실로 입장
                      </button>
                      <span>
                        조사를 잘하면 검토권을 얻습니다.
                        <br />
                        청문회에서 한 번 더 근거를 확인할 수 있습니다.
                      </span>
                    </div>
                  </div>
                  <div className="brief-core" aria-hidden="true">
                    {EVIDENCE.slice(game.round, game.round + 3).map((e) => (
                      <div key={e.id}>
                        <EvidenceIcon id={e.id} />
                        <span>{e.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {screen === "research" && (
                <TribunalMiniGames
                  key={`${game.seed}-${game.round}-${miniIndex}`}
                  kind={round.minis[miniIndex]}
                  round={game.round}
                  seed={game.seed}
                  seconds={game.mode === "demo" ? 35 : 50}
                  paused={paused || !!modal}
                  automatic={automatic}
                  faction={game.faction}
                  onComplete={researchDone}
                  onSound={sound}
                />
              )}
              {screen === "debrief" && latestResearch && (
                <div className="research-report">
                  <div className="report-heading">
                    <span className="eyebrow">EVIDENCE ADMITTED</span>
                    <h1>공개 기록에 추가되었습니다</h1>
                    <p>{latestResearch.detail}</p>
                  </div>
                  <div className="report-evidence">
                    {latestResearch.evidence.map((id) => (
                      <article key={id}>
                        <EvidenceIcon id={id} />
                        <div>
                          <h3>{EVIDENCE.find((e) => e.id === id)?.name}</h3>
                          <p>{EVIDENCE.find((e) => e.id === id)?.fact}</p>
                          <small>
                            한계 · {EVIDENCE.find((e) => e.id === id)?.limit}
                          </small>
                        </div>
                      </article>
                    ))}
                  </div>
                  <div className="report-footer">
                    <div>
                      <strong>
                        조사 수행 점수{" "}
                        {Math.round(
                          (latestResearch.score / latestResearch.maxScore) *
                            100,
                        )}
                        %
                      </strong>
                      <span>
                        검토권 {game.reviewTokens}개 · 자료는 상대 진영도
                        사용합니다
                      </span>
                    </div>
                    <button className="primary" onClick={nextFromResearch}>
                      {miniIndex === 0
                        ? `다음 조사 · ${miniNames[round.minis[1]]}`
                        : "청문회로 입장"}
                    </button>
                  </div>
                  {game.mode === "demo" && !automatic && (
                    <p className="quiet-note">
                      발표 모드의 조사 결과는 직접 확인 후 넘어갑니다.
                    </p>
                  )}
                </div>
              )}
              {screen === "hearing" && (
                <TribunalHearing
                  key={`${game.seed}-hearing-${game.round}`}
                  game={game}
                  challenges={challenges}
                  seconds={game.mode === "demo" ? 18 : 30}
                  paused={paused || !!modal}
                  automatic={automatic}
                  reviewedChallengeIds={reviewedChallengeIds}
                  onAnswer={submitAnswer}
                  onReview={review}
                  onComplete={hearingDone}
                  onSound={sound}
                />
              )}
              {screen === "recess" && (
                <div className="recess">
                  <span className="eyebrow">RECESS / 심의는 계속됩니다</span>
                  <h1>아직, 표는 확정되지 않았습니다.</h1>
                  <div className="recess-score">
                    <span>
                      나의 권고안 <b>{verdict.player}</b>
                    </span>
                    <i>:</i>
                    <span>
                      상대 권고안 <b>{verdict.opponent}</b>
                    </span>
                  </div>
                  <p>
                    지금까지의 근거와 검토권을 다음 심의로 가져갑니다.
                    <br />한 번 얻은 동의도 다음 답변에 따라 달라집니다.
                  </p>
                  <blockquote>{ROUNDS[game.round + 1]?.question}</blockquote>
                  <button className="primary large" onClick={nextRound}>
                    다음 심의를 준비합니다
                  </button>
                </div>
              )}
              {screen === "verdict" && (
                <div className="final-verdict">
                  <div className="final-lead">
                    <span className="eyebrow">
                      FINAL RECOMMENDATION{" "}
                      {game.automated && " / 자동시연 기록"}
                    </span>
                    <h1>
                      {verdict.outcome === "win"
                        ? "당신의 권고안이\n채택되었습니다."
                        : verdict.outcome === "loss"
                          ? "다른 권고안이\n채택되었습니다."
                          : "위원회는\n재심을 결정했습니다."}
                    </h1>
                    <p>
                      {verdict.outcome === "review"
                        ? "어느 권고안도 4표를 얻지 못했습니다. 남은 반론을 다시 검토합니다."
                        : `${verdict.ratify >= 4 ? "공식 지질시대 채택" : "공식화 유보"} 권고 · 가상 워킹그룹의 결정`}
                    </p>
                    <div className="vote-tally">
                      <div>
                        <strong>{verdict.ratify}</strong>
                        <span>공식화 찬성</span>
                      </div>
                      <div>
                        <strong>{verdict.defer}</strong>
                        <span>공식화 유보</span>
                      </div>
                      <div>
                        <strong>{verdict.abstain}</strong>
                        <span>기권</span>
                      </div>
                    </div>
                    <div className={`large-stamp ${verdict.outcome}`}>
                      {verdict.outcome === "win"
                        ? "MOTION CARRIED"
                        : verdict.outcome === "loss"
                          ? "MOTION DEFEATED"
                          : "REVIEW REQUIRED"}
                    </div>
                  </div>
                  <div className="final-record">
                    <span className="eyebrow">THE RECORD REMAINS</span>
                    <h2>표결이 끝나도, 질문은 남습니다.</h2>
                    <div className="record-stats">
                      <span>
                        <b>
                          {game.answers.filter((a) => a.correct).length}/
                          {game.answers.length}
                        </b>{" "}
                        연습 기준을 충족한 답변
                      </span>
                      <span>
                        <b>{Object.keys(game.evidence).length}/6</b> 조사한 증거
                      </span>
                      <span>
                        <b>{game.research.length}</b> 조사 기록
                      </span>
                    </div>
                    <div className="unresolved">
                      {(game.answers.filter((a) => !a.correct).length
                        ? game.answers.filter((a) => !a.correct)
                        : game.answers.slice(-2)
                      )
                        .slice(0, 3)
                        .map((a) => {
                          const c = getChallenges(
                            game.faction,
                            Number(a.challengeId.split("-")[1]),
                            game.mode,
                          ).find((c) => c.id === a.challengeId);
                          return (
                            <p key={a.challengeId}>
                              <strong>{JURORS[a.target].name}</strong>
                              {c?.limitation ?? a.explanation}
                            </p>
                          );
                        })}
                    </div>
                    <p className="ending-note">
                      같은 증거에서 다른 권고안이 나올 수 있습니다. 반대
                      진영으로 다시 플레이하면 같은 자료의 다른 쓰임을 만나게
                      됩니다. 이 표결이 인간·비인간의 삶까지 대표하지는
                      않습니다.
                    </p>
                    <div className="final-buttons">
                      <button
                        className="primary"
                        onClick={() => openModal("reflection")}
                      >
                        표결 뒤, 대변 점검
                      </button>
                      <button
                        className="outline"
                        onClick={() =>
                          start(
                            game.faction === "ratify" ? "defer" : "ratify",
                            game.mode,
                            false,
                          )
                        }
                      >
                        반대 진영으로 재도전
                      </button>
                      <button className="outline" onClick={saveRecord}>
                        심의 기록 저장
                      </button>
                      <button
                        className="text-button"
                        onClick={() => setScreen("home")}
                      >
                        처음 화면
                      </button>
                    </div>
                  </div>
                </div>
              )}
              {["research", "hearing"].includes(screen) && paused && !modal && (
                <div className="pause-scrim">
                  <div>
                    <span className="eyebrow">HEARING SUSPENDED</span>
                    <h2>잠시 휴회합니다</h2>
                    <p>조사와 발언의 시간이 멈췄습니다.</p>
                    <button
                      className="primary large"
                      onClick={() => {
                        setPaused(false);
                        stageRef.current?.focus({ preventScroll: true });
                      }}
                    >
                      계속하기
                    </button>
                    <button
                      className="text-button"
                      onClick={() => openModal("rules")}
                    >
                      진행 안내 보기
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      )}
      <footer className="page-footer">
        <span>STP.40015 · 인류세 인문학 · 오승빈</span>
        <span>허구의 심의, 실제 논쟁에서 출발한 증거</span>
        <button onClick={() => openModal("sources")}>출처 · AI 사용</button>
      </footer>
      {modal && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModal(null);
          }}
        >
          <div
            ref={dialogRef}
            className={`archive-modal modal-${modal}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
          >
            <header>
              <div>
                <span className="eyebrow">THE PUBLIC ARCHIVE</span>
                <h2 id="modal-title">
                  {modal === "library"
                    ? "증거 도감"
                    : modal === "rules"
                      ? "심의에 참여하는 방법"
                      : modal === "history"
                        ? "나의 심의 기록"
                        : modal === "reflection"
                          ? "표결 뒤, 대변을 다시 묻다"
                          : "작품 노트와 참고자료"}
                </h2>
              </div>
              <button aria-label="닫기" onClick={() => setModal(null)}>
                닫기 <kbd>ESC</kbd>
              </button>
            </header>
            {modal === "reflection" && (
              <TribunalReflection
                record={reflection}
                onChange={setReflection}
              />
            )}
            {modal === "library" && (
              <div className="archive-layout">
                <nav>
                  {EVIDENCE.map((e) => (
                    <button
                      key={e.id}
                      className={modalEvidence === e.id ? "active" : ""}
                      onClick={() => setModalEvidence(e.id)}
                    >
                      <span style={{ color: e.color }}>{e.symbol}</span>
                      {e.name}
                    </button>
                  ))}
                </nav>
                {EVIDENCE.filter((e) => e.id === modalEvidence).map((e) => (
                  <article key={e.id}>
                    <EvidenceIcon id={e.id} />
                    <span className="eyebrow">EVIDENCE / {e.symbol}</span>
                    <h3>{e.name}</h3>
                    <h4>관측과 논의</h4>
                    <p>{e.fact}</p>
                    <h4>이 자료만으로 말할 수 없는 것</h4>
                    <p>{e.limit}</p>
                    <a
                      href={SOURCES[e.source].url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {SOURCES[e.source].author} ({SOURCES[e.source].year}) ·
                      원자료 읽기
                    </a>
                  </article>
                ))}
              </div>
            )}
            {modal === "rules" && (
              <div className="rules-content">
                <p className="rules-lead">
                  목표는 7명 중 4명의 동의를 얻어
                  <br />
                  <strong>당신의 권고안을 통과시키는 것.</strong>
                </p>
                <div className="rule-columns">
                  <section>
                    <b>01 조사실</b>
                    <p>
                      시료 채취, 시간 지도, 동료 심사로 자료를 보강합니다.
                      정확하게 조사하면 청문회의 도움말인{" "}
                      <strong>검토권</strong>을 얻습니다.
                    </p>
                  </section>
                  <section>
                    <b>02 청문회</b>
                    <p>
                      발언의 쟁점을 읽고{" "}
                      <strong>반박 / 범위 수정 / 인정</strong> 중 하나를
                      고릅니다. 근거를 최대 2개 연결한 뒤 답변을 제출합니다.
                    </p>
                  </section>
                  <section>
                    <b>03 표결</b>
                    <p>
                      근거와 답변 태도가 심사 기준을 충족하면 해당 위원이
                      동의합니다. 다음 심의에서 입장이 다시 바뀔 수 있습니다.
                    </p>
                  </section>
                </div>
                <div className="keyboard-guide">
                  <span>
                    <kbd>1–6</kbd> 근거 선택
                  </span>
                  <span>
                    <kbd>Q / W / E</kbd> 답변 태도
                  </span>
                  <span>
                    <kbd>ENTER</kbd> 답변 제출
                  </span>
                  <span>
                    <kbd>ESC</kbd> 일시정지
                  </span>
                </div>
                <p>
                  조사실의 조작법은 각 화면에 표시됩니다. 일반 캠페인은 3차
                  심의, 발표 모드는 1차 심의입니다. 자동시연은 같은 판정
                  규칙으로 진행하며 기록에 표시됩니다. 새로고침 후에는 저장된
                  단계에서 재개합니다.
                </p>
                <p className="fiction-note">
                  답변은 미리 정한 연습용 심사 기준으로 판정합니다. 다른 학술적
                  논증의 가능성을 배제하는 유일한 정답은 아닙니다. 손기술이나 표
                  수가 과학적 사실을 바꾸지는 않습니다. 표결 뒤에는 점수 없이
                  대변의 한계를 점검할 수 있습니다.
                </p>
              </div>
            )}
            {modal === "history" && (
              <div className="history-content">
                {history.length ? (
                  history.map((r, i) => (
                    <article key={`${r.seed}-${i}`}>
                      <span>
                        {new Date(r.date).toLocaleDateString("ko-KR")}
                      </span>
                      <strong>{names[r.faction]}</strong>
                      <b>
                        {r.outcome === "win"
                          ? "권고안 채택"
                          : r.outcome === "loss"
                            ? "다른 권고안 채택"
                            : "재심"}
                      </b>
                      <span>
                        {r.player} : {r.opponent} · 기준 충족 {r.correct}/
                        {r.total}
                      </span>
                      <small>
                        {r.mode === "demo" ? "발표" : "일반"} ·{" "}
                        {r.automated ? "자동시연" : "직접 조작"}
                      </small>
                    </article>
                  ))
                ) : (
                  <p>
                    아직 완료한 심의가 없습니다. 찬반 두 입장으로 기록을
                    남겨보세요.
                  </p>
                )}
                <p className="quiet-note">
                  최근 12건을 이 브라우저에만 보관합니다. 서버로 전송하지
                  않습니다.
                </p>
              </div>
            )}
            {modal === "sources" && (
              <div className="sources-content">
                <p className="rules-lead">
                  인간이 지구를 바꾸었다는 사실과,
                  <br />
                  <strong>
                    그 변화를 어떻게 구분하고 명명할지는 다른 질문입니다.
                  </strong>
                </p>
                <p>
                  이 게임은 실제 인류세 논쟁에서 관측·해석·제도적 결정을 구분해
                  보는 가상 청문회입니다. 2024년 공식 지질시대 제안의 부결이
                  인간 영향의 부정을 뜻하지는 않습니다. 공식화 찬성·유보 양쪽
                  모두 공통의 증거를 다룹니다.
                </p>
                <div className="source-list">
                  {SOURCES.map((s, i) => (
                    <a
                      key={s.url}
                      href={s.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <small>
                        0{i + 1} · {s.author} · {s.year}
                      </small>
                      <strong>{s.title}</strong>
                    </a>
                  ))}
                </div>
                <h3>강의와의 연결</h3>
                <p>
                  2주차의 세(epoch)·사건(event) 논쟁을 중심으로, 7주차 무지학의
                  선택적 정보 공개와 판단 지연을 동료 심사에서 다룹니다. 공식화
                  유보를 기후변화 부정이나 무지 생산과 동일시하지 않습니다.
                </p>
                <p>
                  표결 뒤에는 3·5주차 사물의 의회의 대변·수정 문제를, 9–11주차의
                  지역별 부담과 여러 종의 관계에 연결합니다. 관측과 해석, 제도는
                  구분해 검토하되 서로 영향을 주며, 이 게임이 강의 전체를
                  대신하지는 않습니다.
                </p>
                <button
                  className="outline"
                  onClick={() => openModal("reflection")}
                >
                  대변 점검 열기
                </button>
                <h3>모형의 범위</h3>
                <p>
                  시료 도표는 교육용 모식자료이며 실제 측정 데이터가 아닙니다.
                  가상의 위원, 다수결과 점수는 학계의 실제 심사·표결을 재현하지
                  않습니다. 게임은 공식화의 정답이나 학습 효과를 실험으로
                  입증하지 않습니다.
                </p>
                <h3>제작과 AI 협업</h3>
                <p>
                  기획 조사 보조, 코드 구현, 문구·발표자료 초안, 삽화 생성, 자동
                  검사에 생성형 AI(Codex)를 사용했습니다. 등장인물은 실존
                  연구자와 무관한 허구입니다.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
