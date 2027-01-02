/* 你家：帶回來的東西都放在這裡。行李箱在最下面，打開來一件一件歸位 */
const towerOf = l => l.id === 'clerk' ? 'clerkday' : l.id === 'ae' ? (l.gift.startsWith(TOWERS.aeB.zh) ? 'aeB' : 'aeA') : l.id;
/* ── 署名 ── */
const IMPRINT = 'PRÆG Editions — Keep the Change — © 2027';
const SOON = '<small>We keep the changes coming.</small>'; /* 這個遊戲會一直改下去 */
$('#board').insertAdjacentHTML('beforeend', `<p class="imprint" lang="en">${SOON}${IMPRINT}</p>`);

const spotOf = l => l.hide ? '' : l.spot || Object.keys(SPOT).find(k => SPOT[k].includes(l.id)) || '';
/* 帶回家和買下來的每一樣東西 */
const owns = () => [
  ...S.loot.map((l, i) => ({ key: 'l' + i, o: l, spot: l.sold ? '' : spotOf(l), art: towerOf(l), name: l.gift, zh: PLACES[l.id] ? PLACES[l.id].zh : FOLK[l.id][2], kind: l.kind, twd: ASSET.includes(l.id) ? worthOf(l) : 0, at: l.id })),
  ...S.buys.map((b, i) => { const d = DEALS[b.d]; return { key: 'b' + i, o: b, deal: d, spot: b.sold ? '' : d.spot, art: d.art, name: d.name, zh: PLACES[d.at].zh, kind: d.kind, twd: d.kind === 'own' ? b.twd : 0, at: d.at }; })
];
const things = () => owns().filter(t => t.spot);
/* 最下面的四張清單：貴的、看起來很貴的、無價的、做善事 */
const LISTS = { rich: '貴的', fake: '看起來很貴的', free: '無價的', good: '做善事' };
const listOf = k => owns().filter(t => !t.o.sold && !t.o.hide && (t.deal ? (t.kind === 'good' ? 'good' : 'rich') : t.kind) === k).reverse();
let opened = '';
const lists = () => `<div class="lists"><div class="kinds">${Object.entries(LISTS).map(([k, t]) => `<button type="button" class="k-${k}" data-list="${k}" aria-expanded="${opened === k}"><b>${t}</b><span>${listOf(k).length}</span></button>`).join('')}</div>${opened ? `<ul class="rows k-${opened}">${listOf(opened).map(t => `<li><button type="button" data-k="${t.key}"><i>${svg(t.art)}</i><span>${t.name}</span><em>${t.twd ? brief(t.twd, S.cur) : t.zh}</em></button></li>`).join('') || '<li class="none">還沒有東西。</li>'}</ul>` : ''}</div>`;
const luggage = () => things().filter(t => t.o.in);
/* 現金不用放進櫃子，直接算收好了 */
const pocket = () => { for (const l of S.loot) if (l.in && !spotOf(l)) delete l.in; };

