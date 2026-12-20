/* V-Lab experiments drawn on an 860 × 480 canvas.
   c: [key, label, min, max, step, start, unit]   out(p): readings   draw(x, t, p): one frame */

export type Params = Record<string, number>;
export type Control = [key: string, label: string, min: number, max: number, step: number, start: number, unit: string];
export interface CanvasLab {
  title: string; desc: string; run?: string; topic: string; chapter: string;
  c: Control[]; tasks: string[];
  out: (p: Params) => [string, string][];
  end?: (p: Params) => number;
  draw: (x: CanvasRenderingContext2D, t: number, p: Params) => void;
}

const K = { ink: '#0f172a', text: '#475569', line: '#e2e8f0', blue: '#2563eb', gold: '#f97316', red: '#dc2626', green: '#059669', paper: '#eff6ff' };
const rad = (d: number) => (d * Math.PI) / 180;
const fx = (n: number, d = 2) => Number(n).toFixed(d);
type Pt = [number, number];
function ln(x: CanvasRenderingContext2D, pts: Pt[], col: string, w = 3, dash: number[] = []) {
  x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
  x.strokeStyle = col; x.lineWidth = w; x.setLineDash(dash); x.lineJoin = 'round'; x.lineCap = 'round'; x.stroke(); x.setLineDash([]);
}
function dot(x: CanvasRenderingContext2D, a: number, b: number, r: number, col: string, st?: string) {
  x.beginPath(); x.arc(a, b, r, 0, 7); x.fillStyle = col; x.fill(); if (st) { x.strokeStyle = st; x.lineWidth = 3; x.stroke(); }
}
function arrow(x: CanvasRenderingContext2D, a: number, b: number, c: number, d: number, col: string, w = 4) {
  const n = Math.atan2(d - b, c - a); if (Math.hypot(c - a, d - b) < 4) return;
  ln(x, [[a, b], [c, d]], col, w);
  ln(x, [[c - 13 * Math.cos(n - 0.5), d - 13 * Math.sin(n - 0.5)], [c, d], [c - 13 * Math.cos(n + 0.5), d - 13 * Math.sin(n + 0.5)]], col, w);
}
/** Text scale: labels get larger on small screens. Set by the component before each frame. */
export const textScale = { v: 1 };
function txt(x: CanvasRenderingContext2D, s: string, a: number, b: number, col = K.ink, f = 'italic 21px "Fraunces Variable",Georgia,serif', al: CanvasTextAlign = 'left') {
  x.font = f.replace(/(\d+)px/, (_, n) => Math.round(Number(n) * textScale.v) + 'px'); x.fillStyle = col; x.textAlign = al; x.fillText(s, a, b);
}
const SANS = '"Plus Jakarta Sans Variable",system-ui,sans-serif';
const small = `15px ${SANS}`;

const projectileEnd = (p: Params) => (2 * p.u * Math.sin(rad(p.a))) / p.g;
const diodeCur = (v: number) => (v <= 0 ? -0.001 : 1e-6 * (Math.exp(v / 0.05) - 1));

