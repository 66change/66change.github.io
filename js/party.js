/* 慶祝：鈔票、硬幣、彩紙，全部畫在一張 canvas 上，沒有東西在飛就停下來 */
const Party = (() => {
  const cv = $('#fx'), g = cv.getContext('2d'), INK = '#24504D', COL = ['#FFFDF6', '#8CC6B4', '#FFFDF6', '#E0655D', '#FADD92'];
  let bits = [], raf = 0, W = 0, H = 0, t0 = 0;
  const size = () => { const d = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; if (cv.width !== Math.round(W * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); } g.setTransform(d, 0, 0, d, 0, 0); };
  const draw = b => {
    g.save(); g.translate(b.x, b.y); g.rotate(b.r); g.lineWidth = 1.5; g.strokeStyle = INK; g.fillStyle = b.c;
    if (b.k === 'note') { const w = b.s * 2.1, h = b.s, f = Math.cos(b.f); g.scale(1, Math.abs(f) * .8 + .2); g.fillRect(-w / 2, -h / 2, w, h); g.strokeRect(-w / 2, -h / 2, w, h); g.strokeRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6); g.beginPath(); g.arc(0, 0, h * .24, 0, 7); g.stroke(); }
    else if (b.k === 'coin') { g.scale(Math.abs(Math.cos(b.f)) * .9 + .1, 1); g.beginPath(); g.arc(0, 0, b.s * .55, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(0, 0, b.s * .36, 0, 7); g.stroke(); }
    else { g.scale(1, Math.cos(b.f)); g.fillRect(-b.s * .3, -b.s * .18, b.s * .6, b.s * .36); }
    g.restore();
  };
  const tick = t => {
    const dt = Math.min(.04, (t - t0) / 1000); t0 = t; g.clearRect(0, 0, W, H);
    bits = bits.filter(b => b.y < H + 60 && b.x > -90 && b.x < W + 90);
    for (const b of bits) { b.vy += b.gr * dt; b.vx *= 1 - .6 * dt; b.x += b.vx * dt + Math.sin(b.f) * b.sw; b.y += b.vy * dt; b.r += b.vr * dt; b.f += b.vf * dt; draw(b); }
    raf = bits.length ? requestAnimationFrame(tick) : 0;
  };
  const add = (n, make) => { if (CALM.matches) return; size(); for (let i = 0; i < n && bits.length < 420; i++) bits.push({ r: Math.random() * 6, vr: Math.random() * 6 - 3, f: Math.random() * 6, vf: 3 + Math.random() * 7, sw: .5, c: pick(COL), gr: 420, ...make(i) }); if (!raf && bits.length) { t0 = performance.now(); raf = requestAnimationFrame(tick); } };
  const s = () => Math.max(13, Math.min(30, W / 34));
  return {
    /* 從天上掉下來 */
    rain(n) { add(n, () => ({ k: Math.random() < .72 ? 'note' : 'coin', x: Math.random() * W, y: -40 - Math.random() * 60, vx: Math.random() * 60 - 30, vy: 90 + Math.random() * 180, s: s() * (.8 + Math.random() * .7), gr: 160, sw: 1.2 })); },
    /* 從某個點噴出來 */
    burst(n, el) { const a = cv.getBoundingClientRect(), b = el.getBoundingClientRect(), x = b.left - a.left + b.width / 2, y = b.top - a.top + b.height / 2; add(n, () => { const q = -Math.PI / 2 + (Math.random() - .5) * 2.4, v = 320 + Math.random() * 420; return { k: pick(['note', 'note', 'coin', 'bit']), x, y, vx: Math.cos(q) * v, vy: Math.sin(q) * v, s: s() * (.7 + Math.random() * .7), gr: 900 }; }); },
    /* 左右兩邊的彩炮 */
    cannon(n) { add(n, i => { const l = i % 2, q = (l ? -60 : -120) * Math.PI / 180 + (Math.random() - .5) * .7, v = H * (.9 + Math.random() * .75); return { k: pick(['bit', 'bit', 'note', 'coin']), x: l ? -10 : W + 10, y: H * .96, vx: Math.cos(q) * v, vy: Math.sin(q) * v, s: s() * (.8 + Math.random() * .8), gr: H * 1.1 }; }); },
    clear() { bits = []; }
  };
})();
