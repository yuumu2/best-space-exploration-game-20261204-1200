import { brass, ellipse, glow, line, polygon } from './ink.js';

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

export function relay(c, x, y, radius, resolved) {
  c.save();
  c.translate(x,y);
  c.rotate(-.35);
  c.scale(radius,radius);
  const light = resolved ? '#cfd5ec' : '#505271';
  const metal = resolved ? '#747d9f' : '#353853';
  line(c,[[-.92,0],[.92,0]],metal,.09);
  for (const direction of [-1,1]) {
    const x = direction*.58;
    polygon(c,[[x-.25,-.34],[x+.25,-.34],[x+.25,.34],[x-.25,.34]],metal);
    for (const offset of [-.17,0,.17]) line(c,[[x+offset,-.32],[x+offset,.32]],'#252d51',.025);
  }
  ellipse(c,0,0,.32,.45,light);
  ellipse(c,.16,-.2,.43,.15,light,-.62);
  line(c,[[.1,-.17],[.35,-.65],[.52,-.72]],light,.04);
  if (resolved) glow(c,.52,-.72,.24,'#acdbffb0');
  c.restore();
}
