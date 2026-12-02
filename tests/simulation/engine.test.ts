import assert from 'node:assert/strict';
import { test } from 'node:test';
import { actions, demo, missions, tutorial } from '../../src/simulation/scenarios.ts';
import { createClock, createRuntime } from '../../src/simulation/runtime.ts';
import type { Action } from '../../src/simulation/types.ts';

function sandbox() {
  const runtime = createRuntime(null);
  runtime.send({ type: 'pause', paused: false });
  return runtime;
}

test('baseline stays stable and fixed steps do not depend on frame timing', () => {
  const regular = sandbox();
  const uneven = sandbox();
  for (let index = 0; index < 120; index++) {
    regular.advanceBy(500);
    uneven.advanceBy(13);
    uneven.advanceBy(37);
    uneven.advanceBy(450);
  }
  assert.deepEqual(regular.snapshot(), uneven.snapshot());
  const { time, state, status } = regular.snapshot();
  assert.equal(time, 60);
  assert.equal(status, 'Stable');
  assert.ok(Math.abs(state.temperature - 37) < 0.01);
  assert.ok(Math.abs(state.heartRate - 72) < 1);
  assert.ok(Math.abs(state.oxygen - 98) < 0.1);
});

test('exercise couples demand, heart, respiration, heat and fatigue, then reverses with rest', () => {
  const run = sandbox();
  const resting = run.snapshot().state;
  run.send({ type: 'action', action: 'exercise' });
  run.advanceBy(25_000);
  const active = run.snapshot().state;
  for (const key of ['demand', 'heartRate', 'respiratoryRate', 'cardiacOutput', 'carbonDioxide', 'temperature', 'fatigue', 'jointLoad'] as const) {
    assert.ok(active[key] > resting[key], key);
  }
  assert.ok(active.energy < resting.energy);
  run.send({ type: 'action', action: 'rest' });
  run.advanceBy(30_000);
  const recovered = run.snapshot().state;
  assert.ok(recovered.heartRate < active.heartRate);
  assert.ok(recovered.fatigue < active.fatigue);
  assert.ok(recovered.jointLoad < active.jointLoad);
});

test('the skin responds in heat, muscles shiver in cold, and water supports circulation', () => {
  const hot = sandbox();
  hot.send({ type: 'environment', patch: { ambient: 42, activity: 0.8 } });
  hot.advanceBy(60_000);
  const stressed = hot.snapshot().state;
  assert.ok(stressed.temperature > 37.6);
  assert.ok(stressed.sweat > 0.5);
  assert.ok(stressed.skinFlow > 0.6);
  assert.ok(stressed.hydration < 85);
  hot.send({ type: 'action', action: 'drink' });
  hot.send({ type: 'action', action: 'shade' });
  hot.send({ type: 'action', action: 'rest' });
  hot.advanceBy(25_000);
  const cooling = hot.snapshot().state;
  assert.ok(cooling.temperature < stressed.temperature);
  assert.ok(cooling.hydration > stressed.hydration);
  assert.ok(cooling.bloodVolume > stressed.bloodVolume);

  const cold = sandbox();
  cold.send({ type: 'environment', patch: { ambient: -5 } });
  cold.advanceBy(18_000);
  const chilling = cold.snapshot().state;
  assert.ok(chilling.temperature < 36.7);
  assert.ok(chilling.shivering > 0.15);
  assert.ok(chilling.skinFlow < 0.3);
  cold.send({ type: 'action', action: 'warm' });
  cold.advanceBy(25_000);
  assert.ok(cold.snapshot().state.temperature > chilling.temperature);
  assert.ok(cold.snapshot().state.shivering < chilling.shivering);
});

test('food changes glucose gradually and hormone feedback returns it toward baseline', () => {
  const run = sandbox();
  run.send({ type: 'action', action: 'eat' });
  assert.equal(run.snapshot().state.glucose, 92);
  run.advanceBy(12_000);
  const digesting = run.snapshot().state;
  assert.ok(digesting.glucose > 110);
  assert.ok(digesting.hormones > 12);
  run.advanceBy(80_000);
  assert.ok(run.snapshot().state.glucose < digesting.glucose);
});

