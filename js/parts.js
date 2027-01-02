/* 共用的小零件：文字、金額、骰子、印章、鈔票 */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
/* 手機開了「減少動態效果」：不轉、不飛、不撒紙花，但是節奏一樣，不能跳過。
   在歡迎畫面可以只為這個遊戲把特效叫回來，也可以放假；沒有選過就照手機的設定 */
const MOTION = 'keep-the-change.motion', quiet = matchMedia('(prefers-reduced-motion: reduce)');
const CALM = {
  pick: (() => { try { const v = localStorage.getItem(MOTION); return v === 'on' || v === 'off' ? v : ''; } catch (e) { return ''; } })(),
  get asked() { return quiet.matches; }, get matches() { return this.pick ? this.pick === 'off' : quiet.matches; },
  set(v) { this.pick = v; try { localStorage.setItem(MOTION, v); } catch (e) { /* 記不住就只有這一次 */ } this.show(); },
  show() { document.documentElement.classList.toggle('calm', this.matches); }
};
CALM.show(); quiet.addEventListener && quiet.addEventListener('change', () => CALM.show());
const wait = ms => new Promise(r => setTimeout(r, ms));
/* 等動畫跑完；手機暫停動畫的時候，時間到了也會繼續，不會卡住 */
const ended = (a, ms) => Promise.race([a.finished.catch(() => {}), wait(ms + 160)]);
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* 長句排滿一整行才換行；數字和單位不分開，最後兩個字連同後面的標點綁在一起，不會有一個字自己掉到下一行 */
const para = t => {
  if (t[0] === '<') return t; /* 已經排好的 */
  t = t.replace(/(\d) (?=[\u4e00-\u9fff])/g, '$1\u00a0').replace(/([\u4e00-\u9fff]) (?=[A-Z$€£¥\d-])/g, '$1\u00a0'); if (t.length < 9) return `<span class="nb">${t}</span>`;
  const at = t.search(/(?:[\u4e00-\u9fff\w][^\u4e00-\u9fff\w]*){2}$/), k = at < 1 || t.length - at > 9 ? t.length - 2 : at;
  return `${t.slice(0, k)}<span class="nb">${t.slice(k)}</span>`;
};
/* 短句：一句一塊，只在句子之間換行 */
const lines = t => t.split(/(?<=[。，！？])/).map(s => `<span class="sen">${s}</span>`).join('');

/* 地名和國家能排一行就排一行，差一點放不下時兩個一起縮 */
const sub = root => $$('.head .sub', root).forEach(e => {
  const [b, c] = e.children; if (!c) return; b.style.fontSize = c.style.fontSize = ''; if (!e.clientWidth || c.offsetTop < b.offsetTop + b.offsetHeight) return;
  const big = [b, c].map(x => parseFloat(getComputedStyle(x).fontSize));
  for (let k = .98; k > .79; k -= .02) { [b, c].forEach((x, i) => { x.style.fontSize = (big[i] * k).toFixed(1) + 'px'; }); if (c.offsetTop < b.offsetTop + b.offsetHeight) return; }
  b.style.fontSize = c.style.fontSize = '';
});
/* 幾行字 */
const rows = e => { const r = document.createRange(); r.selectNodeContents(e); let n = 0, y = -99; for (const q of r.getClientRects()) if (q.width && q.bottom > y + 9) { n++; y = q.bottom; } return n; };
/* 短的內文能一行就一行：差一點放不下時，字縮一點點，最小 16px。還是放不下才換行；縮一點點能少一行，也縮 */
const snug = root => { sub(root); $$('.story, .fact, .tell, .left, .quip, .prize > span, .title p, .foot p:not(.by), .jack .txt > p', root).forEach(e => {
  if (e.matches('.sum')) return; e.style.cssText = ''; e.classList.remove('one'); const line = parseFloat(getComputedStyle(e).lineHeight) || 24; if (!e.clientHeight || e.clientHeight < line * 1.6) return;
  const box = e.getBoundingClientRect(), slip = $('.slip', e.parentElement), s = slip && slip.getBoundingClientRect(), beside = s && s.bottom > box.top + 4 ? box.right - slip.offsetLeft - slip.offsetParent.getBoundingClientRect().left + 16 : 0;
  const fs = parseFloat(getComputedStyle(e).fontSize), r = document.createRange(), tryIn = room => { const w = r.getBoundingClientRect().width, f = Math.min(fs, Math.floor(fs * room / w * 20) / 20); if (f < 16) return false; e.style.fontSize = f + 'px'; if (r.getBoundingClientRect().width <= room + .5) return true; e.style.fontSize = Math.max(16, f - .1) + 'px'; return r.getBoundingClientRect().width <= room + .5; };
  e.classList.add('one'); r.selectNodeContents(e); const room = e.clientWidth - Math.max(0, beside);
  if (tryIn(room)) return; if (beside > 0) { e.style.clear = 'both'; if (tryIn(e.clientWidth) && root.scrollHeight <= root.clientHeight + 1) return; e.style.clear = ''; } if (e.matches('.prize > span') && e.parentElement.clientWidth > room) { e.style.flexBasis = '100%'; if (tryIn(e.parentElement.clientWidth)) return; } e.style.cssText = ''; e.classList.remove('one');
  /* 印章旁邊太窄，排成三行以上就搬到印章下面 */
  if (beside > 0 && innerWidth < 700) { const n = rows(e), y = root.scrollHeight; e.style.clear = 'both'; if (n < 3 || rows(e) >= n || root.scrollHeight > Math.max(y, root.clientHeight + 1)) e.style.clear = ''; }
  const n = rows(e); for (let f = fs - .25; f >= 16; f -= .25) { e.style.fontSize = f + 'px'; if (rows(e) < n) return; } e.style.fontSize = '';
}); };

