import { ellipse, glow, line, random } from './ink.js';

const width = 896;
const height = 576;
const padding = 48;

function layer(draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'));
  return canvas;
}

function paintNebula(c, seed) {
  const roll = random(seed);
  const tilt = seed % 2 ? -.42 : .38;
  const spine = x => 290 + (x-450)*tilt + 48*Math.sin(x/119);
  c.fillStyle = '#0b1026';
  c.fillRect(0, 0, width, height);
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 52; i++) {
    const x = roll()*width;
    const y = spine(x) + (roll()-.5)*225;
    glow(c,x,y,65+roll()*103,i%3 ? '#4b2a6d3d' : '#14586b45');
  }
  for (let i = 0; i < 82; i++) {
    const x = roll()*width;
    const y = spine(x)+55+(roll()-.5)*82;
    glow(c,x,y,19+roll()*38,i%4 ? '#72519626' : '#5ca8af39');
  }
  c.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 28; i++) {
    const x = roll()*width;
    glow(c,x,spine(x)-13+(roll()-.5)*30,25+roll()*36,'#090d2440');
  }
}

const populations = [
  { count: 290, radius: .60, color: '#c6c7e6', speed: 3 },
  { count: 112, radius: 1.22, color: '#b4d4e9', speed: 8 },
  { count: 26, radius: 1.95, color: '#fff0ce', speed: 16 },
];

function paintStars(c, seed, population, depth) {
  const roll = random(seed + depth*193);
  for (let i = 0; i < population.count; i++) {
    const x = roll()*width;
    const y = roll()*height;
    const radius = .3+roll()*population.radius;
    c.globalAlpha = .24+roll()*.67;
    ellipse(c,x,y,radius,radius,population.color);
    if (depth === 2 && i%3 === 0) {
      const span = 4+radius*3;
      glow(c,x,y,span*2,'#a8d1ff63');
      line(c,[[x-span,y],[x+span,y]],'#c2d7fa',.85);
      line(c,[[x,y-span*.83],[x,y+span*.83]],population.color,.9);
      ellipse(c,x,y,1.7,1.7,population.color);
    }
  }
}

export function makeSky() {
  const cached = new Map();
  return (c, seed, time, motion = 1) => {
    if (!cached.has(seed)) cached.set(seed, [
      layer(context => paintNebula(context, seed)),
      ...populations.map((population, depth) => layer(context => paintStars(context, seed, population, depth))),
    ]);
    const [nebula, ...stars] = cached.get(seed);
    c.drawImage(nebula,-padding,-padding);
    stars.forEach((canvas, depth) => {
      const shift = Math.sin(time*.16 + depth)*populations[depth].speed*motion;
      c.drawImage(canvas,-padding-shift,-padding+shift*.38);
    });
  };
}
