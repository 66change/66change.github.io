/* 零頭銀行：每次說「不用找了」，就在存摺上記一筆。蓋滿一本護照，行員端著銀盤來結清 */
const BOOK = () => innerHeight < 700 ? 5 : innerHeight < 800 ? 7 : innerHeight < 860 ? 8 : 11; /* 存摺一頁印幾行，看螢幕多高 */
const whoOf = w => w.length > 5 ? `${w.slice(0, -3)}<span class="nb">${w.slice(-3)}</span>` : w;
const slip = (who, n) => { S.odd += n; S.oddN++; S.slips = [...S.slips, { w: who, n, d: today().slice(5) }].slice(-40); };
/* 行員寫在存摺最下面的話，看你存了多少 */
const REMARK = [[0, '客戶至今每次都等人家找錢。'], [300, '客戶很大方。本行很仔細。'], [1500, '客戶說不缺這一點。本行缺。'], [4000, '這些錢可以買一個行李箱。客戶已經是了。'], [9000, '建議客戶看一下自己的餘額。'], [20000, '本行考慮為客戶設一間專屬保管室。'], [Infinity, '客戶的零頭，現在比客戶有錢。']];
const remark = () => S.oddN ? REMARK.slice(1).find(([top]) => S.odd < top)[1] : REMARK[0][1];
const passbook = () => {
  const d = $('#recall'), rows = S.slips.slice(-BOOK()), past = S.odd - sum(rows, r => r.n); let left = past;
  Sound.play('stamp');
  d.innerHTML = `<div class="slips"><div class="cover2"><div><h2>零頭銀行</h2><p lang="en">Bank of Odd Cents</p></div><dl><dt>戶名</dt><dd>不用找了</dd><dt>帳號</dt><dd class="acct">66-100-003</dd></dl></div>
    <table><thead><tr><th>日期</th><th>摘要</th><th>您不要</th><th>本行存</th></tr></thead><tbody>${past > 0 ? `<tr class="carry"><td></td><td>承前頁</td><td></td><td>${num(past)}</td></tr>` : ''}${rows.map(r => { left += r.n; return `<tr><td>${r.d}</td><td class="by2">${whoOf(r.w)}</td><td>${num(r.n)}</td><td>${num(left)}</td></tr>`; }).join('')}${S.oddN ? '' : '<tr class="zero"><td colspan="4">還沒有半筆。</td></tr>'}</tbody></table>
    <div class="note2"><p><b>行員註記</b>${para(remark())}</p><span class="chop" aria-hidden="true"><i>本行</i><i>記得</i></span></div>
    <div class="acts"><button class="btn" type="button" data-x>假裝沒看到</button></div></div>`;
  d.showModal(); d.scrollTop = 0;
};
/* 你家的那一條：存摺放在這裡 */
const shelfBook = () => `<button class="oddbar" type="button" data-do="odd">${svg('odd')}<span><b>零頭存摺</b><i lang="en">Bank of Odd Cents</i></span><em>${money(S.odd)}</em><small>${S.oddN ? `${S.oddN} 筆，您都說不用找了` : '等您說第一次「不用找了」'}</small></button>`;

/* 蓋滿一本護照，要出發以前：把一路上不要的零頭還給你，扣掉保管費 */
const settleUp = async () => {
  if (S.settled === S.book) return; const top = (co = '結清帳戶') => head('Bank of Odd Cents', '零頭銀行', co), old = `第 ${S.book} 本零頭存摺，已結清`; Sound.play('clerk');
  if (!S.oddN) {
    S.settled = S.book; save();
    open(frame(svg('clerk'), `${top('查無帳戶')}<p class="story">${para('行員把存摺翻了三遍，抬起頭：「整本護照，您每次都等人家找錢？」他的眼鏡起霧了。')}</p><div class="acts">${btn('對')}</div>`), 'deal'); await ask();
    open(frame(svg('clerk'), `${top('查無帳戶')}<p class="story">${para('他站起來跟你握手，握了很久。他說，他從小就想遇到一位這樣的人。')}</p><div class="acts">${btn('再出發')}</div>`), 'won k-free'); Party.burst(12, card); await ask(); return;
  }
  const all = S.odd, back = Math.min(3, all), fee = all - back;
  open(frame(svg('tray'), `${top()}<p class="story">${para('行員端著銀盤走過來：「您一路上不要的零頭，本行都替您留著。」')}</p><ul class="bill2"><li><span>${S.oddN} 筆零頭</span><b>${num(all)}</b></li><li><span>保管費</span><b>${fee ? `−${num(fee)}` : '今天不收'}</b></li><li class="sum2"><span>還給您</span><b>NT$${back}</b></li></ul><div class="acts">${btn('不用找了', 'keep')}${btn(`收下 ${back} 元`, 'take', 'quiet')}</div>`), 'deal');
  const keep = await ask() === 'keep'; S.settled = S.book; S.slips = []; S.odd = S.oddN = 0;
  if (keep) { S.kept++; slip('零頭銀行', back); } else S.flow += back;
  S.loot.push({ id: 'odd', kind: 'free', gift: old, in: 1, lap: S.laps }); save(); Sound.play(keep ? 'jackpot' : 'coins', back);
  open(frame(svg(keep ? 'odd' : 'tray'), `${keep ? head('Keep the Change', '不用找了', '零頭銀行') : top('領回零頭')}<p class="story">${para(keep ? `他深深一鞠躬，翻開一本新的存摺，寫下第一筆：${back} 元。「謝謝您。保管費，從今天開始算。」` : `銅板是溫的，他一路握在手裡。他說：「本行開了一百年，您是第一位把零頭拿回去的。」`)}</p><div class="prize"><strong class="han">無價</strong><span>${para(`哈哈獎：第 ${S.book} 本零頭存摺`)}</span></div><div class="acts">${btn('再出發')}</div>`), 'won k-free'); if (keep) Party.cannon(90); else Party.burst(3, card);
  await ask();
};