/* 金額 */
const toTWD = ([n, cur]) => n / RATES[cur] * RATES.TWD;
const num = n => Math.round(Math.abs(n)).toLocaleString('en-US');
const money = (twd, cur = 'TWD') => { const v = twd / RATES.TWD * RATES[cur]; return (Math.round(v) < 0 ? '−' : '') + SIGN[cur] + num(v); };
/* 短的寫法：1,234 萬、1.2 億 */
const brief = (twd, cur = 'TWD') => { const v = twd / RATES.TWD * RATES[cur], a = Math.abs(v), f = (n, u) => `${n < 100 ? (Math.round(n * 10) / 10).toLocaleString('en-US') : Math.round(n).toLocaleString('en-US')} ${u}`; return (v < 0 ? '−' : '') + (a < 1e4 ? Math.round(a).toLocaleString('en-US') : a < 1e8 ? f(a / 1e4, '萬') : f(a / 1e8, '億')); };
/* 後面要接「元」的時候：3,200 元、6.1 億元 */
const yuan = twd => { const b = brief(twd); return /\d$/.test(b) ? `${b} 元` : `${b}元`; };
const tea = twd => twd < TEA ? '買不到一杯珍珠奶茶' : `大約 ${num(twd / TEA)} 杯珍珠奶茶`;
/* League Gothic 的數字很窄，一行放得下多大就多大 */
const fit = (el, max) => { el.style.fontSize = max + 'px'; const room = el.parentElement.clientWidth, w = el.scrollWidth; if (w > room && room > 0) el.style.fontSize = Math.floor(max * room / w) + 'px'; };
const countUp = (el, to, write, ms = 900) => new Promise(done => {
  const t0 = performance.now(), step = t => { const k = Math.min(1, (t - t0) / ms), e = 1 - (1 - k) ** 3; el.textContent = write(to * e); k < 1 ? requestAnimationFrame(step) : done(); };
  requestAnimationFrame(step);
});

/* 骰子的點 */
const PIPS = { 1: [[.5, .5]], 2: [[.25, .25], [.75, .75]], 3: [[.25, .25], [.5, .5], [.75, .75]], 4: [[.25, .25], [.75, .25], [.25, .75], [.75, .75]],
  5: [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]], 6: [[.25, .22], [.75, .22], [.25, .5], [.75, .5], [.25, .78], [.75, .78]] };
const pips = (n, size, r1, r) => PIPS[n].map(([x, y]) => `<circle cx="${x * size}" cy="${y * size}" r="${n === 1 ? r1 : r}"/>`).join('');
const flatDie = n => `<svg class="die2" viewBox="0 0 40 40" aria-hidden="true"><rect x="1" y="1" width="38" height="38" rx="9"/>${pips(n, 40, 6, 4)}</svg>`;
const keyDie = n => `<svg viewBox="0 0 100 100" aria-hidden="true">${pips(n, 100, 17, 10.5)}</svg>`;

/* 護照章：四種外形，中間是那個景點的圖。無價的蓋紅色，其他蓋深藍。
   缺墨是直接畫在上面的小白點，不用遮罩，任何瀏覽器都看得到。 */
