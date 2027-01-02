/* 遊戲本身：棋盤、擲骰、走格、到站 */
const SIZE = 24;
const SPECIAL = { home: ['Start', '從這裡出發', '家'], lotto: ['Jackpot', '樂透', '大獎'], ...SCENE, air: ['Airport', '候機室', '自由選'], bag: ['Baggage', '行李轉盤', '看運氣'] };

/* 不是景點，可是會送你東西的：[英文, 中文, 從哪裡來] */
const FOLK = { ...Object.fromEntries(Object.keys(KIN).map(k => ['kin' + k, ['Family Tree', KIN[k][0] + '的族譜', '餐桌']])), kinall: ['The Whole Menu', '菜單全部打勾', '餐桌'], bag: ['Baggage', '行李轉盤', '機場'], odd: ['Bank of Odd Cents', '零頭存摺', '分行很多'], tip: ['Small Change', '零錢回來了', '朋友'], clerk: ['Your Banker', '零頭銀行的行員', '分行很多'] };

/* ── 存檔：只存在這台裝置的瀏覽器裡。第一版存的印章和家當都還讀得到 ── */
const KEY = 'keep-the-change.v1';
const fresh = () => ({ v: 1, pos: 0, board: [], stamps: {}, tick: {}, loot: [], laps: 0, trip: 0, shown: {}, cur: 'TWD', sound: true, done: false, buys: [], debt: 0, flow: 0, bill: 0, share: 0, book: 1, decks: {}, set: [], tips: [], kept: 0, coins: 0, met: [], past: null, ate: {}, smug: [], kin: [], slips: [], odd: 0, oddN: 0, settled: 0, read: 0, told: { bag: 0, home: 0, owe: 0 } });
/* 一本護照 120 個章，從所有景點裡挑。沒去過的先，然後是還有第二個故事的，都聽過的排最後。
   第一本一定有全部的基本款，還有蒙古奶茶、瑞士的銀行、杜拜、咖啡和企鵝。已經蓋過章的、還在棋盤上的會留著 */
const PAGE = 120, STARS = ['mn', 'ch', 'ae', 'et', 'aq'];
const compose = (s, old = []) => {
  const met = id => s.loot.filter(l => l.id === id).length, first = !s.loot.length, rank = id => met(id) ? (met(id) < 2 && Array.isArray(AGAIN[id]) ? 2 : 3) : BASICS.includes(id) || (first && STARS.includes(id)) ? 0 : 1;
  const stay = STOPS.filter(id => old.includes(id)), rest = shuffle(STOPS.filter(id => !old.includes(id))).sort((a, b) => rank(a) - rank(b)), set = [...stay, ...rest.slice(0, Math.max(0, PAGE - stay.length))];
  /* 每一本至少有四個地方中得到樂透 */
  for (const id of rest.filter(x => LOTTO.includes(x) && !set.includes(x))) { if (set.filter(x => LOTTO.includes(x)).length >= 4) break; let i = set.length - 1; while (i >= 0 && (old.includes(set[i]) || rank(set[i]) < 1 || LOTTO.includes(set[i]))) i--; if (i < 0) break; set[i] = id; }
  return old.length ? set : shuffle(set);
};
const S = (() => {
  const s = fresh();
  try {
    const o = JSON.parse(localStorage.getItem(KEY));
    if (o && o.v === 1) {
      for (const k in o.tick || {}) if (o.tick[k] === '虛胖') o.tick[k] = '沒賺到'; /* 這個章以前叫虛胖 */
      if (o.read) s.read = 1; if (o.told) for (const k in s.told) s.told[k] = [].concat(o.told[k])[0] > 0 ? 1 : 0;
      if (Array.isArray(o.board) && o.board.length === SIZE && o.board[0] === 'home' && o.board.filter(b => b === 'lotto').length < 2 && o.board.slice(1).every(b => STOPS.includes(b) || DISH[b] || (SPECIAL[b] && b !== 'home'))) { s.board = o.board; s.pos = Number.isInteger(o.pos) && o.pos >= 0 && o.pos < SIZE ? o.pos : 0; }
      if (!o.book && !s.board.some(b => PLACES[b] && !(o.stamps && o.stamps[b]))) { s.board = []; s.pos = 0; } /* 以前只有 63 站，蓋滿的人直接換一盤新景點 */
      for (const k of [...Object.keys(SCENE), 'bag', 'home', 'haul', 'hi', 'sell', 'give', 'keep', 'wait', 'back', 'till', 'next', 'enough', 'beagle']) if (o.decks && Array.isArray(o.decks[k])) s.decks[k] = o.decks[k].filter(Number.isInteger);
      for (const k of ORDER) { if (o.stamps && typeof o.stamps[k] === 'string' && /^[\d.]{8,10}$/.test(o.stamps[k])) s.stamps[k] = o.stamps[k]; if (o.shown && Number.isInteger(o.shown[k])) s.shown[k] = o.shown[k]; if (o.tick && [...Object.values(DONE), ...Object.values(KIND).flatMap(q => q.tick)].includes(o.tick[k])) s.tick[k] = o.tick[k]; }
      if (Array.isArray(o.loot)) s.loot = o.loot.filter(l => l && KIND[l.kind] && typeof l.gift === 'string' && (FOLK[l.id] || ORDER.includes(l.id)) && !/[<>&]/.test(l.gift + (l.worth || '')) && (!l.cash || (Number.isFinite(l.cash[0]) && RATES[l.cash[1]])));
      for (const l of s.loot) if (l.id === 'gb') l.gift = PLACES.gb.gift; /* 這一站以前是愛丁堡動物園 */
      if (Array.isArray(o.buys)) s.buys = o.buys.filter(b => b && DEALS[b.d] && Number.isFinite(b.twd) && b.twd >= 0);
      for (const k of ['debt', 'flow', 'bill', 'share', 'kept', 'coins', 'tipLap', 'metLap', 'skip', 'odd', 'oddN', 'settled']) if (Number.isFinite(o[k])) s[k] = o[k];
      if (Array.isArray(o.tips)) s.tips = o.tips.filter(t => t && typeof t.who === 'string' && t.who.length < 20 && !/[<>&]/.test(t.who) && Number.isInteger(t.lap));
      if (Array.isArray(o.met)) s.met = o.met.filter(m => Number.isInteger(m) || ['twin', 'last'].includes(m));
      if (o.ate) for (const id of MENU) if ([1, 2, 3].includes(o.ate[id])) s.ate[id] = o.ate[id];
      if (Array.isArray(o.smug)) s.smug = MENU.map(id => DISH[id][9]).filter(t => t && o.smug.includes(t)).slice(0, 3);
      if (Array.isArray(o.kin)) s.kin = [...Object.keys(KIN), 'all'].filter(k => o.kin.includes(k));
      if (Array.isArray(o.slips)) s.slips = o.slips.filter(r => r && typeof r.w === 'string' && r.w.length < 20 && !/[<>&]/.test(r.w) && Number.isFinite(r.n) && r.n > 0 && /^\d\d\.\d\d$/.test(r.d)).slice(-40);
      if (s.kept > 0 && !('odd' in o)) { s.oddN = s.kept; s.odd = s.kept * 47; } /* 有存摺以前說過的「不用找了」，銀行自己估了一個數字 */
      if (o.past && ['worth', 'stamps', 'free', 'debt'].every(k => Number.isFinite(o.past[k]))) s.past = o.past;
      const on = Object.keys(s.stamps), set = Array.isArray(o.set) ? [...new Set(o.set.filter(id => STOPS.includes(id)))] : [];
      s.set = set.length >= 100 && on.every(id => set.includes(id)) ? set : compose(s, [...new Set([...on, ...s.board.filter(b => PLACES[b])])]);
      s.laps = o.laps | 0; s.book = Math.max(1, o.book | 0); s.trip = o.trip | 0; s.sound = o.sound !== false; if (SIGN[o.cur]) s.cur = o.cur;
    }
  } catch (e) { /* 讀不到就重新開始 */ }
  if (!s.set.length) s.set = compose(s); s.done = Object.keys(s.stamps).length === s.set.length; return s;
})();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* 存不了也能玩 */ } };
/* 去過幾次。第一次說第一個故事，第二次說第二個，第三次再輪回來 */
const been = id => S.loot.filter(l => l.id === id).length, second = id => been(id) % 2 === 1 && !!AGAIN[id];
/* 蓋過章、還有一個故事沒聽過，這一圈也還沒去過 */
const more = id => S.set.includes(id) && stamped(id) && been(id) === 1 && Array.isArray(AGAIN[id]) && !S.loot.some(l => l.id === id && l.lap === S.laps);
const stamped = id => id in S.stamps, stampCount = () => Object.keys(S.stamps).length;
/* 錢分四種：手上的現金、置產、做善事、欠零頭銀行的。身家 = 手上 + 置產 - 欠的 */
const ASSET = ['ae', 'us', 'mc', 'sg', 'it'];
const sum = (a, f) => a.reduce((t, x) => t + f(x), 0), worthOf = l => l.cash ? toTWD(l.cash) : 0;
const hand = () => Math.round(100 + S.flow + sum(S.loot, l => ASSET.includes(l.id) ? 0 : worthOf(l)) - sum(S.buys, b => b.twd));
const owned = () => sum(S.loot, l => ASSET.includes(l.id) && !l.sold ? worthOf(l) : 0) + sum(S.buys, b => DEALS[b.d].kind === 'own' && !b.sold ? b.twd : 0);
const given = () => S.share + sum(S.buys, b => DEALS[b.d].kind === 'good' ? b.twd : 0);
const wealth = () => hand() + owned() - S.debt;
/* 做過善事的人，偶爾會收到另一種句子 */
const mood = twd => { const good = S.buys.map(b => DEALS[b.d].line).filter(Boolean); return good.length && Math.random() < .35 ? pick(good) : pick(MOOD.find(([top]) => twd < top)[1]); };

