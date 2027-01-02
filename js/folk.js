/* 路上的人：收到零錢的人會回來找你，零頭銀行的行員也會 */

/* ── 要不要找零 ── */
/* 蓋完章以後的小花費。who 是收錢的人 */
const TILL = [
  { who: '賣明信片的人', cost: 45, t: '門口有人賣明信片。你選了一張，寄給誰還沒想好。' },
  { who: '賣水的阿姨', cost: 35, t: '你買了一瓶冰水。阿姨找零很慢，水也慢慢不冰了。' },
  { who: '顧廁所的阿伯', cost: 15, t: '廁所要收費。你現在不太方便等。' },
  { who: '幫你拍照的人', cost: 20, t: '你請人幫你拍照。他說，拍照不用錢，叫你笑要錢。' },
  { who: '賣冰淇淋的人', cost: 80, t: '你買了一支冰淇淋。它已經開始滴了。' },
  { who: '寄放行李的老闆', cost: 60, t: '你把皮箱寄放在店裡。老闆說，它一直看他。' },
  { who: '擦鞋的人', cost: 55, t: '有人蹲下來幫你擦鞋，擦得很亮。你穿的是布鞋。' },
  { who: '賣橘子的老闆娘', cost: 25, t: '你買了一顆橘子。老闆娘把最漂亮的那顆挑給你。' },
  { who: '租耳機的人', cost: 70, t: '你租了導覽耳機。裡面介紹的是隔壁那個景點。' },
  { who: '收停車費的人', cost: 90, t: '你沒有開車。可是你站在格子裡，他已經開單了。' },
  { who: '賣地圖的人', cost: 65, t: '你買了一張地圖。打開才發現，你家也在上面。' },
  { who: '賣檸檬水的小朋友', cost: 10, t: '小朋友擺攤賣檸檬水，用手指算錢，算得很認真。' },
  { who: '租傘的人', cost: 50, t: '你租了一把傘。太陽馬上出來了。' },
  { who: '公車司機', cost: 40, t: '你上了公車，只有大鈔。全車的人都看著你。' },
  { who: '賣磁鐵的人', cost: 85, t: '你買了一個磁鐵。跟上次那個一樣，這個比較歪。' },
  { who: '算命的人', cost: 95, t: '路邊算命的人看了看你的手，說你最近會花錢。' },
  { who: '賣花生的人', cost: 30, t: '你買了一包花生。還沒走到門口就吃完了。' },
  { who: '幫你提行李的人', cost: 75, t: '有人幫你提行李，走了五步，說到了。' },
  { who: '賣帽子的婆婆', cost: 88, t: '婆婆把帽子戴到你頭上，退後兩步，說就是這頂。' },
  { who: '畫人像的人', cost: 66, t: '街頭畫家幫你畫了一張像。畫得很像隔壁那位。' },
  { who: '賣氣球的人', cost: 60, t: '你買了一顆氣球要送小朋友。走了一圈，沒有遇到小朋友。' },
  { who: '賣門票夾的人', cost: 28, t: '你買了一個夾子放門票。門票剛剛已經丟了。' },
  { who: '烤玉米的阿伯', cost: 75, t: '你買了一根烤玉米。阿伯問要不要辣，你還沒回答，他已經刷了。' },
  { who: '借望遠鏡的人', cost: 20, t: '你投錢看望遠鏡。剛對準，時間到了。' },
  { who: '賣扇子的人', cost: 45, t: '你買了一把扇子。搧了兩下，風比較熱。' },
  { who: '看鞋子的小妹妹', cost: 5, t: '進門要脫鞋。小妹妹幫你看鞋子，還幫它們排整齊。' },
  { who: '三輪車司機', cost: 92, t: '你坐上三輪車。上坡的時候，你下來幫他推。' },
  { who: '賣冰棒的人', cost: 33, t: '你買了一支冰棒。棍子上寫著「再來一支」，他假裝沒有看到。' },
  { who: '解說員', cost: 70, t: '解說員講得很好聽。你聽到最後，才知道他在等小費。' },
  { who: '賣筆的人', cost: 18, t: '你買了一枝筆寫明信片。寫到「親愛的」，沒水了。' }
];
/* 說「不用找了」以後，他的反應 */
const KEEP = ['他愣了一下，把你的臉記了起來。', '他說了三次謝謝，第三次用的是你的語言。', '他把零錢放進一個罐子，罐子上寫著「出國玩」。', '他追出來，塞給你一顆糖果。', '他跟旁邊的人說了一句話，兩個人一起對你點頭。', '他問你叫什麼名字，寫在收據後面，還寫錯一個字。', '他說：「下次來，我請。」你們都知道，下次很遠。', '他想了很久，才確定你是認真的。', '他站起來跟你握手，握得比平常久一點。', '他追著你走了半條街，問你是不是算錯了。', '他把銅板一枚一枚排在桌上，排成一個笑臉。', '他沒有說話，幫你把鞋帶綁好了。'];
/* 等他找零 */
const WAIT = [n => `他找你 ${n} 枚銅板。你一枚一枚數，後面的人也跟著數。`, n => `他找你 ${n} 枚，全部是最小的那種。`, n => `他找你 ${n} 枚。口袋很滿意，褲子不太滿意。`, n => `他翻遍抽屜，湊出 ${n} 枚，說還差你一枚。你說沒關係，他說有關係。`, n => `他找你 ${n} 枚。你放進口袋，走路開始有配樂。`, n => `他找你 ${n} 枚。你等了四分鐘，賺到一個很涼的下午。`, n => `他找你 ${n} 枚，還附贈一顆鈕扣。你們都看了那顆鈕扣一眼。`, n => `他找你 ${n} 枚。隔壁攤的人過來借零錢，借走三枚，又還你三枚。`, n => `他找你 ${n} 枚，其中一枚特別亮。你把它放到另一個口袋。`, n => `他找你 ${n} 枚。有一枚滾進水溝，你們一起看著它離開，他又補了你一枚。`];
/* 回來找你的人。act：ride 載你一程、free 這一圈不算利息、cash 給你錢；gift 是送你的東西 */
const BACK = [
  { t: w => `有人在人群裡一眼認出你。是${w}。他說：「你就是那位不用找了的！」`, btn: '搭他的便車', act: 'ride' },
  { t: w => `下雨了，你的傘打不開。旁邊有人幫你撐傘，是${w}。`, btn: '一起走', gift: '一把還沒還的傘' },
  { t: w => `你找不到旅館。${w}剛好路過，帶你走了二十分鐘，一路介紹他的親戚。`, btn: '跟每一位打招呼', gift: '新認識的七位親戚' },
  { t: w => `你的皮夾忘在櫃檯。${w}追了三條街送還給你。他說：「我沒有看裡面。有點少。」`, btn: '收下皮夾', gift: '被追了三條街的皮夾' },
  { t: w => `你在餐廳門口看菜單。${w}把你拉進去，說上次的零錢還有剩，今天他請。`, btn: '坐下來', gift: '用你自己的零錢請你的一頓飯' },
  { t: w => `零頭銀行的行員在路口問，有沒有看到你。${w}指了相反的方向。`, btn: '對他眨眼', act: 'free', gift: '一個相反的方向' },
  { t: w => `飛機只剩中間的位子。櫃檯後面有人叫你的名字，是${w}。他換工作了。`, btn: '坐靠窗', gift: '換來的靠窗位子' },
  { t: w => `你買票差 50 元，後面排了很多人。一隻手伸過來把錢補上，是${w}。他說不用還了。`, btn: '說謝謝', act: 'cash', cash: 50, gift: '別人幫你補的 50 元' },
  { t: w => `${w}寄來一張照片。他用你的零錢，請全家吃了冰。最小的那個吃得滿臉都是。`, btn: '貼起來', gift: '全家吃冰的照片' },
  { t: w => `你在長椅上睡著了。醒來的時候，${w}坐在旁邊幫你看行李，已經看了兩個小時。`, btn: '分他一半餅乾', gift: '有人幫你看著的兩個小時' },
  { t: w => `你迷路了，走進一條巷子。整條巷子的人都認識你，因為${w}把你的故事講過很多遍。`, btn: '揮揮手', gift: '一條認識你的巷子' },
  { t: w => `餐廳客滿。${w}站起來，說他剛好吃飽了。他的麵還沒動。`, btn: '請他一起坐', gift: '一碗兩個人吃的麵' },
  { t: w => `你的手機沒電了。${w}把他的充電線拔下來給你，說他沒有人要聯絡。`, btn: '打給他', gift: '一通響了兩聲的電話' },
  { t: w => `有人用當地話跟你講價，你一句都聽不懂。${w}走過來講了三句，價錢變成一半。`, btn: '問他說了什麼', act: 'cash', cash: 150, gift: '三句聽不懂的話' },
  { t: w => `${w}幫你留了最後一個麵包。他每天都留，已經留了很多天。`, btn: '吃一個今天的', gift: '最後一個麵包' },
  { t: w => `${w}的女兒考上大學。他在門口貼了一張紅紙，感謝名單的最後一行是「不用找了的那位」。`, btn: '跟紅紙合照', gift: '紅紙上的最後一行' },
  { t: w => `你的鞋子壞了。${w}低頭看了一眼，把自己的脫下來。他穿的比你大三號。`, btn: '慢慢走', gift: '大三號的一段路' },
  { t: w => `火車要開了，你還在跑。月台上有人用腳卡住車門，是${w}。`, btn: '跳上去', gift: '慢了四十秒的火車' },
  { t: w => `${w}開了一間小店，招牌寫著「不用找」。裡面每樣東西都剛好一百元。`, btn: '進去看看', gift: '小店的開幕毛巾' },
  { t: w => `零頭銀行的行員問${w}，你是不是很有錢。他想了想，說：「他很大方。」行員寫了下來，又擦掉。`, btn: '裝作沒聽到', act: 'free', gift: '一句被擦掉的評語' }
];
/* 口袋太重 */
const HEAVY = 50, COIN = 5;
const big = id => svg(id);
/* 找零那張卡片：pay 是付出去的大鈔，cost 是價錢 */
const change = async (r, cost, art, top) => {
  const unit = cost < 1000 ? 100 : cost < 10000 ? 500 : 1000, give = Math.ceil((cost + 1) / unit) * unit, tip = give - cost, before = wealth(); S.flow -= cost; Sound.play('pay');
  open(frame(big(art), `${top}<p class="story">${para(r.t)}</p><div class="cost"><strong>${money(-cost)}</strong><span><b>你拿出 ${money(give)}</b>${para(`要找 ${num(tip)} 元`)}</span></div><div class="acts">${btn('不用找了', 'keep')}${btn('等他找零', 'wait', 'quiet')}</div>`), 'deal');
  const keep = await ask() === 'keep'; let text, left;
  if (keep) { S.flow -= tip; S.kept++; slip(r.who, tip); S.tips = [...S.tips, { who: r.who, lap: S.laps }].slice(-40); text = draw('keep', KEEP); left = S.oddN > 1 ? `零頭銀行又記了一筆 ${num(tip)} 元，目前 ${num(S.odd)} 元。` : `零頭銀行記了一筆 ${num(tip)} 元。存摺放在你家。`; Sound.play('free'); Party.burst(5, card); }
  else { const n = Math.max(3, Math.min(18, Math.round(tip / COIN))); S.coins += n; text = draw('wait', WAIT)(n); left = `口袋裡有 ${S.coins} 枚零錢。`; Sound.play('coins', n); }
  const lent = settle(); save();
  open(frame(svg(keep ? 'change' : 'jar'), `${head(keep ? 'Keep the Change' : 'Small Change', keep ? '不用找了' : '找零', r.who)}<p class="story">${para(text)}</p><p class="left">${para(left)}</p>${lent ? `<p class="left owe">${para(loan(lent))}</p>` : ''}<div class="acts">${btn('繼續走')}</div>`), keep ? 'won k-free' : 'deal');
  await ask(); close(); if (!$('#board').hidden) showWorth(before, true);
};
/* 有人回來了嗎：至少隔一圈，一圈最多一個 */
const owed = () => S.tips.find(t => t.lap < S.laps && !t.back), due = () => S.tipLap !== S.laps && !!owed();
const comeback = async () => {
  const tip = owed(), ok = BACK.filter(b => b.act !== 'free' || S.debt > 0); let b = draw('back', BACK); for (let i = 0; i < 20 && !ok.includes(b); i++) b = draw('back', BACK);
  const fly = b.act === 'ride' && S.board.some(x => PLACES[x] && !stamped(x)), gift = b.gift || '一趟便車'; tip.back = 1; S.tipLap = S.laps; if (b.act === 'free') S.skip = 1; if (b.cash) S.flow += b.cash;
  S.loot.push({ id: 'tip', kind: 'free', gift, in: 1, lap: S.laps }); save(); Sound.play('good');
  open(frame(svg('change'), `${head('Small World', '零錢回來了', tip.who)}<p class="story">${para(b.t(tip.who))}</p><div class="prize"><strong class="han">無價</strong><span>${para(`哈哈獎：${gift}`)}</span></div>${b.act === 'free' ? `<p class="left">${para('這一圈不用付利息。')}</p>` : ''}<div class="acts">${btn(b.btn)}</div>`), 'won k-free'); Party.burst(12, card);
  await ask(); close(); if (!$('#board').hidden) showWorth(null, true); if (fly) await flyTo(nextNew());
};
/* 褲子 */
const pants = async () => {
  const n = S.coins, before = wealth(); Sound.play('coins', 18);
  open(frame(svg('jar'), `${head('Small Change', '口袋太重')}<p class="story">${para(`口袋裡有 ${n} 枚零錢。你站起來，褲子沒有。`)}</p><div class="acts">${btn('全部投進捐款箱', 'give', 'give')}${btn('買一條皮帶', 'belt', 'quiet')}</div>`), 'deal');
  const give = await ask() === 'give'; S.flow -= n * COIN; if (give) S.share += n * COIN; S.coins = 0; save(); Sound.play(give ? 'good' : 'pay'); if (give) Party.burst(14, card);
  open(frame(svg(give ? 'change' : 'jar'), `${head('Small Change', give ? '捐款箱' : '皮帶')}<p class="story">${para(give ? '捐款箱響了很久。旁邊的小朋友以為有人中獎，一直鼓掌。' : `老闆把 ${n} 枚都數完，說剛剛好。他說，這條皮帶專門賣給像你這樣的人。`)}</p><div class="acts">${btn('拉好褲子')}</div>`), give ? 'won k-good' : 'deal');
  await ask(); close(); if (!$('#board').hidden) showWorth(before, true);
};

