/* 小提醒：遇到情況才出現，一種只提醒一次，做過的事就不提醒。重新玩也記得 */
const TIPS = {
  bag: '紀念品在皮箱裡，回家可以拿出來擺。',
  home: '行李可以現在打開，也可以揹著繼續玩。',
  owe: '可以先欠著。房地產跟有價值的也都可以拿出來賣哦。'
};
const BULB = '<svg viewBox="0 0 40 40" aria-hidden="true"><path class="g" d="M20 7a10.5 10.5 0 0 0-6 19.1c1.5 1.1 2 2.3 2 3.9h8c0-1.6.5-2.8 2-3.9A10.5 10.5 0 0 0 20 7z"/><path d="M16.5 34h7M17 20.5l3 2.5 3-2.5M20 23v7M20 1.5v2.5M5 17H2.5M37.5 17H35M8.5 6l1.8 1.8M31.5 6l-1.8 1.8"/></svg>';
const Hint = {
  /* 已經提醒過，或是已經會了：拿出來擺過、賣過東西、還過錢 */
  done: k => S.told[k] || (k === 'owe' ? owns().some(t => t.o.sold) : things().some(t => !t.o.in)) ? 1 : 0,
  all() { return Object.fromEntries(Object.keys(TIPS).map(k => [k, this.done(k)])); },
  give(k) {
    if (this.done(k)) return ''; S.told[k] = 1; save();
    return `<div class="hint" role="status">${BULB}<p>${TIPS[k].split(/(?<=[。，])/).map(s => `<span class="sen">${para(s)}</span>`).join('')}</p><button type="button" data-shoo aria-label="關掉提醒"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4 4 16"/></svg></button></div>`;
  }
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-shoo]'); if (!b) return; const h = b.closest('.hint'), next = $('.acts .btn:not(:disabled)', h.parentElement);
  Sound.play('tap'); h.hidden = true; if (next) next.focus({ preventScroll: true });
});

/* 賣東西還債：能賣的都列出來，賣掉的錢直接拿去還，多的放在手上 */
const offerOf = t => Math.round(t.twd * .9);
/* 一樣就夠還的排前面，而且從最便宜的開始；不夠還的，貴的在前 */
const sellable = () => { const a = owns().filter(t => t.twd && !t.o.sold), ok = a.filter(t => offerOf(t) >= S.debt); return [...ok.sort((x, y) => x.twd - y.twd), ...a.filter(t => !ok.includes(t)).sort((x, y) => y.twd - x.twd)]; };
const counter = (said = '') => {
  const d = $('#recall'), a = sellable();
  d.innerHTML = `<div class="sale"><div class="tx">${S.debt ? head('For Sale', '賣東西還債') : head('Paid Off', '還清了')}<p class="story">${para(said || '仲介抽一成，拿回來的直接還債。')}</p>${S.debt ? `<p class="still"><span>還欠</span><b>${money(S.debt)}</b></p>` : ''}
    ${S.debt && a.length ? `<ul class="goods">${a.map(t => `<li><i>${svg(t.art)}</i><span><b>${t.name}</b><small>拿回 ${money(offerOf(t))}</small></span><button class="btn mini quiet" type="button" data-pawn="${t.key}">賣掉</button></li>`).join('')}</ul>` : ''}
    <div class="acts"><button class="btn" type="button" data-x>${S.debt ? (a.length ? '先不賣' : '先欠著') : '好'}</button></div></div></div>`;
  snug(d);
};
/* 關掉的時候才算結束 */
const sellOff = () => new Promise(done => { const d = $('#recall'); Sound.play('tap'); counter(); d.addEventListener('close', () => done(), { once: true }); d.showModal(); d.scrollTop = 0; });
$('#recall').addEventListener('click', e => {
  const b = e.target.closest('[data-pawn]'); if (!b) return;
  if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = '真的要賣'; return Sound.play('tap'); }
  const t = owns().find(x => x.key === b.dataset.pawn); if (!t || t.o.sold) return; const got = offerOf(t), back = Math.min(got, S.debt);
  t.o.sold = 1; S.debt -= back; S.flow += got - back; if (S.debt < 1) S.debt = S.bill = 0; save(); Sound.play('pay');
  counter(S.debt ? `${t.name}，賣掉了。` : `${t.name}，賣掉了。零頭銀行有點捨不得你。`); const x = $('#recall [data-x]'); if (x) x.focus({ preventScroll: true });
});
/* 借款那一句：手機上固定兩行 */
const two = (a, b) => `<span class="two"><span>${para(a)}</span><span>${b.length > 18 ? lines(b) : para(b)}</span></span>`;