/* ── 棋盤 ── */
const table = $('#table'), token = $('#token'), card = $('#card'), stage = $('#stage'), cells = [];
/* 一疊牌抽完才會再洗，所以同一件事不會一直出現 */
const draw = (name, list) => { let d = (S.decks[name] || []).filter(i => list[i]); if (!d.length) d = shuffle(list.map((_, i) => i)); const i = d.pop(); S.decks[name] = d; save(); return list[i]; };
/* 每一圈整盤換新。每圈一格樂透、一格機場、一格行李、三格吃的，其他是景點和路上的小事（街上、旅館、咖啡店、火車站、碼頭、郵局）。
   景點怎麼挑：
   1. 還沒蓋章的先出現，最久沒看到的排前面，兩個故事都聽過的排最後。
   2. 同一個地方至少隔 REST 圈才會再出現。
   3. 空出來的格子，放去過一次、還有第二個故事的地方。
   4. 快蓋滿的時候剩下的地方很少，才會放寬到隔兩圈，不然會走不完。 */
const REST = 4, FULL = 16, prizes = () => LOTTO.filter(id => S.set.includes(id) && !stamped(id));
const deal = () => {
  const now = ++S.laps, seen = id => S.shown[id] === undefined ? -99 : S.shown[id], rested = id => now - seen(id) >= REST, old = id => been(id) > 1 ? 1 : 0, by = (a, b) => old(a) - old(b) || seen(a) - seen(b);
  const left = shuffle(S.set.filter(id => !stamped(id))).sort(by), b = Array(SIZE).fill('');
  let pack = []; const scene = () => { if (!pack.length) pack = shuffle(Object.keys(SCENE)); return pack.pop(); };
  b[0] = 'home'; const extra = shuffle([prizes().length ? 'lotto' : scene(), 'air', 'bag', scene(), ...servings(3)]); [3, 6, 9, 12, 15, 18, 21].forEach((s, i) => { b[s + Math.floor(Math.random() * 3) - 1] = extra[i]; });
  let bag = left.filter(rested).slice(0, FULL); const few = Math.min(6, left.length);
  if (bag.length < few) bag = bag.concat(left.filter(id => !bag.includes(id)).sort((x, y) => seen(x) - seen(y)).slice(0, few - bag.length));
  bag = bag.concat(shuffle(S.set.filter(id => more(id) && rested(id))).sort(by).slice(0, Math.max(0, FULL - 2 - bag.length))); bag.forEach(id => { S.shown[id] = now; });
  const mix = shuffle([...bag, ...Array.from({ length: SIZE - 8 - bag.length }, scene)]); S.board = b.map(x => x || mix.shift());
};
/* 棋盤上的章。做過善事的是一顆愛心 */
const tickOf = (id, t) => S.tick[id] === DONE.good || S.buys.some(b => DEALS[b.d].at === id && DEALS[b.d].kind === 'good') ? `<i class="tick good"><svg viewBox="0 0 60 54" aria-hidden="true"><path d="M30 52C9 37 2 27 2 16.500 2 7.500 8.500 2 16 2c6 0 11 3 14 8.500C33 5 38 2 44 2c7.500 0 14 5.500 14 14.500C58 27 51 37 30 52z"/></svg><span>${DONE.good}</span></i>` : `<i class="tick${t.length > 2 ? ' three' : ''}">${t}</i>`;
const paint = (i, flip) => {
  const id = S.board[i], c = cells[i], p = PLACES[id], f = DISH[id], [en, spot, zh] = p ? [p.en, p.spot, p.zh] : f || SPECIAL[id];
  const draw = () => { c.className = 'cell' + (p ? '' : f ? ' eat' : id === 'lotto' ? ' win' : ' sp') + (p && stamped(id) ? ' been' : '') + (zh.length > 5 ? ' long' : zh.length > 4 ? ' five' : zh.length > 3 ? ' four' : '') + (i === S.pos ? ' here' : ''); c.innerHTML = `<div class="face">${svg(id)}<div class="nm"><b lang="en">${en}</b><span>${spot}</span><small>${zh}</small></div></div>${p && stamped(id) ? tickOf(id, more(id) ? '再來' : S.tick[id] || KIND[p.kind].tick[0]) : f && S.ate[id] ? '<i class="tick">吃過</i>' : ''}`; const b = $('.nm', c); b.style.setProperty('--word', Math.max(...en.split(' ').map(w => w.length))); b.style.setProperty('--all', en.length); };
  if (!flip) draw(); else if (CALM.matches) setTimeout(draw, i * 22); else setTimeout(() => ended(c.animate([{ transform: 'none' }, { transform: 'scaleY(0)' }], { duration: 120 }), 120).then(() => { draw(); c.animate([{ transform: 'scaleY(0)' }, { transform: 'none' }], { duration: 150 }); }), i * 22);
};
const here = () => cells.forEach((c, i) => c.classList.toggle('here', i === S.pos));
/* 皮箱站在格子靠中間的那一側，不擋住字 */
const spotXY = i => {
  const c = cells[i], w = token.offsetWidth, r = $('.way.top').offsetHeight, x = c.offsetLeft, y = c.offsetTop, W = c.offsetWidth, H = c.offsetHeight, top = y < r + 4, left = x < r + 4, right = x + W > table.clientWidth - r - 4, low = y + H > table.clientHeight - r - 4, edge = (left || right) && (top || low), bite = edge && W < 150 ? 4 : w * (left || right ? .22 : .14);
  return [left && !(top || low) ? x + W - bite : right && !(top || low) ? x - w + bite : left ? x + W - bite : right ? x - w + bite : x + W * .22 - w / 2, top ? y + H - bite : low ? y - w + bite : y + (H - w) / 2];
};
const seat = () => { const [x, y] = spotXY(S.pos); token.style.transform = `translate(${x}px, ${y}px)`; };
const leap = async (to, high = 34, ms = 260) => {
  const [a, b] = spotXY(S.pos), [x, y] = spotXY(to); S.pos = to; token.style.transform = `translate(${x}px, ${y}px)`;
  const mid = CALM.matches ? `translate(${(a + x) / 2}px, ${(b + y) / 2}px)` : `translate(${(a + x) / 2}px, ${(b + y) / 2 - high}px) rotate(9deg) scale(1.12)`;
  await ended(token.animate([{ transform: `translate(${a}px, ${b}px)` }, { transform: mid, offset: .5 }, { transform: `translate(${x}px, ${y}px)` }], { duration: ms, easing: 'ease-in-out' }), ms);
  here();
};
const say = t => { $('#say').innerHTML = lines(t); };
const portrait = () => getComputedStyle(stage).gridTemplateColumns.split(' ').length < 2;
const showWorth = (from = null, fresh = false) => {
  const el = $('#purse .worth'), to = wealth(), put = v => money(v, S.cur), m = $('#purse .mood'); el.textContent = put(to); el.classList.toggle('owe', to < 0); fit(el, portrait() ? 66 : Math.min(150, innerWidth * .092)); $('#purse .split').innerHTML = split();
  if (from !== null && from !== to) countUp(el, 1, k => put(from + (to - from) * k)); if (fresh || !m.textContent) m.innerHTML = lines(mood(to)); $('#purse .swap').innerHTML = swapFace();
};
const SWAP = '<i><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15"/><path d="M9 13h13l-4-4M23 19H10l4 4"/></svg></i>';
const swapFace = () => { const [a, b] = WHERE[S.cur].split('，'); return `${SWAP}<span><b>${a}</b><em>${b}</em></span>`; };
/* 身家拆開來看 */
/* 欠的錢和「還錢」是同一顆；手上沒錢的時候換成「賣東西」。你家那一頁，欠的錢另外有一條 */
const split = (home = false) => [['hand', '手上', hand()], ['own', '置產', owned()], ['good', '善事', given()], ['owe', '欠', S.debt]].filter(([k, , v]) => k === 'hand' || (v > 0 && !(home && k === 'owe'))).map(([k, t, v]) => `<li class="${k}"><span>${t}</span><b>${brief(v, S.cur).replace(/ (萬|億)$/, '<small>$1</small>')}</b>${k !== 'owe' ? '' : hand() > 0 ? '<button type="button" data-do="repay">還錢</button>' : sellable().length ? '<button type="button" data-do="sell">賣東西</button>' : ''}</li>`).join('');
/* 隨機換一種錢 */
const swap = () => { const o = Object.keys(SIGN).filter(c => c !== S.cur); S.cur = pick(o); save(); Sound.play('rich'); };

