export const brass = '#e5b957';
export const pale = '#fff0ce';
export const muted = '#c4bfd6';
export const red = '#e5484d';
export const green = '#57d977';
export const glass = '#10152deF';

export function label(c, text, x, y, size = 20, color = pale, align = 'left', face = 'mono') {
  c.font = 'bold ' + size + 'px ' + (face === 'serif' ? 'Georgia, serif' : 'monospace');
  c.fillStyle = color;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(text, x, y);
}

export function line(c, points, color, width = 1) {
  c.beginPath();
  points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
  c.lineWidth = width;
  c.strokeStyle = color;
  c.stroke();
}

export function polygon(c, points, color) {
  c.beginPath();
  points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
  c.closePath();
  c.fillStyle = color;
  c.fill();
}

export function ellipse(c, x, y, rx, ry, color, angle = 0, stroke = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
  if (stroke) {
    c.lineWidth = stroke;
    c.strokeStyle = color;
    c.stroke();
  } else {
    c.fillStyle = color;
    c.fill();
  }
}

export function panel(c, x, y, w, h, accent = brass) {
  polygon(c, [[x,y],[x+w-12,y],[x+w,y+12],[x+w,y+h],[x+12,y+h],[x,y+h-12]], glass);
  line(c, [[x,y+h-12],[x,y],[x+w-12,y],[x+w,y+12],[x+w,y+h],[x+12,y+h],[x,y+h-12]], accent);
}

export function button(c, targets, text, x, y, w, action, value, options = {}) {
  const { size = 17, color = brass, disabled = false, height = 36 } = options;
  panel(c, x, y, w, height, disabled ? '#555070' : color);
  label(c, text, x + w / 2, y + height / 2, size, disabled ? muted : color, 'center');
  if (!disabled) targets.push({ text, x, y, w, h: height, action, value });
}

export function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function glow(c, x, y, radius, color) {
  const gradient = c.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'transparent');
  ellipse(c, x, y, radius, radius, gradient);
}
