/* 歡迎畫面：行李輸送帶、特效開關、接著玩、重新玩 */
const Door = (() => {
  const box = $('#door'), rest = [$('header'), $('main')], played = () => S.loot.length > 0 || stampCount() > 0;
  const pass = (go, big, small, stub, cls = '') => `<button class="pass ${cls}" type="button" data-go="${go}"><span class="tx"><b>${big}</b><i>${small}</i></span><span class="stub">${stub}</span></button>`;
  const gates = () => { $('.gates', box).innerHTML = played() ? pass('on', '接著玩', '布丁還在冰箱', `<em>${stampCount()}</em><small>${S.set.length}</small>`) + pass('over', '重新玩', '假裝沒來過', flatDie(1), 'quiet') : pass('on', '出發', '先帶 100 元就好', flatDie(5)); };
  /* 輸送帶上的行李：隨機六個地方、五道菜，排兩次，接起來才不會斷 */
  const load = () => { const a = shuffle([...shuffle(BASICS).slice(0, 6), ...shuffle(MENU).slice(0, 5)]).map(id => `<span class="lug">${svg(id)}<em>${PLACES[id] ? PLACES[id].spot : DISH[id][1]}</em></span>`).join(''); $('.run', box).innerHTML = a + a; };
  /* 手機開了「減少動態效果」、又還沒選過的人，才會看到這張公告 */
  const notice = () => { const n = $('.notice', box); n.hidden = !(CALM.asked && !CALM.pick); if (!n.hidden) n.innerHTML = `<h2>輸送帶停了</h2><p>${para(`你的${matchMedia('(pointer: coarse)').matches ? '手機' : '電腦'}開了「減少動態效果」。骰子和鈔票都請假了。`)}</p><div class="acts"><button class="btn mini" type="button" data-fx="on">叫回來上班</button><button class="btn mini quiet" type="button" data-fx="off">讓它們放假</button></div>`; };
  const fx = () => { const b = $('.move', box), v = $('.talk', box); b.setAttribute('aria-checked', !CALM.matches); $('b', b).textContent = CALM.matches ? '放假中' : '上班中'; v.setAttribute('aria-checked', Voice.on); $('b', v).textContent = Voice.on ? '說話中' : '安靜中'; };
  const shift = v => { CALM.set(v); Sound.play(v === 'on' ? 'belt' : 'tap'); fx(); notice(); if (v === 'on') $('.sit', box).animate([{ transform: 'none' }, { transform: 'translateY(-9px) rotate(-4deg)' }, { transform: 'none' }, { transform: 'translateY(-4px) rotate(2deg)' }, { transform: 'none' }], { duration: 620, easing: 'ease-out' }); };
  const open = () => { gates(); load(); fx(); notice(); box.hidden = false; rest.forEach(e => { e.inert = true; }); document.documentElement.classList.add('at-door'); };
  const shut = async () => {
    if (!CALM.matches) await ended(box.animate([{ transform: 'none' }, { transform: 'translateY(-103%)' }], { duration: 560, easing: 'cubic-bezier(.6,0,.3,1)' }), 560);
    box.hidden = true; rest.forEach(e => { e.inert = false; }); document.documentElement.classList.remove('at-door');
  };
  /* 出發以前的信：新開始的人都會看到一次。重新玩的人多拿 5 元 */
  const letter = () => {
    const p = S.past, back = p && !p.read, d = $('#recall'); if (S.read || played()) return; S.read = 1; if (back) { p.read = 1; S.flow += 5; } save();
    d.innerHTML = `<div class="mail ${CALM.matches ? '' : 'out'}"><div class="leaflet"><h2>出發以前</h2><p class="en" lang="en">Before You Go</p><div class="rule">${['你有 100 元，和富翁的派頭。', '擲骰子環遊世界，蓋滿 120 個章。', '錢不夠，零頭銀行會借你。', ...(back ? ['歡迎回來。這次多給你 5 元。'] : [])].map(t => `<p>${lines(t)}</p>`).join('')}<p class="by">你的皮箱${svg('token')}</p></div></div>
      <div class="env"><svg viewBox="0 0 500 128" preserveAspectRatio="none" aria-hidden="true"><path class="e1" d="M1 1 250 62 499 1v126H1z"/><path class="e2" d="M1 127 196 49M499 127 304 49"/></svg><button class="btn" type="button" data-x>出發</button><div class="post" aria-hidden="true">${POST}</div></div></div>`;
    Sound.play('note'); d.classList.add('mailed'); d.addEventListener('close', () => { d.classList.remove('mailed'); if (started) showWorth(); }, { once: true }); d.showModal();
  };
  /* 重新玩：零頭銀行的行員會先攔住你 */
  const leave = () => {
    const d = $('#recall'), free = S.loot.filter(l => l.kind === 'free').length, w = wealth(), tell = S.debt ? `「等一下。您還欠 ${yuan(S.debt)}。要走可以，名字留下。」` : S.oddN ? `「要走了？您還有 ${num(S.odd)} 元的零頭在本行。不用找了，是吧。」` : w > 1e6 ? `「這麼快？您還有 ${yuan(w)}。沒有人領的錢，本行會好好照顧。」` : `「要走了？您家裡有 ${free} 件無價的東西。無價的意思是，不能退錢。」`; Sound.play('clerk');
    d.innerHTML = `<div><div class="pic">${svg('clerk')}</div><div class="tx">${head('Leaving Already', '零頭銀行的行員', '站在門口')}<p class="story">${para(tell)}</p><p class="left">${para('印章、家裡的東西和錢都會清空，不能復原。')}</p><div class="acts"><button class="btn" type="button" data-sign>簽名，重新玩</button><button class="btn quiet" type="button" data-x>算了，不走</button></div></div></div>`;
    if (!d.open) d.showModal(); snug(d);
  };
  const sign = () => {
    const d = $('#recall'), past = { worth: wealth(), stamps: stampCount(), free: S.loot.filter(l => l.kind === 'free').length, debt: Math.round(S.debt) }; Sound.play('stamp');
    try { localStorage.setItem(KEY, JSON.stringify({ ...fresh(), sound: S.sound, past })); } catch (e) { /* 存不了就直接重新整理 */ }
    d.innerHTML = `<div><div class="pic">${svg('clerk')}</div><div class="tx">${head('Signed', '簽好了')}<p class="story">${para('他把你的簽名收進抽屜。抽屜裡已經有很多張，筆跡都一樣。')}</p><div class="acts"><button class="btn" type="button" data-gone>假裝沒來過</button></div></div></div>`; snug(d);
  };
  const gone = () => { location.hash = ''; location.reload(); };
  box.addEventListener('click', async e => {
    const f = e.target.closest('[data-fx]'), go = e.target.closest('[data-go]');
    if (f) return shift(f.dataset.fx); if (e.target.closest('.talk')) { Voice.set(!Voice.on); Sound.play('tap'); return fx(); } if (e.target.closest('.move')) return shift(CALM.matches ? 'on' : 'off'); if (!go) return;
    if (go.dataset.go === 'over') return leave();
    Sound.play('stamp'); if (!started && played()) begin(); if (location.hash && location.hash !== '#board') location.hash = '#board'; await shut(); seat(); if (started) showWorth(); $('#roll').focus({ preventScroll: true }); letter();
  });
  $('#recall').addEventListener('click', e => { if (e.target.closest('[data-sign]')) sign(); else if (e.target.closest('[data-gone]')) gone(); });
  /* 簽完名以後按 Esc 也算走了 */
  $('#recall').addEventListener('close', () => { if ($('#recall [data-gone]')) gone(); });
  $('.mark', box).innerHTML = LOGO; $('.scene', box).innerHTML = SERVICE;
  $('.logo').addEventListener('click', e => { e.preventDefault(); Sound.play('tap'); open(); });
  return { open, leave, get on() { return !box.hidden; } };
})();
