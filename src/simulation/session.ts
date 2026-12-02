import { createClock, createRuntime } from './runtime.ts';
import type { Checkpoint } from './runtime.ts';
import type { Mission, SimulationCommand, SimulationSnapshot } from './types.ts';

export interface SessionUpdate {
  snapshot: SimulationSnapshot;
  checkpoint: Checkpoint;
  serial: number;
}

export type WorkerInput =
  | { type: 'start'; missionId: string | null; visible: boolean }
  | { type: 'command'; command: SimulationCommand; serial: number }
  | { type: 'visibility'; visible: boolean };

export function createSession(
  mission: Mission | null,
  visible: boolean,
  publish: (update: SessionUpdate) => void,
  restored?: Pick<SessionUpdate, 'checkpoint' | 'serial'>,
) {
  const runtime = createRuntime(mission, restored?.checkpoint);
  const clock = createClock(runtime);
  const now = () => Math.round(performance.now());
  let serial = restored?.serial ?? 0;
  let lastTime = runtime.snapshot().time;
  let timer: ReturnType<typeof setInterval> | undefined;

  const emit = () => {
    const snapshot = runtime.snapshot();
    lastTime = snapshot.time;
    publish({ snapshot, checkpoint: runtime.checkpoint(), serial });
  };

  const syncTimer = () => {
    const checkpoint = runtime.checkpoint();
    const active = visible && !checkpoint.paused;
    if (active === (timer !== undefined)) return;
    clock.suspend(!active, now());
    if (timer !== undefined) {
      clearInterval(timer);
      timer = undefined;
    } else {
      timer = setInterval(() => {
        clock.tick(now());
        if (runtime.checkpoint().run.ticks / 10 !== lastTime) emit();
        syncTimer();
      }, 100);
    }
  };

  emit();
  syncTimer();

  return {
    send(command: SimulationCommand, sequence: number) {
      clock.tick(now());
      serial = sequence;
      runtime.send(command);
      syncTimer();
      emit();
    },
    setVisible(value: boolean) {
      visible = value;
      syncTimer();
    },
    dispose() {
      clearInterval(timer);
    },
  };
}
