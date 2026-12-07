export type Faction = "ratify" | "defer";
export type PlayMode = "campaign" | "demo";
export type MiniKind = "core" | "timeline" | "audit";
export type ResponseStance = "challenge" | "qualify" | "concede";
export type EvidenceId = "fallout" | "ash" | "plastic" | "history" | "acceleration" | "inequality";
export type Source = { title: string; url: string; author: string; year: string };
export type Evidence = { id: EvidenceId; name: string; short: string; fact: string; limit: string; source: number; symbol: string; color: string };
export type Juror = { id: string; name: string; role: string; concern: string; color: string; portrait: number };
export type Challenge = {
  id: string; round: number; speaker: string; claim: string; question: string;
  target: number; stance: ResponseStance; required: EvidenceId[]; optional?: EvidenceId[];
  explanation: string; limitation: string; opponentUse: string;
};
export type MiniResult = { kind: MiniKind; score: number; maxScore: number; evidence: EvidenceId[]; detail: string };
export type AnswerRecord = { challengeId: string; stance: ResponseStance; evidence: EvidenceId[]; correct: boolean; explanation: string; target: number };
export type CampaignState = {
  version: 1; faction: Faction; mode: PlayMode; seed: number; round: number;
  evidence: Partial<Record<EvidenceId, number>>; jurors: number[];
  research: MiniResult[]; answers: AnswerRecord[]; reviewTokens: number;
  completed: boolean; automated: boolean;
};
export type MiniProps = {
  kind: MiniKind; round: number; seed: number; seconds: number; paused: boolean;
  automatic: boolean; faction: Faction; onComplete: (result: MiniResult) => void;
  onSound?: (kind: "good" | "bad" | "tick") => void;
};
