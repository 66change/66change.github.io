/* 吃飯：棋盤上的餐桌、再來一道、結帳、族譜、海關的米格魯、菜單那一頁 */
const ateCount = () => Object.keys(S.ate).length, kinDone = k => KIN[k][2].every(id => S.ate[id]);
/* 隔壁攤：同一區沒吃過的先，再來才是別的地方 */
const nextDish = area => { const left = MENU.filter(id => !S.ate[id] && !S.board.includes(id)), near = left.filter(id => DISH[id][3] === area); return near.length ? pick(near) : left.length ? pick(left) : ''; };
const boss = id => ({ bando: '辦桌的總鋪師', gursha: '餵你的那位主人', jollof: '煮番茄飯的媽媽', pierogi: '包餃子的奶奶', tortellini: '波隆那的老奶奶', pelmeni: '西伯利亞的主人' }[id] || `${DISH[id][1]}的老闆`);
/* 吃齊一家 */
const reunion = async k => {
  const [zh, en, ids, line] = KIN[k], gift = `${zh}的族譜`; S.kin.push(k); S.loot.push({ id: 'kin' + k, kind: 'free', gift, in: 1, lap: S.laps }); save(); Sound.play('jackpot'); Party.cannon(70);
  open(frame(svg('kin' + k), `${head(en, `${zh}，全員到齊`, `${ids.length} 道`)}<p class="story">${para(line)}</p><div class="prize"><strong class="han">無價</strong><span>${para(`哈哈獎：${gift}一張，可以掛在牆上`)}</span></div><div class="acts">${btn('鞠躬')}</div>`), 'won k-free'); await ask();
};
/* 114 道都吃過了 */
const wholeMenu = async () => {
  const gift = '一張全部打勾的菜單'; S.kin.push('all'); S.loot.push({ id: 'kinall', kind: 'free', gift, in: 1, lap: S.laps }); save(); Sound.play('jackpot'); Party.cannon(110);
  open(frame(svg('kinall'), `${head('The Whole Menu', '菜單全部打勾', `${MENU.length} 道`)}<p class="story">${para('老闆拿著你的菜單看了很久，又翻到背面。他走進廚房，端出一碗菜單上沒有的麵：「這是我們自己吃的。」')}</p><div class="prize"><strong class="han">無價</strong><span>${para(`哈哈獎：${gift}，還有那碗麵`)}</span></div><div class="acts">${btn('坐下來，慢慢吃')}</div>`), 'won k-free'); await ask();
};
const feast = async first => {
  const guest = banker('eat'); if (guest) await meet(guest);
  let id = first, bill = 0, n = 0;
  for (;;) {
    const [en, zh, co, area, cost, t, a, b, fact, take] = DISH[id], at = head(en, zh, co); Sound.play('plate');
    open(frame(svg(id), `${at}<p class="story">${para(t)}</p><div class="acts">${btn(a[0], 'a')}${btn(b[0], 'b', 'quiet')}</div>`), 'dish');
    const one = await ask() === 'a'; n++; bill += cost; const fresh = !S.ate[id]; S.ate[id] = (S.ate[id] | 0) | (one ? 1 : 2);
    const pack = take && S.smug.length < 3 && !S.smug.includes(take); if (pack) S.smug.push(take); save(); Sound.play('bite');
    const more = n < 3 ? nextDish(area) : '';
    open(frame(svg(id), `${at}<p class="story">${para((one ? a : b)[1])}</p><p class="fact"><b>冷知識</b>${para(fact)}</p>${pack ? `<p class="left">${para(`你偷偷包了${take}，放進皮箱。`)}</p>` : ''}<p class="left">${para(more ? draw('next', NEXT) : n > 2 ? draw('enough', ENOUGH) : '菜單上的，你都吃過了。')}</p><div class="acts">${more ? btn('再吃一道', 'more') : ''}${btn(more ? '結帳' : '吃飽了，結帳', 'pay', more ? 'quiet' : '')}</div>`), 'won k-dish'); if (fresh) Party.burst(4, card);
    const go = await ask(); for (const k in KIN) if (!S.kin.includes(k) && kinDone(k)) await reunion(k); if (ateCount() === MENU.length && !S.kin.includes('all')) await wholeMenu();
    if (go === 'more' && more) id = more; else break;
  }
  cells.forEach((_, i) => { if (DISH[S.board[i]]) paint(i); });
  await change({ who: boss(id), t: n > 1 ? `你吃了 ${n} 道，把盤子一個一個疊好。菜單打了 ${ateCount()} 個勾，還有 ${MENU.length - ateCount()} 道。` : `你吃得很乾淨，一口都沒剩。菜單打了 ${ateCount()} 個勾，還有 ${MENU.length - ateCount()} 道。` }, bill, id, head('The Bill', '結帳', DISH[id][1]));
};
/* 回家以前過海關。皮箱裡有吃的，米格魯就會坐下來 */
const customs = async () => {
  if (!S.smug.length) return; const what = S.smug.join('、'), c = draw('beagle', BEAGLE), top = head('Customs', '海關', '米格魯值班中'); S.smug = []; save(); Sound.play('sniff');
  open(frame(svg('beagle'), `${top}<p class="story">${para(c.t(what))}</p><div class="acts">${btn(c.a[0], 'a')}${btn(c.b[0], 'b', 'quiet')}</div>`), 'dish'); const end = c[await ask()][1]; Sound.play('stamp');
  open(frame(svg('beagle'), `${top}<p class="story">${para(end)}</p><p class="fact"><b>冷知識</b>${para('機場的米格魯受過訓練，聞到食物不會叫，只會安靜地坐在那個行李旁邊，等人過來。')}</p><div class="acts">${btn('過海關')}</div>`), 'won k-dish'); await ask();
};

