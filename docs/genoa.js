/* 熱那亞專頁（v3.16）：新街 12 棟宮殿、王子宮殿、熱那亞為什麼特別。路由 /genoa */
const GENOA_WHY = [
  ['海上共和國的「超級有錢」', '熱那亞在中世紀和文藝復興時期是地中海的海上霸主，人稱「La Superba（驕傲之城）」。銀行家借錢給西班牙國王，商船跑遍整個地中海，賺來的錢就拿來蓋房子、比氣派。'],
  ['沒有王宮，就把私人豪宅當國賓館', '共和國沒有一座公家的宮殿可以接待外國元首，所以元老院在 1576 年做了一本「羅利名冊（Rolli）」，把全城最氣派的私人豪宅登記起來，國賓來了就抽籤住進去。屋主出錢招待，換來名聲。'],
  ['三個等級的接待名單', '名冊裡的宮殿分三級（bussoli）：最高級接待教宗、皇帝、國王；中間接待樞機主教與總督；最低級接待一般使節。哪一級住哪一棟，全靠屋子夠不夠豪華。'],
  ['歐洲最早的「規劃式」貴族街區', '新街（Strade Nuove）是 16 世紀特別規劃的貴族大道，用法律把土地切成一塊一塊分配給家族蓋宮殿，被認為是歐洲最早的都市開發計畫之一。2006 年和羅利宮殿一起列入世界遺產：名冊上有 150 多棟，其中 42 棟在遺產範圍內。'],
  ['擠到不行的中世紀巷弄', '宮殿區旁邊就是歐洲最大的中世紀老城之一。巷子（caruggi）窄到抬頭只剩一條天空，從窄巷走進寬敞的宮殿中庭，反差很大。這是熱那亞最好玩的地方。'],
  ['畫家魯本斯也被迷住', '17 世紀的魯本斯來過熱那亞，把這裡的宮殿畫成建築圖集《熱那亞的宮殿》，向全歐洲推廣。'],
];

