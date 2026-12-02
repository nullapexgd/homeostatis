import { advancePhysiology, clamp, createRun, TICKS_PER_SECOND } from './physiology.ts';
import { actions } from './scenarios.ts';
import { missionScore, objectiveProgress, physiologicalStress, severelyUnbalanced, updateObjectives } from './scoring.ts';
import type {
  Action, Decision, Environment, HistoryPoint, Mission, Outcome, Run, SimulationCommand, SimulationSnapshot,
  Speed, Status, TimedText,
} from './types.ts';

const HISTORY_SIZE = 120;
const EVENT_COUNT = 30;
const STEP_MS = 1000 / TICKS_PER_SECOND;

function append<T>(list: T[], item: T, bound: number) {
  list.push(item);
  if (list.length > bound) list.shift();
}

function bodyUpdate(run: Run) {
  const { state, environment, immunePeak } = run;
  if (state.temperature > 37.75 && state.sweat > 0.2) {
    return state.hydration < 83
      ? 'Your water supply is low. You cannot sweat as much, so it is harder to cool off.'
      : 'Your brain senses heat. More blood moves near your skin, and sweat helps cool you as it dries.';
  }
  if (state.shivering > 0.2) return 'Your muscles shiver to make heat. Less blood flows near the skin so you lose less heat.';
  if (state.immunity > 0.3) {
    return state.immunity < immunePeak - 0.12
      ? 'The immune response is easing as the pretend infection fades. Your body can use more energy elsewhere.'
      : 'Your immune system is working harder. It uses extra energy, and your body may get warmer.';
  }
  if (environment.activity > 0.25) return 'Your muscles need more oxygen. Your heart beats faster and you breathe more to keep up.';
  if (run.food > 1 || state.glucose > 104) return 'Sugar from food reaches your blood over time. Insulin helps move some into cells.';
  if (state.hydration < 89) return 'Your kidneys are saving water. With less water in your blood, your heart may work harder.';
  if (environment.stress > 0.18) return 'Your brain and hormones are sending a stress signal. Your heart and breathing may speed up.';
  if (state.heartRate > 83 || state.fatigue > 16) return 'At rest your muscles need less oxygen. Your heart can slow, and your muscles begin to recover.';
  return 'Your heart, lungs, and other systems are keeping conditions steady.';
}

export interface Checkpoint {
  run: Run;
  paused: boolean;
  speed: Speed;
  outcome: Outcome;
  remainder: number;
  history: HistoryPoint[];
  events: TimedText[];
  decisions: Decision[];
  explanation: string;
  failureReason: string | null;
}

function newCheckpoint(mission: Mission | null): Checkpoint {
  const run = createRun(mission);
  return {
    run,
    paused: true,
    speed: 1,
    outcome: 'running',
    remainder: 0,
    history: [{ time: 0, state: run.state }],
    events: [{ time: 0, text: mission?.situation ?? 'The body is at rest. Change one thing and watch how it responds.' }],
    decisions: [],
    explanation: bodyUpdate(run),
    failureReason: null,
  };
}

