import { useCallback, useEffect, useRef, useState } from 'react';
import { createRuntime } from './runtime.ts';
import { missionById } from './scenarios.ts';
import { createSession } from './session.ts';
import type { SessionUpdate, WorkerInput } from './session.ts';
import type { Mission, SimulationCommand } from './types.ts';

export function useSimulation(mission: Mission | null) {
  const [snapshot, setSnapshot] = useState(() => createRuntime(mission).snapshot());
  const controller = useRef<((command: SimulationCommand) => void) | null>(null);
  const send = useCallback((command: SimulationCommand) => controller.current?.(command), []);

  useEffect(() => {
    setSnapshot(createRuntime(mission).snapshot());
    let worker: Worker | undefined;
    let fallback: ReturnType<typeof createSession> | undefined;
    let startup: ReturnType<typeof setTimeout> | undefined;
    let serial = 0;
    let acknowledged: SessionUpdate | undefined;
    let pending: Extract<WorkerInput, { type: 'command' }>[] = [];

    const onUpdate = (update: SessionUpdate) => {
      acknowledged = update;
      pending = pending.filter(message => message.serial > update.serial);
      clearTimeout(startup);
      setSnapshot(update.snapshot);
    };

    const useFallback = () => {
      if (fallback) return;
      worker?.terminate();
      worker = undefined;
      const unacknowledged = pending;
      fallback = createSession(mission, !document.hidden, onUpdate, acknowledged);
      unacknowledged.forEach(({ command, serial: sequence }) => fallback?.send(command, sequence));
    };

    const callWorker = (message: WorkerInput) => worker?.postMessage(message);

    if (typeof Worker === 'function' && (!mission || missionById.get(mission.id) === mission)) {
      try {
        worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
        worker.onmessage = (event: MessageEvent<SessionUpdate>) => onUpdate(event.data);
        worker.onerror = event => {
          event.preventDefault();
          useFallback();
        };
        worker.onmessageerror = useFallback;
        startup = setTimeout(useFallback, 3000);
        callWorker({ type: 'start', missionId: mission?.id ?? null, visible: !document.hidden });
      } catch {
        useFallback();
      }
    } else {
      useFallback();
    }

    controller.current = command => {
      const sequence = ++serial;
      if (fallback) fallback.send(command, sequence);
      else {
        const message = { type: 'command', command, serial: sequence } as const;
        pending.push(message);
        callWorker(message);
      }
    };

    const handleVisibility = () => {
      const visible = !document.hidden;
      if (fallback) fallback.setVisible(visible);
      else callWorker({ type: 'visibility', visible });
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      controller.current = null;
      document.removeEventListener('visibilitychange', handleVisibility);
      clearTimeout(startup);
      worker?.terminate();
      fallback?.dispose();
    };
  }, [mission]);

  return { snapshot, send };
}
