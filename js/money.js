/* 錢的規則：買東西、做善事、跟零頭銀行借、每圈利息、拍賣會 */
const RATE = .05; /* 每繞一圈加 5% */
const priceOf = d => Math.round(toTWD(d.price)), tag = ([n, c]) => `${{ INR: 'Rs ', DKK: 'DKK ' }[c] || SIGN[c].replace('Fr ', 'CHF ')}${n.toLocaleString('en-US')}`;
/* 蓋完章以後的花費。第二次來，上次說「先不要」的也會再問一次 */
const dealAt = (id, back = false) => Object.keys(DEALS).find(k => DEALS[k].at === id && (back || !DEALS[k].first) && !DEALS[k].lot && !S.buys.some(b => b.d === k));
/* 手上變成負的，差額自動記到零頭銀行 */
const settle = () => { const h = hand(); if (h < 0) { S.debt += -h; S.flow += -h; } return Math.max(0, -h); };
const pay = k => { S.buys.push({ d: k, twd: priceOf(DEALS[k]), on: today(), in: 1, lap: S.laps }); const lent = settle(); save(); return lent; };
const repay = () => { const n = Math.min(Math.max(0, hand()), S.debt); S.debt -= n; S.flow -= n; if (S.debt < 1) S.debt = 0; S.bill = 0; if (n) S.told.owe[0] = 9; save(); return n; };
const interest = () => { const lost = S.skip; S.skip = 0; S.bill = S.debt > 0 && !lost ? Math.max(1, Math.round(S.debt * RATE)) : 0; S.debt += S.bill; save(); return S.bill; };

/* 價錢那一格：當地的錢、台幣、買完剩多少，不夠就說要借多少 */
const priceBox = d => {
  if (d.free) return `<div class="cost"><strong class="han">不用錢</strong><span><b>出力就好</b>${para(d.note)}</span></div>`;
  const t = priceOf(d), left = hand() - t;
  return `<div class="cost"><strong>${tag(d.price)}</strong><span><b>${money(t)}</b>${para(d.note)}</span></div>
    <p class="left ${left < 0 ? 'owe' : ''}">${left < 0 ? `<span class="ka">手上有 ${money(hand())}，<wbr><b>差 ${money(-left)}</b></span>` : `<span class="ka">手上有 ${money(hand())}，<wbr>付完剩 ${money(left)}</span>`}</p>`;
};
const buttons = (d, short) => `<div class="acts">${btn(d.free ? '捲起袖子' : d.kind === 'good' ? (short ? '借錢捐' : '捐出去') : short ? '借錢買' : '買下來', 'yes', d.kind === 'good' ? 'give' : '')}${btn('先不要', 'no', 'quiet')}</div>`;
const askDeal = async k => {
  const d = DEALS[k], p = PLACES[d.at]; Sound.play('pop');
  open(frame(svg(d.art), `${head(d.en, d.name, `${p.zh} <span lang="en">${p.co}</span>`)}<p class="story">${para(d.ask)}</p>${priceBox(d)}${buttons(d, hand() < priceOf(d))}`), 'deal');
  const ok = await ask() === 'yes', lent = ok ? pay(k) : 0; if (ok) Sound.play(d.kind === 'good' ? 'good' : 'pay'); return [ok, lent];
};
const loan = lent => lent ? two(`零頭銀行借了你 ${money(lent)}。`, '每繞一圈，利息加 5%。') : '';

/* 故事中間的花費：買不買，結局不一樣 */
const choose = async k => {
  const before = wealth(), d = DEALS[k], [ok, lent] = await askDeal(k);
  return ok ? { before, end: d.yes, gift: d.gift, paid: priceOf(d), line: loan(lent) || d.gift, tick: DONE[d.kind], hide: 1, art: d.art, ...(d.kind === 'good' && { kind: 'good' }) }
    : { end: d.no, gift: d.skip[0], worth: '看看就好', kind: PLACES[d.at].kind === 'free' ? 'free' : 'fake', tick: DONE.no, ...(d.skip[1] ? { spot: d.skip[1] } : { hide: 1 }) };
};
/* 蓋完章以後遇到的花費 */
const offer = async k => {
  const d = DEALS[k], [ok, lent] = await askDeal(k), id = d.at;
  if (ok) { S.tick[id] = DONE[d.kind]; save(); Party.burst(d.kind === 'good' ? 14 : 8, card); }
  open(frame(svg(d.art), `${head(d.en, d.name)}<p class="story">${para(ok ? d.yes : d.no)}</p>${lent ? `<p class="left owe">${para(loan(lent))}</p>` : ''}${ok ? `<p class="left">${para(d.kind === 'good' ? '你的名牌釘好了，感謝信會寄到你家。' : '已經放進皮箱了。')}</p>` : ''}<div class="acts">${btn('繼續走')}</div>${lent ? Voice.tell('owe') : ''}`), ok && d.kind === 'good' ? 'won k-good' : 'deal');
  await ask();
};