/* ── 菜單：像小吃店的劃記單 ── */
const TICKED = '<svg class="mk" viewBox="0 0 30 30" aria-hidden="true"><rect x="3" y="7" width="20" height="20" rx="2"/><path d="M7 15l6 8L27 3"/></svg>', BLANK = '<svg class="mk no" viewBox="0 0 30 30" aria-hidden="true"><rect x="3" y="7" width="20" height="20" rx="2"/></svg>';
let clan = '';
const menu = () => {
  const box = $('#menu'), n = ateCount(), sum = Object.keys(S.ate).reduce((t, id) => t + DISH[id][4], 0);
  box.innerHTML = `<div class="page"><div class="title"><h2>菜單</h2><span class="num">${n}/${MENU.length}</span><p>${para(n ? '吃過的會打勾。點打勾的菜，可以再看一次。' : '還沒有打勾。走到餐桌那一格，就可以開始吃。')}</p></div>
    <div class="sheet"><div class="order"><span class="tbl">桌號<b>66</b></span><span>人數<b>1</b></span><span>${TICKED}內用</span><span>${BLANK}外帶</span><em>醬料請自取，零錢不用找了</em></div>
    <div class="clans" role="group" aria-label="五個家族">${Object.entries(KIN).map(([k, [zh, en, ids]]) => { const g = ids.filter(id => S.ate[id]).length; return `<button type="button" data-clan="${k}" aria-pressed="${clan === k}" class="${g === ids.length ? 'full' : ''}"><b>${zh}</b><i lang="en">${en}</i><span class="dots">${ids.map(id => `<u class="${S.ate[id] ? 'on' : ''}"></u>`).join('')}</span>${g === ids.length ? '<strong>到齊</strong>' : ''}</button>`; }).join('')}</div>
    <div class="cols">${Object.entries(TABLES).map(([k, [zh, en]]) => { const ids = MENU.filter(id => DISH[id][3] === k); return `<section><h3>${zh}<i lang="en">${en}</i><span>${ids.filter(id => S.ate[id]).length}/${ids.length}</span></h3><ul>${ids.map(id => { const d = DISH[id], on = S.ate[id], hit = clan && KIN[clan][2].includes(id); return `<li class="${on ? 'ate' : ''} ${hit ? 'hit' : ''}"><button type="button" ${on ? `data-dish="${id}"` : 'disabled'}>${on ? TICKED : BLANK}<span>${d[1]}</span>${on ? `<i class="pic2">${svg(id)}</i>` : ''}<em>${num(d[4])}</em></button></li>`; }).join('')}</ul></section>`; }).join('')}</div>
    <p class="tot"><span>小計</span><b>${money(sum)}</b><i>${para('價錢是老闆隨手寫的，不是真的行情。')}</i></p></div></div>`;
};
$('#menu').addEventListener('click', e => {
  const c = e.target.closest('[data-clan]'), b = e.target.closest('[data-dish]');
  if (c) { Sound.play('tap'); clan = clan === c.dataset.clan ? '' : c.dataset.clan; const y = scrollY; menu(); scrollTo(0, y); return $(`#menu [data-clan="${c.dataset.clan}"]`).focus({ preventScroll: true }); }
  if (!b) return; const id = b.dataset.dish, [en, zh, co, , , t, a, z, fact] = DISH[id], m = S.ate[id], k = kinOf(id), d = $('#recall'); Sound.play('tap');
  d.innerHTML = `<div><div class="pic">${svg(id)}</div><div class="tx">${head(en, zh, co)}<p class="story">${para(t)}</p>${[[1, a], [2, z]].filter(([bit]) => m & bit).map(([, x]) => `<p class="left"><b>${x[0]}：</b>${para(x[1])}</p>`).join('')}${m < 3 ? `<p class="left dim">${para('還有另一種吃法，下次再試。')}</p>` : ''}<p class="fact"><b>冷知識</b>${para(fact)}</p>${k ? `<p class="left">${para(`${KIN[k][0]}的成員。`)}</p>` : ''}<div class="acts"><button class="btn" type="button" data-x>收好</button></div></div></div>`; d.showModal(); snug(d);
});
