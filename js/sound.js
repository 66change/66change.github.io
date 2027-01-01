/* 音效：全部用瀏覽器內建的 Web Audio 即時合成，沒有任何音檔。 */
const Sound = (() => {
  let ctx, out, on = true;
  const start = () => {
    if (!on) return null;
    try {
      if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = .5; out.connect(ctx.destination); }
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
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
    const t = ctx.currentTime + at, n = Math.ceil(ctx.sampleRate * len), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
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
