/* 選單、護照、換頁 */
const PAGES = ['board', 'passport', 'menu', 'home'];
const lootOf = id => S.loot.filter(l => l.id === id).pop();

/* ── 護照：一頁二十個章，最後一格是頁碼 ── */
const passport = () => {
  const n = stampCount(), box = $('#passport'), all = S.set, leaves = Array.from({ length: Math.ceil(all.length / 20) }, (_, k) => all.slice(k * 20, k * 20 + 20));
  box.innerHTML = `<div class="page"><div class="title"><h2>護照</h2>${S.book > 1 ? `<span class="vol">第 ${S.book} 本</span>` : ''}<span class="num">${n}/${all.length}</span><p>${para(n === 0 ? (S.book > 1 ? '新的一本。同一個地方，會說另一個故事。' : '一個章都還沒有。') : n === all.length ? '全部蓋滿了。點印章可以重看那一站。' : '點印章可以重看那一站。')}</p><div class="turn"><button type="button" aria-label="上一頁">←</button><button type="button" aria-label="下一頁">→</button></div></div>
    <div class="book" tabindex="0" aria-label="護照內頁">${leaves.map((a, k) => `<ol class="leaf">${a.map(id => `<li>${stamped(id) ? `<button type="button" data-id="${id}">${stamp(id, S.stamps[id], id === 'ae' && lootOf(id) ? towerOf(lootOf(id)) : id)}</button>` : `<span class="none">${PLACES[id].area}</span>`}</li>`).join('')}<li class="folio"><b>${k + 1}</b><span>${a.filter(stamped).length}/${a.length}</span></li></ol>`).join('')}</div>
    <div class="foot"><button class="btn quiet" type="button" id="renew">重新玩</button><p id="renewsay" aria-live="polite">${para('護照只存在這台裝置的瀏覽器裡。')}</p></div></div>`;
  $$('.stamp', box).forEach((s, i) => s.style.setProperty('--r', (i * 37 % 15 - 7) + 'deg'));
  const book = $('.book', box); $$('.turn button', box).forEach((b, i) => { b.onclick = () => { Sound.play('note'); book.scrollBy({ left: (i ? 1 : -1) * book.clientWidth, behavior: CALM.matches ? 'auto' : 'smooth' }); }; });
  $('#renew').onclick = () => Door.leave();
};
$('#passport').addEventListener('click', e => {
  const b = e.target.closest('[data-id]'); if (!b) return; const id = b.dataset.id, p = PLACES[id], got = lootOf(id), d = $('#recall'), art = got ? towerOf(got) : id, d2 = S.buys.filter(x => DEALS[x.d].at === id).map(x => DEALS[x.d]); Sound.play('tap');
  d.innerHTML = `<div><div class="pic">${svg(art)}</div><div class="tx">${headOf(p)}${S.loot.filter(l => l.id === id).slice(-2).map(l => `<p class="story">${para(l.gift)}</p>`).join('')}${d2.filter(x => !got || x.gift !== got.gift).map(x => `<p class="left">${para(x.free ? `出力幫忙了${x.name}。` : `${x.kind === 'good' ? '捐了' : '買了'}${x.name}，${tag(x.price)}。`)}</p>`).join('')}${whereIs(p)}<p class="fact"><b>冷知識</b>${para(got && got.two ? AGAIN[id][4] : p.fact || TOWERS[art].fact)}</p><div class="acts"><button class="btn" type="button" data-x>收好</button></div></div></div>`; d.showModal(); snug(d);
});
$('#recall').addEventListener('click', e => { if (e.target.closest('[data-x]') || e.target === e.currentTarget) { Sound.play('tap'); e.currentTarget.close(); } });

/* ── 換頁 ── */
const route = () => {
  const h = location.hash.slice(1).replace('riches', 'home'), id = PAGES.includes(h) ? h : 'board';
  PAGES.forEach(p => { $('#' + p).hidden = p !== id; }); $$('nav a').forEach(a => a.hash === '#' + id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (id === 'board') { seat(); if (started) showWorth(); } if (id === 'passport') passport(); if (id === 'menu') menu(); if (id === 'home') house(); if (id !== 'board') snug($('#' + id)); scrollTo(0, 0);
};
$('.logo').innerHTML = `${LOGO_LINE}<span class="mini">${LOGO}</span>`;
$$('nav a').forEach(a => { a.insertAdjacentHTML('afterbegin', flatDie(+a.dataset.pip)); a.addEventListener('click', () => Sound.play('tap')); });
$('#sound').innerHTML = `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 12h6l8-7v22l-8-7H4z"/><path class="on" d="M22 11c3 3 3 7 0 10M26 7c5 5 5 13 0 18" fill="none"/><path class="off" d="m22 12 7 8M29 12l-7 8" fill="none"/></svg>`;
const speaker = () => { Sound.on = S.sound; $('#sound').setAttribute('aria-pressed', S.sound); }; speaker();
$('#sound').onclick = () => { S.sound = !S.sound; save(); speaker(); Sound.play('tap'); };
addEventListener('hashchange', route);
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (!$('#board').hidden) { seat(); if (started) showWorth(); if (!card.hidden) snug(card); } }, 120); });
route();
/* 一打開就是歡迎畫面；直接連到護照或你家的網址就不擋 */
if (!['#passport', '#menu', '#home', '#riches'].includes(location.hash)) Door.open();
document.fonts && document.fonts.ready.then(() => { if (!$('#board').hidden) { seat(); if (started) showWorth(); } });
/* iPhone 要有人聽觸控，按鈕按下去才會有「壓下去」的樣子 */
addEventListener('touchstart', () => {}, { passive: true });
