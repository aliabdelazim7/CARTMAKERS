// The neon sign, drawn flat: the street wraps it on a shop, the keepsake paints it on a picture.
export const SIGN = [1024, 214];

export function drawSign(g, text, color, on) {
  const [w, h] = SIGN;
  let size = 128;
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.lineJoin = 'round';
  do { g.font = `800 ${size}px Alexandria, Tahoma`; size -= 4; } while (g.measureText(text).width > w - 110 && size > 30);
  if (!on) {
    g.strokeStyle = '#97a3b8'; g.lineWidth = 2; g.fillStyle = '#5b667a';
    g.fillText(text, w / 2, h / 2); g.strokeText(text, w / 2, h / 2);
    return;
  }
  g.shadowColor = color; g.strokeStyle = color; g.lineWidth = 5;
  for (const blur of [46, 24, 11]) { g.shadowBlur = blur; g.strokeText(text, w / 2, h / 2); }
  g.shadowBlur = 0; g.fillStyle = '#fff'; g.globalAlpha = 0.94;
  g.fillText(text, w / 2, h / 2);
}

export const ease = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
export const span = (t, a, b) => ease((t - a) / (b - a));

// Neon starting up: times at which it catches or drops out.
const FLICKER = [0.1, 0.19, 0.35, 0.44, 0.5, 0.59, 0.8];
export const neonAt = (t) => { let on = 0; FLICKER.forEach((f, i) => { if (t > f) on = i % 2 ? 0.05 : 1; }); return on; };
