import { ellipse, glow, green, label, line } from './ink.js';

export function wake(c, x, y, length, thrust) {
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 7; i++) {
    const gap = i*5;
    const tail = length + i*10;
    line(c, [[x-tail,y+gap+25],[x-tail*.54,y+gap+5],[x-27,y+gap*.24]], i%2 ? '#7aaabb58' : '#b3dce68a', 1.7);
  }
  if (thrust) {
    glow(c, x-40, y, 37, '#7edcfa8f');
    line(c, [[x-87,y+5],[x-39,y]], '#c9f7fd', 4);
  }
  c.restore();
}

export function sweepRing(c, x, y, age, staticBurst, ping) {
  if (age > 1.55) return;
  const r = Math.max(12, 42+age*196);
  const stroke = staticBurst ? '#a798df' : '#aff3fa';
  c.save();
  c.shadowBlur = ping ? 6 : 16;
  c.shadowColor = stroke;
  ellipse(c, x, y, r, r*.64, '#96e5f077', -.21, 2);
  if (staticBurst) c.setLineDash([8,14]);
  c.beginPath();
  c.ellipse(x,y,r,r*.64,-.21,-1.3,1.35);
  c.strokeStyle = stroke;
  c.lineWidth = 4;
  c.stroke();
  c.restore();
}

export function discoveryBanner(c, text, x, y) {
  glow(c, x, y, 130, '#57d97745');
  line(c, [[x-182,y+21],[x+182,y+21]], '#57d97788', 2);
  line(c, [[x-185,y+12],[x-222,y+4]], green, 2);
  line(c, [[x+185,y+12],[x+222,y+4]], green, 2);
  label(c, text, x, y, 32, green, 'center', 'serif');
}