/* 拍賣會：舉手，或是放下號碼牌 */
const auction = async p => {
  const lots = Object.keys(DEALS).filter(k => DEALS[k].lot);
  open(`<div class="txt">${headOf(p)}<p class="story">${para(p.steps[0][0])}</p><div class="towers lots">${lots.map(k => { const d = DEALS[k]; return `<button type="button" data-a="${k}">${svg(d.art)}<span><b>${d.name}</b><i lang="en">${d.en}</i><span>${d.tag}</span><strong>等它出場</strong></span></button>`; }).join('')}</div><div class="acts">${btn('我負責拍手就好', 'clap', 'quiet')}</div></div>`, 'wide');
  const k = await ask(); if (k === 'clap') return { tick: DONE.no, spot: 'shelf' };
  const d = DEALS[k], t = priceOf(d), before = wealth();
  for (const [i, b] of d.bids.entries()) {
    const last = i === d.bids.length - 1;
    open(frame(svg(d.art), `${head(d.en, d.name)}<p class="sum">${b.replace(/ (萬|億)$/, '<small>$1</small>')}</p><p class="story">${para(`美元。拍賣官看著你。${last ? '他的槌子已經舉起來了。' : '後面又有人舉手了。'}`)}</p><p class="left ${hand() < t ? 'owe' : ''}">${para(hand() < t ? `手上有 ${money(hand())}，不夠的可以跟零頭銀行借。` : `手上有 ${money(hand())}，付得起。`)}</p><div class="acts">${btn('舉手', 'yes')}${btn('放下牌子', 'no', 'quiet')}</div>`), 'deal');
    if (await ask() === 'no') return { end: '你把手放下來，假裝剛剛只是在抓頭。得標的人對你點點頭，說謝謝。', tick: DONE.no, spot: 'shelf' };
    Sound.play('gavel');
  }
  const lent = pay(k); Party.cannon(70);
  return { before, end: d.yes, gift: d.gift, paid: t, worth: '', line: lent ? `<span>${d.note}，${tag(d.price)}。</span>${loan(lent)}` : `${d.note}，${tag(d.price)}。`, tick: DONE.own, hide: 1, art: d.art };
};

/* 收成：上一圈以前種下去的，每次到家都有一點。可以賣掉，也可以分給鄰居（算進善事） */
const crops = () => S.buys.filter(b => DEALS[b.d].grow && !b.sold && (b.lap | 0) < S.laps).map(b => ({ art: DEALS[b.d].art, name: DEALS[b.d].grow[0], twd: Math.round(toTWD(DEALS[b.d].grow[1])) }));
const harvest = async () => {
  const c = crops(), all = sum(c, x => x.twd); if (!c.length) return; Sound.play('free');
  open(frame(svg('harvest'), `${head('Harvest', '收成')}<p class="story">${para(draw('hi', CROP.hi))}</p><ul class="crop">${c.map(x => `<li><i>${svg(x.art)}</i><span>${x.name}</span><b>${money(x.twd)}</b></li>`).join('')}</ul><div class="acts">${btn('分給鄰居', 'give', 'give')}${btn(`賣掉，${money(all)}`, 'sell', 'quiet')}</div>`), 'won k-good');
  const a = await ask(); S[a === 'give' ? 'share' : 'flow'] += all; save(); Sound.play(a === 'give' ? 'good' : 'pay'); if (a === 'give') Party.burst(12, card);
  open(frame(svg('harvest'), `${head('Harvest', '收成')}<p class="story">${para(draw(a, CROP[a]))}</p><p class="left">${para(a === 'give' ? `這一份算做善事，${money(all)}。` : `手上多了 ${money(all)}。`)}</p><div class="acts">${btn('進門')}</div>`), a === 'give' ? 'won k-good' : 'deal');
  await ask();
};

/* 到家：打開行李，或是直接再出門 */
const homecoming = async () => {
  await customs(); await harvest();
  const due = interest(), hi = draw('home', HOME); let paid = false, aside = luggage().length ? Voice.tell('home') : S.debt && sellable().length ? Voice.tell('owe') : ''; Sound.play('home');
  for (;;) {
    const n = luggage().length;
    open(frame(svg('home'), `${head('Home', '到家')}<p class="story">${para(hi)}</p><p class="story">${para(n ? `行李箱裡有 ${n} 樣東西，還沒打開。` : '行李箱空空的，東西都收好了。')}</p>${S.debt ? `<div class="left owe bill"><p>${paid ? para(`還了一些，還欠 ${money(S.debt)}。`) : !due ? two('零頭銀行的帳單走錯方向，這一圈不算利息。', `還欠 ${money(S.debt)}。`) : two('零頭銀行寄來帳單。', `利息 ${money(due)}，一共欠 ${money(S.debt)}。`)}</p>${hand() > 0 || sellable().length ? `<div class="acts">${hand() > 0 ? btn('還錢', 'repay', 'mini') : ''}${sellable().length ? btn('賣東西還債', 'sell', 'mini quiet') : ''}</div>` : ''}</div>` : paid ? `<p class="left owe">${para('還清了。零頭銀行有點捨不得你。')}</p>` : ''}<div class="acts">${btn(n ? '打開行李' : '進家門', 'in')}${btn('再出門', 'out', 'quiet')}</div>${Voice.on ? aside : ''}`), S.debt ? 'deal' : '');
    const a = await ask(); if (a === 'out') break; if (a === 'repay') { repay(); paid = true; Sound.play('pay'); continue; } if (a === 'sell') { const was = S.debt; await sellOff(); paid = paid || S.debt < was; continue; } location.hash = '#home'; aside = '';
  }
  newLap(); close(); say('整盤換新景點，出發。'); await wait(700);
};
