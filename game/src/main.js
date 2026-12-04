import { act, createRun, tick } from './world.js';
import { connectInput } from './input.js';
import { makeRenderer } from './render.js';
import { makeAudio } from './audio.js';
import { stageShot } from './shots.js';

const draw = makeRenderer(document.querySelector('#space'));
const shot = stageShot(new URLSearchParams(location.search).get('shot'));
if (shot) {
  draw(shot, true);
  window.__shotReady = true;
} else {
  const run = createRun();
  const sound = makeAudio();
  const status = document.querySelector('#status');
  const input = connectInput(document.querySelector('#controls'), (action, value) => {
    if (act(run, action, value)) {
      sound(action);
      status.textContent = run.result?.cause ?? run.message;
      input.show(draw(run));
    }
  }, () => run);
  let last = performance.now();
  let elapsed = 0;
  const step = 1 / 60;
  function frame(now) {
    elapsed += Math.min(0.08, (now-last)/1000);
    last = now;
    while (elapsed >= step) {
      tick(run, step, input.thrust());
      elapsed -= step;
    }
    input.show(draw(run));
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