const label = (k, n) => `<h3><b>${ROOMS[k][0]}</b><i lang="en">${ROOMS[k][1]}</i>${n ? `<span>${n}</span>` : ''}</h3>`;
const piece = (t, i) => {
  const size = t.art === 'canvas' ? 'xl' : ['m', 's', 'l', 's', 'm', 'm', 's', 'l'][i % 8], a = `type="button" data-k="${t.key}" aria-label="${t.name}，${t.zh}"`;
  if (t.spot === 'wall') return `<button class="hung ${size} ${t.deal ? 'own' : t.kind}" ${a}>${svg(t.art)}</button>`;
  if (t.spot === 'fridge') return t.kind === 'good' ? `<button class="memo good" ${a}>${svg(t.art)}<span>謝謝你</span></button>` : `<button class="memo" ${a}>${svg(t.art)}</button>`;
  if (t.spot === 'key') return `<button class="keytag" ${a}>${svg(t.art)}<span>${t.zh}</span></button>`;
  return `<button class="obj" ${a}>${svg(t.art)}</button>`;
};
/* 每一區只擺得下這麼多：買來的一直擺著，其他留最新的，同一個地方只擺一樣。收起來的在最下面的清單裡 */
const FITS = { wall: 20, shelf: 18, fridge: 12, key: 8 };
const onShow = b => { const n = FITS[b.length && b[0].spot] || 99, a = b.filter((t, i) => t.deal || !b.slice(i + 1).some(q => !q.deal && q.art === t.art)); if (a.length <= n) return a; const own = a.filter(t => t.deal && t.kind === 'own'), rest = a.filter(t => !own.includes(t)).sort((x, y) => (x.o.lap | 0) - (y.o.lap | 0)).slice(-Math.max(1, n - own.length)); return a.filter(t => own.includes(t) || rest.includes(t)); };
const stowed = () => { const all = things().filter(t => !t.o.in); return Object.keys(FITS).reduce((n, k) => { const a = all.filter(t => t.spot === k); return n + a.length - onShow(a).length; }, 0); };
const room = () => {
  const all = things().filter(t => !t.o.in), zone = k => all.filter(t => t.spot === k), loo = zone('floor');
  return `<div class="room ${all.length > 24 ? 'many' : ''}">${['wall', 'key', 'shelf', 'fridge'].map(k => { const a = zone(k); return `<section class="z-${k}">${label(k, a.length)}<div class="hold">${onShow(a).map(piece).join('') || `<p class="nil">${ROOMS[k][2]}</p>`}</div>${k === 'shelf' ? loo.map(t => `<button class="stand" type="button" data-k="${t.key}" aria-label="${t.name}">${svg(t.art)}</button>`).join('') : ''}</section>`; }).join('')}<div class="floor"></div></div>`;
};
const iou = () => S.debt > 0 ? `<div class="iou"><em>欠</em><b>${money(S.debt, S.cur)}</b>${hand() > 0 ? '<button class="btn mini" type="button" data-do="repay">還錢</button>' : ''}${sellable().length ? '<button class="btn mini quiet" type="button" data-do="sell">賣東西<span>還債</span></button>' : ''}${hand() > 0 || sellable().length ? '' : '<span class="tip">先欠著也能玩。</span>'}<p>${lines(S.bill ? `每圈利息 5%，這次加了 ${money(S.bill, S.cur)}。` : '每繞一圈，利息加 5%。')}</p></div>` : '';
const caseBar = (text = '') => {
  const n = luggage().length, out = trip();
  return `<div class="case ${n ? 'full' : ''} ${n || out ? 'stick' : ''}"><button class="grip" type="button" data-do="next" ${n ? '' : 'disabled'} aria-label="${n ? `打開行李，還有 ${n} 樣` : '行李箱空了'}">${svg('token')}${n ? `<i>${n}</i>` : ''}</button>
    <p class="tell" aria-live="polite">${lines(text || (n ? `按皮箱，一件一件拿出來。` : '行李箱空了，東西都放好了。'))}</p>
    <div class="acts">${n ? '<button class="btn quiet mini" type="button" data-do="all">全部拿出來</button>' : ''}${out ? '<button class="btn mini" type="button" data-do="out">再出門</button>' : ''}</div></div>`;
};
/* 棋盤那邊的「到家」卡片還開著，就可以從這裡直接出門 */
const trip = () => !card.hidden && $('[data-a=out]', card);

