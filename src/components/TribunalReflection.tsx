"use client";

import { useEffect, useId, useRef } from "react";
import styles from "./TribunalReflection.module.css";

export type ReflectionRecord = { caseId: string; revised: boolean };

type ReflectionCase = {
  id: string;
  name: string;
  concern: string;
  draft: string;
  speaker: string;
  newRecord: string;
  revised: string;
  limit: string;
  question: string;
  connection: string;
};

const cases: ReflectionCase[] = [
  {
    id: "bird",
    name: "철새",
    concern: "한 장소 밖으로 이어지는 삶",
    draft:
      "이 습지에서 센 새의 수로, 철새에게 필요한 조건을 모두 설명할 수 있다.",
    speaker: "이동·먹이·번식 기록을 함께 살피는 생태 연구자와 현장 관찰자",
    newRecord:
      "다른 계절의 관찰 노트가 도착했습니다. 새는 관찰 지점 밖의 먹이터와 쉼터도 이용합니다. 한 장소의 개체수에는 그 연결이 다 담기지 않습니다.",
    revised:
      "이곳의 관찰은 철새 삶의 일부다. 이동 경로와 먹이·번식의 관계를 더 조사하고, 새로운 응답에 따라 대변을 고쳐야 한다.",
    limit:
      "연구자의 해석은 새의 의사와 같지 않습니다. 관찰되지 않은 이동과 관계도 남아 있습니다.",
    question:
      "이곳에 새가 보이지 않는 계절에는, 누구의 어떤 기록을 더 들어야 할까?",
    connection:
      "11주차 · 반 두렌, 『비행경로』 1장: 개체의 삶·돌봄과 종의 여러 세대를 연결해 읽기. 이 사례의 철새를 원문의 알바트로스와 동일시하지 않습니다.",
  },
  {
    id: "water",
    name: "물",
    concern: "표본 밖의 흐름과 의존",
    draft:
      "한 지점의 수질 분석으로, 이 유역의 물이 모두에게 좋은 상태인지 판단할 수 있다.",
    speaker:
      "수질·유량 기록을 다루는 연구자, 물을 쓰는 주민과 수생생물의 관찰자",
    newRecord:
      "상류·하류와 다른 계절의 기록이 추가됐습니다. 한 지점의 분석에는 취수와 물길, 생물의 이동, 서로 다른 이용 조건이 빠져 있습니다.",
    revised:
      "이 분석은 특정 지점·시기의 기록이다. 유역의 흐름과 여러 존재의 의존을 함께 살피며, 누구에게 어떤 조건이 좋은지 다시 협의해야 한다.",
    limit:
      "수질 수치가 물의 ‘진정한 목소리’는 아닙니다. 과학적 측정과 삶의 경험 어느 하나도 모든 관계를 대신하지 못합니다.",
    question:
      "누군가의 취수를 늘리면 어떤 존재의 삶이 달라지며, 그 변화는 누가 기록할까?",
    connection:
      "3주차 · 김지혜 「사물의 의회」 PDF 16–21쪽: 좋은 상태와 대표자의 자격. 4주차 · Quille 강의 PDF 27쪽: 물질에서 장소와 역사를 읽는 실천.",
  },
  {
    id: "resident",
    name: "개발 예정지 주민",
    concern: "합계에서 사라지는 차이",
    draft:
      "주민 대표 한 사람이 동의했으니, 이 개발에 관한 지역 주민의 의견은 확인됐다.",
    speaker: "영향받는 주민들 자신의 발언과 생활 기록, 위임 범위를 밝히는 대표",
    newRecord:
      "추가 면담에는 서로 다른 입장이 담겼습니다. 일자리의 기대, 삶터의 변화, 물 이용과 송전시설의 부담이 같은 사람에게 같은 방식으로 돌아가지 않습니다.",
    revised:
      "한 대표의 동의를 전체 주민의 동의로 넓힐 수 없다. 대표의 위임 범위와 내부 차이를 밝히고, 직접 말할 기회를 얻지 못한 사람들의 참여를 열어야 한다.",
    limit:
      "주민을 한 목소리의 피해자나 찬성자로 고정하지 않습니다. 외부 연구자의 설명이 당사자의 발언을 대체해서도 안 됩니다.",
    question:
      "이익을 얻는 사람, 부담을 지는 사람, 결정에 참여한 사람은 어떻게 다른가?",
    connection:
      "9주차 · 「지역 희생 강요하는 ‘용인 국가산단’ 재검토해야」 PDF 2–3쪽: 전력·용수의 이동과 지역 부담에 관한 주장. 특정 지역의 합의 여부를 재현한 사례가 아닙니다.",
  },
  {
    id: "future",
    name: "미래세대",
    concern: "아직 위임받을 수 없는 대표",
    draft:
      "미래세대는 이 계획을 원할 것이므로, 현재의 대표가 그들의 동의를 대신 선언한다.",
    speaker:
      "현재의 장기 영향 연구자와 공적 대표. 아직 태어나지 않은 이들의 직접 위임을 받은 것은 아님",
    newRecord:
      "관계 기록에 빈칸이 드러났습니다. 장기 영향의 시나리오는 만들 수 있어도, 아직 태어나지 않은 사람들의 선호와 동의를 직접 관측할 수는 없습니다.",
    revised:
      "미래세대의 동의를 확정할 수 없다. 현재의 가정과 장기 영향의 불확실성을 공개하고, 되돌리기 어려운 선택과 재검토할 책임을 논의해야 한다.",
    limit:
      "미래세대를 직접 관측하거나 대변 권한을 위임받을 수 없습니다. 불확실하다는 이유로 현재의 책임이 사라지지도 않습니다.",
    question:
      "미래의 응답을 지금 들을 수 없다면, 어떤 선택을 열어 두고 누가 다시 검토해야 할까?",
    connection:
      "3·5주차 · 대표성의 한계와 잠정적 결정. 11주차 『비행경로』의 세대 간 관계를 인간의 미래 문제로 확장한 질문이며, 원문과 동일한 주장이 아닙니다.",
  },
];

