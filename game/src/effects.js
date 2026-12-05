import { ellipse, glow, green, label, line, polygon } from './ink.js';

export function corona(c, x, y, radius) {
  c.save();
  c.globalCompositeOperation = 'lighter';
  glow(c,x,y,radius*5.1,'#977bd566');
  glow(c,x,y,radius*2.8,'#a9d5f98a');
  glow(c,x,y,radius*1.52,'#ffebcaad');
  line(c,[[x-radius*3.9,y],[x+radius*3.9,y]],'#d5e9ff73',1.1);
  line(c,[[x,y-radius*2.4],[x,y+radius*2.4]],'#ecdffd85',1);
  ellipse(c,x,y,radius,radius,'#fff0d4');
  c.restore();
}

export function wake(c, x, y, length, thrust) {
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 7; i++) {
    const gap = i*5;
    const tail = length + i*10;
    line(c, [[x-tail,y+gap+25],[x-tail*.54,y+gap+5],[x-27,y+gap*.24]], i%2 ? '#7aaabb58' : '#b3dce68a', 1.7);
  }
  if (thrust) {
    glow(c,x-53,y+9,45,'#7edcfa8f');
    polygon(c,[[x-130,y+27],[x-68,y+1],[x-44,y-10],[x-47,y+11],[x-65,y+15]],'#8bdefd73');
    line(c,[[x-116,y+24],[x-65,y+10],[x-44,y+1]],'#d6fbff',3);
    glow(c,x-48,y+2,16,'#d4f8ffc7');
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
  if (!staticBurst) {
    const head = r*.85;
    glow(c,x+head,y-head*.38,18,'#aff3fa7d');
  }
  c.restore();
}

export function discoveryBanner(c, text, x, y) {
  glow(c, x, y, 130, '#57d97745');
  for (const side of [-1,1]) {
    for (let i = 0; i < 4; i++) {
      line(c,[[x+side*192,y+3+i*4],[x+side*(239+i*10),y-10+i*10]],'#57d97777',1.4);
    }
  }
  line(c, [[x-182,y+21],[x+182,y+21]], '#57d97788', 2);
  line(c, [[x-185,y+12],[x-222,y+4]], green, 2);
  line(c, [[x+185,y+12],[x+222,y+4]], green, 2);
  label(c, text, x, y, 32, green, 'center', 'serif');
}
