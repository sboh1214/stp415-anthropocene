"use client";

import { useEffect, useRef, useState } from "react";
import {
  INITIAL_CONTAINER_COUNT,
  type OutsideItem,
  type OutsideState,
  type ItemTrace,
} from "@/lib/outside";
import {
  OUTSIDE_COPY,
  OUTSIDE_MODEL_NOTES,
  OUTSIDE_ORDER_TARGETS,
  OUTSIDE_SOURCES,
} from "@/lib/outside-content";
import styles from "./OutsideResults.module.css";

type Props = {
  game: OutsideState;
  automated?: boolean;
  onRetry: () => void;
  onSwitchMode: () => void;
  onHome: () => void;
};

const PLACE_LABELS: Record<ItemTrace["place"], string> = {
  factory: "생산",
  consumer: "생활",
  recovery: "회수",
  downstream: "하류",
  storage: "보관",
};
const STATUS_LABELS: Record<OutsideItem["status"], string> = {
  stock: "생산 대기",
  transit: "배송 중",
  using: "사용 중",
  falling: "반환 중",
  ground: "하류에 남음",
  cargo: "회수 창 안",
  stored: "보관 중",
};
const CLOCK = (t: number) =>
  `${Math.floor(t / 60).toString().padStart(2, "0")}:${Math.floor(t % 60).toString().padStart(2, "0")}`;

function MaterialMark({ residue = false }: { residue?: boolean }) {
  return (
    <svg viewBox="0 0 30 30" aria-hidden="true" className={styles.materialMark}>
      {residue ? (
        <path d="m4 10 13-6 9 10-7 12L5 22Z" fill="#8991aa" stroke="#28344b" strokeWidth="1.5" />
      ) : (
        <>
          <rect x="4" y="4" width="22" height="22" rx="4" fill="#ffb94e" stroke="#28344b" strokeWidth="1.5" />
          <path d="M4 11h22M15 4v7m-6 7h12" fill="none" stroke="#98602b" strokeWidth="1.5" />
        </>
      )}
    </svg>
  );
}

function MaterialRoute({ item }: { item: OutsideItem }) {
  const nodes: { place: ItemTrace["place"]; x: number; y: number }[] = [
    { place: "factory", x: 32, y: 22 },
    { place: "consumer", x: 326, y: 22 },
    { place: "recovery", x: 179, y: 22 },
    { place: "downstream", x: 179, y: 72 },
    { place: "storage", x: 32, y: 72 },
  ];
  const recent = item.history.slice(-6);
  const places = recent.map((trace) => trace.place).filter((place, i, all) => i === 0 || place !== all[i - 1]);
  const route = places.map((place) => nodes.find((node) => node.place === place)!);
  const visited = new Set(item.history.map((trace) => trace.place));
  const latest = item.history.at(-1)?.place;
  return (
    <svg className={styles.route} viewBox="0 0 358 94" role="img" aria-label={`${item.id}의 최근 이동: ${places.map((place) => PLACE_LABELS[place]).join(", ")}`}>
      <path d="M32 22H326M32 22V72H179V22" fill="none" stroke="#e0e4e7" strokeWidth="2" strokeDasharray="4 5" />
      {route.length > 1 && (
        <polyline points={route.map((node) => `${node.x},${node.y}`).join(" ")} fill="none" stroke="#315fc0" strokeWidth="3" strokeLinejoin="round" opacity=".65" />
      )}
      {nodes.map(({ place, x, y }) => (
        <g key={place}>
          <circle cx={x} cy={y} r={place === latest ? 9 : 6} fill={place === latest ? "#ffb94e" : visited.has(place) ? "#315fc0" : "#fffdf5"} stroke={visited.has(place) ? "#315fc0" : "#bac3cd"} strokeWidth="2" />
          <text x={x} y={y + 20} textAnchor="middle" fontSize="12" fontWeight={place === latest ? "750" : "500"} fill="#48566c">{PLACE_LABELS[place]}</text>
        </g>
      ))}
    </svg>
  );
}

