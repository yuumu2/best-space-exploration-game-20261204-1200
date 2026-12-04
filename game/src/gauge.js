import { brass, label, line, pale, panel, polygon, red } from './ink.js';

export function sealEmblem(c, x, y, broken) {
  const color = broken ? red : brass;
  line(c, [[x-11,y-4],[x-4,y-11],[x+4,y-11],[x+11,y-4],[x+11,y+4],[x+4,y+11],[x-4,y+11],[x-11,y+4],[x-11,y-4]], color, 2);
  line(c, broken ? [[x-6,y],[x-2,y],[x+1,y-4],[x+2,y+4],[x+5,y]] : [[x-6,y],[x+6,y]], color, 2);
}

export function gauge(c, { fuel, home, broken }, x, y, w) {
  panel(c, x, y, w, 75, broken ? red : brass);
  label(c, 'FUEL ' + fuel, x+14, y+23, 28, pale);
  label(c, 'HOME ' + home, x+w-14, y+23, 28, brass, 'right');
  const a = x+19;
  const b = x+w-19;
  const needle = n => a + (b-a)*Math.min(36,n)/36;
  const end = needle(home);
  c.fillStyle = '#31304f';
  c.fillRect(a, y+52, b-a, 8);
  c.fillStyle = '#90743f';
  c.fillRect(a, y+52, end-a, 8);
  for (let i = 0; i <= 12; i++) line(c, [[a+(b-a)*i/12,y+61],[a+(b-a)*i/12,y+65]], '#817656');
  if (broken) {
    const gap = a + (end-a)*0.57;
    line(c, [[a,y+54],[gap-3,y+54],[gap+1,y+49]], red, 3);
    line(c, [[gap+1,y+59],[gap+5,y+54],[end,y+54]], red, 3);
  } else line(c, [[a,y+55],[end,y+55]], brass, 4);
  polygon(c, [[end-6,y+70],[end+6,y+70],[end,y+54]], red);
  const current = needle(fuel);
  polygon(c, [[current-6,y+43],[current+6,y+43],[current,y+60]], pale);
}