/* ── 走路 ── */
const mark = n => { for (let k = 1; k <= n; k++) { const c = cells[(S.pos + k) % SIZE]; c.insertAdjacentHTML('beforeend', `<i class="step">${k}</i>`); if (k === n) c.classList.add('goal'); } };
const unmark = i => { const s = $('.step', cells[i]); if (s) s.remove(); cells[i].classList.remove('goal'); };
const newLap = () => { deal(); S.board.forEach((_, i) => paint(i, true)); };
/* 骰到幾點就走幾步，一步不多、一步不少。
   快到家的時候，最多只會骰到剛好到家的點數；景點剩下不多的時候，會骰到還沒去過的地方，或是還沒吃過的東西。 */
const few = () => S.set.length - stampCount() <= 20;
const toss = () => {
  const all = Array.from({ length: Math.min(6, SIZE - S.pos) }, (_, i) => i + 1), want = few() ? all.filter(n => { const id = S.board[(S.pos + n) % SIZE]; return DISH[id] ? !S.ate[id] : PLACES[id] && !stamped(id); }) : [];
  return pick(want.length ? want : all);
};
const walk = async n => {
  const dir = Math.sign(n);
  for (let k = 1; k <= Math.abs(n); k++) {
    Sound.play('hop', k - 1); if (S.coins > 9) Sound.play('jingle', S.coins); await leap((S.pos + dir + SIZE) % SIZE); unmark(S.pos);
  }
};

