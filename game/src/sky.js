import { ellipse, glow, line, random } from './ink.js';

function layer(draw) {
  const canvas = document.createElement('canvas');
  canvas.width = 848;
  canvas.height = 560;
  draw(canvas.getContext('2d'));
  return canvas;
}

export function makeSky() {
  const nebula = layer(c => {
    c.fillStyle = '#0b1026';
    c.fillRect(0, 0, 848, 560);
    c.globalCompositeOperation = 'lighter';
    const rng = random(2941);
    for (let i = 0; i < 38; i++) {
      const x = rng() * 900;
      const y = 400 - x * 0.33 + (rng() - 0.5) * 170;
      glow(c, x, y, 46 + rng() * 130, i % 3 ? '#4b2a6d45' : '#14586b66');
    }
  });
  const stars = [180, 90, 32].map((count, depth) => layer(c => {
    const rng = random(704 + depth * 157);
    for (let i = 0; i < count; i++) {
      const x = rng() * 848;
      const y = rng() * 560;
      const radius = 0.35 + rng() * (0.5 + depth * 0.35);
      c.globalAlpha = 0.22 + rng() * 0.63;
      const color = ['#cbc5fa', '#accce1', '#fff0ce'][depth];
      ellipse(c, x, y, radius, radius, color);
      if (depth === 2 && i % 3 === 0) {
        line(c, [[x-4,y],[x+4,y]], color, 0.8);
        line(c, [[x,y-4],[x,y+4]], color, 0.8);
      }
    }
  }));
  return (c, time, motion = 1) => {
    c.drawImage(nebula, -40, -40);
    stars.forEach((canvas, depth) => {
      const shift = Math.sin(time * 0.14 + depth) * (depth + 1) * 8 * motion;
      c.drawImage(canvas, -40 - shift, -40 + shift * 0.32);
    });
  };
}