export function createRuntime(mission: Mission | null, checkpoint?: Checkpoint) {
  let current = checkpoint ?? newCheckpoint(mission);
  const time = () => current.run.ticks / TICKS_PER_SECOND;
  const log = (message: string) => append(current.events, { time: time(), text: message }, EVENT_COUNT);
  const finish = (outcome: 'success' | 'failure', failureReason: string | null) => {
    current.outcome = outcome;
    current.paused = true;
    current.remainder = 0;
    current.failureReason = failureReason;
    log(failureReason ?? 'Mission complete. Take a look at what changed.');
  };

  function advanceBy(wallMilliseconds: number) {
    if (current.paused || !Number.isFinite(wallMilliseconds) || wallMilliseconds <= 0) return;
    current.remainder += Math.min(wallMilliseconds, 600_000) * current.speed;
    while (current.remainder >= STEP_MS) {
      current.remainder -= STEP_MS;
      const { run } = current;
      advancePhysiology(run);
      run.stressIntegral += physiologicalStress(run.state, mission);
      run.severeTicks = severelyUnbalanced(run.state) ? run.severeTicks + 1 : 0;
      if (run.ticks % TICKS_PER_SECOND === 0) {
        append(current.history, { time: time(), state: run.state }, HISTORY_SIZE);
        const explanation = bodyUpdate(run);
        if (explanation !== current.explanation) {
          current.explanation = explanation;
          log(explanation);
        }
      }
      if (!mission) continue;
      const allComplete = updateObjectives(run, mission, label => log(`Goal reached. ${label}.`));
      if (run.severeTicks >= 8 * TICKS_PER_SECOND) {
        finish('failure', 'Your body stayed in the critical zone for eight seconds. Try again and make a change earlier.');
      } else if (time() >= mission.duration) {
        if (allComplete) finish('success', null);
        else finish('failure', 'Time is up. Check your goals and try another plan.');
      }
    }
  }

  function takeAction(action: Action) {
    if (mission && !mission.actions.includes(action)) return;
    const { run } = current;
    if ((action === 'drink' || action === 'eat') && run.ticks - (run.actionTicks[action] ?? -100) < 80) {
      log(action === 'drink' ? 'Water is still moving out of your gut. Give it a few seconds.' : 'Your gut is still breaking down the snack. Give it a few seconds.');
      return;
    }
    switch (action) {
      case 'rest': run.environment = { ...run.environment, activity: 0 }; break;
      case 'walk': run.environment = { ...run.environment, activity: 0.38 }; break;
      case 'exercise': run.environment = { ...run.environment, activity: 0.82 }; break;
      case 'shade': run.environment = { ...run.environment, ambient: Math.min(25, run.environment.ambient) }; break;
      case 'warm': run.environment = { ...run.environment, ambient: Math.max(23, run.environment.ambient) }; break;
      case 'drink': run.water = Math.min(25, run.water + 13); break;
      case 'eat': run.food = Math.min(36, run.food + 18); break;
      case 'breathe': run.breathTime = 17; break;
    }
    run.actionTicks[action] = run.ticks;
    const { label, explanation } = actions[action];
    log(explanation);
    append(current.decisions, { time: time(), action, text: label }, 30);
  }

  function controls(patch: Partial<Pick<Environment, 'ambient' | 'activity' | 'infection'>>) {
    const { run } = current;
    if (mission) return;
    const environment = { ...run.environment };
    if (patch.ambient !== undefined && Number.isFinite(patch.ambient)) {
      environment.ambient = clamp(patch.ambient, -10, 45);
      if (environment.ambient !== run.environment.ambient) log('The air temperature changed. Watch how your skin and muscles respond.');
    }
    if (patch.activity !== undefined && Number.isFinite(patch.activity)) {
      environment.activity = clamp(patch.activity, 0, 1);
      if (environment.activity !== run.environment.activity) log('The activity level changed. Compare how fast your heart and lungs work.');
    }
    if (patch.infection !== undefined && Number.isFinite(patch.infection)) {
      environment.infection = clamp(patch.infection, 0, 1);
      if (environment.infection !== run.environment.infection) log('The pretend infection challenge changed. Watch the immune response over time.');
    }
    run.environment = environment;
  }

  function send(command: SimulationCommand) {
    if (command.type === 'reset') {
      current = newCheckpoint(mission);
      return;
    }
    if (current.outcome !== 'running') return;
    switch (command.type) {
      case 'action': takeAction(command.action); break;
      case 'pause': current.paused = command.paused; break;
      case 'speed': current.speed = command.speed; break;
      case 'explore':
        if (!current.run.explored.includes(command.system)) current.run.explored.push(command.system);
        break;
      case 'environment': controls(command.patch); break;
    }
  }

  function snapshot(): SimulationSnapshot {
    const { run, paused, speed, outcome, explanation, failureReason } = current;
    const stress = physiologicalStress(run.state, mission);
    const status: Status = severelyUnbalanced(run.state) ? 'Critical' : stress > 0.05 ? 'Caution' : 'Stable';
    return {
      state: run.state,
      environment: run.environment,
      time: time(),
      paused, speed, outcome, status, explanation,
      score: missionScore(run, mission),
      objectives: objectiveProgress(run, mission),
      history: current.history.slice(),
      events: current.events.slice(),
      explored: run.explored.slice(),
      decisions: current.decisions.slice(),
      failureReason,
      updatesPerSecond: paused ? 0 : TICKS_PER_SECOND * speed,
    };
  }

  return { snapshot, advanceBy, send, checkpoint: () => current };
}

export type Runtime = ReturnType<typeof createRuntime>;

/** The browser clock discards interruptions instead of fast-forwarding the body. */
export function createClock(runtime: Runtime) {
  let last = 0;
  let suspended = true;
  return {
    suspend(value: boolean, now: number) {
      suspended = value;
      last = now;
    },
    tick(now: number) {
      const elapsed = now - last;
      last = now;
      if (!suspended && elapsed > 0 && elapsed <= 500) runtime.advanceBy(elapsed);
    },
  };
}
