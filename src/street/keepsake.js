import { SIGN, drawSign, ease, neonAt, span } from './sign.js';

// The visitor's own shop as a story-sized picture and a short film, painted over two pictures of the street
// (public/street/mine-*.webp, from scripts/render-street.mjs), so it works on any phone, with or without 3D.
export const SIZE = [1080, 1920];
export const LENGTH = 7; // seconds
const FILM = { width: 720, height: 1280, fps: 30 };
// Where things are in those pictures: x, y, width, height.
const BOARD = [189, 379.5, 702, 146.5], BACK_WALL = [346, 655, 388, 81], DOOR = [191, 537, 696, 430], PUDDLE = [194, 1414, 691, 142];
const FOCUS = [540, 700];

const image = (src) => new Promise((done, fail) => { const i = new Image(); i.onload = () => done(i); i.onerror = fail; i.src = src; });
const sheet = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); return c; };
const RAIN = Array.from({ length: 70 }, (_, i) => [(i * 397) % 1080, (i * 631) % 1920, 1500 + (i * 83) % 700, 34 + (i * 7) % 30]);

export async function createKeepsake({ name, color }) {
  const [shut, open, logo] = await Promise.all(['/street/mine-shut.webp', '/street/mine-open.webp', '/assets/cartmakers-logo-on-dark.webp'].map(image));
  await Promise.all([document.fonts.load('800 60px Alexandria', name), document.fonts.load('600 40px Alexandria', 'محلي cart')]);
  const off = sheet(...SIGN, (g) => drawSign(g, name, color, false)), on = sheet(...SIGN, (g) => drawSign(g, name, color, true));
  const light = sheet(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, `${color}88`); r.addColorStop(0.4, `${color}30`); r.addColorStop(1, `${color}00`); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
  // The sign upside down in the wet road, smeared downwards.
  const wet = sheet(...SIGN, (g) => { g.translate(0, SIGN[1]); g.scale(1, -1); g.globalAlpha = 0.16; for (let i = -4; i <= 4; i++) g.drawImage(on, 0, i * 9); });

  // One moment of the film, on a canvas of any size with the same proportions.
  function paint(g, t) {
    const neon = neonAt(t - 0.5), up = span(t, 1.5, 3.2), zoom = 1 + 0.14 * ease((t - 1.5) / 4), words = span(t, 3.8, 4.6), k = g.canvas.width / SIZE[0];
    g.setTransform(k * zoom, 0, 0, k * zoom, k * FOCUS[0] * (1 - zoom), k * FOCUS[1] * (1 - zoom));
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    g.drawImage(shut, 0, 0);
    if (up > 0) {
      const [x, y, w, h] = DOOR, left = h * (1 - up);
      g.globalAlpha = up; g.drawImage(open, 0, 0); g.globalAlpha = 1;
      g.drawImage(open, x, y, w, h, x, y, w, h);
      if (left > 1) g.drawImage(shut, x, y + h - left, w, left, x, y, w, left);
    }
    g.globalAlpha = 1 - neon * 0.8; g.drawImage(off, ...BOARD);
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = neon; g.drawImage(on, ...BOARD); g.drawImage(light, -10, -100, 1100, 1100);
    g.drawImage(wet, ...PUDDLE); g.globalAlpha = neon * 0.5; g.drawImage(light, 40, 1080, 1000, 800);
    g.globalAlpha = up; if (up > 0.6) g.drawImage(on, ...BACK_WALL);
    g.globalAlpha = 0.2; g.strokeStyle = '#a9c2ee'; g.lineWidth = 1.6; g.beginPath();
    for (const [x, y, speed, long] of RAIN) { const at = (y + t * speed) % 1960 - 40; g.moveTo(x, at); g.lineTo(x + 2, at + long); }
    g.stroke();

    // The words keep clear of the top and bottom of a story, where the apps put their own buttons.
    g.setTransform(k, 0, 0, k, 0, 0); g.globalCompositeOperation = 'source-over';
    const shade = g.createLinearGradient(0, 1080, 0, 1560); shade.addColorStop(0, '#070a1400'); shade.addColorStop(1, '#070a14e6');
    g.globalAlpha = words; g.fillStyle = shade; g.fillRect(0, 1080, 1080, 840);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillStyle = '#fff';
    g.font = '800 68px Alexandria, Tahoma'; g.fillText('محلي فتح. افتح محلك إنت كمان', 540, 1330, 960);
    g.drawImage(logo, 540 - 230, 1412, 460, 70);
    g.direction = 'ltr'; g.font = '600 40px Alexandria, Tahoma'; g.fillStyle = '#c7f36b'; g.fillText('cart-makers.com', 540, 1540);
    g.globalAlpha = 1;
  }

  const picture = () => new Promise((done) => sheet(...SIZE, (g) => paint(g, LENGTH)).toBlob(done, 'image/jpeg', 0.92));

  // An ordinary MP4 (H.264), which is what WhatsApp and Instagram take. Null where the browser cannot make one.
  async function film(onProgress, signal) {
    const { width, height, fps } = FILM, bitrate = 4_000_000;
    if (typeof VideoEncoder === 'undefined') return null;
    const { Output, Mp4OutputFormat, BufferTarget, CanvasSource, canEncodeVideo } = await import('mediabunny');
    if (!await canEncodeVideo('avc', { width, height, bitrate })) return null;
    const canvas = sheet(width, height, () => {}), g = canvas.getContext('2d', { alpha: false });
    const output = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target: new BufferTarget() });
    const source = new CanvasSource(canvas, { codec: 'avc', bitrate, keyFrameInterval: 2 });
    output.addVideoTrack(source, { frameRate: fps });
    await output.start();
    for (let i = 0, frames = LENGTH * fps; i < frames; i++) {
      if (signal?.aborted) { await output.cancel(); return null; }
      paint(g, i / fps);
      await source.add(i / fps, 1 / fps);
      if (i % 5 === 0) { onProgress?.(i / frames, canvas); await new Promise((r) => setTimeout(r)); } // lets taps through
    }
    await output.finalize();
    return new Blob([output.target.buffer], { type: 'video/mp4' });
  }
  return { paint, picture, film };
}
