// Draws a fluorescence-micrograph style field of neurons into every canvas[data-neurons],
// and runs the reading-progress "action potential" on paper pages.
{
const CHANNELS = ['70,217,255', '184,255,74', '255,179,71', '255,79,178', '157,123,255'];
let seed = 1;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const between = (a, b) => a + (b - a) * rnd();
function branch(ctx, x, y, ang, len, w, depth, col, alpha) {
  const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len, bend = between(-0.35, 0.35) * len;
  ctx.strokeStyle = `rgba(${col},${alpha})`;
  ctx.lineWidth = w;
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.quadraticCurveTo((x + ex) / 2 - Math.sin(ang) * bend, (y + ey) / 2 + Math.cos(ang) * bend, ex, ey);
  ctx.stroke();
  if (depth >= 4 || len < 6) return;
  const kids = depth < 2 ? 2 : (rnd() < 0.55 ? 2 : 1);
  for (let k = 0; k < kids; k++) {
    const spread = kids === 1 ? between(-0.3, 0.3) : (k ? 1 : -1) * between(0.25, 0.6);
    branch(ctx, ex, ey, ang + spread, len * between(0.58, 0.8), Math.max(w * 0.62, 0.35), depth + 1, col, alpha * 0.92);
  }
}
function neuron(ctx, x, y, s, col, alpha, glow) {
  ctx.save(); ctx.lineCap = 'round';
  if (glow) { ctx.shadowColor = `rgba(${col},0.9)`; ctx.shadowBlur = 14 * s; }
  const arms = 5 + Math.floor(rnd() * 3);
  for (let i = 0; i < arms; i++) branch(ctx, x, y, (i / arms) * 6.283 + between(-0.4, 0.4), between(26, 46) * s, 2.4 * s, 0, col, alpha);
  const r = 6 * s, g = ctx.createRadialGradient(x, y, 0, x, y, r * 1.6);
  g.addColorStop(0, `rgba(255,255,255,${Math.min(1, alpha + 0.2)})`);
  g.addColorStop(0.35, `rgba(${col},${alpha})`);
  g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 1.6, 0, 6.283); ctx.fill();
  ctx.restore();
}
function field(c) {
  const W = c.clientWidth, H = c.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
  c.width = W * dpr; c.height = H * dpr;
  const ctx = c.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
  seed = Number(c.dataset.seed || 7);
  const small = W < 600, s = small ? 0.7 : 0.95;
  const count = Math.round(W * H / (small ? 15000 : 20000));
  for (let i = 0; i < count; i++) neuron(ctx, between(-20, W + 20), between(-20, H + 20), between(0.45, 0.95) * s, CHANNELS.at(Math.floor(rnd() * 5)), between(0.12, 0.3), false);
  if (c.dataset.hero) {
    neuron(ctx, W * (small ? 0.82 : 0.84), H * 0.5, 1.8 * s, '255,79,178', 1, true);
    neuron(ctx, W * 0.64, H * 0.78, 1.1 * s, '70,217,255', 0.7, true);
  }
}
document.querySelectorAll('canvas[data-neurons]').forEach(c => { const ro = new ResizeObserver(() => field(c)); ro.observe(c); });

// reading progress as a signal travelling down an axon
const axon = document.querySelector('.axon');
if (axon) {
  const spike = axon.querySelector('i'), article = document.querySelector('.read');
  const update = () => {
    const r = article.getBoundingClientRect(), total = r.height - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / Math.max(total, 1)));
    spike.style.top = (p * 100).toFixed(2) + '%';
    axon.style.setProperty('--p', p.toFixed(3));
    axon.classList.toggle('on', r.top < innerHeight * 0.35);
  };
  addEventListener('scroll', update, {passive: true});
  addEventListener('resize', update);
  update();
}
}
