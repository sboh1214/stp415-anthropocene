"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  AnswerRecord,
  CampaignState,
  Challenge,
  EvidenceId,
  ResponseStance,
} from "@/lib/tribunal-types";
import { EVIDENCE, JURORS } from "@/lib/tribunal";
import TribunalPortrait from "./TribunalPortrait";

const choices: {
  id: ResponseStance;
  label: string;
  hint: string;
  key: string;
}[] = [
  {
    id: "challenge",
    label: "반박한다",
    hint: "주장의 오류를 근거로 짚기",
    key: "Q",
  },
  {
    id: "qualify",
    label: "범위를 고친다",
    hint: "증거가 말할 수 있는 범위 정하기",
    key: "W",
  },
  {
    id: "concede",
    label: "인정한다",
    hint: "타당한 한계를 받아들이기",
    key: "E",
  },
];

type Props = {
  game: CampaignState;
  challenges: Challenge[];
  seconds: number;
  paused: boolean;
  automatic: boolean;
  reviewedChallengeIds: string[];
  onAnswer: (
    id: string,
    stance: ResponseStance,
    evidence: EvidenceId[],
  ) => AnswerRecord;
  onReview: (challengeId: string) => void;
  onComplete: () => void;
  onSound: (kind: "good" | "bad" | "tick") => void;
};