const GENOA_PALACES = [
  { n: '1', zh: 'Palazzo Agostino Pallavicini', note: '1 號｜又名 Palazzo Cambiaso',
    feats: ['街口第一道門面：1558 年起造，是整條新街最早動工的建築之一，奠定了整條街「方石砌築（Bugnato）基座＋壁柱」的建築語法。', '典雅大理石入口：大門由雙多立克柱支撐，上方雕有家族紋章與精美果實花環。', '深邃柱廊中庭：透過門廳望進去，可以看到保存完好的 16 世紀雙層托斯卡納柱式（Tuscan）中庭。'],
    gossip: '這棟宮殿最初的主人 Agostino Pallavicini 後來當上了熱那亞總督，但這棟房子最出名的卻是 18 世紀接手的 Cambiaso 家族——當時的屋主 Giovanni Battista Cambiaso 為了舉辦奢華舞會，直接把一樓大廳改造成私人劇院，甚至曾因宴會排場太過浮誇，引來保守派元老院對「貴族過度炫富」的公開警告。' },
  { n: '2', zh: 'Palazzo Pantaleo Spinola', note: '2 號｜又名 Palazzo Gambaro',
    feats: ['巴洛克灰泥立面：外牆經過巴洛克改建，窗框上方有極具動感的卷軸與貝殼浮雕。', '聖經主題天花板壁畫：二樓貴族層（Piano Nobile）保留了畫家 Domenico Piola 描繪《舊約》故事的華麗濕壁畫。', '銀行大廳的華麗轉身：現為銀行總部，大門在平日白天經常敞開，能直接窺見挑高大廳的水晶吊燈與大理石地坪。'],
    gossip: '17 世紀末這棟宮殿易主給 Gambaro 家族時，新屋主為了在社交圈壓過對面鄰居，重金請來熱那亞最搶手的巴洛克畫師瘋狂加畫壁畫；然而家族後來因投資西班牙國債失利而家道中落，這棟宮殿也成了「熱那亞金融泡沫」最直接的見證——銀行最終直接買下了昔日大債主的豪宅當作營業廳。' },
  { n: '3', zh: 'Palazzo Lercari-Parodi', note: '3 號',
    feats: ['半空中的玻璃鑄鐵長廊：整條街唯一在頂樓加蓋全玻璃透明長廊（Loggia）的宮殿，通透感十足。', '「巨力士（Telamoni）」大門：門口兩尊肌肉虬結、表情痛苦的巨人石雕雙手撐起二樓陽台，張力極強。', '天井壁畫《建築工地》：中庭天花板畫了當年興建這棟宮殿的施工場景，連工匠與鷹架都入畫。'],
    gossip: '屋主 Franco Lercari 因為沒有親生子女，在壁畫中刻意讓畫家描繪自己的祖先 Megollo Lercari 當年被特拉比松（Trebizond）皇帝侮辱後，割下敵人鼻子與耳朵寄回挑釁的血腥復仇故事，以此向世人宣告：Lercari 家族雖然絕嗣，但誰也別想欺負他們！' },
  { n: '4', zh: 'Palazzo Tobia Pallavicini', note: '4 號｜又名 Palazzo Carrega-Cataldi',
    feats: ['全街最極致的「洛可可金色鏡廳」：二樓的 Galleria Dorata（鍍金長廊）貼滿金箔、鏡面與細膩藤蔓灰泥，宛如迷你版凡爾賽鏡廳。', '純粹的文藝復興比例：外觀保留了建築大師 Galeazzo Alessi 最原始的對稱立面設計，沒有被後世過度改建。', '華麗拱頂門廳：入口處的十字拱頂繪滿神話人物與 grotesque（怪誕風）精緻彩繪。'],
    gossip: '這棟宮殿現在是熱那亞商會（Camera di Commercio）所在地。18 世紀末拿破崙軍隊攻入熱那亞時，法國將軍們一走進二樓的「鍍金鏡廳」便驚為天人，直接把這裡徵收為法軍高級指揮官的舞會與宴客廳，當年在鏡子前跳舞的正是年輕的約瑟芬皇后隨行貴婦團。' },
  { n: '5', zh: 'Palazzo Angelo Giovanni Spinola', note: '5 號',
    feats: ['2024 年新修復的全立面濕壁畫：整面外牆畫滿古羅馬帝王與武士立像，色彩飽和度全街最高。', '三層立體透視中庭：從門口往裡看，門廳、中庭、大階梯層層抬升，空間縱深感極強。', '後山階梯花園殘跡：利用北側陡峭山坡打造了多層次的平台花園。'],
    gossip: '這棟宮殿蓋到一半時，屋主 Angelo Giovanni Spinola 就去世了，繼承的兒子 Giulio 卻是個「拖延症患者」，工程一拖就是幾十年；更糗的是，家族財務後來吃緊，18 世紀時他們竟然把整棟豪宅裡最值錢的大理石雕塑與名畫拆下來偷偷賣給英國貴族，直到近年修復外牆壁畫才重現昔日榮光。' },
  { n: '6', zh: 'Palazzo Giorgio Doria', note: '6 號｜又名 Palazzo Spinola-Doria',
    feats: ['《特洛伊木馬》主題濕壁畫：二樓主廳天花板由畫家 Luca Cambiaso 繪製震撼的《特洛伊城陷落》場景。', '精巧的大理石壁爐：室內保存了 16 世紀原裝雕刻大理石壁爐，雕工細緻如象牙。', '雙層列柱中庭：比例緊湊優雅，展現早期文藝復興的理性秩序。'],
    gossip: '雖然掛著熱那亞最顯赫的「多利亞（Doria）」姓氏，但這棟宮殿其實是建築師為 Spinola 家族設計、卻在半途被 Doria 家族攔胡買下的。當時兩大家族在社交場上暗自較勁，Doria 家族買下後第一件事就是把原本繪有 Spinola 家族徽章的天花板全部塗掉，硬是換成《特洛伊戰爭》——暗諷對手像特洛伊人一樣「中計失守」。' },
  { n: '7', zh: 'Palazzo Nicolosio Lomellino', note: '7 號｜又名 Palazzo Podestà',
    feats: ['全街最繁複的立體灰泥外牆（Stucco）：白色灰泥在粉色牆面上雕出立體花環、面具、獅頭與神話人物，宛如巨大白色蕾絲。', '隱藏版「貝殼石窟花園（Ninfeo）」：穿過中庭往後走，依山而建的雙層人工鐘乳石洞與噴泉水池極為夢幻。', '巴洛克神話大廳：內部廳堂由畫家 Bernardo Strozzi 繪製《哥倫布發現新大陸》與四季女神壁畫。'],
    gossip: '19 世紀接手這棟宮殿的 Andrea Podestà 曾連任多屆熱那亞市長，他對古典神話極度著迷，不僅把後花園改造成充滿機關噴泉的「寧芙仙女洞穴」，據說還常在夏夜邀請全城名流在石窟點起燭光舉辦化裝舞會，水聲與音樂在山壁間迴盪，成為 19 世紀熱那亞最神秘的社交傳說。' },
  { n: '8', zh: 'Palazzo Lazzaro e Giacomo Spinola', note: '8–10 號｜又名 Palazzo Cattaneo-Adorno',
    feats: ['完全鏡像對稱的「雙胞胎立面」：擁有兩座一模一樣的大理石正門、兩套對稱窗戶與壁畫。', '雙套獨立中庭與階梯：內部空間從中線徹底一分為二，各自擁有完整的動線。', '魯本斯（Rubens）畫集收錄名作：17 世紀大畫家魯本斯造訪熱那亞時，特意將這棟雙胞胎宮殿畫進他的建築圖集《熱那亞的宮殿》（Palazzi di Genova）中向全歐洲推廣。'],
    gossip: '這是 1583 年為斯皮諾拉家族的親兄弟 Lazzaro 與 Giacomo 同時興建的。據當地傳說，兩兄弟的妻子在建築設計階段就為了「誰家大門比較氣派、誰家窗戶採光比較好」吵得不可開交；為了防止妯娌失和，兩兄弟乾脆下令建築師畫一條中軸線，連一塊磚頭的尺寸都必須左右完全一致，才平息了這場豪門風波。' },
  { n: '9', zh: 'Palazzo Doria-Tursi', note: '9 號｜現為熱那亞市政廳',
    feats: ['橫跨三個街廓的帝王級面寬：整條街體量最大的一棟，兩側還延伸出對稱的開放式柱廊花園涼亭。', '三色石材撞色立面：大膽混用粉紅色菲納萊石、灰色板岩與白色卡拉拉大理石，節奏感極強。', '極致戲劇性的雙層大階梯：走進大門穿過中庭，正對著往上層層遞進的寬闊大理石階梯，舞台感十足。'],
    gossip: '這棟宮殿不僅藏有哥倫布親筆信，還鎮館收藏著小提琴魔鬼大師帕格尼尼（Niccolò Paganini）生前最愛的那把瓜奈里名琴「大砲（Il Cannone）」。帕格尼尼臨終前立下遺囑，把這把琴捐給家鄉熱那亞，並要求「永遠封存、不得再讓人隨意演奏」——不過市政廳至今每年仍會破例讓頂尖小提琴家在重重保全下取出演奏一次，以維持木頭共鳴的「生命力」。' },
  { n: '12', zh: 'Palazzo Baldassarre Lomellini', note: '12 號｜又名 Palazzo Campanella',
    feats: ['精巧的新古典主義內裝：18 世紀末由建築師 Emanuele Andrea Tagliafichi 操刀翻修，融合了龐貝風格（Pompeian style）的細膩壁畫。', '典雅門廊與紋章：大門上方保留了 Lomellini 家族徽章與精緻的果實雕塑。', '私密高雅的庭園露台：雖然位處腹地較淺的南側，但建築師巧妙利用二樓平台創造出空中花園。'],
    gossip: '19 世紀時這棟宮殿由英國富商購買，後來又轉給船王家族 Campanella；據說當年這棟建築曾是熱那亞上流社會最著名的「秘密沙龍」，也是義大利統一運動（Risorgimento）時期，支持加里波底（Garibaldi）與馬志尼的自由派貴族暗中聚會、籌措革命資金的據點——這也是後來整條街被改名為「加里波底街（Via Garibaldi）」的歷史伏筆。' },
  { n: '11', zh: 'Palazzo Luca Grimaldi（白宮 Palazzo Bianco）', note: '11 號',
    feats: ['極簡純白石灰華立面：在一眾濃烈色彩與浮雕的宮殿中，以冷靜克制的純白外牆脫穎而出。', '對稱開闊的文藝復興中庭：內部庭院比例寬敞，展現向新古典主義過渡的幾何美學。', '頂尖法蘭德斯畫作館藏：內部美術館收藏大量魯本斯、范戴克與卡拉瓦喬畫作（週一休館，今天看不到內部）。'],
    gossip: '白宮最後一位私人主人是熱那亞最傳奇的女貴族瑪麗亞·布里尼奧萊-薩萊（Maria Brignole-Sale De Ferrari，加列拉公爵夫人）。她不僅是全歐洲最富有的女性之一（連巴黎的加列拉宮也是她的產業），更在晚年決定將對面的「紅宮」與這棟「白宮」連同所有珍貴藝術收藏無償捐贈給熱那亞市政府，條件只有一個：必須永遠對市民開放並作為藝術教育之用。' },
  { n: '18', zh: 'Palazzo Brignole-Sale（紅宮 Palazzo Rosso）', note: '18 號',
    feats: ['熱那亞最具代表性的赤陶紅外牆：濃郁的紅土色塗裝搭配白色大理石窗框與獅頭浮雕，視覺辨識度最高。', '罕見的「雙層貴族層（Due Piani Nobili）」：一般宮殿只有一層主起居層，紅宮卻為父子兩代設計了兩層同樣挑高豪華的起居層。', '360 度全景屋頂露台（Mirador）：整條街唯一可登上最高處鐵製觀景台俯瞰整座熱那亞港與老城屋頂的宮殿（但週一休館，今天上不去；要看請改天來）。'],
    gossip: '紅宮當年是為 Brignole-Sale 家族的兩兄弟設計的「垂直版雙胞胎豪宅」——兄長住一樓貴族層，弟弟住二樓貴族層。更傳奇的是 1950 年代二戰後修復紅宮時，義大利建築界傳奇女性設計師弗蘭卡·赫爾格（Franca Helg）與佛朗哥·阿爾比尼（Franco Albini）在內部打造了一座「無中軸懸浮螺旋階梯（Scala Ottagonale）」，整座紅絨扶手樓梯完全靠細鋼索吊掛在空中，踩上去還會微微震動，成為現代博物館空間設計史上的經典神作！' },
];