let uid = 0;
const ORDER = Object.keys(PLACES);
const specks = seed => { let s = seed * 7919 + 13, d = ''; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) { const a = r() * 6.28, q = 68 + r() * 13, x = 80 + Math.cos(a) * q, y = 70 + Math.sin(a) * q * .86, w = .7 + r() * 1.7; d += `M${x.toFixed(1)} ${y.toFixed(1)}l${w.toFixed(1)} ${(-w * .8).toFixed(1)} ${(w * .9).toFixed(1)} ${w.toFixed(1)}-${w.toFixed(1)} ${(w * .9).toFixed(1)}z`; } return d; };
const stamp = (id, date, art = id) => {
  const p = PLACES[id], i = ORDER.indexOf(id), k = i * 7 % 4, a = 'arc' + uid++, EN = p.en.toUpperCase(), fs = (room, max) => Math.min(max, room / (EN.length * .455)).toFixed(1);
  const pic = (y, s) => `<svg class="art" x="${80 - s / 2}" y="${y}" width="${s}" height="${s}" viewBox="0 0 120 120">${ART[art]}</svg>`;
  const en = (y, room, max = 19) => `<text class="en" x="80" y="${y}" font-size="${fs(room, max)}">${EN}</text>`, low = y => `<text class="zh" x="80" y="${y}" font-size="${Math.min(14, 84 / p.zh.length)}">${p.zh}</text><text class="dt" x="80" y="${y + 14}" font-size="14">${date}</text>`;
  const body = [
    `<circle class="ln" cx="80" cy="70" r="67"/><circle class="ln th" cx="80" cy="70" r="61"/><path id="${a}" fill="none" d="M32 74a48 48 0 0 1 96 0"/><text class="en" font-size="${fs(128, 17)}"><textPath href="#${a}" startOffset="50%">${EN}</textPath></text>${pic(36, 52)}${low(102)}`,
    `<rect class="ln" x="4" y="6" width="152" height="128" rx="7"/><rect class="ln th" x="9" y="11" width="142" height="118" rx="3"/>${en(29, 134)}<path class="ln th" d="M9 35h142M9 99h142"/>${pic(38, 58)}${low(112)}`,
    `<ellipse class="ln" cx="80" cy="70" rx="77" ry="66"/><ellipse class="ln th" cx="80" cy="70" rx="71" ry="60"/>${en(34, 96, 17)}${pic(37, 54)}${low(104)}`,
    `<path class="ln" d="M30 5h100l26 26v78l-26 26H30L4 109V31z"/><path class="ln th" d="M33 11h94l23 23v72l-23 23H33l-23-23V34z"/>${en(29, 106, 18)}<path class="ln th" d="M22 35h116M14 99h132"/>${pic(38, 58)}${low(112)}`
  ][k];
  return `<svg class="stamp${p.kind === 'free' ? ' red' : ''}" viewBox="0 0 160 140" role="img" aria-label="${p.spot}，${p.zh}，${date}">${body}<path class="spk" d="${specks(i + 1)}"/>${S.buys.some(b => DEALS[b.d].at === id && DEALS[b.d].kind === 'good') ? '<g class="heart"><circle cx="136" cy="116" r="17"/><path d="M136 126c-16-10-11-22-4-21 2 0 3 1 4 3 1-2 2-3 4-3 7-1 12 11-4 21z"/></g>' : ''}</svg>`;
};
const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('.'); };

/* 一張鈔票（自己畫的，不是任何一國的真鈔） */
const note = (id, n) => { const s = n.toLocaleString('en-US');
  return `<svg class="note" viewBox="0 0 340 160" aria-hidden="true"><rect class="bd" x="3" y="3" width="334" height="154" rx="5"/><rect class="tn" x="13" y="13" width="314" height="134"/><rect class="bd" x="24" y="24" width="292" height="112"/><path class="x" fill="url(#h)" d="M24 24h26v112H24z"/><ellipse class="tn" cx="254" cy="80" rx="52" ry="50"/><svg class="art" x="212" y="38" width="84" height="84" viewBox="0 0 120 120">${ART[id]}</svg><text x="60" y="98" font-size="${s.length > 6 ? 62 : 70}">${s}</text><text x="61" y="125" font-size="19">${PLACES[id].co.toUpperCase()}</text><text x="61" y="42" font-size="16">${s}</text></svg>`; };
