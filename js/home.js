/* 你家：帶回來的東西都放在這裡。行李箱在最下面，打開來一件一件歸位 */
const towerOf = l => l.id === 'ae' ? (l.gift.startsWith(TOWERS.aeB.zh) ? 'aeB' : 'aeA') : l.id;
/* ── 署名 ── */
const IMPRINT = 'PRÆG Editions — Keep the Change — © 2027';
$('#board').insertAdjacentHTML('beforeend', `<p class="imprint" lang="en">${IMPRINT}</p>`);

const spotOf = l => l.hide ? '' : l.spot || Object.keys(SPOT).find(k => SPOT[k].includes(l.id)) || '';
const things = () => [
  ...S.loot.map((l, i) => ({ key: 'l' + i, o: l, spot: l.sold ? '' : spotOf(l), art: towerOf(l), name: l.gift, zh: PLACES[l.id] ? PLACES[l.id].zh : '機場', kind: l.kind, twd: ASSET.includes(l.id) ? worthOf(l) : 0, at: l.id })),
  ...S.buys.map((b, i) => { const d = DEALS[b.d]; return { key: 'b' + i, o: b, deal: d, spot: b.sold ? '' : d.spot, art: d.art, name: d.name, zh: PLACES[d.at].zh, kind: d.kind, twd: d.kind === 'own' ? b.twd : 0, at: d.at }; })
].filter(t => t.spot);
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
const room = () => {
  const all = things().filter(t => !t.o.in), zone = k => all.filter(t => t.spot === k), loo = zone('floor');
  return `<div class="room ${all.length > 24 ? 'many' : ''}">${['wall', 'key', 'shelf', 'fridge'].map(k => { const a = zone(k); return `<section class="z-${k}">${label(k, a.length)}<div class="hold">${a.map(piece).join('') || `<p class="nil">${ROOMS[k][2]}</p>`}</div>${k === 'shelf' ? loo.map(t => `<button class="stand" type="button" data-k="${t.key}" aria-label="${t.name}">${svg(t.art)}</button>`).join('') : ''}</section>`; }).join('')}<div class="floor"></div></div>`;
};
const iou = () => S.debt > 0 ? `<div class="iou"><em>欠</em><p><b>${money(S.debt, S.cur)}</b>${hand() > 0 ? '<button class="btn mini" type="button" data-do="repay">還錢</button>' : ''}<span>${para(`瑞士銀行借的，每繞一圈加 5%${S.bill ? `，這次加了 ${money(S.bill, S.cur)}` : ''}。`)}</span></p>${hand() > 0 ? '' : `<span class="tip">${para('手上沒有錢。點一樣置產，可以賣掉。')}</span>`}</div>` : '';
const caseBar = (text = '') => {
  const n = luggage().length, out = trip();
  return `<div class="case ${n ? 'full' : ''} ${n || out ? 'stick' : ''}"><button class="grip" type="button" data-do="next" ${n ? '' : 'disabled'} aria-label="${n ? `打開行李，還有 ${n} 樣` : '行李箱空了'}">${svg('token')}${n ? `<i>${n}</i>` : ''}</button>
    <p class="tell" aria-live="polite">${lines(text || (n ? `按皮箱，一件一件拿出來。` : '行李箱空了，東西都放好了。'))}</p>
    <div class="acts">${n ? '<button class="btn quiet mini" type="button" data-do="all">全部拿出來</button>' : ''}${out ? '<button class="btn mini" type="button" data-do="out">再出門</button>' : ''}</div></div>`;
};
/* 棋盤那邊的「到家」卡片還開著，就可以從這裡直接出門 */
const trip = () => !card.hidden && $('[data-a=out]', card);

const PUT = { wall: '掛到牆上。', shelf: '放進櫃子。', fridge: '貼在冰箱上。', key: '掛在門口。', floor: '放在客廳正中間。' };
const house = text => {
  pocket(); const box = $('#home'), c = S.cur, kinds = [['rich', '貴的'], ['fake', '看起來很貴的'], ['free', '無價的']].map(([k, t]) => `<li class="k-${k}"><b>${t}</b><span>${S.loot.filter(l => l.kind === k).length}</span></li>`).join('') + `<li class="k-good"><b>做善事</b><span>${S.buys.filter(b => DEALS[b.d].kind === 'good').length}</span></li>`;
  box.innerHTML = `<div class="page"><div class="total"><div><p class="cap">你的身家，含出門時帶的 100 元</p><output class="worth"></output></div><div class="side"><button class="swap" type="button">${swapFace()}</button><ul class="split">${split(true)}</ul></div></div>
    ${iou()}${room()}${caseBar(text)}<ul class="kinds">${kinds}</ul>
    <div class="foot"><p>${para(`匯率取自 ${RATE_DAY}。大樓以造價計算。插圖、音效和程式都是自己做的。`)}</p><p class="by"><span>設計與製作：<b>PRÆG</b></span><span class="imprint" lang="en">${IMPRINT}</span></p></div></div>`;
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
  if (go === 'repay') { const n = repay(); Sound.play('pay'); return house(S.debt ? `還了 ${money(n)}，還欠一點。` : '還清了。瑞士銀行有點捨不得你。'); }
  if (go === 'out') { const o = trip(); location.hash = '#board'; if (o) o.click(); return; }
  if (b.dataset.k) show(b.dataset.k);
});
/* 點一樣東西，看它的故事。置產可以賣掉，仲介抽一成 */
const show = key => {
  const t = things().find(x => x.key === key), d = $('#recall'); if (!t) return; Sound.play('tap');
  const p = PLACES[t.at], text = t.deal ? t.deal.letter || t.deal.yes : '', price = Math.round(t.twd * .9);
  d.innerHTML = `<div><div class="pic">${svg(t.art)}</div><div class="tx">${t.deal ? head(t.deal.en, t.name, `${t.zh} <span lang="en">${p.co}</span>`) : p ? headOf(p, false) : head('Baggage', '行李轉盤')}${t.deal ? '' : `<p class="story">${para(t.name)}</p>`}${text ? `<p class="story">${para(text)}</p>` : ''}${t.twd ? `<p class="left">${para(`價值 ${money(t.twd)}。現在賣掉，仲介抽一成，拿回 ${money(price)}。`)}</p>` : ''}${t.deal && t.kind === 'good' ? `<p class="left">${para(`你在 ${t.o.on} 捐了 ${money(t.o.twd)}。`)}</p>` : ''}<div class="acts"><button class="btn" type="button" data-x>放回去</button>${t.twd ? `<button class="btn quiet" type="button" data-sell="${key}">賣掉</button>` : ''}</div></div></div>`;
  d.showModal(); snug(d);
};
$('#recall').addEventListener('click', e => {
  const b = e.target.closest('[data-sell]'); if (!b) return;
  if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = '真的要賣'; return Sound.play('tap'); }
  const t = things().find(x => x.key === b.dataset.sell); if (!t) return;
  /* 買來的：花掉的錢已經扣過，賣掉只拿回九成。送的：本來就沒有算進手上的錢 */
  t.o.sold = 1; S.flow += Math.round(t.twd * .9); save(); Sound.play('pay'); $('#recall').close(); house(`${t.name}，賣掉了。`);
});