const GENOA_THINK = {
  title: '為什麼「羅利名冊（Rolli）」把宮殿分成三個等級？',
  body: [
    '制度設計：當年元老院每幾年就會重新審核一次全市豪宅，依照「中庭寬度、階梯氣派度、花園大小與床位數量」，將入選的宮殿嚴格劃分為第一級（Bussolo I，接待教宗、皇帝與國王）、第二級（Bussolo II，接待樞機主教與總督）、第三級（Bussolo III，接待一般使節）。一旦被列入最高等級，雖然接待外賓的鉅額餐飲與娛樂費全由屋主自掏腰包（一次國賓來訪可能吃掉普通人十年的收入），但卻能換取元老院的政治投票權與跨國金融特許權。',
    '「聲望資本」的精準變現（經濟史視角）：在沒有中央銀行的 16 世紀，熱那亞銀行家借錢給西班牙國王菲利普二世靠的是「信用」。透過在 Rolli 名冊中名列前茅、讓外國君主親眼看見自家宮殿的黃金鏡廳與大理石中庭，貴族等於向全歐洲做了一次最昂貴的「資產負債表路演」，直接降低借貸風險溢價。',
    '「奢華軍備競賽」導致的金融空心化（社會史批判視角）：但也有經濟史學者指出，這種以建築外觀與宴會排場為核心的身分競賽，迫使熱那亞貴族將大量商業利潤投入不產生現金流的房地產與奢侈品中；當 17 世紀西班牙王室多次宣告主權債務違約（破產）時，這些表面金碧輝煌的宮殿主人往往瞬間陷入流動性危機，最終只能把祖宅賣給銀行或充公。',
  ],
  ask: '如果你是 16 世紀的熱那亞銀行家，明知列入「第一級接待名冊」會讓你每次接待國王都大出血，但能換來全歐洲最頂尖的金融信用背書——你會選擇像 8 號雙胞胎兄弟那樣傾盡家財蓋一座極致浮誇的豪宅爭取第一級，還是低調退居二、三級把現金留在手裡？',
  de: 'In der Via Garibaldi stehen zwölf berühmte Paläste, und jeder hat eine eigene Geschichte. Besonders spannend sind die Zwillingspaläste für zwei Brüder, das Rathaus mit der berühmten Geige von Paganini und der rote Palazzo Rosso mit seiner besonderen Treppe. Damals mussten die reichen Familien per Los ausländische Könige als Gäste aufnehmen und zeigen, wie reich Genua war.',
};