export const reflectionCaseIds: string[] = cases.map((item) => item.id);

function CaseIcon({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      {id === "bird" ? (
        <path d="M4 13c7-3 12 0 16 8 4-8 9-11 16-8M20 21v8m-4-1 4 4 4-4" />
      ) : id === "water" ? (
        <>
          <path d="M20 4c-2 5-9 11-9 17a9 9 0 0 0 18 0c0-6-7-12-9-17Z" />
          <path d="M6 34c5-4 9 4 14 0s9 4 14 0" />
        </>
      ) : id === "resident" ? (
        <>
          <path d="m5 18 15-12 15 12M9 16v18h22V16M17 34V23h6v11" />
          <path d="M25 6v4" />
        </>
      ) : (
        <>
          <path d="M20 35V19m0 7C8 26 7 15 8 10c9 0 13 7 12 16Zm0-6c0-10 6-15 13-15 0 9-4 15-13 15Z" />
          <path d="M12 35h16" />
        </>
      )}
    </svg>
  );
}

export default function TribunalReflection({
  record,
  onChange,
}: {
  record: ReflectionRecord | null;
  onChange: (record: ReflectionRecord) => void;
}) {
  const headingId = useId();
  const revisionRef = useRef<HTMLDivElement>(null);
  const focusRevision = useRef(false);
  const selected = cases.find((item) => item.id === record?.caseId);
  const revised = Boolean(selected && record?.revised);

  useEffect(() => {
    if (revised && focusRevision.current) {
      revisionRef.current?.focus({ preventScroll: true });
      focusRevision.current = false;
    }
  }, [revised]);

  return (
    <section className={styles.reflection} aria-labelledby={headingId}>
      <div className={styles.intro}>
        <div>
          <span className={styles.eyebrow}>AFTER THE VOTE / 대변 점검</span>
          <h3 id={headingId}>이 표결에서, 누구의 관계가 빠졌을까요?</h3>
        </div>
        <span className={styles.noScore}>점수 없이 생각을 고칩니다</span>
      </div>
      <p className={styles.scope}>
        공식 명명에 관한 표결이 이들의 삶까지 대표하지는 않습니다. 대상을 골라
        새 기록을 읽고, 제안된 대변 수정안을 검토해 보세요.
      </p>
      <div className={styles.casePicker} aria-label="대변을 점검할 대상">
        {cases.map((item) => (
          <button
            type="button"
            key={item.id}
            className={selected?.id === item.id ? styles.selected : ""}
            aria-pressed={selected?.id === item.id}
            onClick={() => {
              if (selected?.id !== item.id)
                onChange({ caseId: item.id, revised: false });
            }}
          >
            <CaseIcon id={item.id} />
            <span>
              <strong>{item.name}</strong>
              <small>{item.concern}</small>
            </span>
          </button>
        ))}
      </div>

      {selected ? (
        <div className={styles.caseBody} key={selected.id}>
          <div className={styles.dossier}>
            <article className={styles.draft}>
              <span className={styles.label}>01 / 처음의 대변</span>
              <p className={revised ? styles.struck : ""}>{selected.draft}</p>
              <div className={styles.speaker}>
                <b>누가 무엇으로 말하나</b>
                <span>{selected.speaker}</span>
              </div>
            </article>
            <article className={styles.newRecord}>
              <span className={styles.label}>02 / 새 관측·관계 기록</span>
              <p>{selected.newRecord}</p>
              <small>관계 검토용 가상 사례 · 실제 조사 결과가 아닙니다</small>
            </article>
          </div>
          {revised ? (
            <div
              className={styles.revision}
              ref={revisionRef}
              tabIndex={-1}
              aria-label="수정한 대변과 남은 질문"
            >
              <div className={styles.revisionHeading} role="status">
                <span className={styles.label}>03 / 대변 수정안</span>
                <span>✓ 수정안을 검토했습니다</span>
              </div>
              <p className={styles.revisedText}>{selected.revised}</p>
              <p className={styles.limit}>
                <b>번역의 한계</b>
                {selected.limit}
              </p>
              <div className={styles.question}>
                <span>남는 질문</span>
                <strong>{selected.question}</strong>
              </div>
            </div>
          ) : (
            <div className={styles.action}>
              <p>
                새 기록은 대상의 ‘진짜 목소리’를 완성하지 않습니다.
                <br />
                대변하는 사람의 질문도 바뀌어야 합니다.
              </p>
              <button
                type="button"
                onClick={() => {
                  focusRevision.current = true;
                  onChange({ caseId: selected.id, revised: true });
                }}
              >
                제안된 수정안 검토하기 <span aria-hidden="true">↗</span>
              </button>
            </div>
          )}
          <p className={styles.connection}>{selected.connection}</p>
        </div>
      ) : (
        <div className={styles.empty}>
          <span aria-hidden="true">↗</span>
          <p>
            <strong>위의 네 대상 중 하나를 골라 주세요.</strong>
            <br />
            다수결 뒤에도 남는 관측, 의존 관계와 대표의 한계를 살펴봅니다.
          </p>
        </div>
      )}

      <details className={styles.notes}>
        <summary>강의와의 연결 · 이 활동의 범위</summary>
        <p>
          김지혜 「사물의 의회」 PDF 12–21쪽은 누가 어떤 근거로 대변하며 그
          대변을 어떻게 수정하는지 묻습니다. Simons (2017), PDF 18–20쪽(인쇄
          167–169쪽)은 대변받는 존재의 응답에 따라 질문을 고치는 ‘협상의 기술’을
          설명합니다. 이 패널은 그 질문을 축소한 연습이며, 라투르의 사물의
          의회나 실제 AWG를 재현하지 않습니다.
        </p>
        <p>
          4주차 예술 강의의 보이지 않던 관계를 드러내기, 9주차 개발 논쟁의
          지역별 부담, 11주차 『비행경로』의 여러 장소·세대를 잇는 삶을 함께
          생각하도록 구성했습니다. 수정문도 최종 정답은 아닙니다. 선택과 수정안
          검토 여부만 기록하며 표결·점수에는 반영하지 않습니다.
        </p>
      </details>
    </section>
  );
}
