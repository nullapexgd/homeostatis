import type { SystemId } from '../education/curriculum.ts';

export type { SystemId };
export type Action = 'rest' | 'exercise' | 'drink' | 'eat' | 'shade' | 'warm' | 'breathe' | 'walk';
export type Speed = 1 | 2 | 4;

export interface Physiology {
  heartRate: number;
  respiratoryRate: number;
  oxygen: number;
  temperature: number;
  glucose: number;
  hydration: number;
  energy: number;
  fatigue: number;
  bloodVolume: number;
  cardiacOutput: number;
  bloodPressure: number;
  carbonDioxide: number;
  demand: number;
  immunity: number;
  hormones: number;
  electrolytes: number;
  sweat: number;
  skinFlow: number;
  shivering: number;
  jointLoad: number;
}

export interface Environment {
  ambient: number;
  activity: number;
  infection: number;
  stress: number;
}

export interface Run {
  ticks: number;
  state: Physiology;
  environment: Environment;
  water: number;
  food: number;
  breathTime: number;
  actionTicks: Partial<Record<Action, number>>;
  explored: SystemId[];
  movingTicks: number;
  peakGlucose: number;
  immunePeak: number;
  objectiveTicks: number[];
  stressIntegral: number;
  severeTicks: number;
}

export interface Objective {
  label: string;
  seconds: number;
  meets: (run: Run) => boolean;
}

export type Band = readonly [minimum: number, maximum: number, penaltyWidth: number];

export interface Mission {
  id: string;
  title: string;
  situation: string;
  goal: string;
  hint: string;
  systems: SystemId[];
  actions: Action[];
  duration: number;
  debrief: string;
  objectives: Objective[];
  start?: { state?: Partial<Physiology>; environment?: Partial<Environment>; food?: number };
  bands?: Partial<Record<keyof Physiology, Band>>;
}

export interface TimedText {
  time: number;
  text: string;
}

export interface Decision extends TimedText {
  action: Action;
}

export interface HistoryPoint {
  time: number;
  state: Physiology;
}

export type Outcome = 'running' | 'success' | 'failure';
export type Status = 'Stable' | 'Caution' | 'Critical';

export interface Score {
  balance: number;
  objectives: number;
  understanding: number;
  total: number;
}

export interface SimulationSnapshot {
  state: Physiology;
  environment: Environment;
  time: number;
  paused: boolean;
  speed: Speed;
  outcome: Outcome;
  status: Status;
  explanation: string;
  score: Score;
  objectives: { label: string; complete: boolean; progress: number }[];
  history: HistoryPoint[];
  events: TimedText[];
  explored: SystemId[];
  decisions: Decision[];
  failureReason: string | null;
  updatesPerSecond: number;
}

export type SimulationCommand =
  | { type: 'action'; action: Action }
  | { type: 'pause'; paused: boolean }
  | { type: 'speed'; speed: Speed }
  | { type: 'reset' }
  | { type: 'explore'; system: SystemId }
  | { type: 'environment'; patch: Partial<Pick<Environment, 'ambient' | 'activity' | 'infection'>> };
