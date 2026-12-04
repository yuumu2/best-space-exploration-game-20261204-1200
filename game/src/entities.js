import { brass, ellipse, glow, line, polygon, random } from './ink.js';

export function cutter(c, x, y, scale, angle = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, scale);
  ellipse(c, -10, 0, 12, 25, '#242647', -0.25, 6);
  ellipse(c, -10, 0, 12, 25, '#e9c876', -0.25, 2);
  polygon(c, [[-37,-10],[-18,-8],[-5,-14],[24,-5],[44,0],[22,7],[-8,13],[-37,8]], '#cfcede');
  polygon(c, [[-38,0],[-6,1],[44,0],[20,8],[-8,13],[-37,8]], '#4d557a');
  polygon(c, [[-3,-9],[13,-5],[28,-1],[-9,-2]], '#1b304c');
  line(c, [[-36,3],[-5,4],[42,0]], brass, 2);
  line(c, [[-38,-8],[-38,8]], '#b6e9f3', 4);
  ellipse(c, -10, 0, 12, 25, '#fff0ce', -0.25, 1);
  c.restore();
}

const palettes = {
  garden: ['#a8e1c0','#417f91','#1b3454'],
  gas: ['#e6c295','#9479a0','#41385c'],
  rock: ['#c4baa2','#877f98','#383b60'],
  ice: ['#e1f8fb','#7fafd0','#313962'],
  signal: ['#d0b9fb','#8967cf','#2e2762'],
};

export function planet(c, type, x, y, r, resolved = true) {
  c.save();
  c.translate(x, y);
  const [light, middle, night] = resolved ? palettes[type] : ['#535478','#333451','#151b36'];
  const surface = c.createLinearGradient(-r, -r, r * 0.8, r);
  surface.addColorStop(0, light);
  surface.addColorStop(0.39, middle);
  surface.addColorStop(1, night);
  glow(c, -r * 0.35, -r * 0.3, r * 1.5, resolved ? '#72c8cf45' : '#8476ba29');
  if (type === 'gas') {
    ellipse(c, 0, 0, r * 1.63, r * 0.34, '#bdb1db88', -0.26, r * 0.075);
    ellipse(c, 0, 0, r * 1.83, r * 0.45, '#bdb1db44', -0.26, 2);
  }
  ellipse(c, 0, 0, r, r, surface);
  c.save();
  c.clip();
  c.scale(r, r);
  if (resolved && type === 'garden') {
    polygon(c, [[-.9,-.57],[-.49,-.67],[-.34,-.42],[-.13,-.43],[.11,-.18],[-.05,.03],[-.27,.04],[-.33,.32],[-.61,.19],[-.81,.18],[-.66,-.12],[-.98,-.1]], '#83bc9b');
    polygon(c, [[.15,-.56],[.4,-.66],[.61,-.34],[.84,-.29],[.63,-.01],[.41,-.11],[.3,.12],[.13,-.07],[.27,-.27]], '#589d95');
    const rng = random(17);
    for (let i = 0; i < 48; i++) {
      const a = rng() * 0.74;
      const b = 0.12 + rng() * 0.6;
      if (Math.sin(a * 29 + b * 28) > 0.28) ellipse(c, a, b, 0.014, 0.014, '#d5eab8');
    }
    c.globalAlpha = 0.55;
    line(c, [[-.93,-.15],[-.61,-.31],[-.3,-.3],[.02,-.49],[.38,-.49]], '#d1ede0', .025);
    line(c, [[-.71,.41],[-.52,.47],[-.1,.36],[.32,.41],[.64,.24]], '#c0e4df', .019);
  } else if (resolved && type === 'rock') {
    ellipse(c, -.31, -.31, .40, .25, '#5c5c77', -.32);
    ellipse(c, -.34, -.35, .39, .23, '#bbb3a6', -.32, .035);
  } else if (resolved && type === 'ice') {
    polygon(c, [[-1,-.57],[-.25,-.3],[.03,-.51],[.49,-.4],[1,-.72],[1,-1],[-1,-1]], '#ebf8fa');
  } else if (resolved && type === 'gas') {
    for (let i = -4; i <= 4; i++) ellipse(c, -.1, i * .22, 1.2, .06, i % 2 ? '#e1ba9b55' : '#51456b65', -.11);
  } else if (resolved && type === 'signal') {
    for (const size of [.23,.46,.7]) ellipse(c, 0, 0, size, size, '#e0c8f9', 0, .025);
  }
  c.restore();
  if (type === 'gas') {
    c.beginPath();
    c.ellipse(0, 0, r * 1.63, r * .34, -.26, 0, Math.PI);
    c.strokeStyle = '#cec2e1a0';
    c.lineWidth = Math.max(2, r * .075);
    c.stroke();
  }
  c.restore();
}

export function wreck(c, x, y, scale, resolved) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.rotate(-0.34);
  const metal = resolved ? '#ada8bc' : '#42435f';
  glow(c, 29, -5, 115, '#9894f34d');
  for (let i = 0; i < 4; i++) ellipse(c, -62 + i * 28, 0, 12, 42 - i * 3, '#6d6890', 0, 3);
  polygon(c, [[-106,-22],[-64,-41],[-7,-26],[19,-13],[6,-4],[28,7],[4,14],[17,25],[-55,38],[-110,14]], metal);
  polygon(c, [[-99,-13],[-58,-26],[-3,-15],[11,-5],[-54,8],[-106,5]], '#252b50');
  polygon(c, [[-100,9],[-58,12],[-7,3],[9,14],[17,25],[-55,38],[-110,14]], '#535470');
  polygon(c, [[39,-23],[90,-32],[124,-11],[123,14],[85,34],[30,22],[44,9],[31,0]], metal);
  polygon(c, [[41,-12],[89,-21],[112,-7],[97,10],[54,13],[44,4]], '#292b4a');
  for (let i = 0; i < 8; i++) {
    line(c, [[-90+i*12,-23+i*1.3],[-90+i*12,-13+i*1.3]], '#cecee2', 2);
    line(c, [[47+i*8,17],[50+i*8,23]], '#655f84', 2);
  }
  line(c, [[-57,-31],[-39,-62],[-12,-56]], '#b2b4d3', 3);
  line(c, [[74,25],[100,54],[127,47]], '#8e8aa6', 3);
  ellipse(c, 33, 1, 34, 23, '#877ab5', -.2, 2);
  glow(c, 22, 3, 31, '#f1d793ad');
  ellipse(c, 22, 3, 4, 4, brass);
  for (const [dx,dy] of [[25,-35],[37,32],[62,44],[-11,-44]]) {
    polygon(c, [[dx,dy],[dx+8,dy-2],[dx+5,dy+5],[dx-3,dy+2]], '#a6a0be');
  }
  c.restore();
}