/* ── 零頭銀行的行員。at 是遇到他的地方，a 和 b 是兩種反應：[按鈕, 結局] ── */
const BANKER = [
  { at: 'pier', art: 'clerksea', t: '海邊有個人穿著西裝，套著游泳圈。是零頭銀行那位行員。', a: ['打招呼', '他說他在度假。然後從游泳圈裡拿出一支原子筆。'], b: ['潛到水裡', '你憋了三十秒，浮起來。他也剛好在你旁邊浮起來。'] },
  { at: 'cafe', art: 'clerk', t: '隔壁桌的報紙放了下來，後面是零頭銀行的行員。他說：「好巧。」', a: ['一起坐', '他點了最便宜的咖啡，要了兩張收據。一張給你。'], b: ['把菜單舉高', '菜單後面夾著一張名片。是他的。'] },
  { at: 'hotel', art: 'clerk', t: '電梯門打開，零頭銀行的行員站在裡面，抱著公事包。', a: ['進電梯', '十二層樓，沒有人講話。到了以後，他說：「跟您聊天很愉快。」'], b: ['走樓梯', '你爬到十二樓，他在門口幫你扶著門。'] },
  { at: 'rail', art: 'clerk', t: '對面的位子空著。火車一開，零頭銀行的行員坐了下來。', a: ['假裝睡著', '你真的睡著了。醒來身上蓋著一條毯子，上面繡著：「您忘了的零頭，我們記得。」'], b: ['看窗外', '窗戶上有他的倒影。倒影對你點了點頭。'] },
  { at: 'road', art: 'clerk', t: '街上有人在畫人像。坐得最直的那一位，是零頭銀行的行員。', a: ['看他畫完', '畫家把他畫得很慈祥。他買了下來，說要掛在催收部。'], b: ['繞路', '你繞了三條街。每一條街，都貼著他的名片。'] },
  { at: 'post', art: 'clerk', t: '郵局在排隊。前面那位回過頭，是零頭銀行的行員。他正要寄信給你。', a: ['直接跟他拿', '他說不行，要照流程。信還是寄了出去，郵資算你的。'], b: ['讓他先寄', '他說謝謝，又多寄了一封。'] },
  { at: 'trevi', art: 'clerk', t: '水池旁邊還有一個人，也背對著水，丟了一枚銅板。是零頭銀行的行員。', a: ['問他許什麼願', '他說許願是商業機密，然後請你簽一份保密協議。'], b: ['比他多丟一枚', '他看了一眼，又丟一枚。你們丟到天黑，水池看起來賺了很多。'] },
  { at: 'leshan', art: 'clerk', t: '大佛的腳趾後面，有人蹲著吃便當。是零頭銀行的行員。', a: ['坐到他旁邊', '他分你一顆滷蛋，說這顆不算利息。'], b: ['躲到另一隻腳後面', '大佛的腳很大。可是他有地圖。'] },
  { at: 'eat', art: 'clerk', t: '火鍋店客滿，要併桌。你的對面，是零頭銀行的行員。', a: ['各煮各的', '他用筷子在中間畫了一條線。你的丸子漂過去，他沒有說話，記了下來。'], b: ['說你不餓', '你的肚子叫了一聲，全店都聽到了。他幫你多拿了一雙筷子。'] },
  { at: 'hotel', art: 'clerknight', t: '凌晨兩點，隔壁房有人在唱生日歌。你去敲門，開門的是零頭銀行的行員。', a: ['進去唱完', '只有你們兩個人。他切蛋糕切得非常平均，還用計算機確認了一次。'], b: ['請他小聲一點', '他說對不起。過了一會，門縫塞進來一片很薄的蛋糕。'] },
  { at: 'rail', art: 'clerk', t: '零頭銀行的行員坐在月台，眼睛紅紅的。他說總行叫他回去開會，假期沒有了。', a: ['請他吃糖', '他把糖果紙折好放進公事包，說這個他自己留著，不報帳。'], b: ['幫他接電話', '你對著電話說：「他不在。」總行說：「我們聽到他在哭。」'] },
  { at: 'eat', art: 'clerk', t: '路邊攤只剩一張矮凳。零頭銀行的行員坐在旁邊那張，膝蓋碰到下巴。', a: ['坐下來', '他看了看你的菜，又看了看帳單，說：「您吃得比我好。」'], b: ['改外帶', '老闆把你的外帶交給他。他打開，確認了一下內容，才還給你。'] },
  { at: 'eat', art: 'clerk', t: '你點了最貴的那一道。零頭銀行的行員從隔壁桌站起來，走過來看了一眼。', a: ['請他吃一口', '他吃了一口，閉上眼睛，在本子上寫：「合理支出。」'], b: ['說是別人點的', '服務生走過來：「您點的，雙份。」'] }
];
const LAST = { at: '*', art: 'clerkday', t: '零頭銀行的行員換了一件花襯衫。他說今天不談錢，想請你吃飯。', a: ['跟他去吃飯', '結帳的時候，他把錢放在桌上，對服務生說：「不用找了。」看得出來，他練習了很久。'] };
const TWIN = { at: 'road', art: 'clerk', t: '零頭銀行的行員看了你很久。他說，你長得很像他認識的一位客戶。', a: ['說你不認識', '他點點頭，在本子上寫了一行字：「跟上一位的回答一樣。」'], b: ['問那位客戶怎麼了', '「搬走了。」他看著遠方：「什麼都沒有帶走，包括欠款。」'] };
/* 一圈最多遇到一次。全部遇過九次以上，就會有最後一次 */
const metAll = () => S.met.includes('last');
const banker = at => {
  if (S.laps < 2 || S.metLap === S.laps || metAll()) return null;
  if (S.past && !S.met.includes('twin') && at === 'road') return ['twin', TWIN];
  const i = BANKER.findIndex((m, k) => m.at === at && !S.met.includes(k)); if (i >= 0) return [i, BANKER[i]];
  return S.met.length >= 9 && (SCENE[at] || at === 'eat') ? ['last', LAST] : null;
};
const meet = async ([key, m]) => {
  const before = wealth(); S.met.push(key); S.metLap = S.laps; save(); Sound.play('clerk'); const top = head('Your Banker', '零頭銀行的行員', key === 'last' ? '休假中' : '剛好路過');
  open(frame(svg(m.art), `${top}<p class="story">${para(m.t)}</p>${S.met.length === 1 ? `<p class="left">${para('名片上寫：「您忘了的零頭，我們記得。」')}</p>` : ''}${S.debt && key !== 'last' ? `<p class="left owe">${para(`他剛好帶著帳單，你欠 ${yuan(S.debt)}。`)}</p>` : ''}<div class="acts">${btn(m.a[0], 'a')}${m.b ? btn(m.b[0], 'b', 'quiet') : ''}</div>`), 'deal');
  const end = m[await ask()][1]; let gone = 0;
  if (key === 'last') { gone = Math.round(S.debt * .1); S.debt -= gone; S.loot.push({ id: 'clerk', kind: 'free', gift: '行員請的一頓飯', in: 1, lap: S.laps }); save(); Sound.play('end'); }
  for (let paid = ''; ;) {
    open(frame(svg(m.art), `${top}<p class="story">${para(end)}</p>${key === 'last' ? `<div class="prize"><strong class="han">無價</strong><span>${para('哈哈獎：行員請的一頓飯')}</span></div>` : ''}${gone ? `<p class="left">${para(`他順手把你的欠款劃掉一成，${yuan(gone)}。`)}</p>` : ''}${paid ? `<p class="left owe">${para(paid)}</p>` : ''}<div class="acts">${btn('繼續走')}${S.debt && hand() > 0 && !paid && key !== 'last' ? btn('順便還錢', 'repay', 'quiet') : ''}</div>`), key === 'last' ? 'won k-free' : 'deal');
    if (key === 'last' && !paid) Party.cannon(60);
    if (await ask() !== 'repay') break; const n = repay(); Sound.play('pay'); paid = S.debt ? `還了 ${yuan(n)}。他數了兩次，還欠 ${yuan(S.debt)}。` : '還清了。他看起來有點捨不得你。';
  }
  close(); if (!$('#board').hidden) showWorth(before, true);
};

/* 走到街上、旅館這些格子，先看看有沒有人找你 */
const someone = async at => {
  if (S.coins >= HEAVY) { await pants(); return true; }
  const b = banker(at); if (b) { await meet(b); return true; }
  if (due() && Math.random() < .6) { await comeback(); return true; }
  return false;
};
/* 景點蓋完章以後：遇到行員、零錢回來、或是一筆小花費 */
const after = async id => {
  const b = banker(id); if (b) return meet(b); if (S.done || S.laps < 1) return;
  const k = Math.random(); if (due() && k < .4) return comeback(); if (k > .8) { const r = draw('till', TILL); return change(r, r.cost, id, head(PLACES[id].en, PLACES[id].spot, '門口')); }
};
