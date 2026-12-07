"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { CSSProperties, DragEvent } from "react";
import type { EvidenceId, MiniProps, MiniResult } from "@/lib/tribunal-types";
import styles from "./TribunalMiniGames.module.css";

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

function useMiniClock(props: MiniProps, result: MiniResult) {
  const [remaining, setRemaining] = useState(Math.max(1, props.seconds) * 1000);
  const remainingRef = useRef(remaining);
  const resultRef = useRef(result);
  const propsRef = useRef(props);
  const finished = useRef(false);
  resultRef.current = result;
  propsRef.current = props;
  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    propsRef.current.onComplete(resultRef.current);
  }, []);
  useEffect(() => {
    if (props.paused || finished.current) return;
    let previous = performance.now();
    const id = window.setInterval(() => {
      if (finished.current) return;
      const now = performance.now();
      remainingRef.current = Math.max(
        0,
        remainingRef.current - (now - previous),
      );
      previous = now;
      setRemaining(remainingRef.current);
      if (remainingRef.current <= 0) finish();
    }, 80);
    return () => window.clearInterval(id);
  }, [props.paused, finish]);
  return { remaining, finish, finished };
}

function useKeyboard(
  callback: (event: KeyboardEvent) => void,
  paused: boolean,
) {
  const latest = useRef(callback);
  latest.current = callback;
  useEffect(() => {
    if (paused) return;
    const listener = (event: KeyboardEvent) => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey)
        return;
      const target = event.target as HTMLElement | null;
      if (
        target?.matches("input, textarea, select, [contenteditable=true]") ||
        target?.closest("[data-mini-native]")
      )
        return;
      if (
        target &&
        target !== document.body &&
        target !== document.documentElement &&
        !target.closest("[data-minigame-panel]")
      )
        return;
      latest.current(event);
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, [paused]);
}

function useAutomatic(
  props: MiniProps,
  callback: () => void,
  interval: number,
) {
  const latest = useRef(callback);
  latest.current = callback;
  useEffect(() => {
    if (!props.automatic || props.paused) return;
    const id = window.setInterval(() => latest.current(), interval);
    return () => window.clearInterval(id);
  }, [props.automatic, props.paused, interval]);
}

function Panel({
  title,
  kicker,
  instruction,
  remaining,
  duration,
  progress,
  children,
  footer,
  paused,
}: {
  title: string;
  kicker: string;
  instruction: string;
  remaining: number;
  duration: number;
  progress: string;
  children: React.ReactNode;
  footer: React.ReactNode;
  paused: boolean;
}) {
  const seconds = Math.ceil(remaining / 1000);
  const panelRef = useRef<HTMLElement>(null);
  const instructionId = useId();
  useEffect(() => {
    if (paused) return;
    // Parent stage focus runs in a passive effect; claim gameplay focus afterward.
    const frame = requestAnimationFrame(() =>
      panelRef.current?.focus({ preventScroll: true }),
    );
    return () => cancelAnimationFrame(frame);
  }, [paused]);
  return (
    <section
      className={styles.panel}
      ref={panelRef}
      tabIndex={-1}
      aria-label={title}
      aria-describedby={instructionId}
      data-minigame-panel
    >
      <div className={styles.heading}>
        <div>
          <p className={styles.kicker}>{kicker}</p>
          <h2>{title}</h2>
          <p className={styles.instruction} id={instructionId}>
            {instruction}
          </p>
        </div>
        <div
          className={`${styles.timer} ${seconds <= 8 ? styles.urgent : ""}`}
          aria-label={`남은 시간 ${seconds}초`}
        >
          <span>연구 시간</span>
          <strong>
            {String(Math.floor(seconds / 60)).padStart(2, "0")}
            <i>:</i>
            {String(seconds % 60).padStart(2, "0")}
          </strong>
          <div className={styles.timerTrack}>
            <span
              style={{
                width: `${clamp((remaining / (duration * 1000)) * 100, 0, 100)}%`,
              }}
            />
          </div>
        </div>
      </div>
      <div className={styles.workbench}>{children}</div>
      <div className={styles.footer}>
        <span className={styles.progress}>{progress}</span>
        {footer}
      </div>
      {paused && (
        <div className={styles.pauseVeil}>
          <span>Ⅱ</span>
          <strong>연구를 잠시 멈췄습니다</strong>
          <p>돌아오면 남은 시간부터 이어집니다.</p>
        </div>
      )}
    </section>
  );
}

const coreSamples = [
  {
    place: "호수 코어 A",
    material: "연층 퇴적물",
    report: "분석에서 낙진 표지 검출",
    symbol: "A",
  },
  {
    place: "연안 코어 B",
    material: "연소 입자 포함 층",
    report: "현미경에서 구형 탄소질 입자(SCP) 확인",
    symbol: "B",
  },
  {
    place: "해저 코어 C",
    material: "고분자 분석용 시료",
    report: "분광 분석에서 합성 고분자 확인",
    symbol: "C",
  },
  {
    place: "도시 코어 D",
    material: "오래된 산업 퇴적층",
    report: "다른 지점보다 앞선 산업 흔적",
    symbol: "D",
  },
  {
    place: "하구 코어 E",
    material: "운반·퇴적 비교 시료",
    report: "지역마다 다른 퇴적 맥락 확인",
    symbol: "E",
  },
];
type SampleShot = { quality: number; x: number; target: number };

