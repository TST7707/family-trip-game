'use strict';
/* ==========================================================================
   v3.0 方案 B 大改版模組：
   1. 5 Tab 架構（行程 / 探索 / 遊戲 / 實用 / 排行）+ 頂部全站搜尋 & 暖紙/深色切換
   2. 單日旅程儀表板（Day Hub）：橫向日期列 + 30天精簡總表 + 自動聚合海報黑膠/交通/住宿/小挑戰
   3. 畢卡索立體派展間導覽＆呼應配樂館（7 展間故事 + 15 首人生歷程配樂，非黑膠設計）
   4. 旅遊書素材筆記（每景點 1-5 顆星 + 選擇題 + 自由輸入 + 一鍵匯出 Markdown）
   5. 合併城市旗幟與蒐集圖鑑，新增「按日期追蹤」每日蒐集清單
   ========================================================================== */

/* ---------- 1. 主題切換（暖紙 / 深色） ---------- */
function applyV3Theme(mode) {
  const root = document.documentElement;
  if (mode === 'light' || mode === 'dark') {
    root.setAttribute('data-theme', mode);
    LS.set('theme', mode);
  } else {
    root.removeAttribute('data-theme');
    LS.set('theme', '');
  }
}
(function initV3Theme() {
  const saved = LS.get('theme', '');
  if (saved === 'light' || saved === 'dark') document.documentElement.setAttribute('data-theme', saved);
})();
function currentThemeMode() {
  const attr = document.documentElement.getAttribute('data-theme');
  if (attr === 'dark' || attr === 'light') return attr;
  return (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
}

/* ---------- 2. 頂部清爽列（取代原本多顆擠在一起的 chip） ---------- */
window.v3TopNav = function () {
  const dark = currentThemeMode() === 'dark';
  return `<div class="v3-topbar">
    <button type="button" class="v3-search-btn" id="v3-open-search" aria-label="搜尋全站">
      <span>🔍</span><span class="v3-stxt">搜尋行程、地點、美食、音檔…</span>
    </button>
    <a class="v3-icon-btn" href="#/pokedex/date" title="連續打卡與每日蒐集" style="color:var(--warn)">🔥${getStreak()}</a>
    <button type="button" class="v3-icon-btn" id="v3-theme-btn" title="切換暖紙／深色模式" aria-label="切換暖紙或深色模式">${dark ? '☀️' : '🌙'}</button>
    <a class="v3-icon-btn" href="#/me" title="個人設定與同步">👤<span class="v3-pname"> ${esc((S.player || '我').slice(0, 5))}</span></a>
  </div>`;
};

window.v3AfterView = function () {
  const sb = $('#v3-open-search');
  if (sb) sb.onclick = openV3Search;
  const tb = $('#v3-theme-btn');
  if (tb) tb.onclick = () => {
    const next = currentThemeMode() === 'dark' ? 'light' : 'dark';
    applyV3Theme(next);
    tb.textContent = next === 'dark' ? '☀️' : '🌙';
    toast(next === 'light' ? '已切換為高對比暖紙模式 ☀️' : '已切換為夜間深色模式 🌙');
  };
};

/* ---------- 3. 畢卡索立體派展間導覽＆呼應配樂資料 ---------- */
const PICASSO_ROOMS = [
  {
    id: 'intro-1',
    room: '前導 1',
    period: 'PRELUDE I · 1963',
    title: '走私進獨裁政權的畢卡索美術館',
    subtitle: '佛朗哥高壓統治下，好友薩巴特斯如何替流亡的畢卡索在巴塞隆納秘密建館',
    color: '#9E3A22',
    guide: { title: '展前導覽 1：走私進獨裁政權的畢卡索美術館', src: 'pod/picasso/intro-1.m4a', desc: '為什麼這座美術館開幕時甚至不能掛上「畢卡索」的名字？進館前必聽的驚險建館秘辛。' },
    music: [
      { title: 'Pau Casals — El cant dels ocells（鳥兒之歌）', src: 'pod/picasso/m-casals.mp3', composer: '白宮現場版・大提琴家卡薩爾斯', why: '流亡海外的加泰隆尼亞大提琴巨匠，以這首傳統聖歌向佛朗哥獨裁政權發聲，與畢卡索的流亡心境遙相呼應。' },
      { title: 'Joan Manuel Serrat — Mediterráneo（地中海）', src: 'pod/picasso/m-mediterraneo.mp3', composer: '加泰隆尼亞傳奇吟遊詩人', why: '唱出巴塞隆納與地中海的陽光、自由與鄉愁——正是畢卡索一生最難割捨的靈魂原鄉。' }
    ]
  },
  {
    id: 'intro-2',
    room: '前導 2',
    period: 'PRELUDE II · MONTCADA',
    title: '宮殿裡的畢卡索',
    subtitle: '蒙卡達街五座相連的中世紀哥德貴族宅邸與石造天井',
    color: '#3D4245',
    guide: { title: '展前導覽 2：宮殿裡的畢卡索', src: 'pod/picasso/intro-2.m4a', desc: '先看看腳下這五座 13–15 世紀的石造貴族宮殿，如何成為現代主義叛逆大師的舞台。' },
    music: [
      { title: 'Federico Mompou — Música callada, Book 1（寂靜之樂）', src: 'pod/picasso/m-mompou.mp3', composer: '加泰隆尼亞鋼琴詩人蒙波', why: '極簡留白的琴聲彷彿在蒙卡達街百年石牆與哥德天井間靜靜迴盪。' },
      { title: 'Isaac Albéniz — Capricho Catalán（加泰隆尼亞隨想曲）', src: 'pod/picasso/m-albeniz.mp3', composer: '西班牙民族樂派大師阿爾貝尼茲', why: '優雅溫潤的加泰隆尼亞旋律，帶你走進中世紀老城區的貴族光影。' }
    ]
  },
  {
    id: 'room-1',
    room: 'Room 1',
    period: 'SALA 1 · MÁLAGA & ORIGINS',
    title: '畢卡索背後的男人',
    subtitle: '摯友薩巴特斯、父親與馬拉加的童年起點',
    color: '#B86B27',
    guide: { title: 'Room 1 導覽：畢卡索背後的男人', src: 'pod/picasso/room-1.m4a', desc: '從馬拉加出發，看見父親的畫筆啟蒙，以及一生守護他作品的靈魂秘書薩巴特斯。' },
    music: [
      { title: 'Paco de Lucía — Entre Dos Aguas（兩水之間）', src: 'pod/picasso/m-entredosaguas.mp3', composer: '佛朗明哥吉他之神帕科・德・盧西亞', why: '熱烈奔放的安達魯西亞吉他聲，喚醒畢卡索出生地馬拉加的南方陽光與血液。' }
    ]
  },
  {
    id: 'room-2-4',
    room: 'Room 2–4',
    period: 'SALAS 2–4 · 1895–1900',
    title: '十五歲的算計與叛逆',
    subtitle: '《科學與慈悲》、學院派奇才與巴塞隆納《四隻貓》波希米亞夜生活',
    color: '#C98A2B',
    guide: { title: 'Room 2–4 導覽：十五歲的算計與叛逆', src: 'pod/picasso/room-2-4.m4a', desc: '15 歲就畫出如大師般的《科學與慈悲》，卻已經悄悄藏著推翻學院規則的叛逆野心。' },
    music: [
      { title: 'Erik Satie — Je te veux（我想要你）', src: 'pod/picasso/m-jeteveux.mp3', composer: '艾瑞克・薩替（Patricia Petibon 演唱）', why: '1900 年代波希米亞咖啡館的華爾滋微醺氣息，重現巴塞隆納《四隻貓》與巴黎咖啡館的青春狂想。' },
      { title: 'Erik Satie — Gymnopédie No. 1（第一號吉諾佩第）', src: 'pod/picasso/m-gymnopedie.mp3', composer: '艾瑞克・薩替', why: '清澈卻帶著一絲早熟沉思的鋼琴旋律，呼應少年畢卡索在傳統與前衛之間的徘徊。' }
    ]
  },
  {
    id: 'room-5-8',
    room: 'Room 5–8',
    period: 'SALAS 5–8 · BLUE & ROSE',
    title: '為何把畫切半',
    subtitle: '摯友離世、藍色時期的憂鬱凝視與玫瑰時期的溫柔轉折',
    color: '#1E4D7B',
    guide: { title: 'Room 5–8 導覽：為何把畫切半', src: 'pod/picasso/room-5-8.m4a', desc: '從絢麗巴黎墜入冰冷深藍，再走向柔和玫瑰——拆解他如何開始撕裂傳統構圖。' },
    music: [
      { title: 'Erik Satie — Gnossienne No. 1（第一號玄秘曲）', src: 'pod/picasso/m-gnossienne.mp3', composer: '艾瑞克・薩替', why: '低迴神祕、略帶孤絕張力的音色，完美貼合「藍色時期」貧困與哀傷的冷冽筆觸。' },
      { title: 'Édith Piaf — La Vie en Rose（玫瑰人生）', src: 'pod/picasso/m-lavieenrose.mp3', composer: '香頌傳奇艾迪特・皮雅芙（1946）', why: '當畫布從寒冬深藍轉向粉紅與馬戲團小丑，巴黎的溫柔微光也跟著亮了起來。' }
    ]
  },
  {
    id: 'room-9-11',
    room: 'Room 9–11',
    period: 'SALAS 9–11 · 1917 & CUBISM',
    title: '畢卡索畫布下的女囚',
    subtitle: '1917 巴塞隆納之行、立體派衝擊與俄羅斯芭蕾《遊行》／《普欽奈拉》時期',
    color: '#2E4057',
    guide: { title: 'Room 9–11 導覽：畢卡索畫布下的女囚', src: 'pod/picasso/room-9-11.m4a', desc: '走進立體派與新古典交會的 1917 年，看見畫中女性、愛恨張力與劇場跨界巔峰。' },
    music: [
      { title: 'Stravinsky — The Rite of Spring（春之祭）', src: 'pod/picasso/m-riteofspring.m4a', composer: '史特拉汶斯基', why: '與立體派同步在巴黎引發暴動的現代主義巨響——徹底打碎 19 世紀審美秩序。' },
      { title: 'Erik Satie — Parade: Prestidigitateur chinois（遊行：中國魔術師）', src: 'pod/picasso/m-parade-chinois.mp3', composer: '薩替（畢卡索 1917 親繪舞台與立體派戲服）', why: '畢卡索正是為《遊行》巡演回到巴塞隆納，並在此結識第一任妻子芭蕾舞者奧爾嘉！' },
      { title: 'Erik Satie — Parade: Petite Fille Américaine（遊行：美國小女孩）', src: 'pod/picasso/m-parade-fille.m4a', composer: '薩替（畢卡索合作前衛芭蕾舞劇）', why: '把打字機、手槍與默片感融進交響樂，和畢卡索的拼貼立體派如出一轍。' },
      { title: 'Stravinsky — Pulcinella Suite（普欽奈拉組曲）', src: 'pod/picasso/m-pulcinella.m4a', composer: '史特拉汶斯基（畢卡索 1920 親繪戲服舞台）', why: '畢卡索與史特拉汶斯基攜手回望古典與義大利喜劇丑角，開啟兩人同步的新古典時期。' }
    ]
  },
  {
    id: 'room-12-16',
    room: 'Room 12–16',
    period: 'SALAS 12–16 · LAS MENINAS',
    title: '畢卡索打碎宮女',
    subtitle: '向委拉斯奎茲下戰帖：58 幅《侍女》變奏曲與晚年顛覆',
    color: '#2D6A5B',
    guide: { title: 'Room 12–16 導覽：畢卡索打碎宮女', src: 'pod/picasso/room-12-16.m4a', desc: '76 歲的畢卡索把自己鎖在畫室四個月，把普拉多鎮館之寶《侍女》拆解重組了 58 次！' },
    music: [
      { title: 'J.S. Bach — Goldberg Variations, BWV 988（郭德堡變奏曲）', src: 'pod/picasso/m-goldberg.mp3', composer: '巴赫・主題與變奏巔峰', why: '音樂史上最偉大的「主題與變奏」——與畢卡索針對同一幅《侍女》展開 58 次變奏的創作實驗形成跨世紀對照！' },
      { title: 'The Modern Lovers — Pablo Picasso', src: 'pod/picasso/m-modernlovers.m4a', composer: '現代搖滾致敬彩蛋', why: '逛完 16 間展廳的完美片尾曲，以俏皮幽默的搖滾節奏致敬這位永不循規蹈矩的傳奇大師。' }
    ]
  }
];

/* 共用底部浮動音訊播放（與 POD 共用同一條 #podbar，不重疊播音） */
function playCustomAudio(src, label) {
  const a = podAudio();
  const bar = podBar();
  bar.hidden = false;
  const sh = $('#pod-sh', bar);
  if (sh) sh.hidden = true;
  if (POD.key === '__custom__' && POD.customSrc === src) {
    if (a.paused) a.play().catch(() => {}); else a.pause();
    return;
  }
  POD.key = '__custom__';
  POD.idx = -1;
  POD.customSrc = src;
  POD.customLabel = label;
  podTitle('載入中… ' + label);
  a.src = src;
  a.playbackRate = podRate();
  a.onplaying = () => { if (POD.key === '__custom__') podTitle(label); podSetRate(podRate()); };
  a.play().catch(() => toast('請再點一次播放'));
}

let picassoActiveRoom = 'intro-1';
let picassoViewMode = 'rooms'; // 'rooms' | 'allmusic'
const picassoRoomMode = {}; // roomId -> 'guide' | 'music'

function renderPicassoGallery(roomId) {
  if (roomId && PICASSO_ROOMS.some((r) => r.id === roomId)) picassoActiveRoom = roomId;
  const curSrc = (POD.audio && !POD.audio.paused && POD.key === '__custom__') ? POD.customSrc : '';
  const totalMusic = PICASSO_ROOMS.reduce((acc, r) => acc + r.music.length, 0);

  let bodyHtml = '';
  if (picassoViewMode === 'allmusic') {
    bodyHtml = `<p class="sub" style="margin:0 0 10px">全部 <b>${totalMusic}</b> 首呼應畢卡索各展廳與人生歷程的氛圍配樂，依參觀順序排列：</p>` +
      PICASSO_ROOMS.map((r) => `<div class="p-room-card">
        <div class="p-room-head" style="background:${r.color};padding:10px 14px">
          <div><div class="p-room-badge">${esc(r.room)} · ${esc(r.period)}</div><h3 style="font-size:17px">${esc(r.title)}</h3></div>
          <span class="chip" style="background:rgba(255,255,255,.18);color:#fff;border:0">${r.music.length} 首</span>
        </div>
        <div class="p-room-body" style="padding:12px 14px;gap:8px">${r.music.map((m) => {
          const mp = curSrc === m.src;
          return `<button type="button" class="p-track-btn${mp ? ' playing' : ''}" data-play-src="${esc(m.src)}" data-play-label="🎻 ${esc(r.room)}｜${esc(m.title)}">
            <div class="p-swatch${mp ? ' playing' : ''}" style="background:${r.color}">${mp ? '❚❚' : '♪'}</div>
            <div class="p-track-meta"><b>${esc(m.title)}</b><span>${esc(m.composer)} — ${esc(m.why)}</span></div>
          </button>`;
        }).join('')}</div>
      </div>`).join('');
  } else {
    const navTabs = PICASSO_ROOMS.map((r) => {
      const on = r.id === picassoActiveRoom;
      return `<button type="button" class="p-room-tab${on ? ' on' : ''}" data-proom="${r.id}" style="${on ? 'background:' + r.color : ''}">${esc(r.room)}</button>`;
    }).join('');
    const cards = PICASSO_ROOMS.map((r) => {
      const mode = picassoRoomMode[r.id] || 'guide';
      const guidePlaying = curSrc === r.guide.src;
      const guideHtml = `<button type="button" class="p-track-btn${guidePlaying ? ' playing' : ''}" data-play-src="${esc(r.guide.src)}" data-play-label="🎙️ ${esc(r.room)}｜${esc(r.title)}">
        <div class="p-swatch${guidePlaying ? ' playing' : ''}" style="background:${r.color}">${guidePlaying ? '❚❚' : '▶'}</div>
        <div class="p-track-meta"><b>${esc(r.guide.title)}</b><span>${esc(r.guide.desc)}</span></div>
      </button>`;
      const musicHtml = r.music.map((m) => {
        const mp = curSrc === m.src;
        return `<button type="button" class="p-track-btn${mp ? ' playing' : ''}" data-play-src="${esc(m.src)}" data-play-label="🎻 ${esc(r.room)}｜${esc(m.title)}">
          <div class="p-swatch${mp ? ' playing' : ''}" style="background:${r.color}">${mp ? '❚❚' : '♪'}</div>
          <div class="p-track-meta"><b>${esc(m.title)}</b><span>${esc(m.composer)} — ${esc(m.why)}</span></div>
        </button>`;
      }).join('');
      return `<section class="p-room-card" id="pr-${r.id}">
        <div class="p-room-head" style="background:${r.color}">
          <div><div class="p-room-badge">${esc(r.period)} · ${esc(r.room)}</div><h3>${esc(r.title)}</h3></div>
          <span class="chip" style="background:rgba(255,255,255,.18);color:#fff;border:0">1 導覽 · ${r.music.length} 配樂</span>
        </div>
        <div class="p-room-body">
          <p class="sub" style="margin:0">${esc(r.subtitle)}</p>
          <div class="p-mode-seg">
            <button type="button" class="p-mode-btn${mode === 'guide' ? ' on' : ''}" data-pmode="${r.id}:guide">🎙️ 聽展間導覽故事</button>
            <button type="button" class="p-mode-btn${mode === 'music' ? ' on' : ''}" data-pmode="${r.id}:music">🎻 聽呼應配樂 (${r.music.length})</button>
          </div>
          <div class="stack">${mode === 'guide' ? guideHtml : musicHtml}</div>
        </div>
      </section>`;
    }).join('');
    bodyHtml = `<p class="sub" style="margin:0 0 6px">點選展間快速跳轉（共 7 支展間故事＋${totalMusic} 首配樂）：</p>
      <div class="p-room-nav">${navTabs}</div>${cards}`;
  }

  const pCard = CARD['barcelona-s11'];
  view(`${back('#/day/2026-12-10', '回到 12/10 行程')}
    <div class="cubist-hero">
      <div class="cubist-hero-in">
        <div class="kicker" style="color:#E39B2D;margin-top:0">MUSEU PICASSO BARCELONA · 12/10 16:00</div>
        <h1>畢卡索博物館・立體派雙軌導覽館</h1>
        <p>五座中世紀哥德宮殿、16 間展廳。每展區皆可自由切換「🎙️ 聽故事」或「🎻 聽配樂」，完整收錄全部 7 支導覽與 ${totalMusic} 首呼應人生歷程曲目。</p>
        <div class="row" style="margin-top:12px">
          <a class="btn small" href="${esc(mapUrl('Museu Picasso Barcelona'))}" target="_blank" rel="noopener">📍 博物館地圖</a>
          ${pCard ? `<a class="btn small ghost" style="color:#fff;border-color:rgba(255,255,255,.55)" href="#/card/barcelona-s11">🎯 畢卡索景點景點卡</a>` : ''}
        </div>
      </div>
    </div>
    <div class="p-mode-seg" style="margin:0 0 12px">
      <button type="button" class="p-mode-btn${picassoViewMode === 'rooms' ? ' on' : ''}" id="p-view-rooms">🖼️ 依展間導覽（故事／配樂）</button>
      <button type="button" class="p-mode-btn${picassoViewMode === 'allmusic' ? ' on' : ''}" id="p-view-music">🎻 全部 ${totalMusic} 首氛圍歌單一覽</button>
    </div>
    ${bodyHtml}
    ${pCard ? window.v3TravelBookHtml(pCard) : ''}`);

  $('#p-view-rooms').onclick = () => { picassoViewMode = 'rooms'; renderPicassoGallery(picassoActiveRoom); };
  $('#p-view-music').onclick = () => { picassoViewMode = 'allmusic'; renderPicassoGallery(picassoActiveRoom); };
  $$('[data-proom]').forEach((b) => b.onclick = () => {
    picassoActiveRoom = b.dataset.proom;
    $$('[data-proom]').forEach((x) => {
      const rm = PICASSO_ROOMS.find((r) => r.id === x.dataset.proom);
      const on = x.dataset.proom === picassoActiveRoom;
      x.classList.toggle('on', on);
      x.style.background = on && rm ? rm.color : '';
    });
    const el = document.getElementById('pr-' + picassoActiveRoom);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  $$('[data-pmode]').forEach((b) => b.onclick = () => {
    const [rid, md] = b.dataset.pmode.split(':');
    picassoRoomMode[rid] = md;
    const y = window.scrollY;
    renderPicassoGallery(rid);
    window.scrollTo(0, y);
  });
  $$('[data-play-src]').forEach((b) => b.onclick = () => {
    playCustomAudio(b.dataset.playSrc, b.dataset.playLabel);
    const y = window.scrollY;
    setTimeout(() => { renderPicassoGallery(picassoActiveRoom); window.scrollTo(0, y); }, 120);
  });
  if (pCard) window.v3BindTravelBook(pCard);
  return 'explore';
}
route('/picasso', () => renderPicassoGallery());
route('/picasso/:room', (room) => renderPicassoGallery(room));

/* ---------- 3B. 阿爾罕布拉宮・11 站摩爾紅堡語音導覽館（#/alhambra） ---------- */
const ALHAMBRA_STOPS = [
  { n: '01', zone: '入園序幕・紅堡全景', title: '宿敵下不了手的阿爾罕布拉宮', src: 'pod/alhambra/01.m4a', q: 'Alhambra Granada', desc: '為什麼基督教雙王攻下格拉那達後，不但沒有拆毀這座伊斯蘭王宮，反而傾全力保存它？進場前先聽這段序幕。' },
  { n: '02', zone: '阿爾卡薩巴要塞（Alcazaba）', title: '阿爾罕布拉宮的戰爭機器與鐘聲', src: 'pod/alhambra/02.m4a', q: 'Alcazaba Alhambra Granada', desc: '走上紅堡最古老的軍事堡壘與守望塔（Torre de la Vela），聽這座要塞如何用防禦設計與鐘聲守護全城。' },
  { n: '03', zone: '查理五世宮（Palacio de Carlos V）', title: '阿爾罕布拉宮的四百年爛尾樓', src: 'pod/alhambra/03.m4a', q: 'Palacio de Carlos V Alhambra', desc: '外方內圓的文藝復興巨型石造宮殿，為何蓋在摩爾紅堡心臟卻四百年沒蓋完屋頂？' },
  { n: '04', zone: '奈斯爾宮・梅蘇瓦爾宮（Mexuar）', title: '阿爾罕布拉宮的文字迷彩', src: 'pod/alhambra/04.m4a', q: 'Palacios Nazaríes Alhambra', desc: '踏進 14:30 預約入場的奈斯爾宮！滿牆看似花紋的雕刻其實藏著成千上萬句阿拉伯文書法密碼。' },
  { n: '05', zone: '桃金孃中庭＆科馬雷斯宮（Comares）', title: '阿爾罕布拉宮的建築心理戰', src: 'pod/alhambra/05.m4a', q: 'Patio de los Arrayanes Alhambra', desc: '倒映著高塔的水池、光影的明暗安排與大使廳的七重天穹——蘇丹如何用空間設計震懾外國使節？' },
  { n: '06', zone: '獅子庭院（Patio de los Leones）', title: '六百年靜止噴泉', src: 'pod/alhambra/06.m4a', q: 'Patio de los Leones Alhambra', desc: '站在十二頭大理石獅子托起的噴泉前，解開不用馬達卻能精準計時、水流永不溢出的水利神話。' },
  { n: '07', zone: '諸王廳（Sala de los Reyes）', title: '阿爾罕布拉宮的基督教騎士', src: 'pod/alhambra/07.m4a', q: 'Sala de los Reyes Alhambra', desc: '伊斯蘭宮殿裡竟然藏著基督教騎士與愛情故事的彩繪皮革穹頂？抬頭細看這段罕見的跨文化交會。' },
  { n: '08', zone: '兩姐妹廳（Sala de las Dos Hermanas）', title: '阿爾罕布拉宮的失重蜂巢穹頂', src: 'pod/alhambra/08.m4a', q: 'Sala de las Dos Hermanas Alhambra', desc: '由超過五千塊石膏鐘乳石（Muqarnas）拼出的星形穹頂，陽光移動時彷彿整座天花板漂浮在半空中。' },
  { n: '09', zone: '帕塔爾花園＆貴婦塔（El Partal）', title: '貴婦塔穹頂竟在柏林', src: 'pod/alhambra/09.m4a', q: 'Torre de las Damas Alhambra', desc: '走出奈斯爾宮來到水池與花園，聽貴婦塔珍貴的彩繪木雕穹頂怎麼流落到德國柏林博物館的奇案。' },
  { n: '10', walk: true, zone: '🚶 過渡步道導覽（前往第 11 站途中邊走邊聽）', title: '幾何對寫實木雕', src: 'pod/alhambra/10.m4a', q: 'Paseo de los Cipreses Alhambra', desc: '從第 9 站帕塔爾花園走向第 11 站赫內拉利費夏宮的林蔭步道上收聽！帶你對比伊斯蘭幾何雕花與西方寫實木雕的美學差異，銜接下一站。' },
  { n: '11', zone: '赫內拉利費夏宮＆花園（Generalife）', title: '赫內拉利費宮修復爭議', src: 'pod/alhambra/11.m4a', q: 'Generalife Alhambra Granada', desc: '在流水交織的蘇丹夏宮花園畫下句點——我們眼前看到的浪漫花園，有多少是 14 世紀原貌、有多少是近代修復的想像？' }
];

function renderAlhambraGallery() {
  const curSrc = (POD.audio && !POD.audio.paused && POD.key === '__custom__') ? POD.customSrc : '';
  const stopsHtml = ALHAMBRA_STOPS.map((s) => {
    const playing = curSrc === s.src;
    return `<article class="alh-stop${s.walk ? ' walk' : ''}">
      <div class="alh-stop-top">
        <span class="alh-num">${s.walk ? '🚶 過渡 ' + s.n + ' → 11' : 'STOP ' + s.n}</span>
        <span class="alh-zone">${esc(s.zone)}</span>
      </div>
      <div class="alh-title">${esc(s.title)}</div>
      <div class="tcard-note">${esc(s.desc)}</div>
      <div class="tcard-actions">
        <button type="button" class="btn small${playing ? '' : ' ghost'}" style="${playing ? 'background:#8E3524;color:#fff;border-color:#8E3524' : ''}" data-alh-play="${esc(s.src)}" data-alh-lbl="🕌 ${s.n}｜${esc(s.title)}">${playing ? '❚❚ 暫停導覽' : '▶ 播放語音導覽'}</button>
        <a class="btn small ghost" href="${esc(mapUrl(s.q))}" target="_blank" rel="noopener">📍 景點位置</a>
      </div>
    </article>`;
  }).join('');

  const aCard = CARD['guadix-s3'];
  view(`${back('#/day/2026-12-27', '回到 12/27 行程')}
    <div class="alh-hero">
      <div class="alh-hero-in">
        <div class="kicker" style="color:#E39B2D;margin-top:0">LA ALHAMBRA · 12/27 14:30 PALACIOS NAZARÍES</div>
        <h1>阿爾罕布拉宮・11 站深度語音導覽館</h1>
        <p>依現場參觀動線排列全部 11 站語音導覽；其中第 10 站《幾何對寫實木雕》專為從貴婦塔散步前往第 11 站赫內拉利費宮的過渡路段設計。</p>
        <div class="row" style="margin-top:12px">
          <a class="btn small" href="${esc(mapUrl('Alhambra Granada'))}" target="_blank" rel="noopener">📍 紅堡地圖</a>
          ${aCard ? `<a class="btn small ghost" style="color:#fff;border-color:rgba(255,255,255,.55)" href="#/card/guadix-s3">🎯 阿爾罕布拉景點景點卡</a>` : ''}
        </div>
      </div>
    </div>
    ${stopsHtml}
    ${aCard ? window.v3TravelBookHtml(aCard) : ''}`);

  $$('[data-alh-play]').forEach((b) => b.onclick = () => {
    playCustomAudio(b.dataset.alhPlay, b.dataset.alhLbl);
    const y = window.scrollY;
    setTimeout(() => { renderAlhambraGallery(); window.scrollTo(0, y); }, 120);
  });
  if (aCard) window.v3BindTravelBook(aCard);
  return 'explore';
}
route('/alhambra', () => renderAlhambraGallery());

/* ---------- 3C. 全旅程各城市美食甜點＆伴手禮口袋指南（台灣人口味嚴選：#/food-guide/:city） ---------- */
let fgCity = 'barcelona';
let fgCat = 'all';
let fgArea = 'all';

function foodCityForDate(iso) {
  const u = C.unlock[iso];
  if (!u) return 'barcelona';
  if (u[0] === 'guadix') return 'granada';
  return FOOD_CITIES.some((c) => c.id === u[0]) ? u[0] : 'barcelona';
}

function renderFoodGuide(cityParam) {
  if (cityParam && FOOD_CITIES.some((c) => c.id === cityParam) && cityParam !== fgCity) {
    fgCity = cityParam;
    fgCat = 'all';
    fgArea = 'all';
  }
  const saved = LS.get('bcn_fav', {});
  const cityMeta = FOOD_CITIES.find((c) => c.id === fgCity) || FOOD_CITIES[0];
  const cityItems = FOOD_GUIDE_ALL.filter((x) => x.city === fgCity);

  const countOf = (cat) => cityItems.filter((x) => x.cat === cat).length;
  const cats = [
    ['all', '全部 (' + cityItems.length + ')'],
    ['gift', '🛍️ 伴手禮 (' + countOf('gift') + ')'],
    ['meal', '🍽️ 正餐＆Tapas (' + countOf('meal') + ')'],
    ['sweet', '🍦 點心＆小吃 (' + countOf('sweet') + ')']
  ].filter(([k]) => k === 'all' || countOf(k) > 0);

  const uniqueAreas = Array.from(new Set(cityItems.map((x) => x.area)));
  const catOrder = { gift: 0, meal: 1, sweet: 2 };
  const list = cityItems
    .filter((x) => (fgCat === 'all' || x.cat === fgCat) && (fgArea === 'all' || x.area === fgArea))
    .sort((a, b) => (catOrder[a.cat] ?? 9) - (catOrder[b.cat] ?? 9));

  const cardsHtml = list.map((x) => {
    const st = saved[x.id] || '';
    return `<article class="bcn-card${st ? ' saved' : ''}">
      <div class="bcn-head">
        <div class="bcn-name">${esc(x.name)}</div>
        <span class="bcn-rate">${x.cat === 'gift' ? '🎁 ' + esc(x.rate) : '★ ' + esc(x.rate)}</span>
      </div>
      <div class="bcn-meta">
        <span class="chip" style="font-size:11.5px">📍 ${esc(x.area)}</span>
        <span class="chip" style="font-size:11.5px">💶 ${esc(x.price)}</span>
        <span class="chip" style="font-size:11.5px">🕒 ${esc(x.hours)}</span>
      </div>
      <div class="bcn-must"><b>${x.cat === 'gift' ? '✨ 推薦必買：' : '😋 推薦必點：'}</b>${esc(x.must)}</div>
      <div class="bcn-desc">${esc(x.desc)}</div>
      <div class="bcn-btns">
        ${x.branches.map((br) => `<a class="btn small ghost" href="${esc(mapUrl(br.q))}" target="_blank" rel="noopener">📍 ${esc(br.label)}</a>`).join('')}
        <button type="button" class="btn small${st === 'done' ? '' : ' ghost'}" data-fg-fav="${x.id}">${st === 'done' ? '✓ 已朝聖' : st === 'want' ? '♥ 已收藏想去' : '♡ 標記想去'}</button>
      </div>
    </article>`;
  }).join('');

  view(`${back('#/explore', '探索')}
    <div class="kicker">TAIWANESE PALATE · 全旅程台灣人口味嚴選</div>
    <h1>${esc(cityMeta.label)}美食甜點＆伴手禮指南</h1>
    <p class="sub">整理自台灣鄉民跟脆友（Threads / PTT / Dcard / 部落客）真實口碑，每家都標明<b>推薦必點菜色</b>與地圖導航！</p>
    <div class="phase-pills">${FOOD_CITIES.map((c) => `<button type="button" class="phase-pill${fgCity === c.id ? ' on' : ''}" data-fcity="${c.id}">${esc(c.label)}</button>`).join('')}</div>
    <div class="phase-pills">${cats.map(([k, l]) => `<button type="button" class="phase-pill${fgCat === k ? ' on' : ''}" data-fcat="${k}">${l}</button>`).join('')}</div>
    ${uniqueAreas.length > 1 ? `<div class="phase-pills" style="margin-bottom:8px">
      <button type="button" class="phase-pill${fgArea === 'all' ? ' on' : ''}" data-farea="all">全區 / 全部</button>
      ${uniqueAreas.map((a) => `<button type="button" class="phase-pill${fgArea === a ? ' on' : ''}" data-farea="${esc(a)}">${esc(a)}</button>`).join('')}
    </div>` : ''}
    ${cardsHtml || '<div class="card"><p class="sub" style="margin:0">這個篩選條件目前沒有店家，切回「全部」看看吧！</p></div>'}`);

  $$('[data-fcity]').forEach((b) => b.onclick = () => { location.hash = '#/food-guide/' + b.dataset.fcity; });
  $$('[data-fcat]').forEach((b) => b.onclick = () => { fgCat = b.dataset.fcat; renderFoodGuide(fgCity); });
  $$('[data-farea]').forEach((b) => b.onclick = () => { fgArea = b.dataset.farea; renderFoodGuide(fgCity); });
  $$('[data-fg-fav]').forEach((b) => b.onclick = () => {
    const id = b.dataset.fgFav;
    const m = LS.get('bcn_fav', {});
    m[id] = m[id] === 'want' ? 'done' : m[id] === 'done' ? '' : 'want';
    if (!m[id]) delete m[id];
    LS.set('bcn_fav', m);
    const y = window.scrollY; renderFoodGuide(fgCity); window.scrollTo(0, y);
  });
  return 'explore';
}
route('/food-guide', () => renderFoodGuide(fgCity));
route('/food-guide/:city', (city) => renderFoodGuide(city));
route('/bcn-guide', () => renderFoodGuide('barcelona'));

/* ---------- 4. 旅遊書靈感筆記（每景點評星 + 選擇題 + 自由輸入 + 匯出） ---------- */
const TBOOK_REASONS = [
  '建築與光影太震撼',
  '背後歷史故事很動人',
  '現場氣氛超舒服放鬆',
  '親眼看到真跡起雞皮疙瘩',
  '拍照超級好看',
  '在地食物與市集超驚豔',
  '跟家人一起體驗超難忘'
];

function tbookStore() { return LS.get('tbook:' + S.player, {}); }
function tbookSave(cardId, entry) {
  const all = tbookStore();
  all[cardId] = Object.assign({ updatedAt: Date.now(), player: S.player }, entry);
  LS.set('tbook:' + S.player, all);
}

function tbookHighlightOptions(card) {
  const opts = [];
  const mp = (typeof MUSEUM_MASTERPIECES !== 'undefined' && MUSEUM_MASTERPIECES[card.id]) || [];
  if (mp.length) {
    mp.slice(0, 6).forEach((m) => opts.push(m.titleZh));
  } else if (card.id === 'barcelona-s11') {
    opts.push('Room 2–4《科學與慈悲》', 'Room 5–8 藍色與玫瑰時期', 'Room 12–16《侍女》58 幅變奏', '蒙卡達街哥德宮殿中庭', '展間導覽與配樂體驗');
  } else {
    opts.push('建築外觀與空間細節', '最經典的打卡視角', '現場歷史故事與導覽', '周邊街景與市集氛圍', '跟家人一起完成小挑戰的瞬間');
  }
  return opts;
}

window.v3TravelBookHtml = function (card) {
  const rec = tbookStore()[card.id] || { stars: 0, favs: [], favCustom: '', reasons: [], reasonCustom: '', quote: '' };
  const favOpts = tbookHighlightOptions(card);
  const starsHtml = [1, 2, 3, 4, 5].map((n) => `<button type="button" class="tbook-star${rec.stars >= n ? ' on' : ''}" data-tb-star="${n}" aria-label="${n} 顆星">★</button>`).join('');
  const favHtml = favOpts.map((o) => `<button type="button" class="tbook-opt${(rec.favs || []).includes(o) ? ' on' : ''}" data-tb-fav="${esc(o)}">${esc(o)}</button>`).join('');
  const reasonHtml = TBOOK_REASONS.map((o) => `<button type="button" class="tbook-opt${(rec.reasons || []).includes(o) ? ' on' : ''}" data-tb-reason="${esc(o)}">${esc(o)}</button>`).join('');
  return `<section class="tbook-card" id="tbook-box">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
      <div>
        <div class="kicker" style="margin:0;color:var(--primary)">TRAVEL BOOK · 旅遊書素材收集</div>
        <h3 style="margin:2px 0 0">📖 替「${esc(card.title)}」打星與留一句靈感</h3>
      </div>
      <a class="btn small ghost" href="#/travelbook">看全部筆記 →</a>
    </div>
    <p class="sub" style="margin:6px 0 4px">點一點就好，回國後可以一鍵匯出整理成家族旅遊書！</p>
    <div class="tbook-q">
      <span class="tbook-q-label">1. 給這個景點幾顆星？<span id="tb-star-txt" class="sub" style="margin-left:6px">${rec.stars ? rec.stars + ' / 5 顆星' : '點星星評分'}</span></span>
      <div class="tbook-stars">${starsHtml}</div>
    </div>
    <div class="tbook-q">
      <span class="tbook-q-label">2. 最喜歡哪裡／哪一件作品？（可複選，也可自己寫）</span>
      <div class="tbook-opts">${favHtml}</div>
      <input class="tbook-custom" id="tb-fav-custom" placeholder="✍️ 其他最喜歡的角落或作品（自由輸入）" value="${esc(rec.favCustom || '')}">
    </div>
    <div class="tbook-q">
      <span class="tbook-q-label">3. 為什麼喜歡？（可複選，也可自己寫）</span>
      <div class="tbook-opts">${reasonHtml}</div>
      <input class="tbook-custom" id="tb-reason-custom" placeholder="✍️ 其他原因（自由輸入）" value="${esc(rec.reasonCustom || '')}">
    </div>
    <div class="tbook-q">
      <span class="tbook-q-label">4. 想寫進旅遊書的一句話（選填）</span>
      <input class="tbook-custom" id="tb-quote" placeholder="例如：夕陽打在紅堡上的那一刻，全家人安靜了十秒…" value="${esc(rec.quote || '')}">
    </div>
    <div class="row" style="margin-top:10px;justify-content:space-between">
      <button type="button" class="btn small" id="tb-save">💾 儲存到旅遊書筆記</button>
      <span class="sub" id="tb-status">${rec.updatedAt ? '✅ 已儲存' : '尚未記錄'}</span>
    </div>
  </section>`;
};

window.v3BindTravelBook = function (card) {
  const box = $('#tbook-box');
  if (!box) return;
  const state = Object.assign({ stars: 0, favs: [], favCustom: '', reasons: [], reasonCustom: '', quote: '' }, tbookStore()[card.id] || {});
  state.favs = Array.isArray(state.favs) ? state.favs.slice() : [];
  state.reasons = Array.isArray(state.reasons) ? state.reasons.slice() : [];

  const syncSave = (silent) => {
    state.favCustom = ($('#tb-fav-custom', box).value || '').trim();
    state.reasonCustom = ($('#tb-reason-custom', box).value || '').trim();
    state.quote = ($('#tb-quote', box).value || '').trim();
    tbookSave(card.id, state);
    const st = $('#tb-status', box);
    if (st) st.textContent = '✅ 已自動儲存';
    if (!silent) toast('📖 已收進旅遊書筆記！');
  };

  $$('[data-tb-star]', box).forEach((b) => b.onclick = () => {
    state.stars = Number(b.dataset.tbStar);
    $$('[data-tb-star]', box).forEach((x) => x.classList.toggle('on', Number(x.dataset.tbStar) <= state.stars));
    const t = $('#tb-star-txt', box);
    if (t) t.textContent = state.stars + ' / 5 顆星';
    syncSave(true);
  });
  $$('[data-tb-fav]', box).forEach((b) => b.onclick = () => {
    const v = b.dataset.tbFav;
    const i = state.favs.indexOf(v);
    if (i >= 0) state.favs.splice(i, 1); else state.favs.push(v);
    b.classList.toggle('on', i < 0);
    syncSave(true);
  });
  $$('[data-tb-reason]', box).forEach((b) => b.onclick = () => {
    const v = b.dataset.tbReason;
    const i = state.reasons.indexOf(v);
    if (i >= 0) state.reasons.splice(i, 1); else state.reasons.push(v);
    b.classList.toggle('on', i < 0);
    syncSave(true);
  });
  $('#tb-save', box).onclick = () => syncSave(false);
};

route('/travelbook', () => {
  const all = tbookStore();
  const entries = Object.entries(all).map(([cid, rec]) => ({ cid, card: CARD[cid], rec })).filter((x) => x.card)
    .sort((a, b) => (b.rec.stars || 0) - (a.rec.stars || 0));

  const buildMarkdown = () => {
    let md = `# 西班牙＋地中海家族旅遊書素材（${S.player}）\n匯出日期：${today()}\n\n`;
    entries.forEach(({ card, rec }) => {
      const city = CITY[card.city] ? CITY[card.city].name : '';
      const stars = rec.stars ? '★'.repeat(rec.stars) + '☆'.repeat(5 - rec.stars) + ` (${rec.stars}/5)` : '未評星';
      const favs = (rec.favs || []).concat(rec.favCustom ? [rec.favCustom] : []).join('、') || '—';
      const reasons = (rec.reasons || []).concat(rec.reasonCustom ? [rec.reasonCustom] : []).join('、') || '—';
      md += `## ${city ? city + '｜' : ''}${card.title}\n- 評分：${stars}\n- 最喜歡哪裡／作品：${favs}\n- 喜歡的原因：${reasons}\n`;
      if (rec.quote) md += `- 旅遊書金句：「${rec.quote}」\n`;
      md += '\n';
    });
    return md;
  };

  const listHtml = entries.length ? entries.map(({ cid, card, rec }) => {
    const city = CITY[card.city] ? CITY[card.city].name : '';
    const favs = (rec.favs || []).concat(rec.favCustom ? [rec.favCustom] : []);
    const reasons = (rec.reasons || []).concat(rec.reasonCustom ? [rec.reasonCustom] : []);
    return `<div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <b>${esc(city ? city + '・' : '')}${esc(card.title)}</b>
        <span style="color:#E39B2D;font-weight:900">${rec.stars ? '★'.repeat(rec.stars) : '未評星'}</span>
      </div>
      ${favs.length ? `<p class="sub" style="margin:6px 0 2px"><b>最喜歡：</b>${esc(favs.join('、'))}</p>` : ''}
      ${reasons.length ? `<p class="sub" style="margin:2px 0"><b>原因：</b>${esc(reasons.join('、'))}</p>` : ''}
      ${rec.quote ? `<p style="margin:6px 0 0;font-style:italic">「${esc(rec.quote)}」</p>` : ''}
      <div style="margin-top:8px"><a class="btn small ghost" href="#/card/${cid}">修改筆記</a></div>
    </div>`;
  }).join('') : `<div class="card"><p>目前還沒有景點旅遊書筆記。</p><p class="sub">點進任一個景點卡（或畢卡索博物館導覽館），滑到下方就能替景點打星、勾選最愛亮點與寫一句心得！</p></div>`;

  view(`${back('#/utility', '實用工具')}<h1>📖 我的旅遊書素材</h1>
    <p class="sub">目前已記錄 <b>${entries.length}</b> 個景點。回國後可以一鍵複製或下載成 Markdown 檔直接拿來編寫旅遊書。</p>
    ${entries.length ? `<div class="row" style="margin-bottom:14px">
      <button type="button" class="btn small" id="tb-copy">📋 複製全部素材</button>
      <button type="button" class="btn small ghost" id="tb-dl">⬇️ 下載 .md 旅遊書草稿</button>
    </div>` : ''}
    ${listHtml}`);

  if (entries.length) {
    $('#tb-copy').onclick = async () => {
      try { await navigator.clipboard.writeText(buildMarkdown()); toast('已複製全部旅遊書素材！'); }
      catch (e) { toast('瀏覽器不支援自動複製，請改用下載 .md'); }
    };
    $('#tb-dl').onclick = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([buildMarkdown()], { type: 'text/markdown;charset=utf-8' }));
      a.download = `travel-book-${S.player || 'family'}.md`;
      document.body.appendChild(a); a.click(); a.remove();
    };
  }
  return 'utility';
});

/* ---------- 5. 單日旅程儀表板（Day Hub：#/, #/day/:date, #/trip, #/today） ---------- */
const PHASES = [
  { id: 'all', label: '全部 30 天', from: '2026-12-08', to: '2027-01-06' },
  { id: 'bcn1', label: '巴塞(上)', from: '2026-12-08', to: '2026-12-12' },
  { id: 'cruise', label: '地中海郵輪', from: '2026-12-13', to: '2026-12-18' },
  { id: 'bcn2', label: '巴塞(下)', from: '2026-12-19', to: '2026-12-21' },
  { id: 'south', label: '安達魯西亞', from: '2026-12-22', to: '2026-12-30' },
  { id: 'madrid', label: '馬德里', from: '2026-12-31', to: '2027-01-06' }
];

const DAY_AIRPORTS = {
  '2026-12-08': [
    { id: 'tpe', who: 'Leo家出發', note: '啟程候機室文化尋寶、大合照與世界名次小測驗' },
    { id: 'dxb', who: 'Leo家轉機', note: '杜拜 T3 沙漠超級方舟建築與轉機觀察' }
  ],
  '2026-12-09': [
    { id: 'bcn', who: 'Leo家抵達', note: '波菲設計的純白花崗岩 T1 航廈＋EES 數位邊境通關須知' }
  ],
  '2026-12-10': [
    { id: 'tpe', who: 'Disen家出發', note: '啟程候機室文化尋寶、大合照與世界名次小測驗' },
    { id: 'dxb', who: 'Disen家轉機', note: '杜拜 T3 沙漠超級方舟建築與轉機觀察' }
  ],
  '2026-12-11': [
    { id: 'bcn', who: 'Disen家抵達', note: '波菲設計的純白花崗岩 T1 航廈＋EES 數位邊境通關須知' }
  ],
  '2026-12-19': [
    { id: 'bcn', who: 'Disen家離境', note: '郵輪下船後前往 BCN T1 搭機返台（出境 EES 記錄提醒）' },
    { id: 'dxb', who: 'Disen家轉機', note: '杜拜 T3 轉機返台' }
  ],
  '2026-12-20': [
    { id: 'tpe', who: 'Disen家返抵台灣', note: '平安降落桃園機場！回顧旅程的臺灣手藝遠房親戚' }
  ],
  '2027-01-06': [
    { id: 'mad', who: 'Leo家離境', note: '理察・羅傑斯波浪竹木天幕與彩虹鋼柱 T4 航廈（與桃機 T3 同建築師！）' },
    { id: 'dxb', who: 'Leo家轉機', note: '杜拜 T3 轉機返台' },
    { id: 'tpe', who: 'Leo家返台', note: '帶著滿滿回憶回到桃園國際機場' }
  ]
};

function allTripDates() {
  const out = [];
  for (let d = new Date('2026-12-08T00:00:00Z'); ; d = new Date(d.getTime() + 86400000)) {
    const iso = d.toISOString().slice(0, 10);
    out.push(iso);
    if (iso >= TRIP_END) break;
  }
  return out;
}

function defaultTripDate() {
  const t = today();
  if (t >= '2026-12-08' && t <= TRIP_END) return t;
  return LS.get('v3_last_day', '') || '2026-12-08';
}

function shortCityForDate(iso) {
  const map = {
    '2026-12-08': '出發飛行',
    '2026-12-13': '馬賽', '2026-12-14': '熱那亞', '2026-12-15': '龐貝',
    '2026-12-16': '巴勒摩', '2026-12-17': '突尼斯', '2026-12-18': '海上日',
    '2026-12-20': '蒙特塞拉特', '2026-12-25': '龍達', '2026-12-27': '格拉那達',
    '2027-01-01': '塞哥維亞', '2027-01-03': '托雷多'
  };
  if (map[iso]) return map[iso];
  const u = C.unlock[iso];
  if (!u) return '';
  return u[0] === 'cruise' ? '郵輪' : (CITY[u[0]] ? CITY[u[0]].name : '');
}

function posterKeyForDate(iso) {
  if (PORT_POSTER[iso]) return PORT_POSTER[iso];
  if (iso === '2026-12-18') return 'ship';
  if (iso === '2026-12-27') return 'alhambra';
  if (iso === '2027-01-01') return 'segovia';
  const u = C.unlock[iso];
  return u ? (CITY_POSTER[u[0]] || 'barcelona') : 'barcelona';
}

function stayForDate(iso) {
  if (iso === '2026-12-08') return { label: '12/8 啟程', name: '長途航班機上過夜（桃園 → 杜拜 → 巴塞隆納）', addr: '臺灣桃園國際機場出發', q: 'Taiwan Taoyuan International Airport', inout: '12/9 抵達巴塞隆納 BCN T1' };
  if (iso >= '2026-12-09' && iso <= '2026-12-11') return STAYS[0];
  if (iso >= '2026-12-12' && iso <= '2026-12-18') return { label: '12/12 – 12/19', name: 'MSC Euribia 地中海郵輪（船上住宿）', addr: 'Port de Barcelona 登船／海上巡航', q: 'Port de Barcelona', inout: '12/12 中午登船・12/19 早上下船' };
  if (iso >= '2026-12-19' && iso <= '2026-12-21') return STAYS[1];
  if (iso >= '2026-12-22' && iso <= '2026-12-25') return STAYS[2];
  if (iso >= '2026-12-26' && iso <= '2026-12-28') return STAYS[3];
  if (iso >= '2026-12-29' && iso <= '2026-12-30') return STAYS[4];
  if (iso >= '2026-12-31' && iso <= '2027-01-05') return STAYS[5];
  return { label: '1/6 賦歸', name: '搭機返回台灣（馬德里機場 T4）', addr: 'Aeropuerto Adolfo Suárez Madrid-Barajas T4', q: 'Madrid Barajas Terminal 4', inout: '退房 08:00–11:00' };
}

function transportMatchesDate(tr, iso) {
  const md = fmtDate(iso); // e.g. '12/20' or '1/1'
  const raw = tr.d || '';
  if (raw === md) return true;
  if (raw.includes('–')) {
    const [a, b] = raw.split('–');
    const toIso = (s, refMonth) => {
      if (s.includes('/')) {
        const [m, d] = s.split('/').map(Number);
        return (m === 1 ? '2027-' : '2026-') + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
      }
      return (refMonth === 1 ? '2027-' : '2026-') + String(refMonth).padStart(2, '0') + '-' + String(Number(s)).padStart(2, '0');
    };
    const mA = Number(a.split('/')[0]);
    const ia = toIso(a, mA);
    const ib = toIso(b, mA);
    return iso >= ia && iso <= ib;
  }
  return false;
}

let dayHubOverview = false;
let dayHubPhase = 'all';

function renderDayHub(selectedIso) {
  const dates = allTripDates();
  const iso = (selectedIso && dates.includes(selectedIso)) ? selectedIso : defaultTripDate();
  LS.set('v3_last_day', iso);
  const tNow = today();

  const phaseBtns = PHASES.map((p) => `<button type="button" class="phase-pill${dayHubPhase === p.id ? ' on' : ''}" data-phase="${p.id}">${esc(p.label)}</button>`).join('');
  const curPhase = PHASES.find((p) => p.id === dayHubPhase) || PHASES[0];
  const visibleDates = dates.filter((d) => d >= curPhase.from && d <= curPhase.to);

  const stripHtml = visibleDates.map((d) => {
    const on = d === iso;
    const isT = d === tNow;
    return `<button type="button" class="day-pill${on ? ' on' : ''}${isT ? ' is-today' : ''}" data-day="${d}">
      <span class="dp-d">${esc(fmtDate(d))}</span>
      <span class="dp-w">週${weekOf(d)}</span>
      <span class="dp-c">${esc(shortCityForDate(d))}</span>
    </button>`;
  }).join('');

  let mainBody = '';
  if (dayHubOverview) {
    const ovRows = visibleDates.map((d) => {
      const items = (PLAN[d] || []).filter((x) => !x.tentative);
      const first = items[0] ? items[0].text : ((PLAN[d] || [])[0] ? (PLAN[d][0].text) : '自由安排');
      return `<button type="button" class="ov-row" data-ov-day="${d}">
        <span class="ov-date">${esc(fmtDate(d))}（${weekOf(d)}）</span>
        <span class="ov-city">${esc(shortCityForDate(d))}</span>
        <span class="ov-main">${esc(first)}</span>
      </button>`;
    }).join('');
    mainBody = `<div class="stack" style="margin:8px 0 18px">${ovRows}</div>`;
  } else {
    const pk = posterKeyForDate(iso);
    const stay = stayForDate(iso);
    const trList = TRANSPORT.filter((t) => transportMatchesDate(t, iso));
    const trHtml = trList.length
      ? trList.map((t) => {
          const [cls, lab] = TR_ST[t.st] || ['', ''];
          return `<div style="margin-top:4px"><span class="chip ${cls}" style="font-size:11px;padding:1px 6px">${lab}</span> <b>${esc(t.route)}</b><div class="hub-s">${esc(t.how)}</div></div>`;
        }).join('')
      : `<div class="hub-s">當天以步行／市區移動為主</div>`;

    const items = PLAN[iso] || [];
    const timelineHtml = items.map((it) => {
      const sid = spotIdByTitle(it.spot);
      const whoChip = it.who === 'trio' ? '<span class="chip plan">Disen家</span>' : it.who === 'leo' ? '<span class="chip plan">Leo家</span>' : '';
      const optChip = it.tentative ? '<span class="chip">選配／未定</span>' : '';
      const mapBtns = (it.maps && it.maps.length)
        ? it.maps.map((m) => `<a class="btn small ghost" href="${esc(mapUrl(m.q))}" target="_blank" rel="noopener">📍 ${esc(m.label || '地圖')}</a>`).join('')
        : (it.q ? `<a class="btn small ghost" href="${esc(mapUrl(it.q))}" target="_blank" rel="noopener">📍 地圖</a>` : '');
      const customHref = it.href ? `<a class="btn small" href="${esc(it.href.to)}">${esc(it.href.label)}</a>` : '';
      const cardBtn = sid ? `<a class="btn small ghost" href="#/card/${sid}">🎯 景點卡</a>` : '';
      const asideHtml = it.aside ? `<details class="tcard-more"><summary>延伸賞析與背景故事</summary><p>${esc(it.aside).replace(/\n/g, '<br>')}</p></details>` : '';

      const metaParts = [it.when ? `<span class="tcard-time">${esc(it.when)}</span>` : '', whoChip, optChip].filter(Boolean).join('');
      return `<article class="tcard${it.tentative ? ' opt' : ''}">
        ${metaParts ? `<div class="tcard-meta">${metaParts}</div>` : ''}
        <div class="tcard-title">${esc(it.text)}</div>
        ${it.note ? `<div class="tcard-note">${esc(it.note)}</div>` : ''}
        ${asideHtml}
        ${(customHref || mapBtns || cardBtn) ? `<div class="tcard-actions">${customHref}${mapBtns}${cardBtn}</div>` : ''}
      </article>`;
    }).join('');

    // 當日城市卡與該城延伸入口
    const u = C.unlock[iso];
    const cityId = u ? u[0] : 'barcelona';
    const cityObj = CITY[cityId];
    const dayCityCard = cityObj ? cityObj.cityCards.find((c) => cardDate(c) === iso) : null;
    const portObj = (typeof PORTS !== 'undefined') ? PORTS.find((p) => p.date === iso) : null;
    const unlockedCard = dayCityCard && isUnlocked(dayCityCard);

    const extHtml = `<div class="card" style="margin-top:14px">
      <div class="kicker" style="margin-top:0">TODAY'S CULTURE · 今日景點與閱讀</div>
      <div class="stack" style="margin-top:8px">
        ${dayCityCard ? (unlockedCard
          ? `<a class="btn block" href="#/card/${dayCityCard.id}">🎴 打開今日城市卡：${esc(dayCityCard.title)}</a>`
          : `<div class="sub">🔒 今日城市卡「${esc(dayCityCard.title.split('：')[0])}」將於 ${esc(fmtDate(iso))} 早上解鎖（可到右上角 👤「我的」開啟「預覽全部」提前試玩）</div>`) : ''}
        ${(() => { const fc = foodCityForDate(iso); const fm = FOOD_CITIES.find((c) => c.id === fc); return fm ? `<a class="btn ghost block" href="#/food-guide/${fc}">🍽️ ${esc(fm.label)}美食甜點＆伴手禮指南（台灣人口味）</a>` : ''; })()}
        ${iso === '2026-12-27' ? `<a class="btn ghost block" href="#/alhambra">🕌 阿爾罕布拉宮・11 站深度語音導覽館</a>` : ''}
        <div class="row">
          ${portObj ? `<a class="btn small ghost" href="#/port/${portObj.key}">🗺️ ${esc(portObj.name)}下船路線與書架</a>` : (cityObj ? `<a class="btn small ghost" href="#/city/${cityObj.id}">🏙️ ${esc(cityObj.name)}全部景點卡與書架</a>` : '')}
          <a class="btn small ghost" href="#/pokedex/date?day=${iso}">🏆 今日可蒐集圖鑑＆旗幟</a>
        </div>
      </div>
    </div>`;

    // 倒數提示（僅在出發前顯示）
    const countdownBanner = tNow < TRIP_START
      ? `<div class="card" style="padding:10px 14px;display:flex;justify-content:space-between;align-items:center;gap:8px;border-left:4px solid var(--ochre)">
          <span>✈️ 距離 12/9 出發還有 <b>${Math.ceil((new Date(TRIP_START) - new Date(tNow)) / 86400000)}</b> 天</span>
          <a class="btn small ghost" href="#/pack">🧳 行前清單</a>
        </div>` : '';

    // 12/12 登船日顯示雙海報（巴塞隆納 + 地中海郵輪）
    const posterHtml = iso === '2026-12-12'
      ? `<div class="dual-posters">${posterImg('barcelona')}${posterImg('ship')}</div>`
      : posterImg(pk);

    // 當日對應機場介紹卡片（12/08 & 12/10 桃機+杜拜、12/09 & 12/11 巴塞隆納、12/19 巴塞+杜拜、12/20 桃機、1/06 馬德里+杜拜+桃機）
    const dayAirports = (DAY_AIRPORTS[iso] || []).map((da) => {
      const a = (typeof AIRPORTS_DATA !== 'undefined') ? AIRPORTS_DATA.find((x) => x.id === da.id) : null;
      if (!a) return '';
      return `<a class="card pcompare-banner" href="#/airports/${a.id}" style="margin:0 0 10px">
        <div class="pcompare-icon">${a.flag}</div>
        <div class="pcompare-text">
          <div class="row" style="gap:6px"><span class="chip plan" style="font-size:11px;padding:1px 7px">✈️ ${esc(da.who)}</span><span class="chip" style="font-size:11px;padding:1px 7px">${esc(a.code)}</span></div>
          <b>${esc(a.name)}</b>
          <span>${esc(a.theme)} — ${esc(da.note)} →</span>
        </div>
      </a>`;
    }).join('');
    const airportBlock = dayAirports ? `<h2 style="margin-top:16px">✈️ 當日機場介紹與通關手帳</h2>${dayAirports}` : '';

    mainBody = `${countdownBanner}
      ${posterHtml}
      <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-top:10px">
        <h1 style="margin:0">${esc(dayName(iso))} · ${esc(shortCityForDate(iso))}</h1>
      </div>
      <div class="hub-summary">
        <div class="hub-box">
          <div style="display:flex;justify-content:space-between;align-items:center"><span class="hub-k">🚆 今日交通</span><a href="#/transport" style="font-size:12px">交通總表 →</a></div>
          ${trHtml}
        </div>
        <div class="hub-box stay">
          <div style="display:flex;justify-content:space-between;align-items:center"><span class="hub-k">🏠 今晚住宿</span><a href="#/utility" style="font-size:12px">確認單 →</a></div>
          <div class="hub-v">${esc(stay.name)}</div>
          <div class="hub-s">${esc(stay.inout || stay.addr || '')}</div>
          <div class="row" style="margin-top:4px">
            ${stay.q ? `<a class="btn small ghost" style="min-height:30px;font-size:12px;padding:0 8px" href="${esc(mapUrl(stay.q))}" target="_blank" rel="noopener">📍 地址地圖</a>` : ''}
            ${stay.tel ? `<a class="btn small ghost" style="min-height:30px;font-size:12px;padding:0 8px" href="tel:${esc(stay.tel.replace(/\s/g, ''))}">📞 電話</a>` : ''}
          </div>
        </div>
      </div>
      ${airportBlock}
      <h2 style="margin-top:16px">當日時間軸（共 ${items.length} 項）</h2>
      <div class="tlist">${timelineHtml || '<div class="card"><p class="sub" style="margin:0">這天自由安排。</p></div>'}</div>
      ${extHtml}`;
  }

  view(`<div class="day-controls">
      <div class="kicker" style="margin:0">DAY HUB · 行程總覽</div>
      <div class="row" style="gap:6px">
        <button type="button" class="btn small ghost" id="v3-jump-today">跳到今天</button>
        <button type="button" class="btn small${dayHubOverview ? '' : ' ghost'}" id="v3-toggle-ov">${dayHubOverview ? '📅 回單日詳情' : '📋 30天精簡總表'}</button>
      </div>
    </div>
    <div class="phase-pills">${phaseBtns}</div>
    <div class="day-strip" id="v3-day-strip">${stripHtml}</div>
    ${mainBody}`);

  // 捲動目前日期到橫條中央
  const activePill = $('#v3-day-strip .day-pill.on');
  if (activePill) activePill.scrollIntoView({ behavior: 'auto', inline: 'center', block: 'nearest' });

  $$('[data-phase]').forEach((b) => b.onclick = () => {
    dayHubPhase = b.dataset.phase;
    const ph = PHASES.find((p) => p.id === dayHubPhase) || PHASES[0];
    const nextDay = (iso >= ph.from && iso <= ph.to) ? iso : ph.from;
    renderDayHub(nextDay);
  });
  $$('[data-day]').forEach((b) => b.onclick = () => {
    dayHubOverview = false;
    location.hash = '#/day/' + b.dataset.day;
  });
  $$('[data-ov-day]').forEach((b) => b.onclick = () => {
    dayHubOverview = false;
    location.hash = '#/day/' + b.dataset.ovDay;
  });
  $('#v3-toggle-ov').onclick = () => { dayHubOverview = !dayHubOverview; renderDayHub(iso); };
  $('#v3-jump-today').onclick = () => {
    dayHubPhase = 'all';
    dayHubOverview = false;
    const t = today();
    const target = (t >= TRIP_START && t <= TRIP_END) ? t : TRIP_START;
    location.hash = '#/day/' + target;
  };
  return 'trip';
}

/* ---------- 6. 「探索」分頁（#/explore：海報牆、黑膠電台、畢卡索館、書架、龐貝、機場） ---------- */
route('/explore', () => {
  const tiles = C.cities.map((c) => {
    const m = CITY_META[c.id] || TRIP_META;
    const pk = CITY_POSTER[c.id];
    const art = pk ? `<img class="psvg" src="${POSTER_IMG[pk][0]}" alt="" decoding="async">` : posterSVG(c.id);
    return `<a class="city-tile" href="#/city/${c.id}">${art}<div class="tbody">
      <div class="tmeta"><span>S / ${m.no}</span><span>${esc(m.en)}</span></div><b>${esc(c.name)}</b>
      <span>海報・書架・城市卡 ${c.cityCards.length}・景點 ${c.spots.length}</span></div></a>`;
  }).join('');

  const radioOrder = [
    ['barcelona', '巴塞隆納 & 全西班牙'], ['ship', '地中海郵輪'], ['marseille', '馬賽'],
    ['genoa', '熱那亞'], ['pompeii', '拿坡里與龐貝'], ['palermo', '巴勒摩'], ['tunis', '突尼斯'],
    ['sevilla', '塞維亞與龍達'], ['guadix', '瓜迪斯'], ['alhambra', '格拉那達'], ['madrid', '馬德里與托雷多']
  ];
  const radioHtml = radioOrder.filter(([k]) => PODCASTS[k]).map(([k, label]) => {
    const trs = PODCASTS[k].tracks;
    return `<details class="radio-city"><summary style="cursor:pointer;font-weight:800;display:flex;justify-content:space-between;align-items:center">
      <span>💿 ${esc(label)}</span><span class="chip">${trs.length} 集</span></summary>
      <div class="radio-tracks" style="margin-top:8px">${trs.map((tr, idx) => `<button type="button" class="radio-tr" data-radio-play="${esc(k)}:${idx}">
        <span>▶</span><span style="flex:1;font-weight:700;font-size:14px">${esc(tr.title)}</span>${tr.tag ? `<span class="chip" style="font-size:11px">${esc(tr.tag)}</span>` : ''}
      </button>`).join('')}</div></details>`;
  }).join('');

  view(`<div class="kicker">EXPLORE · 文化與聲音特刊</div><h1>探索西班牙與地中海</h1>
    <p class="sub">復古城市海報、黑膠導覽電台、畢卡索雙軌展廳與行前文學書架都在這裡。</p>
    <a class="card pcompare-banner" href="#/picasso" style="border-color:#1E4D7B">
      <div class="pcompare-icon">🎨</div>
      <div class="pcompare-text"><b>畢卡索博物館・立體派雙軌導覽館（12/10 16:00）</b><span>Room 1–16 逐間收聽 7 支展間故事＋15 首呼應人生配樂</span></div>
    </a>
    <a class="card pcompare-banner" href="#/alhambra" style="border-color:#8E3524">
      <div class="pcompare-icon">🕌</div>
      <div class="pcompare-text"><b>阿爾罕布拉宮・11 站深度語音導覽館（12/27 14:30）</b><span>依紅堡動線收聽 11 站語音（含第 10 站過渡散步導覽）</span></div>
    </a>
    <a class="card pcompare-banner" href="#/food-guide/barcelona" style="border-color:var(--ochre)">
      <div class="pcompare-icon">🍽️</div>
      <div class="pcompare-text"><b>全旅程美食甜點＆伴手禮指南（台灣人口味嚴選 ${FOOD_GUIDE_ALL.length} 筆）</b><span>巴塞隆納、郵輪五港、塞維亞、格拉那達、哥多華、馬德里必點菜色＆導航</span></div>
    </a>
    <a class="card pcompare-banner" href="#/pompeii-compare">
      <div class="pcompare-icon">🌋</div>
      <div class="pcompare-text"><b>龐貝古城今昔對比拉軸＆AR 實景遮罩</b><span>西元 79 年繁華復原 vs 今日考古現場（支援離線）</span></div>
    </a>
    <div class="util-grid">
      <a class="util-tile" href="#/shelf"><span class="ut-i">📚</span><b>我的文學與電影書架</b><span>各城推薦書單、經典段落與片單</span></a>
      <a class="util-tile" href="#/airports"><span class="ut-i">✈️</span><b>四大國際機場手帳</b><span>桃園、杜拜、巴塞、馬德里建築與 EES</span></a>
    </div>
    <h2>城市海報畫廊</h2>
    <div class="grid2">${tiles}</div>
    <h2>🎧 黑膠導覽電台（全系列 Podcast）</h2>
    <p class="sub">點城市展開即可直接收聽，切頁面也會在底部持續播放（支援 ×1–×2 倍速）。</p>
    <div class="radio-grid">${radioHtml}</div>`);

  $$('[data-radio-play]').forEach((b) => b.onclick = () => {
    const [k, i] = b.dataset.radioPlay.split(':');
    playTrack(k, Number(i));
  });
  return 'explore';
});

/* ---------- 7. 「實用」分頁（#/utility：交通、住宿確認單、記帳、行前、西文/海關、旅遊書） ---------- */
route('/utility', () => {
  const stays = STAYS.map((x) => `<details class="stay"><summary><span class="stay-date">${esc(x.label)}</span><span class="stay-name">${esc(x.name)}</span></summary>
    <div class="stay-body">
      <div class="stay-row"><span>地址</span><b>${esc(x.addr || x.name)}</b></div>
      ${x.inout ? `<div class="stay-row"><span>時間</span><b>${esc(x.inout)}</b></div>` : ''}
      ${x.room ? `<div class="stay-row"><span>房型</span><b>${esc(x.room)}</b></div>` : ''}
      ${x.tel ? `<div class="stay-row"><span>電話</span><b><a href="tel:${esc(x.tel.replace(/\s/g, ''))}">${esc(x.tel)}</a></b></div>` : ''}
      ${x.rules && x.rules.length ? `<ul class="stay-rules">${x.rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>` : ''}
      <div class="row" style="margin-top:10px"><a class="btn small ghost" href="${esc(mapUrl(x.q))}" target="_blank" rel="noopener">📍 地圖</a>
      ${x.tel ? `<a class="btn small ghost" href="tel:${esc(x.tel.replace(/\s/g, ''))}">📞 打電話</a>` : ''}</div>
    </div></details>`).join('');

  view(`<div class="kicker">UTILITY · 旅途工具箱</div><h1>實用工具與住宿</h1>
    <p class="sub">所有車票、住宿、記帳、海關文件與旅遊書素材集中在一頁，3 秒找到。</p>
    <div class="util-grid">
      <a class="util-tile" href="#/transport"><span class="ut-i">🚕</span><b>交通總表</b><span>高鐵車次、已訂／還沒訂清單</span></a>
      <a class="util-tile" href="#/lotto"><span class="ut-i">🎄</span><b>大胖子抽獎</b><span>20 分買一組號碼，開獎換積分</span></a>
      <a class="util-tile" href="#/steps"><span class="ut-i">👣</span><b>步數統計</b><span>每天誰走了幾步，可以補登</span></a>
      <a class="util-tile" href="#/diary"><span class="ut-i">📖</span><b>我們的日記本</b><span>每個景點做日記頁</span></a>
      <a class="util-tile" href="#/stays"><span class="ut-i">🏨</span><b>住宿專頁</b><span>隨時上傳住宿照片與評價</span></a>
      <a class="util-tile" href="#/money"><span class="ut-i">💰</span><b>記帳與分帳</b><span>兩家結算、雲端即時同步</span></a>
      <a class="util-tile" href="#/pack"><span class="ut-i">🧳</span><b>行前檢查清單</b><span>行李分級與郵輪線上報到</span></a>
      <a class="util-tile" href="#/travelbook"><span class="ut-i">📖</span><b>旅遊書素材匯出</b><span>查看景點評星與一鍵下載草稿</span></a>
      <a class="util-tile" href="itinerario.html" target="_blank"><span class="ut-i">🇪🇸</span><b>西文 30 天行程頁</b><span>純西文，給當地司機與導遊看</span></a>
      <a class="util-tile" href="customs.html" target="_blank"><span class="ut-i">🛂</span><b>海關英西文行程表</b><span>入境移民官查驗與列印 PDF</span></a>
      <a class="util-tile" href="#/portroute/pompeii"><span class="ut-i">🏛️</span><b>龐貝下船路線</b><span>西進東出 7 站與車程指南</span></a>
      <a class="util-tile" href="#/portroute/palermo"><span class="ut-i">🗺️</span><b>巴勒摩下船路線</b><span>老城步行與蒙雷阿萊方案</span></a>
    </div>
    <div class="row" style="margin-bottom:14px">
      <a class="btn small ghost" href="#/cruise">🚢 郵輪靠港投票</a>
      <a class="btn small ghost" href="#/help">❓ 玩法說明</a>
      <a class="btn small ghost" href="#/me">⚙️ 帳號與家庭雲端設定</a>
    </div>
    <h2>住宿清單與訂房確認單</h2>
    <div class="stays">${stays}</div>
    <div class="card docs-card" style="margin-top:12px"><b>訂房確認單（離線可開）</b>
      <p class="sub" style="margin:4px 0 8px">確認單放在家庭雲端，打開一次後會存在手機裡。</p>
      <div id="docs">${docsCachedHtml()}</div>
      <button class="btn small" type="button" id="docs-load">讀取確認單</button>
    </div>`);
  bindDocs();
  return 'utility';
});

/* ---------- 8. 「遊戲」分頁精簡（#/tools：純玩樂，移除大雜燴工具） ---------- */
replaceRoute('/tools', () => {
  const curSteps = typeof stepsTotal === 'function' ? stepsTotal() : S.familySteps;
  const pct = Math.min(100, Math.round((curSteps / 300000) * 100));
  view(`<div class="kicker">GAMES · 家族小遊戲</div><h1>遊戲間</h1>
    <p class="sub">蒐集圖鑑、旗幟打卡、刮刮樂和現場小遊戲都在這裡！分數都會記在你的名下。</p>
    <div class="milestone-card" style="margin-bottom:14px">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <b>🏆 大家的 30 萬步大挑戰</b><span class="chip good">${pct}%</span>
      </div>
      <div class="progress-outer"><div class="progress-inner" style="width:${pct}%"></div></div>
      <div class="progress-labels"><span>0</span><span>10萬 (吉拿棒)</span><span>20萬 (火腿盤)</span><span>30萬 步 🏆</span></div>
      <div style="margin-top:10px;display:flex;justify-content:space-between;align-items:center">
        <span class="sub">大家累計：<b>${curSteps.toLocaleString()}</b> 步${(() => { const l = LS.get('steps_log', []).slice(-1)[0]; return l ? '<br>最近：' + esc(l.who) + ' ' + l.n.toLocaleString() + ' 步（' + esc(l.src) + '）' : ''; })()}</span>
        <span style="display:flex;flex-direction:column;gap:6px;align-items:flex-end"><button class="btn small ghost" id="btn-quick-steps" type="button">+ 登記今日步數</button><a class="btn small ghost" href="#/steps">看每天統計</a></span>
      </div>
    </div>
    <div class="list">
      <a class="item" href="#/pokedex/date"><div class="t"><b>🏆 蒐集圖鑑＆城市旗幟（按日期追蹤）</b><span>西班牙大圖鑑・世界遺產・郵輪圖鑑・30 面城市旗幟全部合在一起！</span></div>${CHEV}</a>
      <a class="item" href="#/tapa"><div class="t"><b>🍢 今日美味 Tapa 刮刮樂</b><span>每天刮開一道美味好運小事（最適合大家一起玩）</span></div>${CHEV}</a>
      <a class="item" href="#/tool/wheel"><div class="t"><b>🎡 命運之輪</b><span>轉一次，轉到什麼就做什麼</span></div>${CHEV}</a>
      <a class="item" href="#/tool/price"><div class="t"><b>🏷️ 物價猜猜猜</b><span>手機輪流傳，每人偷偷輸入猜價</span></div>${CHEV}</a>
      <a class="item" href="#/tool/steps"><div class="t"><b>👟 步數猜猜猜</b><span>進景點前猜，出來對答案</span></div>${CHEV}</a>
      <a class="item" href="#/tool/secret"><div class="t"><b>🤫 神秘小挑戰</b><span>填一個喜歡的數字，領取小小挑戰</span></div>${CHEV}</a>
      <a class="item" href="#/tool/give"><div class="t"><b>⭐ 給分工具</b><span>連連看、小小觀察家、當一次雕像的勝利者加分</span></div>${CHEV}</a>
    </div>`);
  $('#btn-quick-steps').onclick = () => openStepsDialog();
  return 'tools';
});

/* ---------- 9. 合併「城市旗幟」與「蒐集圖鑑」，並「按日期排列」追蹤 ---------- */
const FLAG_DATE_MAP = {
  1: '2026-12-09', 2: '2026-12-11', 3: '2026-12-09', 4: '2026-12-12', 5: '2026-12-10',
  6: '2026-12-21', 7: '2026-12-22', 8: '2026-12-13', 9: '2026-12-14', 10: '2026-12-15',
  11: '2026-12-16', 12: '2026-12-17', 13: '2026-12-18', 14: '2026-12-21', 15: '2026-12-10',
  16: '2026-12-22', 17: '2026-12-23', 18: '2026-12-23', 19: '2026-12-24', 20: '2026-12-26',
  21: '2026-12-27', 22: '2026-12-27', 23: '2026-12-29', 24: '2026-12-29', 25: '2026-12-31',
  26: '2027-01-02', 27: '2027-01-01', 28: '2027-01-03', 29: '2027-01-05', 30: '2027-01-05'
};
const UNESCO_DATE_MAP = {
  u01: '2026-12-10', u02: '2026-12-19', u03: '2026-12-13', u04: '2026-12-14', u05: '2026-12-15',
  u06: '2026-12-15', u07: '2026-12-16', u08: '2026-12-17', u09: '2026-12-17', u10: '2026-12-23',
  u11: '2026-12-27', u12: '2026-12-29', u13: '2026-12-30', u14: '2027-01-04', u15: '2027-01-05',
  u16: '2027-01-03', u17: '2027-01-01'
};
const POKE_DATE_MAP = {
  3: '2026-12-10', 4: '2026-12-09', 5: '2026-12-09', 8: '2026-12-12', 9: '2027-01-01',
  10: '2027-01-01', 11: '2027-01-03', 14: '2026-12-22', 15: '2026-12-25', 16: '2026-12-23',
  17: '2026-12-23', 18: '2026-12-26', 19: '2026-12-27', 20: '2026-12-29', 21: '2026-12-31',
  22: '2027-01-06', 23: '2027-01-05', 24: '2026-12-31', 25: '2027-01-02', 27: '2026-12-31',
  29: '2026-12-18'
};
const PORT_DATE_TO_ISO = { '12/12': '2026-12-12', '12/13': '2026-12-13', '12/14': '2026-12-14', '12/15': '2026-12-15', '12/16': '2026-12-16', '12/17': '2026-12-17' };

function v3DexTabsHeader(activeTab) {
  return `<div class="dex-main-tabs">
    <a class="${activeTab === 'date' ? 'on' : ''}" href="#/pokedex/date">📅 按日期追蹤</a>
    <a class="${activeTab === 'spain' ? 'on' : ''}" href="#/pokedex/spain">🇪🇸 西班牙</a>
    <a class="${activeTab === 'unesco' ? 'on' : ''}" href="#/pokedex/unesco">🏛️ 世界遺產</a>
    <a class="${activeTab === 'cruise' ? 'on' : ''}" href="#/pokedex/cruise">🚢 郵輪</a>
    <a class="${activeTab === 'flags' ? 'on' : ''}" href="#/pokedex/flags">🚩 城市旗幟</a>
  </div>`;
}

async function renderDexByDate() {
  const qDay = (location.hash.match(/day=(\d{4}-\d{2}-\d{2})/) || [])[1] || '';
  const groups = {};
  const add = (dateKey, entry) => { (groups[dateKey] = groups[dateKey] || []).push(entry); };
  const safeGet = (k) => DB.pokeGet(k).catch(() => null);

  const [flagBlobs, unescoBlobs, pokeBlobs, portBlobs] = await Promise.all([
    Promise.all(FLAGS_LIST.map((f) => safeGet('flag:' + f.id))),
    Promise.all(UNESCO_ITEMS.map((u) => safeGet('unesco:' + u.id))),
    Promise.all(POKEDEX_ITEMS.map((p) => safeGet('poke:' + p.id))),
    (typeof CRUISE_DEX !== 'undefined' && CRUISE_DEX.port) ? Promise.all(CRUISE_DEX.port.map((c) => safeGet('cdex:' + c.id))) : Promise.resolve([])
  ]);

  FLAGS_LIST.forEach((f, i) => {
    add(FLAG_DATE_MAP[f.id] || 'any', {
      type: 'flag', key: 'flag:' + f.id, id: f.id, done: !!flagBlobs[i], pts: 20,
      badge: f.kind === 'flag' ? '🚩 旗幟' : '🔣 符碼',
      icoHtml: `<div style="width:38px;height:26px;border-radius:3px;overflow:hidden">${getFlagSvg(f.id)}</div>`,
      title: f.title, sub: f.city + '・點我看完整由來與尋找攻略',
      detail: {
        hero: `<div style="width:120px;height:80px;border-radius:6px;overflow:hidden;border:1px solid var(--line)">${getFlagSvg(f.id)}</div>`,
        city: f.city,
        sections: [
          ['📜 由來與象徵', f.origin],
          ['🧭 去哪裡找', f.spotGuide],
          ['💡 趣味冷知識', f.trivia]
        ]
      }
    });
  });
  UNESCO_ITEMS.forEach((u, i) => {
    add(UNESCO_DATE_MAP[u.id] || 'any', {
      type: 'unesco', key: 'unesco:' + u.id, id: u.id, done: !!unescoBlobs[i], pts: 20,
      badge: '🏛️ 遺產', icoHtml: u.icon, title: u.name, sub: u.city + '・點我看遺產介紹與打卡重點',
      detail: {
        hero: `<div style="font-size:44px;line-height:1">${u.icon}</div>`,
        city: u.city + ' · UNESCO ' + u.year,
        sections: [
          ['🏛️ 英文名稱', u.en],
          ['📖 遺產簡介', u.desc],
          ['📸 現場打卡重點', u.spot]
        ]
      }
    });
  });
  POKEDEX_ITEMS.forEach((p, i) => {
    add(POKE_DATE_MAP[p.id] || 'any', {
      type: 'poke', key: 'poke:' + p.id, id: p.id, done: !!pokeBlobs[i], pts: 20,
      badge: '🇪🇸 圖鑑', icoHtml: p.icon, title: p.name, sub: p.desc,
      detail: {
        hero: `<div style="font-size:44px;line-height:1">${p.icon}</div>`,
        city: '西班牙旅行大圖鑑',
        sections: [['📸 怎麼蒐集', p.desc]]
      }
    });
  });
  if (typeof CRUISE_DEX !== 'undefined' && CRUISE_DEX.port) {
    CRUISE_DEX.port.forEach((c, i) => {
      const dk = PORT_DATE_TO_ISO[c.date] || '2026-12-18';
      add(dk, {
        type: 'cdex', key: 'cdex:' + c.id, id: c.id, done: !!portBlobs[i], pts: 20,
        badge: '🚢 港口', icoHtml: c.icon, title: c.name, sub: (c.port || '') + '・點我看詳細介紹',
        detail: {
          hero: `<div style="font-size:44px;line-height:1">${c.icon}</div>`,
          city: (c.port || '郵輪港口') + (c.date ? ' · ' + c.date : ''),
          sections: [
            ['📖 特色介紹', c.desc || ''],
            c.where ? ['📍 在哪裡看', c.where] : null,
            c.season ? ['🎄 季節／限定資訊', c.season] : null
          ].filter(Boolean)
        }
      });
    });
  }

  const orderedKeys = allTripDates().filter((d) => groups[d] && groups[d].length);
  if (groups.any && groups.any.length) orderedKeys.push('any');

  let totalAll = 0, totalDone = 0;
  const flatItems = [];
  orderedKeys.forEach((k) => groups[k].forEach((x) => { x._idx = flatItems.length; flatItems.push(x); totalAll++; if (x.done) totalDone++; }));

  const tNow = today();
  const openKey = qDay || (orderedKeys.includes(tNow) ? tNow : orderedKeys[0]);

  const sectionsHtml = orderedKeys.map((k) => {
    const list = groups[k];
    const doneN = list.filter((x) => x.done).length;
    const label = k === 'any' ? '🌟 整趟旅途隨時可蒐集（美食、街景與大合照）' : `${dayName(k)}・${shortCityForDate(k)}`;
    const rows = list.map((it) => `<div class="dex-mini-item${it.done ? ' done' : ''}">
      <button type="button" class="dex-mini-open" data-dex-detail="${it._idx}">
        <div class="dex-mini-ico">${it.icoHtml}</div>
        <div class="dex-mini-txt">
          <b><span class="chip" style="font-size:10.5px;padding:1px 6px;margin-right:4px">${it.badge}</span>${esc(it.title)}</b>
          <span>${esc(it.sub)}</span>
          <span class="dex-mini-more">點我看詳細故事 ▸</span>
        </div>
      </button>
      <label class="btn small${it.done ? ' ghost' : ''}" style="cursor:pointer;white-space:nowrap">
        ${it.done ? '✓ 已收' : '📷 打卡'}
        <input type="file" accept="image/*" class="v3-dex-file" data-dtype="${it.type}" data-did="${esc(String(it.id))}" data-dtitle="${esc(it.title)}" hidden>
      </label>
    </div>`).join('');
    return `<details class="dex-day-group" id="dexd-${k}"${k === openKey ? ' open' : ''}>
      <summary class="dex-day-head">
        <span class="dex-day-title">${esc(label)}</span>
        <span class="chip ${doneN === list.length ? 'good' : ''}">${doneN} / ${list.length}</span>
      </summary>
      <div class="dex-mini-list">${rows}</div>
    </details>`;
  }).join('');

  view(`${back('#/tools', '遊戲間')}<h1>🏆 蒐集圖鑑＆城市旗幟</h1>
    <p class="sub">按旅行日期排列每日可蒐集的旗幟、世界遺產、圖鑑與港口特色。<b>點任一項目都能打開完整故事與尋找攻略！</b></p>
    ${v3DexTabsHeader('date')}
    <div class="card" style="display:flex;justify-content:space-around;text-align:center;padding:12px;margin-bottom:14px">
      <div><div class="sub">總進度（含旗幟）</div><div style="font-size:22px;font-weight:900;color:var(--good)">✨ ${totalDone} / ${totalAll}</div></div>
      <div style="border-left:1px solid var(--line)"></div>
      <div><div class="sub">船上設施＆禮遇</div><a class="btn small ghost" style="margin-top:4px" href="#/pokedex/cruise">🚢 看郵輪船上圖鑑</a></div>
    </div>
    ${sectionsHtml}`);

  $$('[data-dex-detail]').forEach((btn) => btn.onclick = () => {
    const it = flatItems[Number(btn.dataset.dexDetail)];
    if (it) openDexDetailModal(it);
  });

  $$('.v3-dex-file').forEach((inp) => {
    inp.onchange = async () => {
      const f = inp.files && inp.files[0];
      if (!f) return;
      const tp = inp.dataset.dtype, id = inp.dataset.did, title = inp.dataset.dtitle;
      const small = await shrinkPhoto(f);
      const key = (tp === 'flag' ? 'flag:' : tp === 'unesco' ? 'unesco:' : tp === 'cdex' ? 'cdex:' : 'poke:') + id;
      await DB.pokePut(key, small);
      award({ key: tp + '|' + id, points: 20, label: '圖鑑打卡：' + title });
      toast('🎉 成功收錄：' + title + '！+20 分');
      const y = window.scrollY;
      await renderDexByDate();
      window.scrollTo(0, y);
    };
  });
  if (qDay) {
    const el = document.getElementById('dexd-' + qDay);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  return 'tools';
}

/* 點擊圖鑑／旗幟項目開啟完整詳細故事彈窗 */
function openDexDetailModal(it) {
  let m = document.getElementById('v3-dex-modal');
  if (m) m.remove();
  m = document.createElement('div');
  m.id = 'v3-dex-modal';
  m.className = 'v3-modal';
  const d = it.detail || { hero: it.icoHtml, city: '', sections: [] };
  const secs = (d.sections || []).map(([k, v]) => `<div class="dex-detail-sec"><b>${esc(k)}</b><p style="margin:4px 0 0">${esc(v)}</p></div>`).join('');
  m.innerHTML = `<div class="v3-modal-box">
    <div class="v3-search-head" style="justify-content:space-between">
      <span class="chip">${it.badge}</span>
      <button type="button" class="btn small ghost" data-close>關閉</button>
    </div>
    <div class="dex-detail-box">
      <div class="row" style="gap:14px">${d.hero}<div><h3>${esc(it.title)}</h3><span class="sub">📍 ${esc(d.city)}</span></div></div>
      ${secs}
      <div class="row" style="margin-top:4px;justify-content:space-between">
        <span class="sub">${it.done ? '✅ 已拍下照片收錄' : '現場找到就拍下來點亮！'}</span>
        <label class="btn small" style="cursor:pointer">${it.done ? '🔄 更換照片' : '📷 立即拍照打卡 (+20分)'}
          <input type="file" accept="image/*" id="dex-modal-file" hidden>
        </label>
      </div>
    </div>
  </div>`;
  m.onclick = (e) => { if (e.target === m || e.target.closest('[data-close]')) m.remove(); };
  document.body.appendChild(m);
  $('#dex-modal-file', m).onchange = async (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    await DB.pokePut(it.key, await shrinkPhoto(f));
    award({ key: it.type + '|' + it.id, points: it.pts || 20, label: '圖鑑打卡：' + it.title });
    toast('🎉 成功收錄：' + it.title + '！+20 分');
    m.remove();
    const y = window.scrollY; await renderDexByDate(); window.scrollTo(0, y);
  };
}

/* 合併城市旗幟到圖鑑頁的分頁（保留原有打卡功能與故事，支援 ?focus=id 自動展開） */
async function renderDexFlagsTab() {
  const focusId = Number((location.hash.match(/focus=(\d+)/) || [])[1] || 0);
  const streak = getStreak();
  let captured = 0;
  const cards = await Promise.all(FLAGS_LIST.map(async (f) => {
    const blob = await DB.pokeGet('flag:' + f.id).catch(() => null);
    if (blob) captured++;
    const thumb = blob ? `<img class="poke-thumb" style="margin-top:8px" src="${URL.createObjectURL(blob)}" alt="${esc(f.title)}">` : '';
    const dIso = FLAG_DATE_MAP[f.id];
    const isFocus = focusId === f.id;
    return `<div class="card${blob ? ' unlocked' : ''}" id="flag-card-${f.id}" style="${isFocus ? 'border:2px solid var(--ochre)' : blob ? 'border-color:var(--good)' : ''}">
      <div style="display:flex;gap:12px;align-items:center">
        <div style="width:68px;height:46px;flex:0 0 68px;border-radius:4px;overflow:hidden;border:1px solid var(--line)">${getFlagSvg(f.id)}</div>
        <div style="flex:1;min-width:0">
          <div class="row" style="gap:6px">
            <span class="chip" style="font-size:11px">${f.kind === 'flag' ? '🚩 真實旗幟' : '🔣 城市符碼'}</span>
            ${dIso ? `<a class="chip" style="font-size:11px;text-decoration:none" href="#/day/${dIso}">📅 ${fmtDate(dIso)}</a>` : ''}
          </div>
          <b style="display:block;margin-top:3px;font-size:15.5px">${esc(f.title)}</b>
          <span class="sub" style="font-size:12.5px">📍 ${esc(f.city)}</span>
        </div>
      </div>
      <details class="tcard-more" style="margin-top:8px"${isFocus ? ' open' : ''}><summary>由來、去哪找＆冷知識</summary>
        <p><b>由來：</b>${esc(f.origin)}</p>
        <p><b>去哪裡找：</b>${esc(f.spotGuide)}</p>
        <p><b>冷知識：</b>${esc(f.trivia)}</p>
      </details>
      ${thumb}
      <div style="margin-top:10px;display:flex;justify-content:space-between;align-items:center">
        <span class="sub" style="font-size:12.5px">${blob ? '✅ 已拍到收錄' : '看到就拍下來點亮！'}</span>
        <label class="btn small${blob ? ' ghost' : ''}" style="cursor:pointer">${blob ? '換照片' : '📷 打卡收錄 (+20分)'}
          <input type="file" accept="image/*" class="v3-flag-in" data-fid="${f.id}" hidden>
        </label>
      </div>
    </div>`;
  }));

  view(`${back('#/tools', '遊戲間')}<h1>🏆 蒐集圖鑑＆城市旗幟</h1>
    <p class="sub">🔥 連續登入第 <b>${streak}</b> 天・已拍下 <b>${captured} / ${FLAGS_LIST.length}</b> 面旗幟與符碼（點開每面旗幟可讀完整由來與冷知識）。</p>
    ${v3DexTabsHeader('flags')}
    ${cards.join('')}`);

  if (focusId) {
    const el = document.getElementById('flag-card-' + focusId);
    if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
  }

  $$('.v3-flag-in').forEach((inp) => {
    inp.onchange = async () => {
      const f = inp.files && inp.files[0];
      if (!f) return;
      const id = Number(inp.dataset.fid);
      const item = FLAGS_LIST.find((x) => x.id === id);
      await DB.pokePut('flag:' + id, await shrinkPhoto(f));
      award({ key: 'flag|' + id, points: 20, label: '城市旗幟：' + item.title });
      toast('🚩 成功收錄：' + item.title + '！+20 分');
      const y = window.scrollY;
      await renderDexFlagsTab();
      window.scrollTo(0, y);
    };
  });
  return 'tools';
}

/* 包裝既有 renderUnifiedDex，讓 spain/unesco/cruise 頂部都顯示統一 5 分頁（含按日期＋旗幟） */
const _origRenderUnifiedDex = renderUnifiedDex;
const _origRenderCruiseDex = renderCruiseDex;
function patchDexHeader(activeTab) {
  const el = document.querySelector('.dex-main-tabs');
  if (el) el.outerHTML = v3DexTabsHeader(activeTab);
}

/* ---------- 10. 全站即時搜尋視窗 ---------- */
function ensureSearchModal() {
  let m = document.getElementById('v3-search-modal');
  if (m) return m;
  m = document.createElement('div');
  m.id = 'v3-search-modal';
  m.className = 'v3-modal';
  m.hidden = true;
  m.innerHTML = `<div class="v3-modal-box">
    <div class="v3-search-head">
      <input type="search" id="v3-q" placeholder="輸入關鍵字（例如：畢卡索、龍達、高鐵、民宿、龐貝、07:50）">
      <button type="button" class="btn small ghost" id="v3-q-close">關閉</button>
    </div>
    <div class="v3-search-body" id="v3-q-res"></div>
  </div>`;
  document.body.appendChild(m);
  m.onclick = (e) => { if (e.target === m) m.hidden = true; };
  $('#v3-q-close', m).onclick = () => { m.hidden = true; };
  $('#v3-q', m).oninput = (e) => paintSearchResults(e.target.value);
  return m;
}

function openV3Search() {
  const m = ensureSearchModal();
  m.hidden = false;
  const inp = $('#v3-q', m);
  inp.value = '';
  paintSearchResults('');
  setTimeout(() => inp.focus(), 40);
}

function paintSearchResults(raw) {
  const box = $('#v3-q-res');
  if (!box) return;
  const q = (raw || '').trim().toLowerCase();
  if (!q) {
    const hot = ['燉牛尾', '蒜蝦', '雪花包', '炸飯糰', '鵝肝', '開心果', '畢卡索', '阿爾罕布拉', '蒙特塞拉特', '頸紋霜'];
    box.innerHTML = `<p class="sub" style="margin:4px 0 6px">熱門快速搜尋：</p>
      <div class="row">${hot.map((w) => `<button type="button" class="tbook-opt" data-hot="${w}">${w}</button>`).join('')}</div>`;
    $$('[data-hot]', box).forEach((b) => b.onclick = () => { $('#v3-q').value = b.dataset.hot; paintSearchResults(b.dataset.hot); });
    return;
  }
  const hits = [];
  // 1. 每日行程
  for (const [d, list] of Object.entries(PLAN)) {
    for (const it of list) {
      const hay = [d, fmtDate(d), shortCityForDate(d), it.when, it.text, it.note, it.aside].join(' ').toLowerCase();
      if (hay.includes(q)) hits.push({ tag: `📅 ${dayName(d)} 行程`, title: (it.when ? it.when + ' ' : '') + it.text, sub: (it.note || '').slice(0, 70), to: '#/day/' + d });
    }
  }
  // 2. 畢卡索展間導覽＆配樂
  for (const r of PICASSO_ROOMS) {
    const hay = [r.room, r.title, r.subtitle, r.guide.title, ...r.music.map((m) => m.title + ' ' + m.why)].join(' ').toLowerCase();
    if (hay.includes(q)) hits.push({ tag: `🎨 畢卡索 ${r.room}`, title: r.title, sub: r.subtitle, to: '#/picasso/' + r.id });
  }
  // 2B. 阿爾罕布拉宮 11 站導覽
  for (const s of ALHAMBRA_STOPS) {
    if ([s.n, s.zone, s.title, s.desc, '阿爾罕布拉', 'alhambra'].join(' ').toLowerCase().includes(q)) {
      hits.push({ tag: `🕌 阿爾罕布拉 #${s.n}`, title: s.title, sub: s.zone, to: '#/alhambra' });
    }
  }
  // 2C. 全旅程各城市美食與伴手禮
  for (const b of FOOD_GUIDE_ALL) {
    const cm = FOOD_CITIES.find((c) => c.id === b.city);
    if ([b.name, b.area, cm ? cm.label : '', b.must, b.desc, ...b.branches.map((x) => x.label)].join(' ').toLowerCase().includes(q)) {
      hits.push({ tag: (b.cat === 'gift' ? '🛍️ 伴手禮 · ' : '🍽️ 美食 · ') + (cm ? cm.label : ''), title: b.name + '（' + b.area + '）', sub: b.must, to: '#/food-guide/' + b.city });
    }
  }
  // 3. 交通
  for (const t of TRANSPORT) {
    if ([t.d, t.route, t.how, t.note].join(' ').toLowerCase().includes(q)) {
      hits.push({ tag: `🚕 交通 ${t.d}`, title: t.route, sub: t.how, to: '#/transport' });
    }
  }
  // 4. 住宿
  for (const s of STAYS) {
    if ([s.label, s.name, s.addr, s.room].join(' ').toLowerCase().includes(q)) {
      hits.push({ tag: `🏠 住宿 ${s.label}`, title: s.name, sub: s.addr || '', to: '#/utility' });
    }
  }
  // 5. 城市卡與景點卡
  for (const c of Object.values(CARD)) {
    if ([c.title, c.port, CITY[c.city] ? CITY[c.city].name : ''].join(' ').toLowerCase().includes(q)) {
      hits.push({ tag: c.type === 'city' ? '🎴 城市卡' : '🎯 景點卡', title: c.title, sub: CITY[c.city] ? CITY[c.city].name : '', to: '#/card/' + c.id });
    }
  }
  // 6. Podcast
  for (const [k, set] of Object.entries(PODCASTS)) {
    set.tracks.forEach((tr, idx) => {
      if ((tr.title + ' ' + k).toLowerCase().includes(q)) {
        hits.push({ tag: '🎧 黑膠 Podcast', title: tr.title, sub: '點一下直接播放', play: `${k}:${idx}` });
      }
    });
  }
  // 7. 旗幟＆圖鑑
  for (const f of FLAGS_LIST) {
    if ((f.title + ' ' + f.city).toLowerCase().includes(q)) hits.push({ tag: '🚩 旗幟／符碼', title: f.title, sub: f.city, to: '#/pokedex/flags' });
  }

  if (!hits.length) {
    box.innerHTML = `<p class="sub center" style="padding:20px 0">找不到「${esc(raw)}」，試試別的關鍵字（例如城市名或日期 12/20）。</p>`;
    return;
  }
  box.innerHTML = hits.slice(0, 30).map((h, i) => `<button type="button" class="v3-sr-item" data-sri="${i}">
    <span class="v3-sr-tag">${esc(h.tag)}</span>
    <span class="v3-sr-title">${esc(h.title)}</span>
    ${h.sub ? `<span class="v3-sr-sub">${esc(h.sub)}</span>` : ''}
  </button>`).join('');
  $$('[data-sri]', box).forEach((b) => b.onclick = () => {
    const h = hits[Number(b.dataset.sri)];
    document.getElementById('v3-search-modal').hidden = true;
    if (h.play) { const [k, idx] = h.play.split(':'); playTrack(k, Number(idx)); }
    else if (h.to) location.hash = h.to;
  });
}

/* ---------- 11. 接管路由並啟動 ---------- */
replaceRoute('/', () => renderDayHub());
replaceRoute('/today', () => renderDayHub(today() >= TRIP_START && today() <= TRIP_END ? today() : defaultTripDate()));
replaceRoute('/trip', () => renderDayHub());
route('/day/:date', (date) => renderDayHub(date));

replaceRoute('/flags', () => renderDexFlagsTab());
replaceRoute('/pokedex', () => renderDexByDate());
replaceRoute('/pokedex/:tab', async (tab) => {
  if (tab === 'date') return renderDexByDate();
  if (tab === 'flags') return renderDexFlagsTab();
  if (tab === 'cruise') { const r = await _origRenderCruiseDex('free'); patchDexHeader('cruise'); return r; }
  const r = await _origRenderUnifiedDex(tab);
  patchDexHeader(tab === 'unesco' ? 'unesco' : 'spain');
  return r;
});
replaceRoute('/pokedex/:tab/:sub', async (tab, sub) => {
  if (tab === 'cruise') { const r = await _origRenderCruiseDex(sub || 'free'); patchDexHeader('cruise'); return r; }
  const r = await _origRenderUnifiedDex(tab, sub);
  patchDexHeader(tab);
  return r;
});
replaceRoute('/cruisedex', async () => { const r = await _origRenderCruiseDex('free'); patchDexHeader('cruise'); return r; });
replaceRoute('/cruisedex/:tab', async (tab) => { const r = await _origRenderCruiseDex(tab); patchDexHeader('cruise'); return r; });

window.__v3Started = true;
if (window.__appStart) window.__appStart();