const GENOA_PRINCE = {
  zh: '王子宮殿（Villa del Principe）', it: 'Palazzo del Principe · Piazza del Principe 4',
  intro: [
    '這是熱那亞最大、最豪華的貴族宅邸，主人是海軍上將安德烈亞·多利亞（Andrea Doria）。他是神聖羅馬帝國皇帝查理五世的海軍統帥，也是熱那亞真正的掌權者，被封為「親王」，全城只有他一個人住過「王子」的房子，所以大家叫它王子宮殿。',
    '宮殿 1520 年代開工，蓋在當時的城牆外（Fassolo 一帶），畫家 Perin del Vaga 負責大部分房間的壁畫與裝飾。1533 年皇帝查理五世來訪，就住在這裡。後來由繼承人 Giovanni Andrea I Doria 擴建，面積變成原來的兩倍。',
    '你今天搭地鐵坐到的「Principe 站」，站名和前面的廣場，名字都來自這座宮殿。',
  ],
  facts: [
    '不在 Rolli 名冊上：它是城外的私人別墅，不是城裡的宮殿，所以從來不算羅利宮殿，卻比多數羅利宮殿都更氣派。',
    '小花園裡有一座大噴泉，面對海灣。',
    '現在是博物館，有華麗壁畫與掛毯，門票約 9 歐元（出發前請再查）。',
  ],
  tips: [
    '今天 15:00 你剛好會在 Principe 站下車，離這座宮殿走路只要幾分鐘。',
    '但今天要 16:30 前登船，只有時間夠才進去；開放時間我查到的資料不一致（有的寫週一開，有的寫週一休），請現場看門口公告或查官網 dopart.it/genova。',
    '時間不夠就只拍外觀和廣場，也很值得。',
  ],
  q: 'Villa del Principe Genova',
};