function CoreGame(props: MiniProps) {
  const [shots, setShots] = useState<SampleShot[]>([]);
  const [position, setPosition] = useState(9);
  const positionRef = useRef(position);
  const elapsed = useRef(0);
  const [locked, setLocked] = useState(false);
  const [message, setMessage] = useState(
    "민트색 구간 안에 바늘이 들어오면 채취하세요.",
  );
  const [combo, setCombo] = useState(0);
  const [lastQuality, setLastQuality] = useState<number | null>(null);
  const index = Math.min(Math.max(0, shots.length - (locked ? 1 : 0)), 4);
  const sample = coreSamples[index];
  const target =
    26 + ((Math.abs(props.seed) + index * 23 + props.round * 11) % 49);
  const targetWidth = Math.max(12, 22 - props.round * 3 - index * 1.3);
  const score = shots.reduce((sum, item) => sum + item.quality, 0);
  const intact = shots.filter((item) => item.quality > 0).length;
  const evidence: EvidenceId[] =
    score === 0
      ? []
      : props.round === 0
        ? [
            "fallout",
            ...(score >= 3 ? ["ash" as const] : []),
            ...(score >= 6 ? ["plastic" as const] : []),
          ]
        : [
            "history",
            ...(score >= 3 ? ["ash" as const] : []),
            ...(score >= 6 ? ["fallout" as const] : []),
          ];
  const clock = useMiniClock(props, {
    kind: "core",
    score,
    maxScore: 10,
    evidence,
    detail: `${shots.length}회 채취를 시도해 ${intact}개의 퇴적 맥락을 보존했습니다. ${score === 0 ? "보강할 분석 자료를 얻지 못했습니다. 청문회에서는 공개 자료로 계속할 수 있습니다." : score >= 6 ? "서로 다른 시료를 비교할 근거를 보강했습니다." : "보존된 시료의 분석 결과와 손상된 시료의 한계를 함께 기록합니다."}`,
  });

  useEffect(() => {
    if (props.paused || locked || shots.length >= 5) return;
    let frame = 0;
    let previous = performance.now();
    const animate = (now: number) => {
      elapsed.current += now - previous;
      previous = now;
      const period = Math.max(1300, 2200 - props.round * 160 - index * 95);
      const phase = (elapsed.current % period) / period;
      const triangle = phase < 0.5 ? phase * 2 : (1 - phase) * 2;
      const next = 8 + triangle * 84;
      positionRef.current = next;
      setPosition(next);
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [props.paused, props.round, locked, shots.length, index]);

  useEffect(() => {
    if (!locked || props.paused) return;
    const id = window.setTimeout(() => setLocked(false), 620);
    return () => window.clearTimeout(id);
  }, [locked, props.paused]);

  const extract = useCallback(() => {
    if (props.paused || locked || shots.length >= 5 || clock.finished.current)
      return;
    const x = positionRef.current;
    const distance = Math.abs(x - target);
    const quality =
      distance <= targetWidth * 0.23 ? 2 : distance <= targetWidth / 2 ? 1 : 0;
    setShots((previous) => [...previous, { quality, x, target }]);
    setLastQuality(quality);
    setLocked(true);
    setCombo((previous) => (quality > 0 ? previous + 1 : 0));
    setMessage(
      quality === 2
        ? "정밀 채취! 연대 맥락까지 온전히 보존했습니다."
        : quality === 1
          ? "채취 성공. 주변 퇴적층과 함께 분석합니다."
          : "시료가 흔들렸습니다. 기록은 남기되 연대 해석에는 주의가 필요합니다.",
    );
    props.onSound?.(quality > 0 ? "good" : "bad");
  }, [props, locked, shots.length, target, targetWidth, clock.finished]);

  useKeyboard((event) => {
    if (event.code === "Space") {
      event.preventDefault();
      if (shots.length >= 5) clock.finish();
      else extract();
    }
  }, props.paused);
  useAutomatic(
    props,
    () => {
      if (shots.length >= 5) {
        if (!locked) clock.finish();
        return;
      }
      if (!locked && Math.abs(positionRef.current - target) < targetWidth * 0.2)
        extract();
    },
    65,
  );

  return (
    <Panel
      title="지층 수술"
      kicker="FIELD LAB / CORE SAMPLING"
      instruction="움직이는 바늘을 안전 구간에서 멈추세요. 클릭 또는 SPACE · 정중앙은 정밀 채취"
      remaining={clock.remaining}
      duration={props.seconds}
      progress={`시료 ${shots.length} / 5 · 보존도 ${score} / 10`}
      paused={props.paused}
      footer={
        <button
          data-mini-native
          className={shots.length >= 5 ? styles.primary : styles.quietButton}
          onClick={clock.finish}
          disabled={props.paused}
        >
          {shots.length >= 5 ? "분석 결과 제출" : "여기까지 연구 제출"}
          <span>↗</span>
        </button>
      }
    >
      <div className={styles.coreLayout}>
        <div className={styles.coreCabinet}>
          <div className={styles.smallLabel}>코어 시료 보관대</div>
          <div className={styles.sampleRack}>
            {coreSamples.map((item, i) => (
              <div
                key={item.symbol}
                className={`${styles.sampleVial} ${i === index && shots.length < 5 ? styles.currentVial : ""} ${shots[i]?.quality === 0 ? styles.damagedVial : ""}`}
              >
                <div className={styles.vialGlass}>
                  <span
                    className={styles.vialSoil}
                    style={
                      { "--soil-angle": `${i * 4 - 7}deg` } as CSSProperties
                    }
                  />
                  {shots[i] && (
                    <span className={styles.vialResult}>
                      {shots[i].quality === 2
                        ? "✦"
                        : shots[i].quality === 1
                          ? "✓"
                          : "!"}
                    </span>
                  )}
                </div>
                <b>{item.symbol}</b>
                <small>
                  {shots[i]
                    ? shots[i].quality > 0
                      ? "보존"
                      : "한계 기록"
                    : "대기"}
                </small>
              </div>
            ))}
          </div>
          <p className={styles.labNote}>
            채취 대상은 <b>퇴적물 시료</b>입니다.
            <br />
            방사성 표지는 이후 분석에서 검출합니다.
          </p>
          <div className={styles.cabinetStamp}>
            SCHEMATIC SAMPLES
            <br />
            <small>연습용 모식 시료</small>
          </div>
        </div>
        <div className={styles.samplingStation}>
          <div className={styles.stationMeta}>
            <span>EXTRACTION {(index + 1).toString().padStart(2, "0")}</span>
            <strong>
              {shots.length >= 5 ? "시료 채취 완료" : sample.place}
            </strong>
            <span className={styles.combo}>
              {combo >= 2 ? `${combo} 연속 보존` : "맥락 보존 우선"}
            </span>
          </div>
          <div className={styles.coreDrawing} aria-hidden="true">
            <svg viewBox="0 0 640 125">
              <defs>
                <pattern
                  id={`soil-${props.round}`}
                  width="80"
                  height="19"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M0 10q20-12 40 0t40 0"
                    stroke="#6b554f"
                    fill="none"
                  />
                  <path
                    d="M0 17q20-7 40 0t40 0"
                    stroke="#c6a181"
                    strokeOpacity=".25"
                    fill="none"
                  />
                </pattern>
              </defs>
              <path d="M30 24 612 17 617 107 24 113Z" fill="#6c5145" />
              <path
                d="M30 24 612 17 617 107 24 113Z"
                fill={`url(#soil-${props.round})`}
              />
              <path
                d="m29 62 587-8"
                stroke="#d7af70"
                strokeWidth="5"
                opacity=".6"
              />
              <path
                d="m30 35 584-9M25 95l591-8"
                stroke="#221b21"
                strokeWidth="9"
                opacity=".4"
              />
              <rect
                x={target * 6.4 - 18}
                y="13"
                width="36"
                height="105"
                fill="#9ed4c1"
                fillOpacity=".2"
                stroke="#9ed4c1"
                strokeDasharray="3 4"
              />
              <text
                x="30"
                y="123"
                fill="#bfaea0"
                fontSize="10"
                letterSpacing="3"
              >
                SEDIMENT CORE · CONTEXT MATTERS
              </text>
            </svg>
          </div>
          <div className={styles.targetLabels}>
            <span>주변 층 손상</span>
            <b>안전 채취 구간</b>
            <span>주변 층 손상</span>
          </div>
          <div
            className={`${styles.timingTrack} ${locked ? (lastQuality ? styles.successTrack : styles.missTrack) : ""}`}
            aria-label="시료 채취 타이밍"
            role="img"
          >
            <div className={styles.timingTicks} />
            <span
              className={styles.safeZone}
              style={{
                left: `${target - targetWidth / 2}%`,
                width: `${targetWidth}%`,
              }}
            >
              <span />
            </span>
            <span className={styles.needle} style={{ left: `${position}%` }}>
              <i />
              <b />
            </span>
          </div>
          <button
            className={styles.extractButton}
            onClick={extract}
            disabled={props.paused || locked || shots.length >= 5}
          >
            <span>
              {shots.length >= 5
                ? "모든 시료 확보"
                : locked
                  ? lastQuality === 2
                    ? "정밀 채취"
                    : lastQuality === 1
                      ? "채취 성공"
                      : "맥락 손상"
                  : "시료 채취"}
            </span>
            <kbd>SPACE</kbd>
          </button>
          <div
            className={`${styles.liveFeedback} ${lastQuality === 0 ? styles.badFeedback : ""}`}
            role="status"
            aria-live="polite"
          >
            <span>
              {lastQuality === null ? "◎" : lastQuality > 0 ? "✓" : "!"}
            </span>
            {message}
          </div>
          <div className={styles.analysisSlip}>
            <span>분석실에 보낼 기록</span>
            <p>
              {shots.length
                ? coreSamples[Math.min(shots.length - 1, 4)].report
                : `${sample.material} · 아직 채취되지 않음`}
            </p>
          </div>
        </div>
      </div>
    </Panel>
  );
}

const YEARS = [1880, 1930, 1952, 1980, 2020];
type TimelineCard = {
  id: string;
  region: string;
  title: string;
  year: number;
  clue: string;
  color: string;
};
const TIMELINE_BOARDS: {
  title: string;
  finding: string;
  cards: TimelineCard[];
}[] = [
  {
    title: "한 신호, 세 개의 기록",
    finding:
      "가상 기록 세 개를 맞췄습니다. 실제 지층 대비에는 연대 보정과 불확실성 검토가 필요하며, 공통 표지가 모든 인간 영향의 시작을 뜻하지는 않습니다.",
    cards: [
      {
        id: "lake-a",
        region: "호수 A",
        title: "낙진 신호 상승",
        year: 1952,
        clue: "가상 연층 분석표 · 1952",
        color: "#9ed4c1",
      },
      {
        id: "lake-b",
        region: "호수 B",
        title: "낙진 신호 상승",
        year: 1952,
        clue: "가상 연대 보정표 · 1952",
        color: "#d7af70",
      },
      {
        id: "lake-c",
        region: "호수 C",
        title: "낙진 신호 상승",
        year: 1952,
        clue: "가상 대조 시료표 · 1952",
        color: "#c7b6dd",
      },
    ],
  },
  {
    title: "하나의 시대, 다른 도착 시간",
    finding:
      "산업 활동의 흔적은 이 모식 자료에서 서로 다른 때 나타납니다. 동시적인 표지와 변화의 긴 역사를 함께 읽어야 합니다.",
    cards: [
      {
        id: "industrial-a",
        region: "산업도시 A",
        title: "연소 입자 첫 기록",
        year: 1880,
        clue: "가상 기록의 첫 검출 · 1880",
        color: "#9ed4c1",
      },
      {
        id: "industrial-b",
        region: "하구 B",
        title: "연소 입자 첫 기록",
        year: 1930,
        clue: "가상 기록의 첫 검출 · 1930",
        color: "#d7af70",
      },
      {
        id: "industrial-c",
        region: "연안 C",
        title: "고분자 흔적 증가",
        year: 1980,
        clue: "가상 기록의 증가 시점 · 1980",
        color: "#c7b6dd",
      },
    ],
  },
];

function TimelineGame(props: MiniProps) {
  const [boardIndex, setBoardIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [placed, setPlaced] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [cursorYear, setCursorYear] = useState(2);
  const [message, setMessage] = useState(
    "제시자료 카드를 잡아 해당 지역의 연도 칸에 놓으세요.",
  );
  const [error, setError] = useState(false);
  const board = TIMELINE_BOARDS[boardIndex];
  const completeBoard = board.cards.every((item) => placed.includes(item.id));
  const allComplete =
    completeBoard && boardIndex === TIMELINE_BOARDS.length - 1;
  const score = Math.max(0, placed.length - Math.floor(mistakes / 2));
  const evidence: EvidenceId[] = [
    ...(placed.some((id) => id.startsWith("lake-"))
      ? ["fallout" as const]
      : []),
    ...(placed.some((id) => id === "industrial-a" || id === "industrial-b")
      ? ["history" as const]
      : []),
    ...(placed.includes("industrial-c") && mistakes < 5
      ? ["plastic" as const]
      : []),
  ];
  const clock = useMiniClock(props, {
    kind: "timeline",
    score,
    maxScore: 6,
    evidence,
    detail: `${placed.length}/6개 제시자료를 연대축에 배치했습니다. ${mistakes ? `잘못 연결한 ${mistakes}곳도 제시자료와 대조해 기록했습니다.` : "제시자료의 연대를 바꾸지 않고 비교했습니다."} 공통 표지와 지역별 변화는 구분해야 합니다.`,
  });

  const place = useCallback(
    (id: string, region: string, year: number) => {
      if (props.paused || clock.finished.current || placed.includes(id)) return;
      const item = board.cards.find((card) => card.id === id);
      if (!item) return;
      if (item.region !== region || item.year !== year) {
        setMistakes((count) => count + 1);
        setError(true);
        setMessage(
          item.region !== region
            ? `이 카드는 ${item.region}의 기록입니다. 같은 지역의 행을 찾아주세요.`
            : `제시자료에는 ${item.year}년으로 기록되어 있습니다. 자료의 연대를 바꿀 수는 없습니다.`,
        );
        props.onSound?.("bad");
        return;
      }
      setPlaced((previous) => [...previous, id]);
      setSelected(null);
      setError(false);
      setMessage(
        `${item.region} · ${year}년. 제시자료와 연대축이 연결되었습니다.`,
      );
      props.onSound?.("good");
    },
    [props, placed, board, clock.finished],
  );
  const advance = () => {
    if (props.paused || !completeBoard) return;
    if (allComplete) clock.finish();
    else {
      setBoardIndex((value) => value + 1);
      setSelected(null);
      setError(false);
      setMessage("이번에는 지역마다 다른 변화의 시작을 대조하세요.");
    }
  };
  useKeyboard((event) => {
    const number = Number(event.key);
    if (number >= 1 && number <= 3) {
      const item = board.cards[number - 1];
      if (!placed.includes(item.id)) setSelected(item.id);
    }
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      setCursorYear((value) =>
        clamp(value + (event.key === "ArrowLeft" ? -1 : 1), 0, 4),
      );
    }
    if (event.key === "Enter") {
      event.preventDefault();
      if (completeBoard) advance();
      else if (selected) {
        const item = board.cards.find((card) => card.id === selected)!;
        place(selected, item.region, YEARS[cursorYear]);
      }
    }
  }, props.paused);
  useAutomatic(
    props,
    () => {
      if (completeBoard) {
        advance();
        return;
      }
      const next = board.cards.find((item) => !placed.includes(item.id));
      if (!next) return;
      if (selected !== next.id) {
        setSelected(next.id);
        setCursorYear(YEARS.indexOf(next.year));
      } else place(next.id, next.region, next.year);
    },
    650,
  );
  const drop = (
    event: DragEvent<HTMLButtonElement>,
    region: string,
    year: number,
  ) => {
    event.preventDefault();
    const id = event.dataTransfer.getData("text/plain");
    place(id, region, year);
  };

  return (
    <Panel
      title="시간 지도"
      kicker="CORRELATION ROOM / KEEP THE DATES"
      instruction="카드를 끌어 놓거나, 선택 후 연도 칸을 클릭하세요. 키보드 1–3 선택 · ← → 연도 · ENTER 배치"
      remaining={clock.remaining}
      duration={props.seconds}
      progress={`제시자료 ${placed.length} / 6 · 대조 오류 ${mistakes}회`}
      paused={props.paused}
      footer={
        <button
          data-mini-native
          className={allComplete ? styles.primary : styles.quietButton}
          onClick={clock.finish}
          disabled={props.paused}
        >
          {allComplete ? "대조 결과 제출" : "여기까지 연구 제출"}
          <span>↗</span>
        </button>
      }
    >
      <div className={styles.timelineTitle}>
        <div>
          <span className={styles.smallLabel}>
            자료 묶음 {boardIndex + 1} / 2
          </span>
          <h3>{board.title}</h3>
        </div>
        <span className={styles.mockLabel}>
          가상 자료 · 연도 간격은 비례 축척 아님
        </span>
      </div>
      <div className={styles.timelineSources}>
        {board.cards.map((item, index) => (
          <button
            key={item.id}
            draggable={!props.paused && !placed.includes(item.id)}
            onDragStart={(event) => {
              event.dataTransfer.setData("text/plain", item.id);
              event.dataTransfer.effectAllowed = "move";
              setSelected(item.id);
            }}
            onClick={() => setSelected(item.id)}
            disabled={props.paused || placed.includes(item.id)}
            aria-pressed={selected === item.id}
            className={`${styles.sourceCard} ${selected === item.id ? styles.selectedSource : ""} ${placed.includes(item.id) ? styles.placedSource : ""}`}
            style={{ "--sample-color": item.color } as CSSProperties}
          >
            <span className={styles.sourceCardTop}>
              <b>{item.region}</b>
              <kbd>{placed.includes(item.id) ? "✓" : index + 1}</kbd>
            </span>
            <strong>{item.title}</strong>
            <span className={styles.sourceClue}>{item.clue}</span>
            <span className={styles.sourceSparkline} aria-hidden="true">
              {YEARS.map((year) => (
                <i
                  key={year}
                  className={year === item.year ? styles.peak : ""}
                />
              ))}
            </span>
          </button>
        ))}
      </div>
      <div
        className={styles.timelineGrid}
        role="group"
        aria-label="모식 연대 대조표"
      >
        <div className={styles.yearHeading}>
          <span>지역 / 연도</span>
          {YEARS.map((year, index) => (
            <b
              key={year}
              className={
                selected && cursorYear === index ? styles.cursorYear : ""
              }
            >
              {year}
            </b>
          ))}
        </div>
        {board.cards.map((item) => (
          <div className={styles.timelineRow} key={item.id}>
            <strong style={{ color: item.color }}>{item.region}</strong>
            {YEARS.map((year, yearIndex) => {
              const isPlaced = placed.includes(item.id) && item.year === year;
              return (
                <button
                  key={year}
                  aria-label={`${item.region} ${year}년에 배치`}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => drop(event, item.region, year)}
                  onClick={() => {
                    setCursorYear(yearIndex);
                    if (selected) place(selected, item.region, year);
                    else {
                      setMessage("먼저 위의 제시자료 카드를 선택하세요.");
                      setError(false);
                    }
                  }}
                  disabled={props.paused || completeBoard}
                  className={`${styles.yearCell} ${isPlaced ? styles.filledCell : ""} ${selected === item.id && cursorYear === yearIndex ? styles.keyboardCell : ""}`}
                  style={{ "--sample-color": item.color } as CSSProperties}
                >
                  {isPlaced ? (
                    <>
                      <span className={styles.timelineSignal} />
                      <small>{item.title}</small>
                    </>
                  ) : (
                    <span className={styles.emptyCross}>+</span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      {completeBoard ? (
        <div className={styles.findingStrip}>
          <span>✓</span>
          <p>{board.finding}</p>
          <button
            data-mini-native
            className={styles.primary}
            onClick={advance}
            disabled={props.paused}
          >
            {allComplete ? "연구 제출" : "다음 자료 묶음"}
          </button>
        </div>
      ) : (
        <div
          className={`${styles.liveFeedback} ${error ? styles.badFeedback : ""}`}
          role="status"
          aria-live="polite"
        >
          <span>{error ? "!" : "↳"}</span>
          {message}
        </div>
      )}
    </Panel>
  );
}

type AuditCase = {
  title: string;
  sources: [string, string];
  clauses: [string, string, string];
  wrong: number;
  replacement: string;
  explanation: string;
  label: string;
};
const AUDIT_CASES: AuditCase[] = [
  {
    title: "표지와 시작은 같은가?",
    sources: [
      "가상 자료 A · 세 호수의 모식 분석표에 1952년 부근 낙진 증가가 표시돼 있다.",
      "가상 자료 B · 일부 산업 퇴적층에는 그보다 오래된 인간 활동의 흔적이 있다.",
    ],
    clauses: [
      "여러 지점에서 공통 표지가 발견됐다.",
      "따라서 모든 인간 영향은 1952년에 시작됐다.",
      "이 표지의 지층 대비 가능성을 검토하자.",
    ],
    wrong: 1,
    replacement:
      "1952년 부근의 공통 표지와 인간 영향의 다양한 시작을 구분한다.",
    explanation:
      "같은 시기의 표지는 경계를 논의할 근거입니다. 모든 변화의 기원을 한 해로 만들지는 않습니다.",
    label: "시점의 범위",
  },
  {
    title: "한 지역으로 지구를 말할 수 있나?",
    sources: [
      "표본 A · 산업도시 한 곳의 모식 코어에서 1880년 연소 입자가 처음 검출됐다.",
      "비교표 B · 다른 두 지점의 최초 검출 시기는 각각 1930년과 1980년이다.",
    ],
    clauses: [
      "지구 전체의 산업화는 1880년에 시작됐다.",
      "이 시료에서는 1880년의 흔적이 확인된다.",
      "다른 지역과의 차이도 설명할 필요가 있다.",
    ],
    wrong: 0,
    replacement:
      "이 지역에서는 1880년의 흔적이 확인되지만, 다른 지역의 기록은 다르다.",
    explanation:
      "관측한 범위를 넘어 결론을 넓혔습니다. 지구 규모의 주장은 서로 다른 지역의 검증을 요구합니다.",
    label: "대표 범위",
  },
  {
    title: "부결된 것은 무엇인가?",
    sources: [
      "결정문 A · 2024년 인류세를 공식 지질시대로 채택하는 제안이 부결됐다.",
      "구분표 B · 공식 시간 단위의 채택과 인간이 지구에 미친 영향은 별개의 판단이다.",
    ],
    clauses: [
      "공식 지질시대 채택안은 부결됐다.",
      "명명과 경계에 관한 논의를 계속할 수 있다.",
      "그러므로 인간의 지구 영향도 부정되었다.",
    ],
    wrong: 2,
    replacement:
      "공식 시간 단위의 채택이 부결된 것이며, 인간의 지구 영향을 부정한 결정은 아니다.",
    explanation:
      "제도의 결정 범위를 바꿔 읽었습니다. 양 진영 모두 무엇이 부결됐는지 정확히 구별해야 합니다.",
    label: "판정의 대상",
  },
  {
    title: "불확실하면 모두 멈춰야 하나?",
    sources: [
      "가상 보고 A · 피해의 방향은 확인됐지만, 규모와 시점에는 불확실성이 남는다.",
      "가상 홍보문 B · 확인된 피해는 빼고 불확실성만 인용해 대응의 무기한 연기를 요구한다.",
    ],
    clauses: [
      "불확실한 범위와 확인된 피해를 함께 공개하자.",
      "불확실성이 하나라도 남으면 모든 대응을 무기한 멈춰야 한다.",
      "추가 조사와 가능한 대응을 함께 검토하자.",
    ],
    wrong: 1,
    replacement:
      "남은 불확실성을 공개하되, 확인된 피해를 근거로 대응과 추가 조사를 함께 검토한다.",
    explanation:
      "불확실성 자체가 무지 생산은 아닙니다. 무엇을 누가 빼고 강조하며, 그 지연이 누구에게 이익인지 따져야 합니다. 7주차 무지학의 질문입니다.",
    label: "선택적 의심과 지연",
  },
  {
    title: "표지가 곧 승인인가?",
    sources: [
      "분석표 A · 멀리 떨어진 지점들을 비교할 수 있는 공통 표지가 있다.",
      "심의 기준 B · 공식화에는 경계의 타당성, 비교 가능성, 시간 단위의 용도 등에 대한 검토가 필요하다.",
    ],
    clauses: [
      "표지만 있으면 다른 심의 없이 공식화해야 한다.",
      "이 표지는 지층 대비에 유용할 수 있다.",
      "공식 경계 제안의 근거로 제출한다.",
    ],
    wrong: 0,
    replacement:
      "유용한 표지를 경계 제안의 근거로 삼되, 공식화의 다른 조건도 검토한다.",
    explanation:
      "좋은 증거 한 가지가 심의 전체를 대신하지는 않습니다. 찬성 주장도 조건과 한계를 제시할수록 단단해집니다.",
    label: "증거와 결정",
  },
  {
    title: "‘인류’는 한 명인가?",
    sources: [
      "자료 요약 A · 20세기 중반 이후 에너지 사용·생산·이산화탄소 등 여러 사회경제·지구시스템 지표가 빠르게 증가한다.",
      "분포표 B · 생산, 소비, 피해와 배출 책임은 지역과 집단별로 불균등하다.",
    ],
    clauses: [
      "인간 활동은 지구 규모의 변화를 만들었다.",
      "책임의 분포를 따로 조사해야 한다.",
      "모든 사람이 같은 크기의 책임을 진다.",
    ],
    wrong: 2,
    replacement:
      "지구 규모의 인간 영향 안에서도 책임과 피해는 불균등하게 분포한다.",
    explanation:
      "전체의 규모를 개인의 동일한 책임으로 바꾸었습니다. ‘인류’라는 명명이 가릴 수 있는 차이입니다.",
    label: "책임의 분포",
  },
  {
    title: "엇갈린 변화가 경계를 없앨까?",
    sources: [
      "기록 A · 산업화의 최초 흔적은 지역마다 서로 다른 시기에 나타난다.",
      "기록 B · 별도의 핵실험 낙진 표지는 여러 지점에서 시기 비교에 활용될 수 있다.",
    ],
    clauses: [
      "지역별 변화의 시차를 고려하자.",
      "변화에 시차가 있으니 어떤 공통 경계도 불가능하다.",
      "공통 표지의 용도와 한계를 구분하자.",
    ],
    wrong: 1,
    replacement:
      "변화의 시차가 중요하더라도, 특정 표지의 공통 경계 가능성은 별도로 검토한다.",
    explanation:
      "공식화 유보도 강한 결론에는 강한 근거가 필요합니다. 시차의 존재만으로 모든 경계 가능성을 지울 수 없습니다.",
    label: "반대의 과장",
  },
  {
    title: "관측이 멈춘 자리에 무엇이 남나?",
    sources: [
      "가상 기록 A · 관측소가 폐쇄돼 최근 오염 수치가 없고, 주민의 생활 기록은 조사에 포함되지 않았다.",
      "가상 발표 B · 담당 기관이 공개된 수치가 없다는 이유로 피해도 없다고 주장한다.",
    ],
    clauses: [
      "자료가 수집·공개되지 않은 조건을 조사하자.",
      "관측을 복원하고 누락된 기록의 접근을 열자.",
      "공개된 오염 수치가 없으므로 피해도 없다.",
    ],
    wrong: 2,
    replacement:
      "자료의 공백은 피해의 부재를 입증하지 않는다. 관측과 공개의 조건, 누락된 경험을 함께 조사한다.",
    explanation:
      "무지는 개인의 지식 부족뿐 아니라 측정·접근·공개의 조건에서도 만들어집니다. 주민 기록도 검토해야 하며, 수치의 공백만으로 결론낼 수 없습니다.",
    label: "자료 공백의 생산",
  },
];

function AuditGame(props: MiniProps) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<
    { correct: boolean; selected: number }[]
  >([]);
  const [marked, setMarked] = useState<number | null>(null);
  const order =
    props.faction === "ratify"
      ? [0, 4, 1, 3, 5, 6, 2, 7]
      : [6, 2, 1, 5, 0, 3, 4, 7];
  const question = AUDIT_CASES[order[(index + props.round * 2) % order.length]];
  const score = answers.filter((answer) => answer.correct).length;
  const allComplete = answers.length >= 8;
  const reviewedCases = answers.flatMap((answer, answerIndex) =>
    answer.correct
      ? [order[(answerIndex + props.round * 2) % order.length]]
      : [],
  );
  const evidence: EvidenceId[] = [
    ...(reviewedCases.some((id) => [0, 1, 6].includes(id))
      ? ["history" as const]
      : []),
    ...(reviewedCases.includes(5) ? ["inequality" as const] : []),
    ...(reviewedCases.includes(5) && score >= 4
      ? ["acceleration" as const]
      : []),
  ];
  const clock = useMiniClock(props, {
    kind: "audit",
    score,
    maxScore: 8,
    evidence,
    detail: `${answers.length}개 주장 중 ${score}개의 범위 넘김을 찾아냈습니다. ${score >= 4 ? "반대 진영뿐 아니라 자신의 주장에도 같은 심사 기준을 적용했습니다." : "수정 기록을 남겼습니다. 동료심사는 상대를 이기기 위한 왜곡이 아니라 주장 범위를 점검하는 일입니다."}`,
  });
  const mark = (clause: number) => {
    if (
      props.paused ||
      marked !== null ||
      allComplete ||
      clock.finished.current
    )
      return;
    const correct = clause === question.wrong;
    setMarked(clause);
    setAnswers((previous) => [...previous, { correct, selected: clause }]);
    props.onSound?.(correct ? "good" : "bad");
  };
  const advance = () => {
    if (props.paused || marked === null) return;
    if (allComplete) clock.finish();
    else {
      setIndex((value) => value + 1);
      setMarked(null);
    }
  };
  useKeyboard((event) => {
    const n = Number(event.key);
    if (n >= 1 && n <= 3) {
      event.preventDefault();
      mark(n - 1);
    }
    if (event.key === "Enter" && marked !== null) {
      event.preventDefault();
      advance();
    }
  }, props.paused);
  useAutomatic(
    props,
    () => {
      if (marked !== null) advance();
      else mark(question.wrong);
    },
    1400,
  );

  return (
    <Panel
      title="빨간 펜의 동료심사"
      kicker="PEER REVIEW / ARGUMENTS UNDER PRESSURE"
      instruction="왼쪽 제시자료와 오른쪽 주장을 대조하세요. 근거보다 멀리 나간 문장 하나를 클릭 · 숫자키 1–3"
      remaining={clock.remaining}
      duration={props.seconds}
      progress={`검토 ${answers.length} / 8 · 정확한 수정 ${score}건`}
      paused={props.paused}
      footer={
        <button
          data-mini-native
          className={allComplete ? styles.primary : styles.quietButton}
          onClick={clock.finish}
          disabled={props.paused}
        >
          {allComplete ? "심사 결과 제출" : "여기까지 연구 제출"}
          <span>↗</span>
        </button>
      }
    >
      <div className={styles.auditLayout}>
        <aside className={styles.referenceDesk}>
          <span className={styles.smallLabel}>제시자료 · 비교할 두 기록</span>
          <h3>{question.title}</h3>
          {question.sources.map((source, i) => (
            <div key={`${index}-${i}`} className={styles.referenceSlip}>
              <span>EXHIBIT {i === 0 ? "A" : "B"}</span>
              <p>{source}</p>
              <div className={styles.paperLines} aria-hidden="true" />
            </div>
          ))}
          <p className={styles.auditSideNote}>
            자기 진영에 유리한 문장도
            <br />
            <b>자료의 범위를 넘으면 수정합니다.</b>
          </p>
        </aside>
        <article className={styles.auditPaper}>
          <div className={styles.paperHeader}>
            <span>심의 제출 초안</span>
            <b>DOC. {String(index + 1).padStart(2, "0")}</b>
          </div>
          <div className={styles.paperSubject}>
            <span>검토 사항</span>
            <h3>{question.label}</h3>
            <p>세 문장 중 한 문장이 근거를 넘어섰습니다.</p>
          </div>
          <div className={styles.claimClauses}>
            {question.clauses.map((clause, i) => {
              const isCorrection = marked !== null && i === question.wrong;
              const wrongMark = marked === i && i !== question.wrong;
              return (
                <button
                  key={`${index}-${i}`}
                  onClick={() => mark(i)}
                  disabled={props.paused || marked !== null}
                  className={`${styles.clause} ${isCorrection ? styles.redlined : ""} ${wrongMark ? styles.wrongMark : ""}`}
                  aria-label={`${i + 1}번 문장: ${clause}`}
                >
                  <kbd>{i + 1}</kbd>
                  <span>{clause}</span>
                  {isCorrection && <b>수정</b>}
                  {wrongMark && <b>근거 내</b>}
                </button>
              );
            })}
          </div>
          {marked !== null ? (
            <div
              className={styles.auditVerdict}
              role="status"
              aria-live="polite"
            >
              <div className={styles.reviewStamp}>
                {marked === question.wrong
                  ? "범위 넘김 발견"
                  : "비교표를 다시 보세요"}
              </div>
              <span>수정 후</span>
              <strong>{question.replacement}</strong>
              <p>{question.explanation}</p>
              <button
                data-mini-native
                className={styles.paperNext}
                onClick={advance}
                disabled={props.paused}
              >
                {allComplete ? "심사 결과 제출" : "다음 문서 검토"}
                <kbd>ENTER</kbd>
              </button>
            </div>
          ) : (
            <div className={styles.pendingReview}>
              <span className={styles.pencil}>╱</span>
              <p>
                단정이 빠른 문장보다,
                <br />
                근거가 닿는 문장을 남겨주세요.
              </p>
            </div>
          )}
        </article>
      </div>
    </Panel>
  );
}

export default function TribunalMiniGames(props: MiniProps) {
  const key = `${props.kind}-${props.round}-${props.seed}`;
  if (props.kind === "core") return <CoreGame key={key} {...props} />;
  if (props.kind === "timeline") return <TimelineGame key={key} {...props} />;
  return <AuditGame key={key} {...props} />;
}
