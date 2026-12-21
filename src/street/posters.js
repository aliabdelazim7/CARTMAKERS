// The banners on the walls of the visitor's shop: what running the store looks like.
const INK = '#101828', LIME = '#c7f36b';
const poster = (field, ink, title, draw) => (g, w, h) => {
  g.fillStyle = field; g.fillRect(0, 0, w, h);
  g.fillStyle = ink; g.strokeStyle = ink; g.lineWidth = 14; g.lineCap = g.lineJoin = 'round';
  draw(g);
  g.fillStyle = ink; g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle';
  let size = 62;
  do { g.font = `800 ${size}px Alexandria, Tahoma`; size -= 2; } while (g.measureText(title).width > w - 60);
  g.fillText(title, w / 2, h - 86);
};
const line = (g, points) => { g.beginPath(); points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const round = (g, x, y, w, h, r, color) => { g.fillStyle = color; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const dot = (g, x, y, r, color) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };

export const POSTERS = [
  poster(LIME, INK, 'المبيعات', (g) => { [120, 175, 150, 235, 310].forEach((v, i) => round(g, 62 + i * 66, 430 - v, 48, v, 8, i === 4 ? INK : '#5f7d1c')); line(g, [[80, 250], [150, 200], [215, 215], [285, 130], [355, 78]]); }),
  poster('#fff', INK, 'أوردر جديد', (g) => { round(g, 130, 60, 180, 350, 30, INK); round(g, 144, 78, 152, 314, 18, '#eef1e8'); round(g, 70, 130, 300, 104, 20, LIME); dot(g, 316, 182, 28, INK); round(g, 110, 158, 160, 16, 8, INK); round(g, 160, 190, 110, 14, 7, '#5f7d1c'); }),
  poster('#ff7a5c', INK, 'الشحن', (g) => { round(g, 56, 170, 200, 170, 12, '#fff'); round(g, 264, 220, 122, 120, 12, INK); round(g, 300, 240, 66, 44, 6, '#ffd8cd'); for (const x of [130, 316]) { dot(g, x, 350, 36, INK); dot(g, x, 350, 14, '#fff'); } round(g, 142, 170, 28, 170, 0, LIME); }),
  poster('#24427a', '#fff', 'الدفع', (g) => { g.save(); g.translate(220, 240); g.rotate(-0.16); round(g, -160, -100, 320, 200, 22, LIME); round(g, -160, -58, 320, 40, 0, INK); round(g, -132, 30, 120, 18, 9, INK); g.restore(); }),
  poster('#101828', LIME, 'المنتجات', (g) => { [[60, 80], [230, 80], [60, 250], [230, 250]].forEach(([x, y], i) => { round(g, x, y, 150, 150, 14, ['#ff7a5c', LIME, '#6fa8ff', '#fff'][i]); round(g, x + 58, y, 34, 150, 0, '#10182830'); }); }),
  poster('#fff', INK, 'التوصيل', (g) => { round(g, 50, 60, 340, 350, 18, '#dfe8d0'); g.strokeStyle = '#fff'; g.lineWidth = 26; line(g, [[50, 180], [390, 260]]); line(g, [[180, 60], [150, 410]]); g.strokeStyle = INK; g.lineWidth = 10; g.setLineDash([4, 24]); line(g, [[110, 350], [165, 270], [290, 200]]); g.setLineDash([]); dot(g, 110, 350, 20, INK); dot(g, 300, 150, 44, '#ff7a5c'); g.beginPath(); g.moveTo(262, 172); g.lineTo(338, 172); g.lineTo(300, 236); g.fill(); dot(g, 300, 150, 17, '#fff'); }),
  poster('#6fa8ff', INK, 'العملاء', (g) => { [[130, 210, '#fff'], [310, 210, '#fff'], [220, 180, INK]].forEach(([x, y, c], i) => { const r = i === 2 ? 58 : 44; dot(g, x, y, r, c); g.beginPath(); g.ellipse(x, y + r * 2.6, r * 1.6, r * 1.45, 0, Math.PI, 0); g.fill(); }); }),
  poster(LIME, INK, 'مفتوح 24 ساعة', (g) => { dot(g, 220, 235, 160, INK); dot(g, 220, 235, 132, '#fff'); line(g, [[220, 235], [220, 140]]); line(g, [[220, 235], [290, 270]]); dot(g, 220, 235, 14, '#ff7a5c'); }),
];