function genoaTicks() { return LS.get('genoa:' + (S.player || 'x'), {}); }
route('/genoa', () => {
  const ticks = genoaTicks();
  const done = GENOA_PALACES.filter((p) => ticks[p.n]).length;
  const palaces = GENOA_PALACES.map((p) => `<details class="read genoa-pal">
      <summary><span><b>${esc(p.n)}　${esc(p.zh)}</b><small style="display:block;color:var(--muted);font-weight:400">${esc(p.note)}</small></span></summary>
      <div class="inner reading">
        <p class="section-label">三個必看特點</p>
        <ul class="place-tips">${p.feats.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        <p class="section-label">在地八卦</p><p>${esc(p.gossip)}</p>
        <label class="want${ticks[p.n] ? ' on' : ''}"><input type="checkbox" data-gt="${esc(p.n)}" ${ticks[p.n] ? 'checked' : ''}><span><b>我看到了</b><small>勾起來，上面的進度就會增加</small></span></label>
      </div></details>`).join('');
  view(`${back('#/port/genoa', '熱那亞')}
    <div class="kicker">12.14 · GENOVA</div><h1>熱那亞：新街與羅利宮殿</h1>
    <p>走在 Via Garibaldi 上，沿路有 12 棟世界遺產宮殿。門牌很有規律：單號在北側（靠山坡，有梯田和空中花園），雙號在南側（靠港口，腹地比較淺）。</p>
    <div class="card"><b>今天是週一</b><p class="sub" style="margin:4px 0 0">紅宮、白宮、市政廳（Doria-Tursi）的博物館週一休館，今天只能看外觀。部分銀行、商會的大門平日白天會開，可以探頭看中庭。</p></div>
    <p class="sub">打開每一棟，有三個必看特點和一則在地八卦。路上邊走邊看，看到就勾起來。</p>
    <h2>熱那亞為什麼特別</h2>
    <div class="stack">${GENOA_WHY.map((w) => `<div class="card"><b>${esc(w[0])}</b><p style="margin:4px 0 0">${esc(w[1])}</p></div>`).join('')}</div>
    <h2>12 棟宮殿（從東邊街口走到西邊）</h2>
    <p class="sub" id="gp-prog">已看到 ${done} / ${GENOA_PALACES.length} 棟</p>
    ${palaces}
    <h2>${esc(GENOA_THINK.title)}</h2>
    <div class="card reading">${GENOA_THINK.body.map((t) => `<p>${esc(t)}</p>`).join('')}</div>
    <div class="card think"><b>想反問你一個問題</b><p style="margin:4px 0 0">${esc(GENOA_THINK.ask)}</p></div>
    <p class="section-label">德語口語小總結（A2/B1）</p><div class="card"><p style="margin:0">${esc(GENOA_THINK.de)}</p></div>
    <h2>加碼：${esc(GENOA_PRINCE.zh)}</h2>
    <p class="sub">${esc(GENOA_PRINCE.it)}</p>
    ${GENOA_PRINCE.intro.map((t) => `<p>${esc(t)}</p>`).join('')}
    <ul class="place-tips">${GENOA_PRINCE.facts.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
    <h3>今天要不要去？</h3>
    <ul class="place-tips">${GENOA_PRINCE.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
    <div class="row"><a class="btn small ghost" href="${esc(mapUrl(GENOA_PRINCE.q))}" target="_blank" rel="noopener">地圖</a><a class="btn small" href="#/card/p14">📷 到新街卡片上傳照片</a></div>
    <p class="sub" style="font-size:12.5px">宮殿故事與在地八卦整理自家人提供的導覽稿，有些是傳說，不一定每個細節都有史料。王子宮殿與羅利名冊的基本資料參考熱那亞市立博物館、UNESCO 與義大利官方旅遊網站。</p>`);
  $$('[data-gt]').forEach((c) => c.onchange = () => {
    const m = genoaTicks(); if (c.checked) m[c.dataset.gt] = Date.now(); else delete m[c.dataset.gt];
    LS.set('genoa:' + (S.player || 'x'), m);
    c.closest('.want').classList.toggle('on', c.checked);
    const n = GENOA_PALACES.filter((p) => m[p.n]).length; const el = $('#gp-prog'); if (el) el.textContent = '已看到 ' + n + ' / ' + GENOA_PALACES.length + ' 棟';
  });
  return 'home';
});
