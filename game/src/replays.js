// Replays use the same command and fixed-step flight input as the browser.
import { act, createRun, tick } from './world.js';

export function command(run, action, value) {
  if (!act(run, action, value)) throw new Error('Rejected: ' + action + ' ' + (value ?? '') + ' at ' + run.at + '/' + run.sol);
}

export function jump(run, to, { breakSeal = false, clean = false } = {}) {
  if (run.view !== 'chart') command(run, 'chart');
  command(run, 'plot', to);
  command(run, 'jump', breakSeal ? 'break' : undefined);
  while (run.flight) tick(run, 1 / 60, clean && run.flight.drift > 0);
}

export function inspect(run, id) {
  command(run, 'site', id);
  command(run, 'scan');
}

export function chartDecision() {
  const run = createRun();
  command(run, 'launch');
  jump(run, 'carrow');
  inspect(run, 'cairn');
  command(run, 'work', 'work');
  command(run, 'chart');
  command(run, 'plot', 'quiet');
  return run;
}

export function safeReturn() {
  const run = chartDecision();
  jump(run, 'home', { clean: true });
  command(run, 'bank');
  return run;
}

export function gardenArrival() {
  const run = chartDecision();
  jump(run, 'quiet', { breakSeal: true });
  inspect(run, 'vesk');
  tick(run, 1.19);
  return run;
}

export function discoveryRescue() {
  const run = gardenArrival();
  command(run, 'log');
  command(run, 'jettison', 'ore');
  command(run, 'system');
  command(run, 'work', 'work');
  inspect(run, 'aureole');
  command(run, 'work', 'work');
  jump(run, 'home', { clean: true });
  command(run, 'bank');
  return run;
}

export function laneClosure() {
  const run = createRun();
  command(run, 'launch');
  jump(run, 'bight');
  jump(run, 'morrow', { breakSeal: true });
  jump(run, 'bight', { breakSeal: true });
  inspect(run, 'silt');
  command(run, 'work', 'work');
  command(run, 'chart');
  while (!run.result) command(run, 'wait');
  return run;
}

// The second chart offers its own Bight site and a different onward lane.
export function shoalSurvey() {
  const run = createRun();
  command(run, 'sector', 'shoal');
  command(run, 'launch');
  jump(run, 'bight');
  inspect(run, 'kiln');
  command(run, 'work', 'work');
  jump(run, 'home', { clean: true });
  command(run, 'bank');
  return run;
}

export function shoalRelay() {
  const run = createRun();
  command(run, 'sector', 'shoal');
  command(run, 'launch', 'pod');
  jump(run, 'carrow', { clean: true });
  inspect(run, 'cairn');
  jump(run, 'vesper', { clean: true });
  inspect(run, 'relay');
  command(run, 'work', 'work');
  return run;
}
