import { ellipse, glow, line, polygon, random } from './ink.js';

const palettes = {
  garden: ['#c5e9c6','#4f9ba4','#152442','#a0dbe2'],
  gas: ['#f5dbb2','#9d85a8','#252543','#d9cff4'],
  rock: ['#e4d6b1','#8b849b','#24243f','#decad8'],
  ice: ['#e3faff','#738ec3','#202b51','#b5ecff'],
  volcanic: ['#cfc8f7','#75699c','#1c1939','#d3c1fc'],
  signal: ['#e1ccff','#987ad5','#251c51','#d8bcfd'],
};

function crater(c, x, y, rx, ry) {
  ellipse(c,x,y,rx,ry,'#57536d',-.35);
  ellipse(c,x-.035,y-.025,rx*.92,ry*.87,'#b2a6a0',-.35,.023);
  ellipse(c,x+.065,y+.036,rx*.58,ry*.45,'#777080',-.35);
  ellipse(c,x+.086,y+.022,rx*.22,ry*.19,'#b3a79d',-.35);
}

function garden(c) {
  polygon(c,[[-1,-.61],[-.65,-.67],[-.49,-.50],[-.31,-.51],[-.14,-.33],[.03,-.23],[-.07,-.03],[-.24,.02],[-.32,.29],[-.52,.21],[-.56,.05],[-.74,-.10],[-.89,.03],[-1,-.06]],'#6eaf92');
  polygon(c,[[-.96,-.57],[-.69,-.62],[-.47,-.46],[-.42,-.31],[-.22,-.29],[-.31,-.20],[-.56,-.27],[-.65,-.10],[-.8,-.19]],'#9bd2aa');
  polygon(c,[[.02,.07],[.24,-.17],[.48,-.20],[.79,.02],[.87,.28],[.67,.21],[.52,.39],[.34,.41],[.25,.65],[.05,.54]],'#31586c');
  const roll = random(17);
  for (const [x,y] of [[.28,.49],[.54,.30],[.7,.19],[.12,.36]]) {
    glow(c,x,y,.103,'#d3d5a544');
    for (let i = 0; i < 10; i++) {
      ellipse(c,x+(roll()-.5)*.17,y+(roll()-.5)*.11,.006+roll()*.009,.009,'#f5e7ab');
    }
  }
  line(c,[[-1,-.12],[-.65,-.3],[-.38,-.37],[-.12,-.37],[.16,-.5],[.48,-.48]],'#e0f7e093',.023);
  line(c,[[-.93,.28],[-.65,.39],[-.43,.42],[-.13,.36],[.08,.39]],'#e0f7e082',.019);
}

const surfaceDetails = {
  garden,
  rock(c) {
    crater(c,-.35,-.27,.44,.27);
    crater(c,.41,.28,.18,.10);
    crater(c,-.38,.5,.15,.08);
  },
  ice(c) {
    polygon(c,[[-1,-.7],[-.65,-.51],[-.33,-.55],[-.14,-.28],[.12,-.46],[.33,-.40],[.54,-.55],[1,-.46],[1,-1],[-1,-1]],'#e6f8ff');
    line(c,[[-.58,-.09],[-.28,.02],[-.2,.34],[.16,.19],[.61,.43]],'#b8e9f4',.032);
  },
  gas(c) {
    for (let i = -4; i <= 4; i++) {
      ellipse(c,-.065,i*.205,1.2,i%2 ? .05 : .092,i%2 ? '#e8d2b075' : '#473c666c',-.14);
    }
    ellipse(c,-.36,.23,.25,.075,'#e7d5be89',-.16);
  },
  volcanic(c) {
    polygon(c,[[-.86,-.45],[-.54,-.34],[-.25,-.49],[-.18,-.14],[.17,-.01],[.08,.24],[.38,.41],[.48,.7],[.16,.6],[-.1,.39],[-.37,.31],[-.3,.04],[-.56,-.08]],'#30264f');
    const fault = [[-.65,-.35],[-.43,-.22],[-.38,-.04],[-.16,.01],[-.23,.27],[.09,.29],[.31,.55]];
    line(c,fault,'#ccb8ff7f',.09);
    line(c,fault,'#e8dbff',.028);
  },
  signal(c) {
    for (const r of [.25,.49,.74]) ellipse(c,0,0,r,r*.57,'#e0c8f9',-.42,.03);
  },
};

function rings(c, r, resolved, front) {
  const bands = [[1.46,.31,.047],[1.58,.34,.073],[1.73,.39,.034]];
  bands.forEach(([a,b,weight], i) => {
    c.beginPath();
    c.ellipse(0,0,r*a,r*b,-.28,0,front ? Math.PI : 2*Math.PI);
    c.strokeStyle = resolved ? ['#a294c983','#f1dfbdad','#c1b3e998'][i] : '#a094bc62';
    c.lineWidth = Math.max(1,r*weight);
    c.stroke();
  });
}

export function planet(c, type, x, y, radius, resolved = true) {
  c.save();
  c.translate(x,y);
  const [light, middle, dark, rim] = resolved ? palettes[type] : ['#5a5a7d','#343651','#151a33','#625e85'];
  const r = radius;
  glow(c,-r*.31,-r*.35,r*1.56,resolved ? '#769fcb50' : '#8476ba29');
  if (type === 'gas') rings(c,r,resolved,false);
  const sphere = c.createRadialGradient(-r*.59,-r*.59,0,r*.14,r*.22,r*1.19);
  sphere.addColorStop(0,light);
  sphere.addColorStop(.48,middle);
  sphere.addColorStop(1,dark);
  ellipse(c,0,0,r,r,sphere);
  if (resolved) {
    c.save();
    c.clip();
    c.scale(r,r);
    surfaceDetails[type](c);
    c.restore();
  }
  c.beginPath();
  c.ellipse(0,0,r,r,0,Math.PI*.89,Math.PI*1.72);
  c.lineWidth = Math.max(1,r*.028);
  c.strokeStyle = rim;
  c.stroke();
  if (type === 'gas') rings(c,r,resolved,true);
  c.restore();
}
