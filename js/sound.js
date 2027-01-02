/* 音效：全部用瀏覽器內建的 Web Audio 即時合成，沒有任何音檔。 */
const Sound = (() => {
  let ctx, out, on = true, stale = false, tick = 0, wall = 0, asked = 0; const grain = {};
  const build = () => {
    const old = ctx; ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = .5; out.connect(ctx.destination);
    stale = false; tick = 0; asked = 0; wall = performance.now(); ctx.onstatechange = () => { if (ctx.state === 'interrupted') stale = true; };
    if (old) setTimeout(() => old.close().catch(() => {}), 400);
  };
  /* 手機切到別的 App、來電或鎖螢幕之後，聲音會斷線，而且不一定會自己回來。
     所以回到畫面後，手指一碰就檢查：斷線了，或是時鐘不走了，就重新接一條 */
  const wake = () => {
    if (!on || !ctx) return;
    try {
      const now = performance.now(), run = ctx.state === 'running';
      if (stale || (run && now - wall > 500 && ctx.currentTime - tick < .02) || (!run && asked && now - asked > 900)) build();
      if (ctx.state === 'running') asked = 0; else { asked = asked || now; ctx.resume().catch(() => {}); }
    } catch (e) { /* 沒有聲音也能玩 */ }
  };
  for (const e of ['touchend', 'click', 'keydown']) addEventListener(e, wake, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) stale = true; }); addEventListener('pageshow', e => { if (e.persisted) stale = true; });
  const start = () => {
    if (!on) return null;
    try {
      if (!ctx) build();
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
      tick = ctx.currentTime; wall = performance.now();
    } catch (e) { return null; }
    return ctx;
  };
  const tone = (freq, at, len, { type = 'triangle', vol = .25, to = freq } = {}) => {
    const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g).connect(out); o.start(t); o.stop(t + len + .02);
  };
  const noise = (at, len, freq, vol = .3, q = 1.2) => {
    const t = ctx.currentTime + at, n = Math.ceil(ctx.sampleRate * len), key = `${n}/${ctx.sampleRate}`; let b = grain[key];
    if (!b) { b = grain[key] = ctx.createBuffer(1, n, ctx.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; }
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol; s.connect(f).connect(g).connect(out); s.start(t);
  };
  const SCALE = [392, 440, 523, 587, 659, 784];
  const SFX = {
    tap() { noise(0, .03, 1900, .35, 3); tone(300, 0, .05, { vol: .12 }); },
    /* 骰子在木桌上滾 */
    dice() { [0, .07, .15, .25, .37, .52, .66].forEach((t, i) => { noise(t, .035, 2600 - i * 190, .55 - i * .05, 2.5); tone(210 - i * 9, t, .05, { vol: .16 }); }); },
    /* 皮箱一格一格跳 */
    hop(i = 0) { tone(SCALE[i % 6], 0, .11, { type: 'sine', vol: .26, to: SCALE[i % 6] * 1.12 }); noise(.07, .03, 700, .2); },
    /* 口袋裡的零錢，越多越響 */
    jingle(n = 10) { const k = Math.min(4, 1 + Math.floor(n / 14)); for (let i = 0; i < k; i++) tone(2600 + Math.random() * 1700, .05 + i * .035, .09, { type: 'sine', vol: .045 }); },
    coins(n = 6) { for (let i = 0; i < Math.min(18, n); i++) { tone(1900 + Math.random() * 1500, i * .055, .2, { type: 'sine', vol: .08 }); noise(i * .055, .02, 3600, .12, 3); } },
    /* 行員出場：很輕的三個腳步，然後推眼鏡 */
    clerk() { [0, .17, .34].forEach((t, i) => { tone(130 + i * 12, t, .09, { type: 'sine', vol: .34, to: 90 }); noise(t, .03, 500, .25); }); tone(880, .56, .09, { type: 'sine', vol: .13 }); tone(660, .66, .28, { type: 'sine', vol: .13 }); },
    /* 上菜、咬一口、米格魯聞一聞 */
    plate() { noise(0, .04, 3100, .3, 4); tone(1480, 0, .3, { type: 'sine', vol: .1 }); tone(1976, .05, .4, { type: 'sine', vol: .07 }); },
    bite() { [0, .13, .25].forEach((t, i) => { noise(t, .07, 2200 - i * 420, .55, 1.1); noise(t + .02, .05, 900, .3, .9); }); tone(520, .42, .2, { type: 'sine', vol: .15, to: 780 }); },
    sniff() { [0, .12, .24, .5, .62].forEach(t => noise(t, .07, 1500, .28, .8)); tone(294, .86, .16, { vol: .14 }); tone(220, .98, .26, { vol: .14 }); },
    /* 輸送帶開機 */
    belt() { tone(90, 0, .7, { type: 'sawtooth', vol: .08, to: 190 }); noise(0, .5, 300, .3, .8); tone(660, .55, .12, { vol: .13 }); tone(990, .68, .22, { vol: .13 }); },
    /* 蓋章 */
    stamp() { tone(150, 0, .2, { type: 'sine', vol: .7, to: 46 }); noise(0, .07, 420, .7, .8); noise(.17, .05, 1500, .14); },
    /* 一張鈔票 */
    note() { noise(0, .075, 3400 + Math.random() * 900, .4, .9); },
    /* 貴的：硬幣落進盤子 */
    rich() { [1568, 2093, 1865, 2489, 2093].forEach((f, i) => { tone(f, i * .075, .34, { type: 'sine', vol: .13 }); tone(f * 2.76, i * .075, .12, { type: 'sine', vol: .04 }); }); },
    /* 看起來很貴的：氣球漏氣 */
    fake() { tone(392, 0, .2, { type: 'sawtooth', vol: .09, to: 370 }); tone(330, .22, .2, { type: 'sawtooth', vol: .09, to: 311 }); tone(262, .44, .55, { type: 'sawtooth', vol: .1, to: 150 }); },
    /* 無價的：口哨 */
    free() { tone(660, 0, .16, { type: 'sine', vol: .2, to: 990 }); tone(990, .18, .13, { type: 'sine', vol: .17, to: 880 }); tone(880, .33, .34, { type: 'sine', vol: .2, to: 1320 }); },
    /* 數鈔票越數越快，音也越來越高 */
    flick(k = 0) { noise(0, .05, 2600 + k * 3200, .34, .9); tone(330 * 2 ** (k * 1.6), 0, .05, { type: 'triangle', vol: .07 }); },
    ball(i = 0) { tone(SCALE[i % 6] * 1.5, 0, .22, { type: 'sine', vol: .2 }); noise(0, .04, 900, .4); },
    /* 中大獎 */
    jackpot() { [523, 659, 784, 1047, 784, 1047, 1319, 1568].forEach((f, i) => { tone(f, i * .1, .3, { vol: .13 }); tone(f / 2, i * .1, .2, { type: 'sine', vol: .12 }); }); for (let i = 0; i < 14; i++) { tone(1800 + Math.random() * 1500, .8 + i * .06, .22, { type: 'sine', vol: .07 }); } },
    /* 收銀機 */
    pay() { noise(0, .05, 2400, .5, 3); noise(.09, .05, 1700, .5, 3); [1760, 2349, 1760].forEach((f, i) => { tone(f, .2 + i * .05, .5, { type: 'sine', vol: .14 }); tone(f * 2.4, .2 + i * .05, .2, { type: 'sine', vol: .04 }); }); },
    /* 做善事：慢慢往上的和弦 */
    good() { [262, 330, 392, 523, 659].forEach((f, i) => { tone(f, i * .13, 1.1, { type: 'sine', vol: .15 }); tone(f * 2, i * .13, .5, { type: 'sine', vol: .05 }); }); },
    /* 拍賣槌 */
    gavel() { [0, .16].forEach(t => { noise(t, .05, 900, .9, 1.4); tone(190, t, .09, { type: 'sine', vol: .5, to: 90 }); }); },
    pop() { tone(420, 0, .12, { type: 'sine', vol: .25, to: 840 }); noise(0, .025, 2200, .25); },
    home() { tone(523, 0, .3, { vol: .17 }); tone(415, .2, .45, { vol: .17 }); },
    end() { [392, 494, 587, 784, 988, 1175].forEach((f, i) => tone(f, i * .12, .9, { vol: .14 })); }
  };
  return {
    play(name, arg) { if (start()) { try { SFX[name](arg); } catch (e) { /* 沒有聲音也能玩 */ } } },
    get on() { return on; }, set on(v) { on = !!v; }
  };
})();