test('a generic infection raises immune activity and temperature before clearing', () => {
  const run = sandbox();
  run.send({ type: 'environment', patch: { infection: 1 } });
  run.advanceBy(24_000);
  const response = run.snapshot().state;
  assert.ok(response.immunity > 0.5);
  assert.ok(response.temperature > 37.2);
  assert.ok(response.energy < 100);
  run.advanceBy(100_000);
  assert.ok(run.snapshot().state.immunity < response.immunity);
});

test('pause, speed, background gaps, and reset maintain clock continuity', () => {
  const run = createRuntime(null);
  run.advanceBy(5_000);
  assert.equal(run.snapshot().time, 0);
  run.send({ type: 'speed', speed: 4 });
  run.send({ type: 'pause', paused: false });
  run.advanceBy(55);
  assert.equal(run.snapshot().time, 0.2);
  run.send({ type: 'pause', paused: true });
  run.advanceBy(20_000);
  run.send({ type: 'pause', paused: false });
  run.advanceBy(20);
  assert.equal(run.snapshot().time, 0.3);
  run.send({ type: 'reset' });
  assert.deepEqual(run.snapshot(), createRuntime(null).snapshot());
});

test('invalid and extreme sandbox inputs stay bounded across long combinations', () => {
  const run = sandbox();
  run.send({ type: 'environment', patch: { ambient: NaN, activity: Infinity, infection: -999 } });
  assert.equal(run.snapshot().environment.ambient, 23);
  for (const ambient of [-1000, 85, 42, -5, 23]) {
    run.send({ type: 'environment', patch: { ambient, activity: 1, infection: 1 } });
    for (const action of ['eat', 'drink'] as const) {
      for (let count = 0; count < 30; count++) run.send({ type: 'action', action });
    }
    run.advanceBy(250_000);
    const snapshot = run.snapshot();
    assert.ok(Object.values(snapshot.state).every(value => Number.isFinite(value) && value >= 0 && value <= 300));
    assert.ok(snapshot.history.length <= 120);
    assert.ok(snapshot.events.length <= 30);
  }
});

test('campaign missions cover all ten systems and each has a winning strategy', () => {
  assert.equal(new Set(missions.flatMap(mission => mission.systems)).size, 10);
  const strategies: Array<Array<[number, Action]>> = [
    [],
    [[0, 'exercise'], [24, 'rest']],
    [[0, 'shade'], [0, 'rest'], [0, 'drink']],
    [[0, 'warm']],
    [[0, 'eat']],
    [[0, 'drink'], [11, 'drink'], [22, 'drink']],
    [[0, 'rest'], [0, 'drink']],
    [[0, 'rest'], [0, 'drink']],
    [[0, 'breathe'], [0, 'rest']],
    [[0, 'rest'], [0, 'shade'], [0, 'drink'], [0, 'eat'], [16, 'drink']],
  ];
  for (const [index, mission] of missions.entries()) {
    const run = createRuntime(mission);
    run.send({ type: 'pause', paused: false });
    mission.systems.forEach(system => run.send({ type: 'explore', system }));
    let previousTime = 0;
    for (const [time, action] of strategies[index]) {
      assert.ok(mission.actions.includes(action), actions[action].label);
      run.advanceBy((time - previousTime) * 1000);
      run.send({ type: 'action', action });
      previousTime = time;
    }
    run.advanceBy((mission.duration - previousTime) * 1000);
    const snapshot = run.snapshot();
    assert.equal(snapshot.outcome, 'success', JSON.stringify({ id: mission.id, objectives: snapshot.objectives, state: snapshot.state }));
    assert.equal(snapshot.score.objectives, 25);
    assert.equal(snapshot.score.understanding, 15);
    assert.ok(snapshot.score.total > 75 && snapshot.score.total <= 100, mission.title);
  }
});