export function OutsideSources({ onClose }: { onClose: () => void }) {
  const panel = useRef<HTMLElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const previous = document.activeElement;
    close.current?.focus();
    return () => {
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, []);
  return (
    <div className={styles.sourceBackdrop} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section
        className={styles.sourcePanel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="outside-source-title"
        ref={panel}
        onKeyDown={(event) => {
          event.stopPropagation();
          if (event.key === "Escape") onClose();
          if (event.key !== "Tab") return;
          const focusable = Array.from(panel.current?.querySelectorAll<HTMLElement>("button, a[href], summary") ?? []).filter((element) => element.getClientRects().length > 0);
          const first = focusable[0], last = focusable.at(-1);
          if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
          else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
        }}
      >
        <header className={styles.sourceHeader}>
          <div><span className={styles.kicker}>BEHIND THE WINDOWS</span><h2 id="outside-source-title">어디까지가 ‘완료’일까요?</h2></div>
          <button type="button" ref={close} className={styles.smallButton} onClick={onClose}>닫기 <kbd>Esc</kbd></button>
        </header>
        <p className={styles.sourceIntro}>같은 물건이 다른 창으로 이동합니다. 출고에서 끝난 일이 회수에서 시작되고, 보관된 잔여물도 계속 남습니다.</p>
        <details className={styles.details} open>
          <summary>{OUTSIDE_COPY.modelLabel}</summary>
          <ul>{OUTSIDE_MODEL_NOTES.map((note) => <li key={note}>{note}</li>)}</ul>
        </details>
        <details className={styles.details} open>
          <summary>참고자료와 설계의 연결</summary>
          <div className={styles.sourceList}>
            {OUTSIDE_SOURCES.map((source) => <article key={source.id}>
              <span>{source.author} · {source.year}</span>
              <a href={source.url} target="_blank" rel="noreferrer">{source.title}</a>
              <p>{source.connection}</p>
            </article>)}
          </div>
        </details>
        <p className={styles.aiNote}>{OUTSIDE_COPY.aiDisclosure}</p>
      </section>
    </div>
  );
}

export default function OutsideResults({ game, automated = false, onRetry, onSwitchMode, onHome }: Props) {
  const [selectedId, setSelectedId] = useState("C01");
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [savedLocally, setSavedLocally] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<string[]>([]);
  const containers = game.items.filter((item) => item.kind === "container");
  const selected = game.items.find((item) => item.id === selectedId) ?? containers[0] ?? game.items[0];
  const ground = game.items.filter((item) => item.status === "ground");
  const stored = game.items.filter((item) => item.status === "stored");
  const groups = [
    { label: "생산 대기", className: styles.stock, items: game.items.filter((item) => item.status === "stock") },
    { label: "이동·사용 중", className: styles.moving, items: game.items.filter((item) => ["transit", "using", "falling"].includes(item.status)) },
    { label: "회수 창 안", className: styles.cargo, items: game.items.filter((item) => item.status === "cargo") },
    { label: "하류", className: styles.ground, items: ground },
    { label: "보관", className: styles.stored, items: stored },
  ];
  const expected = INITIAL_CONTAINER_COUNT + game.initialResidueReserve;
  const accounted = game.items.length + game.residueReserve;
  const missing = Math.max(0, expected - accounted);
  const orderTarget = OUTSIDE_ORDER_TARGETS[game.mode];
  const metOrderTarget = game.stats.delivered >= orderTarget;
  const download = () => {
    const report = {
      title: "바깥은 없다 — 이번 교대의 물질 기록",
      exportedAt: new Date().toISOString(),
      mode: game.mode,
      inputMode: automated ? "automated" : "manual",
      seed: game.seed,
      elapsedSeconds: game.time,
      durationSeconds: game.duration,
      stats: game.stats,
      orderTarget: { required: orderTarget, delivered: game.stats.delivered, met: metOrderTarget, meaning: "게임의 주문 처리 목표이며 환경·윤리적 종합 평가가 아닙니다." },
      currentMaterialLocations: Object.fromEntries(groups.map((group) => [group.label, group.items.map((item) => item.id)])),
      materialAccounting: { initialContainers: INITIAL_CONTAINER_COUNT, initialResidueReserve: game.initialResidueReserve, unusedResidueReserve: game.residueReserve, emittedItems: game.items.length, unaccounted: missing },
      items: game.items.map(({ id, kind, status, cycles, history }) => ({ id, kind, status, uses: cycles, history })),
      interpretation: "uses는 생산에 투입한 횟수입니다. 모든 사용이 반환까지 완료된 것은 아닙니다. returned는 누적 반환 횟수이며 ground는 종료 시점의 잔량입니다.",
      modelNotes: OUTSIDE_MODEL_NOTES,
      sources: OUTSIDE_SOURCES,
      aiDisclosure: OUTSIDE_COPY.aiDisclosure,
      localFeedback: feedback || null,
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: "application/json;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `outside-${game.mode}-${Math.round(game.time)}s-seed${game.seed}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setDownloaded(true);
  };
  const recordFeedback = (value: string) => {
    setFeedback(value);
    try {
      localStorage.setItem("outside-probe-feedback-v1", JSON.stringify({ response: value, recordedAt: new Date().toISOString(), mode: game.mode, inputMode: automated ? "automated" : "manual", seconds: game.time, stats: game.stats }));
      setSavedLocally(true);
    } catch { setSavedLocally(false); }
  };
  return (
    <section className={styles.results} aria-labelledby="outside-result-title">
      <header className={styles.header}>
        <div>
          <p className={styles.kicker}>{automated ? "자동시연 기록" : "SHIFT COMPLETE"} <span>{CLOCK(game.time)} / {game.mode === "probe" ? "조작 실험" : "전체 플레이"}</span></p>
          <h2 id="outside-result-title">사라진 물건은 <em>{missing}개.</em></h2>
          <p className={styles.lead}>작업은 끝났습니다. 다음 교대는 이 물건들에서 시작합니다.</p>
        </div>
        <div className={styles.headerSide}>
          <button type="button" className={styles.homeButton} onClick={onHome}>처음 화면</button>
          <span className={`${styles.goalBadge} ${metOrderTarget ? styles.goalMet : ""}`}>{metOrderTarget ? "주문 목표 달성" : "교대 종료 · 다음 주문은 이어집니다"}<b>{game.stats.delivered} / {orderTarget}건</b></span>
        </div>
      </header>

      <div className={styles.metrics}>
        <div><strong>{game.stats.delivered}<small>건</small></strong><span>처리한 주문</span></div>
        <div><strong>{game.stats.returned}<small>회</small></strong><span>용기 반환</span></div>
        <div><strong>{ground.length}<small>개</small></strong><span>하류에 남음</span></div>
        <div><strong>{stored.length}<small>개</small></strong><span>잔여물 보관</span></div>
      </div>

      <div className={styles.evidence}>
        <section className={styles.materialPanel} aria-labelledby="outside-layer-title">
          <div className={styles.panelHeading}><h3 id="outside-layer-title">이번 교대가 남긴 층</h3><span>종료 순간의 위치</span></div>
          <div className={styles.layers}>
            {groups.map((group, groupIndex) => <div className={`${styles.layer} ${group.className}`} key={group.label}>
              <span className={styles.layerLabel}>{group.label}<b>{group.items.length}</b></span>
              <div className={styles.layerItems} id={`outside-layer-items-${groupIndex}`}>
                {group.items.length ? (expandedGroups.includes(group.label) ? group.items : group.items.slice(0, 6)).map((item) => <button type="button" key={item.id} className={`${styles.itemChip} ${selected?.id === item.id ? styles.selectedChip : ""}`} aria-label={`${item.id}, ${STATUS_LABELS[item.status]}, 이동 기록 보기`} onClick={() => setSelectedId(item.id)}><MaterialMark residue={item.kind === "residue"} /><span>{item.id}</span></button>) : <span className={styles.emptyLayer}>남은 물건 없음</span>}
                {group.items.length > 6 && <button type="button" className={styles.expandItems} aria-expanded={expandedGroups.includes(group.label)} aria-controls={`outside-layer-items-${groupIndex}`} onClick={() => setExpandedGroups((previous) => previous.includes(group.label) ? previous.filter((label) => label !== group.label) : [...previous, group.label])}>{expandedGroups.includes(group.label) ? "접기" : `+ 나머지 ${group.items.length - 6}개`}</button>}
              </div>
            </div>)}
          </div>
          <p className={styles.accounting}>용기 {containers.length}개 · 꺼내 쓴 잔여물 {game.items.length - containers.length}개 · 미사용 재료 {game.residueReserve}개</p>
          <details className={styles.layerNote}><summary>이 단면의 의미</summary><p>보관한 물질도 남아 있습니다. 종료 순간의 위치를 묶은 것으로 실제 지질 연대를 예측하지 않습니다.</p></details>
        </section>

        <section className={styles.tracePanel} aria-labelledby="outside-trace-title">
          <div className={styles.panelHeading}><h3 id="outside-trace-title">같은 물건을 따라가면</h3><span>용기를 선택하세요</span></div>
          <div className={styles.identities}>
            {containers.map((item) => <button type="button" key={item.id} onClick={() => setSelectedId(item.id)} aria-pressed={selected?.id === item.id} className={selected?.id === item.id ? styles.activeIdentity : ""}><MaterialMark /><span><b>{item.id}</b><small>{item.cycles}회 사용</small></span></button>)}
          </div>
          {selected && <>
            <div className={styles.traceCaption}><b>{selected.id}</b><span>{STATUS_LABELS[selected.status]} · 최근 기록 {Math.min(6, selected.history.length)}개</span></div>
            <MaterialRoute item={selected} />
            <ol className={styles.history}>
              {selected.history.slice(-6).map((entry, index) => <li key={`${entry.at}-${index}`}><time>{CLOCK(entry.at)}</time><span>{PLACE_LABELS[entry.place]}</span><b>{entry.event}</b></li>)}
            </ol>
          </>}
        </section>
      </div>

      <footer className={styles.footer}>
        {game.mode === "probe" && <details className={styles.feedbackDetails}><summary>45초 조작 피드백 남기기</summary><div className={styles.feedback}>
          <span>45초를 해보니</span>
          {["다시 해보고 싶다", "왕복이 단조롭다", "조작이 어렵다"].map((value) => <button type="button" key={value} aria-pressed={feedback === value} onClick={() => recordFeedback(value)}>{value}</button>)}
          <small aria-live="polite">{feedback ? (savedLocally ? "이 브라우저에만 기록했습니다." : "현재 화면에 기록했습니다.") : "응답은 외부로 전송되지 않습니다."}</small>
        </div></details>}
        <div className={styles.actions}>
          <button type="button" className={styles.primaryButton} onClick={onRetry}>다른 흐름으로 다시</button>
          <button type="button" className={styles.secondaryButton} onClick={onSwitchMode}>{game.mode === "probe" ? "150초 전체 플레이" : "45초 조작 실험"}</button>
          <div className={styles.utilityActions}>
            <button type="button" onClick={download}>{downloaded ? "기록 다시 저장" : "이번 기록 저장"}</button>
            <button type="button" onClick={() => setSourcesOpen(true)}>질문과 참고자료</button>
          </div>
        </div>
      </footer>
      {sourcesOpen && <OutsideSources onClose={() => setSourcesOpen(false)} />}
    </section>
  );
}