export default function TribunalHearing({
  game,
  challenges,
  seconds,
  paused,
  automatic,
  reviewedChallengeIds,
  onAnswer,
  onReview,
  onComplete,
  onSound,
}: Props) {
  const already = challenges.filter((c) =>
    game.answers.some((a) => a.challengeId === c.id),
  ).length;
  const [index, setIndex] = useState(() =>
    Math.max(
      0,
      challenges.findIndex(
        (c) => !game.answers.some((a) => a.challengeId === c.id),
      ),
    ),
  );
  const [remaining, setRemaining] = useState(seconds);
  const [stance, setStance] = useState<ResponseStance | null>(null);
  const [selected, setSelected] = useState<EvidenceId[]>([]);
  const [feedback, setFeedback] = useState<AnswerRecord | null>(null);
  const [warning, setWarning] = useState("");
  const [flash, setFlash] = useState(0);
  const challenge = challenges[index];
  const review = reviewedChallengeIds.includes(challenge.id);
  const submitted = useRef(false),
    clock = useRef(remaining),
    automaticClock = useRef(0);
  const doneRef = useRef(false),
    submitRef = useRef<() => void>(() => {}),
    advanceRef = useRef<() => void>(() => {});
  const progress = 1 - remaining / seconds;
  const activeJuror = JURORS[challenge.target];
  const speakerFaction = challenge.speaker.startsWith("채택")
    ? "ratify"
    : challenge.speaker.startsWith("유보")
      ? "defer"
      : null;

  const toggle = useCallback(
    (id: EvidenceId) => {
      if (feedback || paused) return;
      setWarning("");
      setSelected((old) =>
        old.includes(id)
          ? old.filter((x) => x !== id)
          : old.length < 2
            ? [...old, id]
            : [old[1], id],
      );
    },
    [feedback, paused],
  );

  const submit = useCallback(
    (timeout = false) => {
      if (submitted.current || feedback || paused) return;
      if (!timeout && (!stance || !selected.length)) {
        setWarning("답변 태도와 근거를 선택하세요. 근거는 최대 2개입니다.");
        return;
      }
      submitted.current = true;
      const answer = onAnswer(
        challenge.id,
        stance ?? "challenge",
        timeout ? [] : selected,
      );
      setFeedback(answer);
      setFlash((n) => n + 1);
      onSound(answer.correct ? "good" : "bad");
    },
    [challenge.id, stance, selected, feedback, paused, onAnswer, onSound],
  );
  submitRef.current = () => submit(true);

  const advance = useCallback(() => {
    if (paused || !feedback || !submitted.current) return;
    submitted.current = false;
    const nextIndex = challenges.findIndex(
      (c) => !game.answers.some((answer) => answer.challengeId === c.id),
    );
    if (nextIndex === -1) {
      if (!doneRef.current) {
        doneRef.current = true;
        onComplete();
      }
      return;
    }
    automaticClock.current = 0;
    clock.current = seconds;
    setIndex(nextIndex);
    setRemaining(seconds);
    setStance(null);
    setSelected([]);
    setFeedback(null);
    setWarning("");
  }, [challenges, game.answers, onComplete, seconds, paused, feedback]);
  advanceRef.current = advance;

  useEffect(() => {
    if (already !== challenges.length || feedback || paused || doneRef.current)
      return;
    doneRef.current = true;
    onComplete();
  }, [already, challenges.length, feedback, paused, onComplete]);

  useEffect(() => {
    if (paused || feedback) return;
    let last = 0,
      id = 0;
    const tick = (now: number) => {
      if (!last) last = now;
      const dt = Math.max(0, (now - last) / 1000);
      last = now;
      clock.current = Math.max(0, clock.current - dt);
      setRemaining(clock.current);
      if (clock.current <= 0) {
        submitRef.current();
        return;
      }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [index, paused, feedback]);

  useEffect(() => {
    if (!automatic || paused || feedback) return;
    const id = window.setInterval(() => {
      automaticClock.current += 0.25;
      if (automaticClock.current >= 3) setStance(challenge.stance);
      if (automaticClock.current >= 5) setSelected(challenge.required);
      if (automaticClock.current >= 8 && !submitted.current) submit();
    }, 250);
    return () => clearInterval(id);
  }, [automatic, paused, feedback, challenge, submit]);

  useEffect(() => {
    if (!feedback || paused || (game.mode !== "demo" && !automatic)) return;
    const id = setTimeout(() => advanceRef.current(), 4500);
    return () => clearTimeout(id);
  }, [feedback, paused, game.mode, automatic]);

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (
        paused ||
        event.repeat ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        (event.target as Element)?.closest(
          "input,textarea,select,[contenteditable=true],[role=dialog]",
        )
      )
        return;
      const target = event.target as Element | null;
      // Q/W/E and number shortcuts work after mouse clicks. Enter on a utility
      // button retains its native action, while selected evidence/stance submits.
      if (
        event.code === "Enter" &&
        target?.closest("button,a") &&
        !target.closest(".stance-options,.evidence-slip")
      )
        return;
      if (feedback && event.code === "Enter") {
        event.preventDefault();
        advance();
        return;
      }
      const numbered = Number(event.code.replace("Digit", ""));
      if (numbered >= 1 && numbered <= EVIDENCE.length) {
        event.preventDefault();
        toggle(EVIDENCE[numbered - 1].id);
      }
      const choice = choices.find((c) => event.code === `Key${c.key}`);
      if (choice && !feedback) {
        event.preventDefault();
        setStance(choice.id);
      }
      if (event.code === "Enter" && !feedback) {
        event.preventDefault();
        submit();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [paused, feedback, advance, toggle, submit]);

  return (
    <section
      className={`hearing ${feedback ? (feedback.correct ? "answer-good" : "answer-bad") : ""}`}
      aria-label="청문회 공방"
    >
      <div className="hearing-topline">
        <span>
          공개 청문회{" "}
          <b>
            {index + 1} / {challenges.length}
          </b>
        </span>
        <span>표를 움직이려면, 위원의 질문에 답해야 합니다</span>
        <strong className={remaining < 6 ? "urgent" : ""}>
          {Math.ceil(remaining)}
          <small>초</small>
        </strong>
      </div>
      <div className="hearing-time">
        <i style={{ width: `${(1 - progress) * 100}%` }} />
      </div>
      <div className="hearing-scene">
        <div className="rival">
          <TribunalPortrait index={5} />
          <div>
            <span>이번 발언 · {challenge.speaker}</span>
            <strong>
              {speakerFaction
                ? `${speakerFaction === "ratify" ? "공식화 찬성" : "공식화 유보"} · ${speakerFaction === game.faction ? "우리 진영" : "상대 진영"}`
                : "중립 질문 · 방청석"}
            </strong>
          </div>
        </div>
        <div className="claim-paper" key={challenge.id}>
          <span className="eyebrow">THE COUNTERARGUMENT</span>
          <h2>“{challenge.claim}”</h2>
          <p>{challenge.question}</p>
          <div className="public-evidence-note">
            공개된 증거는 상대도 사용할 수 있습니다
          </div>
        </div>
        <aside className="questioning-juror">
          <TribunalPortrait index={activeJuror.portrait} />
          <span>이번 판단 · {activeJuror.name}</span>
          <strong>{activeJuror.role}</strong>
          <p>{activeJuror.concern}</p>
        </aside>
      </div>
      {!feedback ? (
        <>
          <div className="response-row">
            <span className="step-label">01 답변 태도</span>
            <div className="stance-options">
              {choices.map((c) => (
                <button
                  key={c.id}
                  disabled={paused}
                  className={stance === c.id ? "selected" : ""}
                  onClick={() => setStance(c.id)}
                  aria-pressed={stance === c.id}
                >
                  <kbd>{c.key}</kbd>
                  <strong>{c.label}</strong>
                  <span>{c.hint}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="evidence-heading">
            <span className="step-label">
              02 근거를 연결하세요 <small>최대 2개 · 클릭 또는 끌어놓기</small>
            </span>
            <button
              className="review-button"
              disabled={review || !game.reviewTokens || paused}
              onClick={() => onReview(challenge.id)}
            >
              {review ? "검토 기록 열림" : `검토권 사용 (${game.reviewTokens})`}
            </button>
          </div>
          <div className="hearing-evidence">
            {EVIDENCE.map((e, i) => (
              <button
                key={e.id}
                disabled={paused}
                draggable={!paused}
                onDragStart={(ev) =>
                  ev.dataTransfer.setData("text/plain", e.id)
                }
                className={`evidence-slip ${selected.includes(e.id) ? "selected" : ""}`}
                aria-pressed={selected.includes(e.id)}
                onClick={() => toggle(e.id)}
                title={`${e.fact}\n한계: ${e.limit}`}
              >
                <span className="evidence-symbol" style={{ color: e.color }}>
                  {e.symbol}
                </span>
                <span>
                  <kbd>{i + 1}</kbd>
                  <strong>{e.name}</strong>
                  <small>{e.short}</small>
                </span>
                <em>
                  {(game.evidence[e.id] ?? 0) > 0 ? "보강 자료" : "공개 자료"}
                </em>
              </button>
            ))}
          </div>
          {review && (
            <div className="review-hint">
              <strong>검토 메모</strong>{" "}
              {choices.find((c) => c.id === challenge.stance)?.label} ·{" "}
              {challenge.required
                .map((id) => EVIDENCE.find((e) => e.id === id)?.name)
                .join(" + ")}
              <span>{challenge.limitation}</span>
            </div>
          )}
          <div
            className="argument-submit"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const id = e.dataTransfer.getData("text/plain") as EvidenceId;
              if (EVIDENCE.some((x) => x.id === id)) toggle(id);
            }}
          >
            <div className="argument-slots">
              {[0, 1].map((i) => (
                <span key={i} className={selected[i] ? "filled" : ""}>
                  {selected[i]
                    ? EVIDENCE.find((e) => e.id === selected[i])?.name
                    : `근거 ${i + 1}`}
                </span>
              ))}
            </div>
            <span className="response-warning" role="status">
              {warning || "주장의 한계를 인정하는 것도 유효한 답변입니다."}
            </span>
            <button
              className="primary objection-button"
              disabled={paused || !stance || !selected.length}
              onClick={() => submit()}
            >
              답변 제출 <kbd>ENTER</kbd>
            </button>
          </div>
        </>
      ) : (
        <div
          className="hearing-feedback"
          key={`result-${flash}`}
          aria-live="polite"
        >
          <div className={`verdict-stamp ${feedback.correct ? "good" : "bad"}`}>
            {feedback.correct ? "심사 기준 충족" : "기준 미충족"}
          </div>
          <div>
            <span className="eyebrow">{activeJuror.name} 위원의 판단</span>
            <h3>
              {feedback.correct
                ? "이번 연습의 기준을 충족한 답변입니다."
                : "이번 연습의 기준에는 맞지 않습니다."}
            </h3>
            <p>{feedback.explanation}</p>
            <p className="remaining-question">
              <b>남는 쟁점</b> {challenge.limitation}
            </p>
          </div>
          <button className="primary" disabled={paused} onClick={advance}>
            {index === challenges.length - 1
              ? game.mode === "demo" || game.round === 2
                ? "표결로"
                : "휴회실로"
              : "다음 공방"}
            <kbd>ENTER</kbd>
          </button>
        </div>
      )}
    </section>
  );
}