const PUT = { wall: '掛到牆上。', shelf: '放進櫃子。', fridge: '貼在冰箱上。', key: '鑰匙收好了。', floor: '放在客廳正中間。' };
const house = text => {
  pocket(); const box = $('#home'), c = S.cur;
  box.innerHTML = `<div class="page"><div class="total"><div><p class="cap">你的身家，含出門時帶的 100 元</p><output class="worth"></output></div><div class="side"><button class="swap" type="button">${swapFace()}</button><ul class="split">${split(true)}${S.coins ? `<li class="loose"><span>零錢</span><b>${S.coins}<small>枚</small></b></li>` : ''}</ul></div></div>
    ${iou()}${shelfBook()}${room()}${caseBar(text)}${stowed() ? `<p class="stow">${para(`家裡擺不下，有 ${stowed()} 樣先收起來了。點下面的清單，都看得到。`)}</p>` : ''}${lists()}
    <div class="foot"><p>${para('行情有查過，錢是假的。匯率以 2026 年底為準。')}</p><p class="imprint" lang="en">${IMPRINT}${SOON}</p></div></div>`;
  const el = $('.worth', box); el.textContent = money(wealth(), c); el.classList.toggle('owe', wealth() < 0); fit(el, innerWidth > 700 ? 84 : 60); snug(box);
  $$('.hung, .memo, .obj', box).forEach((e, i) => e.style.setProperty('--r', (i * 37 % 7 - 3) + 'deg'));
};
/* 從皮箱飛到要放的地方 */
const unpack = async (quick = false) => {
  const t = luggage()[0]; if (!t) return false; delete t.o.in; save();
  const y = scrollY; house(`${t.name}，${PUT[t.spot]}`); scrollTo(0, y);
  const el = $(`#home [data-k="${t.key}"]`); Sound.play(t.kind === 'good' ? 'free' : 'pop');
  if (el && !CALM.matches) {
    const r = el.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight - 110) { el.scrollIntoView({ block: 'center' }); }
    const q = el.getBoundingClientRect(), g = $('#home .grip').getBoundingClientRect(), dx = g.left + g.width / 2 - q.left - q.width / 2, dy = g.top - q.top - q.height / 2;
    await ended(el.animate([{ transform: `translate(${dx}px, ${dy}px) scale(.5) rotate(-20deg)`, zIndex: 9 }, { transform: `translate(${dx * .45}px, ${dy * .5 - 60}px) scale(1.5) rotate(8deg)`, offset: .55, zIndex: 9 }, { transform: 'none', zIndex: 9 }], { duration: quick ? 300 : 620, easing: 'ease-in-out' }), quick ? 300 : 620);
  } else if (el) { el.scrollIntoView({ block: 'nearest' }); await wait(quick ? 160 : 320); }
  Sound.play('tap'); return true;
};
let moving = false;
$('#home').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b || moving) return; const go = b.dataset.do;
  if (b.classList.contains('swap')) { swap(); house(); return $('#home .swap').focus({ preventScroll: true }); }
  if (go === 'next') { moving = true; await unpack(); moving = false; const g = $('#home .grip:not(:disabled)'); if (g) g.focus({ preventScroll: true }); return; }
  if (go === 'all') { moving = true; while (!$('#home').hidden && await unpack(true)) await wait(60); moving = false; return; }
  if (go === 'repay') { const n = repay(); Sound.play('pay'); return house(S.debt ? `還了 ${money(n)}，還欠一點。` : '還清了。零頭銀行有點捨不得你。'); }
  if (go === 'sell') { await sellOff(); return house(); }
  if (go === 'odd') return passbook();
  if (go === 'out') { const o = trip(); location.hash = '#board'; if (o) o.click(); return; }
  if (b.dataset.list) { Sound.play('tap'); opened = opened === b.dataset.list ? '' : b.dataset.list; const y = scrollY; house(); scrollTo(0, y); return $(`#home [data-list="${b.dataset.list}"]`).focus({ preventScroll: true }); }
  if (b.dataset.k) show(b.dataset.k);
});
/* 點一樣東西，看它的故事。置產可以賣掉，仲介抽一成 */
const show = key => {
  const t = owns().find(x => x.key === key), d = $('#recall'); if (!t) return; Sound.play('tap');
  const p = PLACES[t.at], text = t.deal ? t.deal.letter || t.deal.yes : '', price = Math.round(t.twd * .9);
  d.innerHTML = `<div><div class="pic">${svg(t.art)}</div><div class="tx">${t.deal ? head(t.deal.en, t.name, `${t.zh} <span lang="en">${p.co}</span>`) : p ? headOf(p, false) : head(...FOLK[t.at])}${t.deal ? '' : `<p class="story">${para(KIN[t.at.slice(3)] ? KIN[t.at.slice(3)][3] : t.name)}</p>`}${text ? `<p class="story">${para(text)}</p>` : ''}${KIN[t.at.slice(3)] ? `<p class="left">${para(`${KIN[t.at.slice(3)][2].map(id => DISH[id][1]).join('、')}。`)}</p>` : ''}${t.o.cash && !t.twd ? `<p class="left">${para(`已經算進手上的錢，${money(toTWD(t.o.cash))}。`)}</p>` : ''}${t.twd ? `<p class="left">${para(`價值 ${money(t.twd)}。現在賣掉，仲介抽一成，拿回 ${money(price)}。`)}</p>` : ''}${t.deal && t.kind === 'good' ? `<p class="left">${para(t.deal.free ? `你在 ${t.o.on} 來幫過忙。` : `你在 ${t.o.on} 捐了 ${money(t.o.twd)}。`)}</p>` : ''}<div class="acts"><button class="btn" type="button" data-x>放回去</button>${t.twd ? `<button class="btn quiet" type="button" data-sell="${key}">賣掉</button>` : ''}</div></div></div>`;
  d.showModal(); snug(d);
};
$('#recall').addEventListener('click', e => {
  const b = e.target.closest('[data-sell]'); if (!b) return;
  if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = '真的要賣'; return Sound.play('tap'); }
  const t = owns().find(x => x.key === b.dataset.sell); if (!t) return;
  /* 買來的：花掉的錢已經扣過，賣掉只拿回九成。送的：本來就沒有算進手上的錢 */
  t.o.sold = 1; S.flow += Math.round(t.twd * .9); save(); Sound.play('pay'); $('#recall').close(); house(`${t.name}，賣掉了。`);
});
