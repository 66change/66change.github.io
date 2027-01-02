/* 旁白：遇到情況才提醒一句，每句最多說兩次，做過就不再提。嫌吵可以請它安靜，歡迎畫面有開關 */
const VOICE = 'keep-the-change.voice';
const TALE = {
  bag: '紀念品在皮箱裡，回家可以拿出來擺。',
  home: '行李可以現在打開，也可以揹著繼續玩。',
  owe: '可以先欠著。房地產跟有價值的也都可以拿出來賣哦。',
  bye: '好，我不說了。想我的話，歡迎畫面有開關。'
};
const Voice = {
  on: (() => { try { return localStorage.getItem(VOICE) !== 'off'; } catch (e) { return true; } })(),
  set(v) { this.on = v; try { localStorage.setItem(VOICE, v ? 'on' : 'off'); } catch (e) { /* 記不住就只有這一次 */ } },
  /* 已經會了：拿出來擺過、賣過東西、還過錢 */
  knows: k => k === 'owe' ? S.told.owe[0] > 8 || owns().some(t => t.o.sold) : things().some(t => !t.o.in),
  strip: t => `<b>旁白</b><p>${t.split(/(?<=[。，])/).map(s => `<span class="sen">${para(s)}</span>`).join('')}</p>`,
  /* 要說就給一條，不說就是空的。同一圈只說一次 */
  tell(k) {
    const [n, lap] = S.told[k]; if (!this.on || n > 1 || (n && lap === S.laps) || this.knows(k)) return '';
    S.told[k] = [n + 1, S.laps]; save();
    return `<div class="voice" role="status">${this.strip(TALE[k])}<button type="button" data-hush>旁白，請安靜</button></div>`;
  }
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-hush]'); if (!b) return; const v = b.closest('.voice'); Voice.set(false); Sound.play('tap'); v.innerHTML = Voice.strip(TALE.bye);
  const next = $('.acts .btn:not(:disabled)', v.parentElement); if (next) next.focus({ preventScroll: true });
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
