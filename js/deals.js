/* 花錢的地方：置產、做善事、花掉。價錢都是真實行情，來源在 licenses/SOURCES.md。
   at 在哪一站；first 放在故事中間，其他的在蓋章之後才出現；
   kind：own 置產、fun 花掉、good 做善事；spot 回家放哪裡；art 用哪張圖；
   ask 問你要不要；yes 買了；no 沒買；gift 買了之後護照上記的；skip 沒買時帶回家的東西 [名稱, 放哪裡]；
   note 價錢旁邊的小字；letter 善事寄來的感謝信；line 身家旁邊偶爾出現的一句。 */
const DEALS = {
  cheese: { at: 'it', first: true, kind: 'own', spot: 'shelf', art: 'it', en: 'Aged 40 Months', name: '陳年帕馬森起司', price: [943, 'EUR'], note: '一公斤 26 歐元，整輪 36 公斤',
    ask: '五十萬輪帕馬森起司，全是貸款的抵押品。經理說，這一輪沒人來贖，陳年四十個月。', yes: '你贖回一輪起司。它在金庫住了四十個月，看起來鬆了一口氣。', no: '你只聞了一下。經理說沒關係，聞不用錢。', gift: '帕馬森起司一輪', skip: ['一股很香的味道'] },
  flat: { at: 'mc', first: true, kind: 'own', spot: 'key', art: 'mc', en: 'Sea View, 16 m²', name: '16 平方公尺的海景套房', price: [1e6, 'USD'], note: '不到 5 坪',
    ask: '你已經站在客廳了，也站在臥室和廚房裡。房仲說，一共 16 平方公尺。', yes: '成交。你站在原地，就把整間房子看完了。', no: '你說再想想。房仲請下一組客人進來，你先出去，因為站不下。', gift: '16 平方公尺的海景套房', skip: ['房仲的名片一張', 'fridge'] },
  paper: { at: 'sg', first: true, kind: 'own', spot: 'shelf', art: 'sg', en: 'Certificate of Entitlement', name: '擁車證一張', price: [115001, 'SGD'], note: '2026 年 12 月結標',
    ask: '這張紙叫擁車證，可以用十年。車要另外買。', yes: '你買到了那張紙。現在只差一台車。', no: '你決定搭地鐵。業務員點點頭，他也是。', gift: '擁車證一張，沒有車', skip: ['地鐵票一張', 'fridge'] },
  passport: { at: 'kn', first: true, kind: 'own', spot: 'shelf', art: 'kn', en: 'Second Passport', name: '第二本護照', price: [250000, 'USD'], note: '最低的捐款門檻',
    ask: '25 萬美元，可以刷卡。你本來只想買磁鐵。', yes: '你有第二本護照了。店員把磁鐵當贈品，一起放進袋子。', no: '你買了磁鐵。店員說，國籍下次來還有。', gift: '第二本護照，附贈磁鐵', skip: ['冰箱磁鐵一個', 'fridge'] },
  country: { at: 'li', first: true, kind: 'fun', spot: 'wall', art: 'li', en: 'A Country, Two Nights', name: '一個國家，住兩晚', price: [140000, 'USD'], note: '一晚七萬美元，最少兩晚',
    ask: '含 150 人住宿、改成你名字的路牌，還有專為你印的臨時貨幣。', yes: '你當了兩個晚上的國家。退房時，櫃檯請你歸還鑰匙。', no: '你訂了一間房。隔壁房的人，訂了整個國家。', gift: '一個國家，住兩晚', skip: ['飯店的拖鞋一雙', 'shelf'] },
  bridge: { at: 'rw', first: true, kind: 'good', spot: 'fridge', art: 'rw', en: 'One Trail Bridge', name: '一座村民走的吊橋', price: [110000, 'USD'], note: '可以用四十年',
    ask: '工程師說，只要一座吊橋，大家下雨天也過得去。', yes: '通橋那天，第一個走過去的是一隻羊。牠沒有看你的名牌。', no: '你幫忙把一籃香蕉扛過河。鞋子濕了，香蕉沒事。', gift: '橋頭的名牌一塊', skip: ['一雙濕掉的鞋子', 'shelf'],
    letter: '市場那邊的人說，現在連吵架都可以當天去、當天回。', line: '有隻羊今天，走了你的橋。' },
  shelter: { at: 'bd', first: true, kind: 'good', spot: 'fridge', art: 'bd', en: 'School and Shelter', name: '會變成避難所的小學', price: [400000, 'USD'], note: '一棟 30 到 50 萬美元',
    ask: '水會從一樓流過去，人在樓上很安全。老師說，隔壁村也想要一棟。', yes: '平常是教室，氣旋來的時候是全村的客廳。風最大的那晚，校長在樓上辦了下棋比賽。', no: '老師請你看孩子的畫。每個人畫的房子都有二樓。', gift: '校門口的名牌一塊', skip: ['孩子畫的房子一張', 'fridge'],
    letter: '風最大的那晚，大家在樓上唱歌，一直唱到水退。', line: '有一間教室，大風也不怕。' },
  klimt: { at: 'ny', lot: true, kind: 'own', spot: 'wall', art: 'canvas', en: 'A Klimt Portrait', name: '克林姆的肖像畫', price: [236.4e6, 'USD'], note: '含手續費', bids: ['1.5 億', '1.71 億', '2.05 億'], tag: '估價 1.5 億美元',
    yes: '槌子敲下去，全場鼓掌。你的手還舉在半空中，放不下來。', gift: '克林姆的肖像畫一幅' },
  loo: { at: 'ny', lot: true, kind: 'own', spot: 'floor', art: 'loo', en: 'Solid Gold Toilet', name: '純金馬桶', price: [12.1e6, 'USD'], note: '含手續費，可以沖水', bids: ['1,000 萬'], tag: '可以沖水',
    yes: '成交。搬運工問你要放客廳還是浴室，他很認真。', gift: '純金馬桶一座' },

  wine: { at: 'fr', kind: 'own', spot: 'shelf', art: 'wine', en: 'Romanée-Conti', name: '羅曼尼康帝一瓶', price: [24005, 'USD'], note: '2026 年的平均價格',
    ask: '回旅館的路上，一間酒窖開著門。老闆說，這瓶不是用來喝的，是用來擁有的。', yes: '老闆用報紙包好，放進你的行李箱，然後跟它說了再見。', no: '你買了一瓶 6 歐元的。老闆說這瓶比較好，因為你會喝。' },
  kominka: { at: 'jp', kind: 'own', spot: 'key', art: 'house', en: 'An Empty House, Nara', name: '奈良的老房子', price: [2.5e6, 'JPY'], note: '奈良市空屋登記的價格',
    ask: '鹿帶你走到一間沒人住的老房子。兩層樓，木造，比一台車便宜。', yes: '鄰居送來一顆南瓜，就算過戶完成了。', no: '你在門口站了一下。鹿也沒有買，你們一起走回去。' },
  plot: { at: 'gb', kind: 'own', spot: 'key', art: 'plot', en: 'One Square Foot', name: '一平方英尺的蘇格蘭', price: [29.99, 'GBP'], note: '附證書，不附爵位',
    ask: '禮品店在賣蘇格蘭的土地，一次賣一平方英尺。店員說，買了可以自稱「領主」。', yes: '你現在是領主了。你的領地，剛好站得下一隻腳。', no: '你在店門口的草皮上站了一下。感覺差不多。' },
  village: { at: 'es', kind: 'own', spot: 'key', art: 'village', en: 'A Whole Village', name: '一整座空村', price: [3e5, 'EUR'], note: '2022 年真的成交過',
    ask: '西班牙另一頭，有一整座沒人住的村子在賣。44 間房子、一座教堂，還有游泳池。', yes: '你買下一座村子。第一次村民大會，出席率百分之百。', no: '你去找索德托村那群朋友吃飯。他們有中獎，他們請。' },
  hat: { at: 'ec', kind: 'own', spot: 'key', art: 'hat', en: 'Montecristi Superfino', name: '最細的巴拿馬草帽', price: [20000, 'USD'], note: '師傅織了八個月',
    ask: '老闆說，巴拿馬草帽其實是厄瓜多的。這一頂可以捲起來，穿過一枚戒指。', yes: '你戴上去，帽子沒有重量。你的錢包也沒有了。', no: '你買了一頂 20 美元的。太陽分不出來。' },

  school: { at: 'np', kind: 'good', spot: 'fridge', art: 'school', en: 'Two Classrooms', name: '兩間安全的教室', price: [19500, 'GBP'], note: '鋼架屋頂，含 15 組桌椅',
    ask: '下山的路上，你遇到一群走路上學的孩子。村長說，村裡想蓋兩間教室。', yes: '鋼架立起來那天，孩子比工人還早到。門口的牌子是他們寫的，你的名字有點歪。', no: '你記下村長的電話。孩子教你一邊下山，一邊背九九乘法。',
    letter: '老師說，現在遲到的理由變少了。', line: '有個孩子今天，沒有遲到。' },
  water: { at: 'et', kind: 'good', spot: 'fridge', art: 'water', en: 'Clean Water', name: '一個村子的乾淨水', price: [15500, 'USD'], note: '一處水源，大約 200 人用',
    ask: '煮咖啡的水，是主人早上走一個小時提回來的。村裡正在存錢，想裝一座水龍頭。', yes: '水來了。主人用第一桶水煮咖啡請你喝。當然，要喝三巡。', no: '你喝完第三巡，幫她把空水桶提回家。',
    letter: '她現在早上多了一個小時，拿來睡覺。', line: '有人早上多睡了，一個小時。' },
  lunch: { at: 'in', kind: 'good', spot: 'fridge', art: 'lunch', en: 'A Year of Lunches', name: '一整班一年的午餐', price: [150000, 'INR'], note: '一百個孩子，一人 1,500 盧比',
    ask: '隔壁小學的老師說，一千五百盧比，就是一個孩子一整年的午餐。她班上有一百個。', yes: '熱騰騰的午餐，準時開飯。今天有人添了三次。', no: '你把便當盒洗乾淨，還給送便當的人。他給你看盒蓋上的記號。',
    letter: '老師說，下午打瞌睡的人變多了，因為都吃飽了。', line: '有一百個孩子，中午吃很飽。' },
  book: { at: 'la', kind: 'good', spot: 'fridge', art: 'book', en: 'A Book Party', name: '一場讀書派對', price: [400, 'USD'], note: '一所山上的小學',
    ask: '幾個年輕人要去山上的小學，說故事、玩遊戲，最後每個孩子挑一本書帶回家。', yes: '很多孩子第一次有自己的書。有人抱著睡，有人先聞了一下。', no: '你買了一本繪本當紀念。是寮文，你先看圖。',
    letter: '有個孩子把書讀了十一遍，現在換他講給大人聽。', line: '山上有人正在，讀你送的書。' },
  trees: { at: 'mg', kind: 'good', spot: 'fridge', art: 'sapling', en: 'For the Baobabs', name: '猴麵包樹的村民大會', price: [95, 'GBP'], note: '一場村民大會',
    ask: '這裡的猴麵包樹越來越少。村民想開一場大會，討論怎麼一起顧樹。', yes: '大會開了一整天。最後決定一人認養一棵，你那棵還在盆子裡。', no: '你在樹下站了很久。它快一千歲了，不急著認識你。',
    letter: '你的樹苗有 40 公分高了。再等八百年，就很壯觀。', line: '你的樹今天，長高了一點。' }
};
/* 回家放哪裡。沒有列出來的是現金，直接放進口袋 */
const SPOT = {
  wall: ['aq', 'is', 'fi', 'gb', 'bt', 'ki', 'jp', 'ca', 'bo', 'ma', 'jo', 'tv', 'se', 'fm', 'es', 'br', 'eg', 'np', 'gr', 'ec', 'sa', 'bn', 'cl'],
  shelf: ['mn', 'et', 'in', 'jm', 'au', 'th', 'us', 'bw', 'nl', 'cn', 'gt', 'bag', 'no', 'ny'],
  fridge: ['vu', 'pe', 'ro', 'ai', 'fr', 'zw', 'mx', 'va', 'kw'], key: ['ae', 'de']
};
const ROOMS = { wall: ['牆上', 'The Wall', '牆還空著。'], shelf: ['櫃子', 'The Shelf', '櫃子還空著。'], fridge: ['冰箱門', 'The Fridge', '冰箱門很乾淨。'], key: ['門口', 'The Door', '只有一把家裡的鑰匙。'] };
