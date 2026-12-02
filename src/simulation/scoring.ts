import { clamp, TICKS_PER_SECOND } from './physiology.ts';
import type { Band, Mission, Physiology, Run, Score } from './types.ts';

const standardBands = {
  heartRate: [54, 145, 43],
  oxygen: [94, 100, 12],
  temperature: [36.5, 37.75, 1.65],
  glucose: [75, 133, 39],
  hydration: [88, 107, 26],
  energy: [70, 100, 45],
} satisfies Partial<Record<keyof Physiology, Band>>;

const scoredVitals = Object.keys(standardBands) as (keyof typeof standardBands)[];

export function physiologicalStress(state: Physiology, mission: Mission | null) {
  return scoredVitals.reduce((stress, vital) => {
    const [low, high, width] = mission?.bands?.[vital] ?? standardBands[vital];
    const distance = Math.max(low - state[vital], state[vital] - high, 0);
    return Math.max(stress, clamp(distance / width, 0, 1));
  }, 0);
}

export const severelyUnbalanced = (state: Physiology) =>
  state.temperature > 40.2 || state.temperature < 34.3 || state.hydration < 61 || state.oxygen < 87 ||
  state.glucose < 52 || state.glucose > 199 || state.energy < 23 || state.heartRate > 190 || state.bloodPressure < 53;

export function updateObjectives(run: Run, mission: Mission, completed: (label: string) => void) {
  let allComplete = true;
  mission.objectives.forEach((objective, index) => {
    const target = Math.round(objective.seconds * TICKS_PER_SECOND);
    if (run.objectiveTicks[index] < target) {
      const ticks = objective.meets(run) ? run.objectiveTicks[index] + 1 : 0;
      run.objectiveTicks[index] = ticks;
      if (ticks === target) completed(objective.label);
      else allComplete = false;
    }
  });
  return allComplete;
}

export function objectiveProgress(run: Run, mission: Mission | null) {
  return mission?.objectives.map(({ label, seconds }, index) => {
    const progress = clamp(run.objectiveTicks[index] / Math.round(seconds * TICKS_PER_SECOND), 0, 1);
    return { label, progress, complete: progress === 1 };
  }) ?? [];
}

export function missionScore(run: Run, mission: Mission | null): Score {
  if (!mission) return { balance: 0, objectives: 0, understanding: 0, total: 0 };
  const balance = Math.round(60 * (1 - clamp(run.stressIntegral / Math.max(run.ticks, 1), 0, 1)));
  const objectives = Math.round(25 * objectiveProgress(run, mission).filter(objective => objective.complete).length / mission.objectives.length);
  const relevant = mission.systems.filter(system => run.explored.includes(system)).length;
  const understanding = Math.round(15 * relevant / mission.systems.length);
  return { balance, objectives, understanding, total: clamp(balance + objectives + understanding, 0, 100) };
}