test('scoring clamps to 100, counts a link once, and permits retry after failure', () => {
  const normalDay = createRuntime(missions[0]);
  normalDay.send({ type: 'explore', system: 'circulatory' });
  const score = normalDay.snapshot().score.understanding;
  normalDay.send({ type: 'explore', system: 'circulatory' });
  normalDay.send({ type: 'explore', system: 'immune' });
  assert.equal(normalDay.snapshot().score.understanding, score);
  normalDay.send({ type: 'explore', system: 'nervous' });
  normalDay.send({ type: 'pause', paused: false });
  normalDay.advanceBy(60_000);
  assert.equal(normalDay.snapshot().score.total, 100);

  const run = createRuntime(missions[2]);
  run.send({ type: 'pause', paused: false });
  run.advanceBy(60_000);
  assert.equal(run.snapshot().outcome, 'failure');
  run.send({ type: 'reset' });
  assert.equal(run.snapshot().outcome, 'running');
  assert.equal(run.snapshot().time, 0);
});

test('clock freezes while hidden and drops long scheduling gaps', () => {
  const run = sandbox();
  const clock = createClock(run);
  clock.suspend(false, 100);
  clock.tick(200);
  clock.suspend(true, 220);
  clock.tick(50_000);
  clock.suspend(false, 51_000);
  clock.tick(51_100);
  clock.tick(54_000);
  clock.tick(54_100);
  assert.equal(run.snapshot().time, 0.3);
});

test('a structured-cloned checkpoint preserves partial objectives, history and clock remainder', () => {
  const mission = missions[1];
  const original = createRuntime(mission);
  original.send({ type: 'pause', paused: false });
  original.send({ type: 'action', action: 'exercise' });
  original.advanceBy(14_050);
  const restored = createRuntime(mission, structuredClone(original.checkpoint()));
  for (const run of [original, restored]) {
    run.advanceBy(10_050);
    run.send({ type: 'action', action: 'rest' });
    run.advanceBy(36_000);
  }
  assert.deepEqual(restored.snapshot(), original.snapshot());
});

test('teacher demo and guided tutorial can both succeed within their stated length', () => {
  const hot = createRuntime(demo);
  for (const action of ['shade', 'rest', 'drink'] as const) hot.send({ type: 'action', action });
  hot.send({ type: 'pause', paused: false });
  hot.advanceBy(demo.duration * 1000);
  assert.equal(hot.snapshot().outcome, 'success');

  const guide = createRuntime(tutorial);
  guide.send({ type: 'pause', paused: false });
  guide.send({ type: 'action', action: 'walk' });
  guide.advanceBy(7_000);
  guide.send({ type: 'action', action: 'rest' });
  guide.advanceBy((tutorial.duration - 7) * 1000);
  assert.equal(guide.snapshot().outcome, 'success');
});

test('severe strain needs eight continuous seconds to stop a mission', () => {
  const run = createRuntime({
    ...missions[0],
    start: { state: { energy: 0 }, environment: { activity: 1 } },
  });
  assert.equal(run.snapshot().status, 'Critical');
  run.send({ type: 'pause', paused: false });
  run.advanceBy(7999);
  assert.equal(run.snapshot().outcome, 'running');
  run.advanceBy(1);
  assert.equal(run.snapshot().outcome, 'failure');
  assert.match(run.snapshot().failureReason ?? '', /eight seconds/);
});

test('a critical reading at the deadline is allowed when goals are complete and strain was brief', () => {
  const run = createRuntime({
    ...missions[0],
    duration: 1,
    start: { state: { temperature: 41 } },
    objectives: [{ label: 'Read the condition', seconds: 0.1, meets: () => true }],
  });
  run.send({ type: 'pause', paused: false });
  run.advanceBy(1_000);
  assert.equal(run.snapshot().status, 'Critical');
  assert.equal(run.snapshot().outcome, 'success');
});
