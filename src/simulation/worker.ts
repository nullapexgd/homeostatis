import { missionById } from './scenarios.ts';
import { createSession } from './session.ts';
import type { SessionUpdate, WorkerInput } from './session.ts';

const port = self as unknown as {
  postMessage(update: SessionUpdate): void;
  onmessage: ((event: MessageEvent<WorkerInput>) => void) | null;
};

let session: ReturnType<typeof createSession> | undefined;

port.onmessage = ({ data }) => {
  if (data.type === 'start') {
    session?.dispose();
    const mission = data.missionId === null ? null : missionById.get(data.missionId);
    if (mission === undefined) throw new Error('Unknown mission');
    session = createSession(mission, data.visible, update => port.postMessage(update));
  } else if (data.type === 'command') {
    session?.send(data.command, data.serial);
  } else {
    session?.setVisible(data.visible);
  }
};
