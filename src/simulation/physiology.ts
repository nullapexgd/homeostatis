import type { Environment, Mission, Physiology, Run } from './types.ts';

export const STEP_SECONDS = 0.1;
export const TICKS_PER_SECOND = 10;

export const defaultEnvironment: Environment = { ambient: 23, activity: 0, infection: 0, stress: 0 };

export const baseline: Physiology = {
  heartRate: 72,
  respiratoryRate: 14,
  oxygen: 98,
  temperature: 37,
  glucose: 92,
  hydration: 100,
  energy: 100,
  fatigue: 0,
  bloodVolume: 100,
  cardiacOutput: 5.04,
  bloodPressure: 92,
  carbonDioxide: 100,
  demand: 1,
  immunity: 0,
  hormones: 0,
  electrolytes: 100,
  sweat: 0,
  skinFlow: 0.42,
  shivering: 0,
  jointLoad: 0,
};

export const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));
const above = (value: number) => Math.max(0, value);
const unit = (value: number) => clamp(value, 0, 1);
const ease = (value: number, target: number, seconds: number) => value + (target - value) * STEP_SECONDS / seconds;
const integrate = (value: number, perSecond: number) => value + perSecond * STEP_SECONDS;

export function createRun(mission: Mission | null): Run {
  const state = { ...baseline, ...mission?.start?.state };
  return {
    ticks: 0,
    state,
    environment: { ...defaultEnvironment, ...mission?.start?.environment },
    water: 0,
    food: mission?.start?.food ?? 0,
    breathTime: 0,
    actionTicks: {},
    explored: [],
    movingTicks: 0,
    peakGlucose: state.glucose,
    immunePeak: state.immunity,
    objectiveTicks: mission?.objectives.map(() => 0) ?? [],
    stressIntegral: 0,
    severeTicks: 0,
  };
}

export function advancePhysiology(run: Run) {
  const { ambient, activity, infection, stress } = run.environment;
  const body = run.state;

  // Each feedback controller reads the previous step so the update order cannot change causality.
  const immunity = unit(ease(body.immunity, unit(infection * 1.28), 8));
  const recovery = (0.012 + body.immunity * 0.024) * (0.68 + body.energy * 0.0032) * (1 - activity * 0.25);
  const nextInfection = unit(integrate(infection, -infection * recovery));
  const nextStress = unit(integrate(stress, -stress * (run.breathTime > 0 ? 0.145 : 0.022)));
  const heatError = body.temperature - (37 + body.immunity * 0.9);
  const fluidForSweat = clamp((body.hydration - 58) / 36, 0.18, 1);
  const sweat = unit(ease(body.sweat, unit(above(heatError - 0.12) * 0.93 + above(ambient - 30) * 0.02) * fluidForSweat, 3));
  const skinFlow = unit(ease(body.skinFlow, clamp(0.42 + heatError * 0.61, 0.08, 0.96), 2.4));
  const shivering = unit(ease(body.shivering, unit(above(-heatError - 0.12) * 1.14), 2.7));
  const heatFlow = (ambient - 23) * 0.004 + activity * 0.088 + body.shivering * 0.071 + body.immunity * 0.015
    - body.sweat * 0.13 - (body.skinFlow - 0.42) * 0.047 - heatError * 0.053;

  const waterAbsorption = run.water / 7;
  const kidneyLoss = 0.013 * clamp((body.hydration - 62) / 38, 0.22, 1) + above(body.hydration - 100) * 0.16;
  const waterLoss = kidneyLoss + body.sweat * 0.33 + activity * 0.049;
  const hydration = clamp(integrate(body.hydration, waterAbsorption - waterLoss), 40, 124);
  const bloodVolume = clamp(ease(body.bloodVolume, 100 + (body.hydration - 100) * 0.78, 5), 53, 122);

  const demand = clamp(ease(body.demand, 1 + activity * 3 + body.shivering * 0.62 + body.immunity * 0.54 + stress * 0.25, 2), 1, 6);
  const work = body.demand - 1;
  const carbonDioxide = clamp(ease(body.carbonDioxide, 100 + work * 15 - (body.respiratoryRate - 14) * 1.25, 2.4), 75, 160);
  const respiratoryTarget = 14 + work * 6 + above(body.carbonDioxide - 100) * 0.24 + stress * 4;
  const respiratoryRate = clamp(ease(body.respiratoryRate, respiratoryTarget, 3), 8, 48);
  const oxygen = clamp(ease(body.oxygen, 98 - above(work * 3.1 - (body.respiratoryRate - 14) * 0.45) * 0.8 - infection * 0.55, 2), 70, 100);
  const heartTarget = 72 + work * 21 + above(92 - body.hydration) * 1.3 + above(body.temperature - 37) * 7
    + stress * 26 + above(92 - body.bloodPressure) * 0.34;
  const heartRate = clamp(ease(body.heartRate, heartTarget, 3.1), 45, 205);
  const strokeVolume = (0.07 + activity * 0.025) * body.bloodVolume / 100;
  const cardiacOutput = clamp(ease(body.cardiacOutput, body.heartRate * strokeVolume, 2), 2, 22);
  const pressureTarget = 92 + (body.cardiacOutput - 5.04) * 3.6 + stress * 7
    - (body.skinFlow - 0.42) * 12 - (100 - body.bloodVolume) * 0.36;
  const bloodPressure = clamp(ease(body.bloodPressure, pressureTarget, 3), 43, 148);

  const digestion = run.food / 12 * (1 - activity * 0.38);
  const insulin = above(body.glucose - 97) * 0.077;
  const storedSugar = above(92 - body.glucose) * 0.11;
  const glucose = clamp(integrate(body.glucose, digestion * 3.28 + storedSugar - insulin - work * 0.24), 45, 235);
  const oxygenDelivery = body.oxygen / 98 * body.cardiacOutput / 5.04;
  const energyGap = above(body.demand - oxygenDelivery * 1.47);
  const energyBalance = (100 - body.energy) * 0.015 + digestion * 0.6 - activity * 0.52 - body.immunity * 0.24 - body.shivering * 0.26;
  const fatigueRate = activity * 0.70 + energyGap * 0.33 + body.immunity * 0.17 - (1 - activity) * body.fatigue * 0.028;
  const jointTarget = activity * (0.60 + body.fatigue / 150);

  run.water = above(integrate(run.water, -waterAbsorption));
  run.food = above(integrate(run.food, -digestion));
  run.breathTime = above(integrate(run.breathTime, -1));
  run.environment = { ...run.environment, infection: nextInfection, stress: nextStress };
  run.state = {
    heartRate, respiratoryRate, oxygen, glucose, hydration, bloodVolume, cardiacOutput, bloodPressure, carbonDioxide,
    demand, immunity, sweat, skinFlow, shivering,
    temperature: clamp(integrate(body.temperature, heatFlow), 32, 42),
    energy: clamp(integrate(body.energy, energyBalance), 0, 100),
    fatigue: clamp(integrate(body.fatigue, fatigueRate), 0, 100),
    hormones: clamp(ease(body.hormones, above(body.glucose - 92) * 1.6 + stress * 30 + above(95 - body.hydration) * 0.55, 3.5), 0, 100),
    electrolytes: clamp(ease(body.electrolytes, 100 + (100 - body.hydration) * 0.57 - body.sweat * 3, 10), 73, 132),
    jointLoad: unit(ease(body.jointLoad, jointTarget, 4)),
  };
  run.ticks++;
  if (activity >= 0.25) run.movingTicks++;
  run.peakGlucose = Math.max(run.peakGlucose, glucose);
  run.immunePeak = Math.max(run.immunePeak, immunity);
}