export const CANVAS_LABS: Record<string, CanvasLab> = {
  projectile: {
    title: 'Projectile motion', desc: 'Launch a ball and measure how far and how high it goes.', run: 'Launch', topic: 'kinematics-and-projectiles', chapter: 'Kinematics',
    c: [['a', 'Launch angle', 5, 85, 1, 45, '°'], ['u', 'Launch speed', 5, 30, 1, 20, 'm/s'], ['g', 'Gravity', 1.6, 20, 0.1, 9.8, 'N/kg']],
    out: (p) => { const a = rad(p.a); return [['Time of flight', fx((2 * p.u * Math.sin(a)) / p.g) + ' s'], ['Greatest height', fx((p.u * Math.sin(a)) ** 2 / 2 / p.g, 1) + ' m'], ['Range', fx((p.u ** 2 * Math.sin(2 * a)) / p.g, 1) + ' m']]; },
    tasks: ['Set the angle to 30°, then 60°. What do you notice about the range?', 'Double the speed. Does the range double?', 'Change gravity to 1.6 N/kg, as on the Moon. What happens to the height?'],
    end: projectileEnd,
    draw(x, t, p) {
      const a = rad(p.a), T = projectileEnd(p), R = (p.u ** 2 * Math.sin(2 * a)) / p.g, H = (p.u * Math.sin(a)) ** 2 / 2 / p.g, s = Math.min(700 / R, 330 / H), X = 80, Y = 410;
      const px = (q: number): Pt => [X + p.u * Math.cos(a) * q * s, Y - (p.u * Math.sin(a) * q - (p.g * q * q) / 2) * s];
      const step = [1, 2, 5, 10, 20, 50, 100, 200].find((v) => v * s > 45 * textScale.v) || 500;
      for (let m = 0; m * s <= 740; m += step) { ln(x, [[X + m * s, 40], [X + m * s, Y]], K.line, 1); txt(x, m + (m ? '' : ' m'), X + m * s, Y + 22, K.text, `14px ${SANS}`, 'center'); }
      for (let m = step; m * s <= 360; m += step) ln(x, [[X, Y - m * s], [820, Y - m * s]], K.line, 1);
      ln(x, [[40, Y], [830, Y]], K.ink, 3); ln(x, Array.from({ length: 61 }, (_, i) => px((T * i) / 60)), K.blue, 2.5, [2, 9]);
      const q = Math.min(t, T), [bx, by] = px(q), k = 70 / p.u;
      arrow(x, bx, by, bx + p.u * Math.cos(a) * k, by, K.gold); arrow(x, bx, by, bx, by - (p.u * Math.sin(a) - p.g * q) * k, K.red); dot(x, bx, by, 14, K.gold, K.ink);
      txt(x, 'Orange: horizontal velocity. Red: vertical velocity.', 80, 456, K.text, small);
    },
  },
  pendulum: {
    title: 'Simple pendulum', desc: 'Change length, mass and swing to find what sets the period.', run: 'Swing', topic: 'simple-harmonic-motion', chapter: 'Periodic motion',
    c: [['l', 'Length', 0.2, 2, 0.05, 1, 'm'], ['m', 'Mass', 0.1, 2, 0.1, 0.5, 'kg'], ['a', 'Swing', 2, 20, 1, 12, '°'], ['g', 'Gravity', 1.6, 20, 0.1, 9.8, 'N/kg']],
    out: (p) => { const T = 2 * Math.PI * Math.sqrt(p.l / p.g); return [['Period', fx(T) + ' s'], ['Frequency', fx(1 / T) + ' Hz'], ['Greatest speed', fx(rad(p.a) * Math.sqrt(p.g * p.l)) + ' m/s']]; },
    tasks: ['Change only the mass. Does the period change?', 'Make the length four times as long. What happens to the period?', 'Find the length that gives a period of 2 s.'],
    draw(x, t, p) {
      const w = Math.sqrt(p.g / p.l), L = 90 + p.l * 130, th = rad(p.a) * Math.cos(w * t), X = 250, Y = 50, b = (q: number): Pt => [X + L * Math.sin(q), Y + L * Math.cos(q)];
      ln(x, [[150, Y], [350, Y]], K.ink, 6); ln(x, [[X, Y], [X, Y + L + 20]], K.text, 1.5, [5, 7]);
      ln(x, Array.from({ length: 21 }, (_, i) => b(rad(p.a) * (i / 10 - 1))), K.blue, 2, [2, 8]); ln(x, [[X, Y], b(th)], K.ink, 3); dot(x, ...b(th), 14 + p.m * 8, K.gold, K.ink);
      ln(x, [[480, 240], [830, 240]], K.text, 1.5); ln(x, [[480, 130], [480, 350]], K.text, 1.5);
      ln(x, Array.from({ length: 176 }, (_, i): Pt => [480 + i * 2, 240 - 90 * Math.cos(w * (t - i / 30))]), K.blue, 3); dot(x, 480, 240 - 90 * Math.cos(w * t), 7, K.gold, K.ink);
      txt(x, 'Displacement over the last few seconds', 655, 390, K.text, small, 'center');
    },
  },
  lens: {
    title: 'Lens and image', desc: 'Slide the object and see the image flip, grow or disappear.', topic: 'lenses', chapter: 'Lenses',
    c: [['u', 'Object distance', 5, 60, 1, 30, 'cm'], ['f', 'Focal length', 8, 25, 1, 15, 'cm'], ['h', 'Object height', 2, 10, 1, 6, 'cm']],
    out: (p) => { if (p.u === p.f) return [['Image', 'At infinity'], ['Magnification', 'None']]; const v = (p.u * p.f) / (p.u - p.f); return [['Image distance', fx(Math.abs(v), 1) + ' cm'], ['Magnification', fx(Math.abs(v / p.u))], ['Image', v > 0 ? 'Real, inverted' : 'Virtual, upright']]; },
    tasks: ['Put the object at twice the focal length. How big is the image?', 'Move the object closer than the focal length. What changes?', 'Find where the image is three times as tall as the object.'],
    draw(x, _t, p) {
      const X = 430, Y = 240, s = 6, hs = 9, v = p.u === p.f ? null : (p.u * p.f) / (p.u - p.f), ox = X - p.u * s, oy = Y - p.h * hs;
      ln(x, [[20, Y], [840, Y]], K.text, 1.5); x.beginPath(); x.ellipse(X, Y, 16, 170, 0, 0, 7); x.fillStyle = 'rgba(37,99,235,.15)'; x.fill(); x.strokeStyle = K.blue; x.lineWidth = 3; x.stroke();
      for (const [q, n] of [[-p.f, 'F'], [p.f, 'F'], [-2 * p.f, '2F'], [2 * p.f, '2F']] as [number, string][]) if (Math.abs(q * s) < 400) { dot(x, X + q * s, Y, 4, K.ink); txt(x, n, X + q * s, Y + 24, K.text, 'italic 17px Georgia,serif', 'center'); }
      const far = 840, m1 = (Y - oy) / (p.f * s), m2 = (Y - oy) / (p.u * s);
      ln(x, [[ox, oy], [X, oy], [far, oy + m1 * (far - X)]], K.gold, 2.5); ln(x, [[ox, oy], [far, Y + m2 * (far - X)]], K.gold, 2.5);
      if (v !== null) {
        const ix = X + v * s, iy = Y + (p.h * hs * v) / p.u;
        if (v < 0) { ln(x, [[X, oy], [ix, iy]], K.gold, 2, [5, 7]); ln(x, [[ox, oy], [ix, iy]], K.gold, 2, [5, 7]); }
        arrow(x, ix, Y, ix, iy, K.red, 5);
        if (ix > 850 || ix < 10 || iy < 10 || iy > 470) txt(x, 'The image is outside the picture. Use the readings.', 430, 455, K.text, small, 'center');
      } else txt(x, 'The rays leave parallel, so no image forms.', 430, 455, K.text, small, 'center');
      arrow(x, ox, Y, ox, oy, K.green, 5); txt(x, 'Object', ox, oy - 12, K.green, `600 15px ${SANS}`, 'center');
    },
  },
  ohm: {
    title: 'Ohm’s law circuit', desc: 'Adjust voltage and resistance and read the current.', topic: 'dc-circuits', chapter: 'DC circuits',
    c: [['V', 'Battery voltage', 1, 24, 1, 12, 'V'], ['R', 'Resistance', 1, 20, 1, 4, 'Ω']],
    out: (p) => [['Current', fx(p.V / p.R) + ' A'], ['Power', fx((p.V * p.V) / p.R, 1) + ' W']],
    tasks: ['Double the voltage. What happens to the current?', 'Double the resistance instead. What happens now?', 'Find two settings that both give a current of 2 A.'],
    draw(x, t, p) {
      const A = 170, B = 690, C = 100, D = 370, I = p.V / p.R;
      ln(x, [[400, D], [A, D], [A, C], [350, C]], K.ink, 4); ln(x, [[510, C], [B, C], [B, D], [440, D]], K.ink, 4);
      ln(x, [[350, C], [363, C - 24], [390, C + 24], [417, C - 24], [443, C + 24], [470, C - 24], [497, C + 24], [510, C]], K.gold, 5);
      ln(x, [[400, D - 40], [400, D + 40]], K.red, 5); ln(x, [[440, D - 20], [440, D + 20]], K.ink, 9);
      txt(x, p.R + ' Ω', 430, C - 40, K.ink, `600 20px ${SANS}`, 'center'); txt(x, p.V + ' V', 420, D + 72, K.ink, `600 20px ${SANS}`, 'center'); txt(x, '+', 372, D - 24, K.red, `600 24px ${SANS}`);
      const W = B - A, H = D - C, per = 2 * (W + H), sp = Math.min(I, 24) * 26;
      for (let i = 0; i < 26; i++) {
        const d = ((i * per) / 26 + t * sp) % per; let a: number, b: number;
        if (d < H) [a, b] = [A, D - d]; else if (d < H + W) [a, b] = [A + d - H, C]; else if (d < 2 * H + W) [a, b] = [B, C + d - H - W]; else [a, b] = [B - (d - 2 * H - W), D];
        if ((b === C && a > 345 && a < 515) || (b === D && a > 392 && a < 448)) continue; dot(x, a, b, 6, K.blue);
      }
      txt(x, 'I = ' + fx(I) + ' A', 430, 245, K.blue, 'italic 34px "Fraunces Variable",Georgia,serif', 'center'); txt(x, 'Dots show conventional current, from + to −', 430, 280, K.text, small, 'center');
    },
  },
  waves: {
    title: 'Adding two waves', desc: 'Shift one wave and watch them build up or cancel.', topic: 'wave-motion', chapter: 'Wave motion',
    c: [['a', 'Height of wave 1', 0, 50, 5, 40, 'mm'], ['b', 'Height of wave 2', 0, 50, 5, 40, 'mm'], ['d', 'Phase difference', 0, 360, 10, 60, '°']],
    out: (p) => [['Combined height', fx(Math.sqrt(Math.max(0, p.a ** 2 + p.b ** 2 + 2 * p.a * p.b * Math.cos(rad(p.d)))), 0) + ' mm'], ['Path difference', fx(p.d / 360) + ' λ']],
    tasks: ['Set the phase difference to 0°, then 180°. What changes?', 'Make the two waves different heights. Can they still cancel?', 'Which phase difference gives a combined height equal to each wave?'],
    draw(x, t, p) {
      const f = (A: number, d: number, y0: number) => Array.from({ length: 201 }, (_, i): Pt => [30 + i * 4, y0 - A * Math.sin((i * 4) / 45 - t * 2.5 + d)]);
      ln(x, [[30, 110], [830, 110]], K.line, 1.5); ln(x, [[30, 330], [830, 330]], K.line, 1.5); ln(x, f(p.a, 0, 110), K.blue, 3); ln(x, f(p.b, rad(p.d), 110), K.gold, 3);
      ln(x, Array.from({ length: 201 }, (_, i): Pt => { const q = (i * 4) / 45 - t * 2.5; return [30 + i * 4, 330 - p.a * Math.sin(q) - p.b * Math.sin(q + rad(p.d))]; }), K.red, 4);
      txt(x, 'Wave 1 (blue) and wave 2 (orange)', 30, 34, K.text, `600 15px ${SANS}`); txt(x, 'Added together', 30, 212, K.red, `600 15px ${SANS}`);
    },
  },
  slope: {
    title: 'Block on a slope', desc: 'Tilt the slope and see the weight split into two parts.', run: 'Release', topic: 'dynamics', chapter: 'Dynamics',
    c: [['a', 'Slope angle', 0, 60, 1, 25, '°'], ['m', 'Mass', 1, 10, 1, 4, 'kg'], ['k', 'Friction coefficient', 0, 1, 0.05, 0.2, '']],
    out: (p) => { const g = 9.8, d = p.m * g * Math.sin(rad(p.a)), n = p.m * g * Math.cos(rad(p.a)), net = Math.max(0, d - p.k * n); return [['Pull down the slope', fx(d, 1) + ' N'], ['Largest friction', fx(p.k * n, 1) + ' N'], ['Acceleration', fx(net / p.m) + ' m/s²']]; },
    tasks: ['Raise the angle slowly. At what angle does the block start to slide?', 'Change the mass. Does that angle change?', 'Set friction to zero. Compare the acceleration with g sin θ.'],
    draw(x, t, p) {
      const a = rad(p.a), L = 620, X = 110, Y = 420, ty = Y - L * Math.sin(a), sc = ty < 40 ? 380 / (L * Math.sin(a)) : 1, l = L * sc;
      const acc = Math.max(0, 9.8 * (Math.sin(a) - p.k * Math.cos(a))), d = Math.max(0.18, 0.72 - 0.5 * acc * t * t * 0.12);
      x.beginPath(); x.moveTo(X, Y); x.lineTo(X + l * Math.cos(a), Y); x.lineTo(X + l * Math.cos(a), Y - l * Math.sin(a)); x.closePath(); x.fillStyle = K.paper; x.fill();
      ln(x, [[X, Y], [X + l * Math.cos(a), Y], [X + l * Math.cos(a), Y - l * Math.sin(a)], [X, Y]], K.ink, 3);
      const bx = X + l * d * Math.cos(a) - 25 * Math.sin(a), by = Y - l * d * Math.sin(a) - 25 * Math.cos(a);
      x.save(); x.translate(bx, by); x.rotate(-a); x.fillStyle = K.gold; x.strokeStyle = K.ink; x.lineWidth = 3; x.beginPath(); x.rect(-32, -24, 64, 48); x.fill(); x.stroke(); x.restore();
      const W = 110; arrow(x, bx, by, bx, by + W, K.red);
      arrow(x, bx, by, bx - W * Math.sin(a) * Math.cos(a), by + W * Math.sin(a) * Math.sin(a), K.blue);
      arrow(x, bx, by, bx + W * Math.cos(a) * Math.sin(a), by + W * Math.cos(a) * Math.cos(a), K.blue);
      txt(x, 'mg', bx + 8, by + W + 6, K.red); txt(x, 'Red: weight. Blue: its two parts, along the slope and into it.', 430, 462, K.text, small, 'center');
    },
  },
  diode: {
    title: 'p-n junction diode', desc: 'Reverse the battery and see when current flows.', topic: 'semiconductors-and-the-p-n-junction', chapter: 'Semiconductor devices',
    c: [['v', 'Voltage across the diode', -5, 0.8, 0.05, 0.65, 'V']],
    out: (p) => { const i = diodeCur(p.v); return [['Bias', p.v > 0 ? 'Forward' : p.v < 0 ? 'Reverse' : 'None'], ['Current', p.v <= 0 ? 'Almost zero' : i < 0.01 ? 'Under 0.01 mA' : fx(i, i < 10 ? 2 : 1) + ' mA']]; },
    tasks: ['Raise the voltage from 0 V. Roughly where does the current start to climb?', 'Make the voltage negative. What happens to the gap in the middle?', 'Why is a diode useful for turning AC into DC?'],
    draw(x, t, p) {
      const i = diodeCur(p.v), w = Math.max(6, 34 - p.v * (p.v > 0 ? 36 : 12)), X = 220, T = 120, H = 160;
      x.fillStyle = '#fee2e2'; x.fillRect(40, T, 180, H); x.fillStyle = '#dbeafe'; x.fillRect(220, T, 180, H); x.fillStyle = K.line; x.fillRect(X - w, T, 2 * w, H);
      x.strokeStyle = K.ink; x.lineWidth = 3; x.strokeRect(40, T, 360, H);
      txt(x, 'p', 60, T - 14, K.red, 'italic 24px Georgia,serif'); txt(x, 'n', 370, T - 14, K.blue, 'italic 24px Georgia,serif');
      const sp = Math.min(60, i * 8) * (p.v > 0 ? 1 : 0);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
        const W = p.v > 0 && i > 0.01 ? 168 : 150 - w + 20, q = ((c * W) / 6 + t * sp) % W;
        dot(x, 50 + q, T + 24 + r * 37, 6, '#fff', K.red); dot(x, 390 - q, T + 24 + r * 37, 6, K.blue);
      }
      txt(x, 'Grey: depletion layer', 220, T + H + 32, K.text, small, 'center'); txt(x, 'Rings: holes. Dots: electrons.', 220, T + H + 56, K.text, small, 'center');
      const ox = 700, oy = 330, sx = 130, sy = 24; ln(x, [[480, oy], [830, oy]], K.text, 2); ln(x, [[ox, 60], [ox, 400]], K.text, 2);
      const pts: Pt[] = []; for (let v = -1.6; v <= 0.8; v += 0.01) { const y = oy - diodeCur(v) * sy; pts.push([ox + v * sx, Math.max(60, y)]); if (y < 60) break; }
      ln(x, pts, K.blue, 4); dot(x, ox + Math.max(-1.6, p.v) * sx, Math.max(60, oy - i * sy), 9, K.gold, K.ink); txt(x, 'V', 815, oy + 26); txt(x, 'I', ox + 12, 76);
    },
  },
};