let busy = false, started = false;
/* 第一次按骰子：中間的招牌收起來，換成身家 */
const begin = () => {
  started = true; const a = $('#intro'), b = $('#purse'); b.hidden = false; showWorth(null, true);
  if (CALM.matches) { a.hidden = true; return; }
  a.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-16px) scale(.97)', opacity: 0 }], { duration: 260, easing: 'ease-in' }).finished.catch(() => {}).then(() => { a.hidden = true; });
  b.animate([{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 340, delay: 230, easing: 'ease-out', fill: 'backwards' });
};
const face = n => { $('#roll .cap3').innerHTML = keyDie(n); };
const roll = async () => {
  if (busy) return; busy = true; const b = $('#roll'), cap = $('#roll .cap3'); b.disabled = true; if (!started) begin();
  if (S.done) { await finale(); busy = false; b.disabled = false; return; } /* 蓋滿以後關掉視窗，下次打開從這裡接 */
  const n = toss(); Sound.play('dice'); say('');
  cap.animate(CALM.matches ? [{ transform: 'none' }, { transform: 'translateY(-9px)' }, { transform: 'none' }, { transform: 'translateY(-5px)' }, { transform: 'none' }] : [{ transform: 'none' }, { transform: 'translate(-22px,-70px) rotate(-140deg)' }, { transform: 'translate(16px,0) rotate(-250deg)' }, { transform: 'translate(6px,-26px) rotate(-320deg)' }, { transform: 'rotate(-360deg)' }], { duration: 760, easing: 'ease-out' });
  for (let i = 0; i < 9; i++) { face(1 + Math.floor(Math.random() * 6)); await wait(75); }
  face(n); mark(n); say(`走 ${n} 步`); b.setAttribute('aria-label', `擲出 ${n}`); await wait(700); table.classList.add('moving');
  try { await walk(n); table.classList.remove('moving'); await wait(180); await land(); } catch (e) { console.error(e); close(); table.classList.remove('moving'); cells.forEach((_, i) => unmark(i)); }
  save(); b.disabled = false; b.setAttribute('aria-label', '擲骰子'); busy = false; say(`蓋了 ${stampCount()} 個章`); if (!$('#board').hidden) b.focus({ preventScroll: true });
};

/* ── 卡片 ── */
const focusCard = () => { const b = $('.txt > .acts button', card) || $('button', card); if (b) b.focus({ preventScroll: true }); };
const open = (html, cls = '') => { card.className = cls; card.innerHTML = html; card.hidden = false; card.scrollTop = 0; table.classList.add('cover'); snug(card); if (table.offsetHeight > innerHeight) table.scrollIntoView({ block: 'start' }); focusCard(); };
const close = () => { card.hidden = true; card.innerHTML = ''; table.classList.remove('cover'); };
const ask = () => new Promise(done => { const f = e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) { card.removeEventListener('click', f); Sound.play('tap'); done(b.dataset.a); } }; card.addEventListener('click', f); });
const btn = (t, a = '1', cls = '') => `<button class="btn ${cls}" type="button" data-a="${a}">${t}</button>`;
const head = (en, zh, co = '', at = '', slip = '', tale = '') => `<div class="head">${slip}<h2 lang="en">${en}</h2><p class="sub"><b>${zh}</b>${co ? `<span>${co}</span>` : ''}</p>${at ? `<small>${at}</small>` : ''}${tale ? `<p class="story">${para(tale)}</p>` : ''}</div>`;
const headOf = (p, at = true, slip = '', tale = '') => head(p.en, p.spot, `${p.zh} <span lang="en">${p.co}</span>`, at ? p.at : '', slip, tale);
/* 這個地方在哪裡：只有位置真的特別的站才有 geo */
const whereIs = p => p.geo ? `<div class="geo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22C8 16.5 5 13 5 9a7 7 0 0 1 14 0c0 4-3 7.5-7 13z"/><circle cx="12" cy="9" r="2.6"/></svg><p><b>在哪裡</b>${para(p.geo)}</p></div>` : '';
const frame = (pic, txt) => `<div class="pic">${pic}</div><div class="txt">${txt}</div>`;
const COLOR = { free: 'k-free', rich: 'k-rich', fake: 'k-fake', good: 'k-good' };

/* 蓋章：印章從上面下來，壓一下，抬走 */
const press = async (slip, id, art) => {
  const put = () => { slip.classList.add('done'); slip.innerHTML = stamp(id, S.stamps[id], art); };
  if (CALM.matches) { await wait(260); put(); Sound.play('stamp'); await wait(260); return; }
  const t = document.createElement('div'); t.className = 'tool'; t.innerHTML = svg('tool'); slip.append(t); const go = (k, ms, e) => ended(t.animate(k, { duration: ms, easing: e, fill: 'forwards' }), ms);
  await go([{ transform: 'translateY(-170%) rotate(-10deg)', opacity: 0 }, { transform: 'translateY(-62%)', opacity: 1 }], 260, 'ease-out'); await go([{ transform: 'translateY(-62%)' }, { transform: 'translateY(0)' }], 95, 'ease-in');
  put(); slip.append(t); Sound.play('stamp'); card.animate([{ transform: 'none' }, { transform: 'translateY(5px)' }, { transform: 'none' }], { duration: 130 }); await wait(170); await go([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-170%) rotate(8deg)', opacity: 0 }], 260, 'ease-in'); t.remove();
};

/* 揭曉：文字那一邊整片換成獎品的顏色 */
const reveal = async (id, r) => {
  const p = PLACES[id], before = r.before || wealth(), twd = r.paid ? -r.paid : r.cash ? toTWD(r.cash) : 0, big = r.paid || r.cash ? '' : r.kind === 'free' ? '無價' : r.worth;
  const line = r.line || (r.kind === 'free' ? `哈哈獎：${r.gift}` : r.cash && r.cash[1] !== 'TWD' && Math.abs(r.cash[0]) >= 1 ? `${num(r.cash[0])} ${CUR[r.cash[1]]}，${r.gift}` : r.gift), slip = '<div class="slip"><span>蓋在這裡</span></div>';
  open(frame(r.pic || svg(r.art || id), `${r.zh ? head(r.en, r.zh, `${p.zh} <span lang="en">${p.co}</span>`, '', slip, r.end) : headOf(p, false, slip, r.end)}
    <div class="prize"><strong class="${big ? 'han' : ''}">${big}</strong><span>${para(line)}</span></div>
    <p class="fact"><b>冷知識</b>${para(r.fact)}</p><div class="acts">${btn('蓋章')}</div>`), 'won ' + COLOR[r.kind]);
  if (r.place) r.place(); Sound.play(r.kind); if (r.kind === 'rich') Party.rain(26);
  const st = $('.prize strong', card);
  if (r.cash || r.paid) { const put = v => (twd > 0 ? '+' : '') + money(v); st.textContent = put(twd); const room = $('.prize', card).clientWidth; if (st.scrollWidth > room) st.style.fontSize = Math.floor(62 * room / st.scrollWidth) + 'px'; snug(card); countUp(st, twd, put); }
  await ask();
  const first = !stamped(id); S.stamps[id] = S.stamps[id] || today(); S.tick[id] = r.tick || pick(KIND[r.kind === 'good' ? 'free' : r.kind].tick); S.loot.push({ id, kind: r.kind === 'good' ? 'free' : r.kind, gift: r.gift, in: 1, lap: S.laps, ...(r.two && { two: 1 }), ...(r.cash && { cash: r.cash }), ...(r.worth && { worth: r.worth }), ...(r.spot && { spot: r.spot }), ...(r.hide && { hide: 1 }) }); const lent = settle(); save(); if (lent) $('.acts', card).insertAdjacentHTML('beforebegin', `<p class="left owe">${para(loan(lent))}</p>`); const aside = lent || (r.paid && S.debt) ? Hint.give('owe') : luggage().length ? Hint.give('bag') : ''; if (aside) $('.txt', card).insertAdjacentHTML('beforeend', aside); if (lent || aside) snug(card);
  const b = $('.btn', card); b.disabled = true; $('.slip', card).scrollIntoView({ block: 'nearest' }); await press($('.slip', card), id, r.art); b.disabled = false; b.textContent = '繼續走'; b.focus({ preventScroll: true });
  await ask(); const d = dealAt(id, !first); if (d) await offer(d); close(); Party.clear(); paint(S.pos); if (!$('#board').hidden) showWorth(before, true);
  const full = first && stampCount() === S.set.length && !S.done; if (!d && !full) { await wait(260); await after(id); }
  if (full) await finale();
};

const visit = async id => {
  const p = PLACES[id], two = second(id) && AGAIN[id]; let r = { kind: p.kind, end: p.end, gift: p.gift, cash: p.cash, worth: p.worth, fact: (two && two.fact) || p.fact };
  if (Array.isArray(two)) {
    const [t, b, end, gift, fact, x = {}] = two; open(frame(svg(id), `${headOf(p)}<p class="story">${para(t)}</p><div class="acts">${btn(b)}</div>`)); await ask();
    return reveal(id, { two: 1, kind: x.k || p.kind, end, gift, fact, ...(['', 'key'].includes(spotOf({ id })) && { spot: pick(['wall', 'shelf', 'fridge']) }), ...(x.w && { worth: x.w }), ...(x.c && { cash: x.c }) });
  }
  if (p.join) {
    /* 節慶：選怎麼參加 */
    open(frame(svg(id), `${headOf(p)}${whereIs(p)}<p class="story">${para(p.say)}</p><div class="acts">${p.join.map(([b], i) => btn(b, String(i), i ? 'quiet' : '')).join('')}</div>`));
    const [, end, gift] = p.join[+await ask()]; r = { ...r, end, gift };
  } else if (p.play === 'million') {
    open(`<div class="txt">${headOf(p)}<p class="story">${para(p.steps[0][0])}</p><div class="money">${Object.keys(MILLION).map(c => `<button type="button" data-a="${c}"><span class="coin">${SIGN[c].trim()}</span>${CUR[c]}</button>`).join('')}</div></div>`, 'wide');
    const c = await ask(); r = { ...r, cash: [1e6, c], end: MILLION[c], gift: `一百萬${CUR[c]}`, line: c === 'TWD' ? '原封不動的台幣' : `1,000,000 ${CUR[c]}` };
  } else if (p.play === 'tower') {
    open(`<div class="txt">${headOf(p)}<p class="story">${para(p.steps[0][0])}</p><div class="towers">${Object.entries(TOWERS).map(([k, t]) => `<button type="button" data-a="${k}">${svg(k)}<span><b>${t.zh}</b><i lang="en">${t.en}</i><span>${t.tall}</span><span>${t.note}</span><strong>${t.price}</strong></span></button>`).join('')}</div></div>`, 'wide');
    const k = await ask(), t = TOWERS[k]; r = { ...r, art: k, zh: t.zh, en: t.en, end: t.end, fact: t.fact, gift: t.zh + '一棟', cash: [t.usd, 'USD'], line: `${t.zh}，${t.note} ${t.price}` };
  } else if (p.play === 'penguins') {
    const n = 7 + Math.floor(Math.random() * 7), spots = shuffle(Array.from({ length: 16 }, (_, i) => i)).slice(0, n).sort((a, b) => a - b).map(i => [(i % 4) * 24 + 1 + Math.random() * 2, Math.floor(i / 4) * 24 + 2 + Math.random() * 3, Math.random() < .5]);
    const ice = `<div class="ice">${spots.map(() => svg('aq')).join('')}</div>`, place = () => $$('.ice svg', card).forEach((s, i) => { s.style.left = spots[i][0] + '%'; s.style.top = spots[i][1] + '%'; if (spots[i][2]) s.style.transform = 'rotate(-7deg)'; });
    const near = shuffle([-2, -1, 1, 2]).slice(0, 2).map(d => n + d), opts = [n, ...near].sort((a, b) => a - b);
    open(frame(ice, `${headOf(p)}${whereIs(p)}<p class="story">${para(p.steps[0][0])}</p><div class="tiles">${opts.map(o => `<button class="tile" type="button" data-a="${o}" aria-label="${o} 隻">${o}</button>`).join('')}</div>`)); place();
    const ok = +await ask() === n; r = { ...r, pic: ice, place, end: ok ? `${n} 隻，全對。同事說上一位數了三個星期。` : `是 ${n} 隻。沒關係，牠們剛剛又走動了。`, gift: `企鵝 ${n} 隻，不能帶走` };
  } else if (p.play !== 'auction') for (const [i, [t, b]] of p.steps.entries()) { open(frame(svg(id), `${headOf(p)}${i ? '' : whereIs(p)}<p class="story">${para(t)}</p><div class="acts">${btn(b)}</div>`)); await ask(); }
  if (p.play === 'auction') r = { ...r, ...await auction(p) };
  const d = Object.keys(DEALS).find(k => DEALS[k].at === id && DEALS[k].first); if (d) r = { ...r, ...await choose(d) };
  if (id === 'zw') r.line = `一百兆辛巴威元，${tea(toTWD(p.cash))}`;
  await reveal(id, r);
};

/* ── 樂透：整個遊戲的大獎。開獎、飛過去、一張一張數。錢越多，數越久 ── */
/* n 幾張、ms 數多久、low 用最小張的鈔票、tell 領獎前那句、say 數的時候、end 錢太少的時候換的結局 */
const HAUL = [
  { n: 1, ms: 700, tell: '頭獎只有一張，櫃員用雙手遞給你。', say: ['一張也要點，這是規定。'], end: '你簽了三份文件，領到一張。筆還比較重。' },
  { n: 3, ms: 1700, tell: '一共三張，連信封都不用。', say: ['一張。', '兩張。', '三張。'], end: '你去吃了一碗麵，找回來的零錢比獎金還重。' },
  { n: 12, ms: 2800, tell: '剛好一打，放得進皮夾。', say: ['慢慢來，後面沒有人。', '皮夾開始有厚度了。'], end: '皮夾終於有厚度了，你拿出來看了三次。' },
  { n: 48, ms: 5200, tell: '用一條橡皮筋綁成一捆。', say: ['一張，兩張，三張。', '手開始痠了。', '橡皮筋彈到手。'] },
  { n: 200, ms: 8500, tell: '兩大疊，櫃員已經戴好指套。', say: ['一張，兩張，三張。', '手開始痠了。', '口水不夠用了。', '隔壁櫃檯的人在看你。'] },
  { n: 666, ms: 12000, tell: '裝了一個紙箱，保全幫你扶門。', say: ['紙箱底部有點軟。', '口水不夠用了。', '隔壁櫃檯的人在看你。', '保全往這邊走過來了。', '快好了，先不要眨眼。'] },
  { n: 1800, ms: 15000, low: true, tell: '全部是小鈔，裝了三個購物袋。', say: ['全部都是小鈔。', '手開始痠了。', '剛剛數到哪裡？', '好像是這裡。', '點鈔機開始冒煙。', '快好了，先不要眨眼。'] },
  { n: 5000, ms: 18000, low: true, tell: '全部最小張，銀行今天只服務你。', say: ['銀行先端了咖啡來。', '手開始痠了。', '剛剛數到哪裡？', '點鈔機開始冒煙。', '換第二台點鈔機。', '外面天黑了。', '快好了，先不要眨眼。'] }
];
/* 八種輪完才會再出現同一種 */
const nextHaul = () => draw('haul', HAUL);
/* 每個號碼前面等多久、開出來說什麼 */
const BALLS = [[800, '第一個號碼，中了。'], [700, '第二個也中了。'], [800, '第三個，你站了起來。'], [950, '第四個，你又坐下了。'], [1100, '第五個，你開始想怎麼離職。'], [2300, '六個全中。頭獎。']];
const lottery = async () => {
  const id = pick(prizes()), p = PLACES[id], [cur, top, low] = p.lotto, h = nextHaul(), n = h.n, bill = h.low ? low : top, sum = bill * n, all = sum.toLocaleString('en-US'), layers = n < 2 ? 0 : n < 20 ? 2 : n < 100 ? 3 : n < 500 ? 4 : 5;
  /* 開獎 */
  open(`<div class="txt"><h2 lang="en">Jackpot</h2><p>樂透開獎</p><div class="balls">${'<span class="ball">0</span>'.repeat(6)}</div><p class="quip" aria-live="polite">${lines('第一個號碼，中了。')}</p><div class="acts">${btn('看獎金')}</div></div>`, 'wide jack');
  const go = $('.btn', card), balls = $$('.ball', card), q = $('.quip', card); go.disabled = true; let on = 0; const spin = setInterval(() => balls.forEach((b, i) => { if (i >= on) b.textContent = String(1 + Math.floor(Math.random() * 49)); }), 55);
  /* 前五個越開越慢，最後一個自己慢慢停下來：先看完那句話，再對最後一個號碼 */
  const hop = (b, by, ms, delay = 0) => { if (!CALM.matches) b.animate([{ transform: 'none' }, { transform: by }, { transform: 'none' }], { duration: ms, delay, easing: 'ease-out' }); };
  for (const [ms, t] of BALLS) {
    if (on < 5) await wait(ms); else { clearInterval(spin); for (let t0 = 0, gap = 90; t0 < ms; t0 += gap, gap *= 1.16) { balls[on].textContent = String(1 + Math.floor(Math.random() * 49)); Sound.play('flick', t0 / ms * .8); await wait(gap); } }
    balls[on].classList.add('set'); on++; Sound.play('ball', on); q.innerHTML = lines(t); hop(balls[on - 1], on < 6 ? 'scale(1.5)' : 'scale(2)', on < 6 ? 220 : 420);
  }
  await wait(420); $('.balls', card).classList.add('all'); balls.forEach((b, i) => hop(b, 'translateY(-34%)', 380, i * 70)); hop($('h2', card), 'scale(1.14)', 620); Sound.play('jackpot'); Party.cannon(110); go.disabled = false; go.focus({ preventScroll: true }); await ask();
  /* 獎金 */
  Sound.play('rich'); open(frame(svg(id), `${headOf(p, false)}<p class="sum">${all}</p><p class="story">${para(`${CUR[cur]}，請本人到${p.at}領。`)}</p><p class="story">${para(h.tell)}</p><div class="acts">${btn('飛過去數錢')}</div>`)); const big = $('.sum', card), room = $('.txt', card).clientWidth - 2 * parseFloat(getComputedStyle($('.txt', card)).paddingLeft); if (big.scrollWidth > room) big.style.fontSize = Math.floor(110 * room / big.scrollWidth) + 'px'; await ask();
  /* 數錢 */
  open(`<div class="txt"><p class="tell">${lines(`${p.at}的櫃檯，${bill.toLocaleString('en-US')} 元鈔 ${n.toLocaleString('en-US')} 張`)}</p><p class="sum">0</p><div class="pile">${Array.from({ length: layers }, (_, i) => `<div class="under u${layers - i}">${note(id, bill)}</div>`).join('')}<button type="button" aria-label="數鈔票">${note(id, bill)}</button></div><div class="bar"><i></i></div><p class="quip">${lines('點鈔票，用手數。')}</p><div class="acts">${btn('請點鈔機數', '1', 'quiet')}</div></div>`, 'wide jack');
  await new Promise(done => {
    const count = $('.sum', card), bar = $('.bar i', card), quip = $('.quip', card), pile = $('.pile button', card), auto = $('.btn', card), cap = Math.min(128, card.clientHeight * .2, $('.txt', card).clientWidth * .82 / (all.length * .37)); let k = 0, said = -1, beat = 0, over = false; count.style.fontSize = cap + 'px';
    const fly = () => { if (CALM.matches) return; const f = $('svg', pile).cloneNode(true); f.classList.add('under'); pile.parentElement.append(f); const a = (Math.random() < .5 ? -1 : 1) * (70 + Math.random() * 60); f.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${a}%, ${-60 - Math.random() * 70}%) rotate(${a / 3}deg) scale(.7)`, opacity: 0 }], { duration: 360, easing: 'ease-in' }).finished.catch(() => {}).then(() => f.remove()); };
    const set = v => { if (over) return; k = Math.min(n, v); const u = k / n; count.textContent = (Math.floor(k) * bill).toLocaleString('en-US'); bar.style.scale = `${u} 1`; const s = Math.min(h.say.length - 1, Math.floor(u * h.say.length)); if (s !== said) { said = s; quip.innerHTML = lines(h.say[s]); }
      if (k >= n) { over = true; pile.disabled = auto.disabled = true; Sound.play('jackpot'); Party.cannon(Math.min(160, Math.round(6 + n * .6))); Party.rain(Math.min(150, Math.round(n * .5))); quip.innerHTML = lines('數完了。請簽名。'); setTimeout(done, 2100); } };
    pile.onclick = () => { set(Math.floor(k) + Math.max(1, Math.round(n / 45))); Sound.play('flick', k / n); fly(); Party.burst(Math.min(8, 2 + Math.round(n / 80)), pile); };
    auto.onclick = e => { e.stopPropagation(); auto.disabled = true; const from = k / n, t0 = performance.now(), span = h.ms * (1 - from) + 500; const run = t => { if (over) return; const u = Math.min(1, Math.max(0, (t - t0) / span)), v = from + (1 - from) * (u ** 1.75); set(Math.max(k, v * n)); if (t - beat > 150 - 100 * v) { beat = t; Sound.play('flick', v); fly(); if (n > 40) { Party.rain(1 + Math.round(v * 3)); if (v > .25) Party.burst(1 + Math.round(v * 3), pile); } } if (!over) requestAnimationFrame(run); }; requestAnimationFrame(run); };
    pile.focus({ preventScroll: true });
  });
  await reveal(id, { kind: 'fake', end: h.end || p.luck, gift: `${all} ${CUR[cur]}`, cash: [sum, cur], line: `${all} ${CUR[cur]}，${tea(toTWD([sum, cur]))}`, fact: p.fact });
};

/* 下一個還沒蓋章的格子；這一圈都蓋完了就回家 */
const nextNew = () => { for (let d = 1; d <= SIZE; d++) { const i = (S.pos + d) % SIZE; if (PLACES[S.board[i]] && !stamped(S.board[i])) return i; } return 0; };
const flyTo = async i => { close(); Sound.play('free'); cells[i].classList.add('goal'); await leap(i, 120, 680); unmark(i); await wait(120); await land(); };

/* 路上的小事 */
const mine = k => k === 'ae' ? S.loot.some(l => l.id === 'ae' && !l.sold) : S.buys.some(b => b.d === k && !b.sold);
const street = async at => {
  if (await someone(at)) return;
  const list = ROAD.filter(r => r.at === at); let r = draw(at, list); for (let i = 0; i < 40 && r.need && !mine(r.need); i++) r = draw(at, list);
  if (r.who) return change(r, -r.cash, at, head(SCENE[at][0], SCENE[at][1]));
  const before = wealth(); S.flow += r.cash; const lent = settle(); save(); Sound.play(r.cash < 0 ? 'pay' : r.cash ? 'rich' : 'free');
  open(frame(svg(r.need ? (DEALS[r.need] ? DEALS[r.need].art : 'ae') : at), `${head(SCENE[at][0], SCENE[at][1])}<p class="story">${para(r.t)}</p>${r.cash ? `<div class="cost"><strong>${r.cash > 0 ? '+' : ''}${money(r.cash)}</strong></div>` : ''}${lent ? `<p class="left owe">${para(loan(lent))}</p>` : ''}<div class="acts">${btn(r.btn)}</div>${lent ? Hint.give('owe') : ''}`), 'deal');
  await ask(); close(); if (!$('#board').hidden) showWorth(before, true);
};

const land = async () => {
  const id = S.board[S.pos]; save();
  if (id === 'lotto') return prizes().length ? lottery() : street('road');
  if (DISH[id]) return feast(id);
  if (SCENE[id]) return street(id);
  if (id === 'home') return homecoming();
  if (id === 'air') {
    let to = S.board.map((b, i) => [b, i]).filter(([b]) => PLACES[b] && !stamped(b)); const empty = !to.length; to = empty ? [['home', 0]] : shuffle(to).slice(0, 8);
    open(`<div class="txt">${head('Departures', '候機室')}<p class="story">${para(empty ? '這一圈的地方都去過了，只剩回家的班機。' : '有一張沒人要的機票。今天還有這些航班，挑一個。')}</p><div class="picks">${to.map(([b, i]) => `<button type="button" data-a="${i}">${svg(b)}<span>${PLACES[b] ? `${PLACES[b].spot}<i>${PLACES[b].zh}</i>` : '回家<i>整盤換新</i>'}</span></button>`).join('')}</div></div>`, 'wide'); return flyTo(+await ask());
  }
  if (id === 'bag') {
    const l = draw('bag', LUGGAGE); open(frame(svg('bag'), `${head('Baggage', '行李轉盤')}<p class="story">${para(l.t)}</p>${l.gift ? `<div class="prize"><strong class="han">無價</strong><span>哈哈獎：${l.gift}</span></div>` : ''}<div class="acts">${btn(l.btn)}</div>`)); await ask(); close();
    if (l.gift) { S.loot.push({ id: 'bag', kind: 'free', gift: l.gift, in: 1 }); return save(); } if (l.go > 0) mark(l.go); await wait(300); await walk(l.go); await wait(160); return land();
  }
  if (stamped(id) && !more(id)) { open(frame(svg(id), `${headOf(PLACES[id], false)}<p class="story">${para('這一站蓋過章了。櫃檯幫你改票，直接飛去沒去過的地方。')}</p><div class="acts">${btn('換登機證')}</div>`)); await ask(); return flyTo(nextNew()); }
  return visit(id);
};

/* 蓋滿一本：錢和家裡的東西都留著，換一本新護照，從頭再蓋 */
const finale = async () => {
  S.done = true; save(); Sound.play('end'); const free = S.loot.filter(l => l.kind === 'free').length, full = S.book;
  open(frame(svg('token'), `<div class="head">${LOGO}</div><p class="story">${para(`${full > 1 ? `第 ${full} 本護照，` : ''}${S.set.length} 個章全部蓋滿了。你的身家是 ${money(wealth())}，還有 ${free} 件無價的東西，吃過 ${ateCount()} 道菜。`)}</p>${given() || S.buys.length ? `<p class="story">${para(`你做了 ${S.buys.filter(b => DEALS[b.d].kind === 'good').length} 件善事。那些地方的人，記得你的名字。`)}</p>` : ''}<p class="story">${para(S.kept ? `你說過 ${S.kept} 次「不用找了」。那些人今天都來了，搶著幫你結帳，還跟服務生說：「不用找了。」` : S.coins ? `服務生還在等你。你把口袋裡的 ${S.coins} 枚零錢倒在桌上，第一次說：「不用找了。」` : '服務生還在等你。你把剩下的零錢推過去，說：「不用找了。」')}</p><div class="acts">${btn('看整本護照', 'see')}${btn('換一本新的，再出發', 'new', 'quiet')}</div>`)); Party.cannon(150);
  while (await ask() === 'see') location.hash = '#passport';
  await settleUp(); S.book++; S.stamps = {}; S.tick = {}; S.set = compose(S); S.done = false; S.pos = 0; save(); close(); newLap(); seat(); here(); say(`第 ${S.book} 本護照，出發。`); await wait(700);
};

/* ── 擺好棋盤 ── */
(() => {
  if (!S.board.length) { deal(); save(); }
  for (let i = 0; i < SIZE; i++) {
    const c = document.createElement('div'), L = i <= 6 ? [1, 1 + i] : i <= 12 ? [i - 5, 7] : i <= 18 ? [7, 19 - i] : [25 - i, 1], P = i <= 3 ? [1, 1 + i] : i <= 12 ? [i - 2, 4] : i <= 15 ? [10, 16 - i] : [25 - i, 1];
    c.style.setProperty('--lr', L[0]); c.style.setProperty('--lc', L[1]); c.style.setProperty('--pr', P[0]); c.style.setProperty('--pc', P[1]); table.append(c); cells.push(c); paint(i);
  }
  $('#intro .mark').innerHTML = LOGO; token.innerHTML = svg('token');
  $('#roll').innerHTML = `<svg class="rays" viewBox="0 0 142 142" aria-hidden="true">${[[26, 12, 20, 4], [71, 9, 71, 0], [116, 12, 122, 4], [130, 26, 138, 20], [133, 71, 142, 71], [130, 116, 138, 122], [12, 26, 4, 20], [9, 71, 0, 71], [12, 116, 4, 122]].map(([a, b, c, d]) => `<path d="M${a} ${b}L${c} ${d}"/>`).join('')}</svg><span class="cap3"></span>`; face(5);
  $('#roll').onclick = roll; $('#purse .split').onclick = async e => { const q = e.target.closest('button'); if (busy || !q) return; if (q.dataset.do === 'sell') { await sellOff(); return showWorth(); } const n = repay(); Sound.play('pay'); showWorth(); say(S.debt ? `還了 ${brief(n, S.cur)}，還欠一點。` : '還清了。'); $('#roll').focus({ preventScroll: true }); }; $('#purse .swap').onclick = () => { swap(); showWorth(null, true); }; say(stampCount() ? `按骰子，繼續走` : '按骰子，出發');
})();
