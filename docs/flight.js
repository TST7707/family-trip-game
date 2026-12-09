'use strict';
/* v3.6 — 12/09 科隆→巴塞隆納 窗外清單（含照片上傳與雜誌排版）＋ 12/12 登船日清單
   依賴 app.js 裡的 route / view / back / esc / LS / S / DB / toast / shrinkPhoto / loadBitmap / queueKeepPhoto / saveBlob。 */

/* ================= 資料：窗外清單（座位 21F，右側靠窗） ================= */
const FLT_INFO = {
  flight: 'CGN 科隆／波昂 → BCN 巴塞隆納',
  date: '2026/12/09',
  dep: '10:50',
  seat: '21F',
};
/* 時間都是「起飛後第幾分鐘」。航線、跑道與雲量由機長和塔台決定，這裡是常見路線的預估，看不到很正常。 */
const FLT_SLOTS = [
  { id: 'w01', t: '0–3 分', clock: '約 10:50', title: '離地：機場與萊茵河', shoot: '橫拍',
    see: '腳下是科隆／波昂機場，萊茵河在西側。往東南起飛時，右窗先看到萊茵河和波昂方向的城鎮；往西北起飛、大轉彎後，右窗有機會看到科隆市區，大教堂的兩座尖塔很好認。',
    why: '地面掠過很快，橫拍能把機翼、跑道和城市收進同一張。開連拍，或錄 10 秒影片再截圖。' },
  { id: 'w02', t: '3–10 分', clock: '約 10:55', title: '穿雲：雲海與機翼', shoot: '橫拍',
    see: '12 月低雲多，先是一片灰白，穿出雲層後下方變成平坦的雲海，上方是藍天。右窗在機身偏背光的一側，光線柔，不容易反光。',
    why: '雲海的地平線是橫的，橫拍最穩。穿出雲層的那一刻最漂亮，記得先把鏡頭貼近窗戶。' },
  { id: 'w03', t: '10–20 分', clock: '約 11:05', title: '艾菲爾山區與摩澤爾河谷', shoot: '直拍',
    see: '往南飛過艾菲爾（Eifel）森林和摩澤爾河（Mosel）。晴天時，河在葡萄園山坡之間一彎一彎地繞，右窗朝西，也可能看到盧森堡方向。',
    why: '往下俯拍彎曲的河道，直拍能讓河看起來更長、更有層次。' },
  { id: 'w04', t: '20–45 分', clock: '約 11:20', title: '洛林、香檳區、勃艮第的田野', shoot: '直拍',
    see: '高度約 1 萬公尺，地面是一塊一塊的幾何田地，十二月多半是綠、褐和霜白，有時能看到孤零零的村莊和圓形的灌溉痕跡。',
    why: '手機幾乎垂直貼窗往下拍，用直拍填滿畫面，像一張抽象畫。雲多的話這段只能看到雲。' },
  { id: 'w05', t: '45–65 分', clock: '約 11:50', title: '索恩河谷與中央高原的邊緣', shoot: '橫拍',
    see: '里昂和阿爾卑斯山在左側（東邊），21F 看不到，不用特地找。右窗看到的是起伏的丘陵、森林和山谷，晴天遠處有高原的邊緣線。',
    why: '地平線拉得很長，橫拍可以把整條起伏的山線拍進去。' },
  { id: 'w06', t: '65–90 分', clock: '約 12:10', title: '中央高原與塞文山脈', shoot: '橫拍',
    see: '右窗朝西，是這趟最有地形的一段：高原被河切出深谷，山頂冬天可能有雪。航線偏西的話，有機會瞥見米約高架橋（Millau），但只是一條細線，要用 2–3 倍變焦。',
    why: '山脈橫向展開，橫拍最能表現層層疊疊的山脊。' },
  { id: 'w07', t: '90–105 分', clock: '約 12:30', title: '朗格多克：陸地與葡萄園', shoot: '橫拍',
    see: '地中海的海岸線和潟湖多在左窗（東邊），你這側是丘陵、葡萄園和小鎮。想拍海，等降落前再拍。',
    why: '這段景色比較平，拍光影和雲影的對比，橫拍比較有空間。可以趁這段休息、整理照片。' },
  { id: 'w08', t: '105–118 分', clock: '約 12:45', title: '庇里牛斯山', shoot: '橫拍',
    see: '右前方會出現一整排雪嶺，這是整趟最精彩的一段。航線在加泰隆尼亞東端，天氣好時可以認出卡尼古峰（Canigó，約 2,785 公尺），山下是法國和西班牙的邊界。',
    why: '山脈是橫向的長條，橫拍最完整。要拍山頂的雪線細節，就拉近一點拍直拍。' },
  { id: 'w09', t: '118–128 分', clock: '約 12:55', title: '下降：加泰隆尼亞丘陵', shoot: '橫拍',
    see: '飛機開始下降，雲層底下是赫羅納、丘陵和小鎮。航線偏西時，右窗有機會看到蒙特塞拉特的鋸齒山形，在巴塞隆納的西北邊。',
    why: '山形是橫向的，橫拍好看。記得空服員宣布降落時要收起小桌板，拍照時手機別擋到。' },
  { id: 'w10', t: '落地前 5 分', clock: '約 13:00', title: '巴塞隆納進場', shoot: '直拍',
    see: '飛機如果從海上往 25 號跑道降落，巴塞隆納市區就在右窗：蒙居克山、港口、規則的街區方格，還有聖家堂的吊車和尖塔。12/12 要搭的郵輪碼頭也在港口那一帶。如果改走 07 號跑道，城市會在左窗。',
    why: '聖家堂和高樓是直立的，直拍比較好看。降落時高度快速下降，用連拍，不要追單張。' },
];
const FLT_TIPS = [
  '21F 在右側靠窗。十二月中午太陽在南邊，航向西南，右窗在背光側，反光少，是好座位。',
  '起飛前先擦一下手機鏡頭。拍的時候鏡頭貼著窗，用手或深色衣服擋住機艙反光，關閃光燈。',
  '拍照用最高畫質的 JPEG 或 HEIF，不要用廣角（會拍到窗框），用 1x 或 2x。',
  '起飛和降落時請依空服員指示，電子設備用飛航模式，打勾和拍照等巡航時再做。',
];

/* ================= 資料：登船日清單（12/12，MSC Euribia，Aurea） ================= */
/* 勾選資料存在手機，沒網路也能用。MSC 的登船、預約與安全演習細節會依船班調整，以確認信和船上的公告為準。 */
const BRD_GROUPS = [
  { id: 'A', title: '出發前一晚（12/11）', note: '先做完，登船當天就能直接走。', items: [
    { id: 'a1', t: '在 MSC for Me 完成線上報到', n: '填護照資料、上傳登船照片、拿到登船通行證和行李牌。每一位家人都要完成，有缺的話碼頭會排很久。' },
    { id: 'a2', t: '把登船通行證與護照截圖／備份', n: '手機沒電或沒網路時，還能出示。通行證上會寫你的碼頭和報到時段，照著去，不用太早到。' },
    { id: 'a3', t: '貼好行李牌', n: '大行李貼在兩邊的把手上，碼頭交給行李員。行李通常下午才會送到房門口。' },
    { id: 'a4', t: '隨身包只放當天要用的東西', n: '護照、船票、藥品、充電器和行動電源、泳衣、薄外套、一套換洗衣物。大行李沒到之前，這些要隨身帶著。' },
    { id: 'a5', t: '先查有沒有開放預約', n: '在 MSC for Me 看看餐廳、Spa、秀和岸上行程有沒有開放預約。能先訂的就先訂，開放時間以 App 顯示為準。' },
  ]},
  { id: 'B', title: '12/12 早上到碼頭', note: '照行程，上午聖家堂，中午在港口。', items: [
    { id: 'b1', t: '聖家堂行程按時結束', n: '行程表是上午聖家堂（Disen家第二批），中午港口。大行李要先處理好，才能直接從聖家堂去港口。' },
    { id: 'b2', t: '叫車前確認碼頭名稱', n: '看登船通行證上的碼頭，告訴司機。巴塞隆納港有好幾個郵輪碼頭，走錯會多繞很多路。' },
    { id: 'b3', t: '大行李交給行李員，手提包自己帶', n: '護照、通行證、藥品和貴重物品都放手提包。' },
    { id: 'b4', t: 'Aurea 房客走優先通道', n: '出示 Aurea 的通行證或房卡，走優先登船和優先託運。找不到時，問穿 MSC 制服的人。' },
  ]},
  { id: 'C', title: '登船後 30 分鐘內（最重要）', note: '越早做，選擇越多。', items: [
    { id: 'c1', t: '領船卡並綁定付款方式', n: '船卡就是房卡和船上的消費卡。綁卡後，之後買飲料和 Spa 都能直接刷。' },
    { id: 'c2', t: '先去 15 樓 Marketplace 吃午餐', n: '房間可能下午才開放，不用等。中午剛上船的人少，過了 13:00 會很擠。想吃好吃的就趁現在。' },
    { id: 'c3', t: '馬上訂接下來幾晚的秀', n: '劇院的晚間大秀有些場次要在 App 預約座位。上船後先訂 12/12 到 12/14 的場次，熱門的場次先到先選。' },
    { id: 'c4', t: '12/15 龐貝日：訂最晚的一場秀', n: '那天船在拿坡里 13:00 靠港、20:00 開船，去龐貝玩完回船可能快 19:30。選最晚的一場秀，晚餐也排晚一點。' },
    { id: 'c5', t: '預約 Aurea Spa 溫泉區', n: '要先預約。12/18 是海上日，最熱門，登船當天就先訂。其他日子可以邊玩邊補。' },
    { id: 'c6', t: '訂特色餐廳（想吃的話）', n: 'Kaito、Le Grill、Hola! 等要另外付費，登船當天時段選擇最多。12/15 的晚餐不要訂太早。' },
    { id: 'c7', t: '打開 Aurea 的房內歐陸早餐單', n: '前一晚把早餐單掛在門把上，隔天早上送到房間，不收外送費。' },
  ]},
  { id: 'D', title: '安全演習，快速做完', note: '是開船前一定要做的事，早點做完，剩下的時間就是自己的。', items: [
    { id: 'd1', t: '看房門背面或房內的逃生圖', n: '找出你的集合站（Muster Station）編號或字母，記下來。救生衣放在衣櫃裡，不要提早穿。' },
    { id: 'd2', t: '先看有沒有電子版安全說明', n: '如果 App 或房間電視有安全影片或電子簽到，上船後第一時間做完。是否提供，以船上的通知為準。' },
    { id: 'd3', t: '實體演習：聽到廣播就出發', n: '帶著船卡和外套，全家一起去集合站。先去洗手間，因為站著等大約要 20–30 分鐘。' },
    { id: 'd4', t: '演習完成後確認已簽到', n: '簽到沒完成，船上可能會再通知補做。做完這一步，就完全自由了。' },
  ]},
  { id: 'E', title: '當天享受', note: '開船是下午，白天先把美好的事排進去。', items: [
    { id: 'e1', t: '回房間看行李有沒有到', n: '大行李到了就先拆最需要的，空行李箱請房務收起來。' },
    { id: 'e2', t: '喝迎賓氣泡酒、巧克力', n: 'Aurea 房內有 Prosecco 和巧克力。拍張陽台房的照片。' },
    { id: 'e3', t: '開船出港，到甲板看巴塞隆納變小', n: '開船時間看當天的節目表。12 月 BCN 日落大約 17:30，傍晚出港光線很美，穿外套。' },
    { id: 'e4', t: '在水晶樓梯和 Galleria 拍合照', n: '施華洛世奇水晶樓梯和 6–7 樓 Galleria 的 LED 天幕，第一晚人最少、最好拍。' },
    { id: 'e5', t: '確認第一晚的晚餐', n: 'Aurea 可以去 Il Campo（My Choice 自選時間）。到時候在 App 或房門口卡片確認餐廳、梯次和桌號。' },
    { id: 'e6', t: '看明天的節目表', n: '12/13 馬賽，船 09:00 靠港。早起看進港，需要的話先訂早餐。' },
  ]},
];

/* ================= 共用小工具 ================= */
function fltKey(name) { return 'flt:' + (S.player || 'x') + ':' + name; }
function fltTicks(name) { return LS.get(fltKey(name), {}); }
function fltTickCount(groups, got) {
  const all = groups.flatMap((g) => g.items);
  return { n: all.filter((it) => got[it.id]).length, total: all.length };
}
function fltBindTicks(name, onChange) {
  $$('[data-ft]').forEach((cb) => {
    cb.onchange = () => {
      const got = fltTicks(name);
      if (cb.checked) got[cb.dataset.ft] = Date.now(); else delete got[cb.dataset.ft];
      LS.set(fltKey(name), got);
      onChange();
    };
  });
}
function fltProgress(n, total, label) {
  const pct = total ? Math.round((n / total) * 100) : 0;
  return `<div class="card pack-progress"><div class="pack-bar"><span style="width:${pct}%"></span></div>
    <div><b>${esc(label)}</b> 已完成 <b>${n} / ${total}</b> 項${n === total && total ? '，全部完成！🎉' : ''}</div></div>`;
}
const FLT_OFFLINE_NOTE = '<p class="sub">勾選資料存在這支手機，沒網路也能打勾。登機前請先打開這一頁一次，讓畫面存進手機。</p>';

/* ================= 頁面：/flight ================= */
const FLT_LAYOUTS = [
  { id: 'cover', name: '封面', sub: '滿版大圖＋刊頭', need: 2 },
  { id: 'spread', name: '對開頁', sub: '左頁大圖，右頁文字與兩張', need: 3 },
  { id: 'index', name: '索引頁', sub: '六格目錄與時間標籤', need: 6 },
  { id: 'split', name: '直欄', sub: '左側長圖，右側大數字', need: 3 },
  { id: 'quiet', name: '留白', sub: '單張置中，大量留白', need: 1 },
];
const flt = { photos: [], urls: {}, picked: [], layout: 'cover', title: '窗外 21F', sub: '科隆 → 巴塞隆納 · 2026.12.09', cache: {}, busy: false };

function fltPhotosLoad() { flt.photos = LS.get(fltKey('photos'), []); }
function fltPhotosSave() { LS.set(fltKey('photos'), flt.photos); }

function fltFlightHtml() {
  const got = fltTicks('flight');
  const { n, total } = fltTickCount([{ items: FLT_SLOTS }], got);
  const rows = FLT_SLOTS.map((s) => `
    <label class="pack-row flt-row${got[s.id] ? ' on' : ''}">
      <input type="checkbox" data-ft="${s.id}"${got[s.id] ? ' checked' : ''}>
      <span class="pack-text">
        <span class="pack-t">${esc(s.t)}　${esc(s.title)} <span class="chip">${esc(s.shoot)}</span></span>
        <span class="pack-n"><b>${esc(s.clock)}</b>（準時起飛的話）</span>
        <span class="pack-n">看什麼：${esc(s.see)}</span>
        <span class="pack-n">為什麼拍${esc(s.shoot)}：${esc(s.why)}</span>
      </span>
    </label>`).join('');
  return `
    ${back('#/trip', '每日行程')}
    <div class="kicker">12/09 · ${esc(FLT_INFO.seat)} · 右側靠窗</div>
    <h1>✈️ 窗外清單</h1>
    <p class="sub">${esc(FLT_INFO.flight)}，預計 ${esc(FLT_INFO.dep)} 起飛。以下時間從實際離地開始算，看到什麼就打勾。</p>
    ${FLT_OFFLINE_NOTE}
    <div class="card"><b>座位 21F 的小撇步</b><ul style="margin:6px 0 0;padding-left:18px">${FLT_TIPS.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>
    ${fltProgress(n, total, '窗外')}
    <div class="card pack-group">${rows}</div>
    <p class="sub">航線與跑道由機長和塔台決定，常見路線是萊茵河→洛林→勃艮第→中央高原→庇里牛斯山→加泰隆尼亞。看不到的段落就跳過，不用勉強。</p>
    <h2>下飛機後：上傳照片</h2>
    <p class="sub">選好照片後會自動存進手機，並排進家庭雲端的上傳清單。連上網路就會上傳。</p>
    <div class="card">
      <input type="file" id="flt-files" accept="image/*" multiple style="display:none">
      <button type="button" class="btn block" id="flt-pick">選擇照片（可多選）</button>
      <p class="sub" id="flt-upmsg" style="margin:8px 0 0"></p>
      <div id="flt-tray" class="flt-tray"></div>
    </div>
    <h2>雜誌排版</h2>
    <p class="sub">在上面的照片點一下就選取，數字是出現的順序。選一種版型，再按「存成雜誌頁」。排版會存進手機，也排進雲端上傳。</p>
    <div class="flt-tabs" id="flt-tabs">${FLT_LAYOUTS.map((l) => `<button type="button" class="chip flt-tab${flt.layout === l.id ? ' on' : ''}" data-layout="${l.id}">${esc(l.name)}</button>`).join('')}</div>
    <p class="sub" id="flt-layout-sub"></p>
    <div class="card flt-form">
      <label class="flt-field"><span>標題</span><input type="text" id="flt-title" maxlength="24" value="${esc(flt.title)}"></label>
      <label class="flt-field"><span>副標</span><input type="text" id="flt-sub" maxlength="40" value="${esc(flt.sub)}"></label>
    </div>
    <div class="flt-preview"><canvas id="flt-canvas" aria-label="雜誌排版預覽"></canvas></div>
    <div class="row" style="margin:12px 0 4px">
      <button type="button" class="btn" id="flt-save">存成雜誌頁並上傳雲端</button>
      <button type="button" class="btn ghost" id="flt-phone">存到手機相簿</button>
    </div>
    <p class="sub" id="flt-savemsg"></p>`;
}

route('/flight', () => {
  fltPhotosLoad();
  view(fltFlightHtml());
  const refreshProgress = () => {
    const y = window.scrollY;
    const got = fltTicks('flight');
    const { n, total } = fltTickCount([{ items: FLT_SLOTS }], got);
    const old = $('.pack-progress'); if (old) old.outerHTML = fltProgress(n, total, '窗外');
    $$('.flt-row').forEach((r) => r.classList.toggle('on', !!(r.querySelector('input') || {}).checked));
    window.scrollTo(0, y);
  };
  fltBindTicks('flight', refreshProgress);
  fltBindPhotos();
  return 'home';
});

/* ----- 照片：選取、縮小、存手機、排進雲端 ----- */
function fltCloudMsg() {
  if (!S.server.url || !S.player) return '還沒連上家庭雲端，照片只存在這支手機。請先到「我」頁連上雲端，再選照片，才會排進上傳清單。';
  return '已排進家庭雲端的上傳清單，連上網路後自動上傳。';
}
async function fltTrayPaint() {
  const tray = $('#flt-tray'); if (!tray) return;
  Object.values(flt.urls).forEach((u) => { try { URL.revokeObjectURL(u); } catch (e) { } });
  flt.urls = {};
  const items = [];
  for (const p of flt.photos) {
    const b = await DB.get(p.key).catch(() => null);
    if (!b) continue;
    flt.urls[p.key] = URL.createObjectURL(b);
    items.push(p);
  }
  if (!tray.isConnected) return;
  tray.innerHTML = items.length ? items.map((p) => {
    const idx = flt.picked.indexOf(p.key);
    return `<button type="button" class="flt-thumb${idx >= 0 ? ' on' : ''}" data-k="${esc(p.key)}" aria-pressed="${idx >= 0}" aria-label="照片${idx >= 0 ? '，第 ' + (idx + 1) + ' 張' : ''}">
      <img src="${flt.urls[p.key]}" alt="">${idx >= 0 ? `<i>${idx + 1}</i>` : ''}</button>`;
  }).join('') : '<p class="sub" style="margin:8px 0 0">還沒有照片。</p>';
  $$('.flt-thumb', tray).forEach((b) => b.onclick = () => {
    const k = b.dataset.k;
    const i = flt.picked.indexOf(k);
    if (i >= 0) flt.picked.splice(i, 1); else flt.picked.push(k);
    fltTrayPaint(); fltDraw();
  });
}
function fltBindPhotos() {
  const input = $('#flt-files'), pick = $('#flt-pick');
  pick.onclick = () => input.click();
  input.onchange = async () => {
    const files = Array.from(input.files || []);
    if (!files.length) return;
    const msg = $('#flt-upmsg');
    msg.textContent = '處理中… 0 / ' + files.length;
    let done = 0;
    for (const f of files) {
      try {
        const ts = Date.now() + '-' + done;
        const key = 'photo:flight:' + ts;
        const blob = await shrinkPhoto(f);
        await DB.put(key, blob);
        flt.photos.push({ key, ts: Date.now(), name: f.name || '' });
        fltPhotosSave();
        await queueKeepPhoto(key, { city: '飛行', cardTitle: 'CGN→BCN 21F 窗外', theme: '窗外風景', slot: '窗外 ' + (flt.photos.length) });
      } catch (e) { /* 單張失敗不中斷 */ }
      done++;
      msg.textContent = '處理中… ' + done + ' / ' + files.length;
    }
    input.value = '';
    msg.textContent = '已存好 ' + done + ' 張。' + fltCloudMsg();
    if (!flt.picked.length) flt.picked = flt.photos.slice(0, 6).map((p) => p.key);
    await fltTrayPaint(); fltDraw();
  };
  $$('.flt-tab').forEach((b) => b.onclick = () => {
    flt.layout = b.dataset.layout;
    $$('.flt-tab').forEach((x) => x.classList.toggle('on', x === b));
    fltDraw();
  });
  const ti = $('#flt-title'), su = $('#flt-sub');
  let tm;
  const upd = () => { flt.title = ti.value; flt.sub = su.value; clearTimeout(tm); tm = setTimeout(fltDraw, 150); };
  ti.oninput = upd; su.oninput = upd;
  $('#flt-save').onclick = () => fltSave(true);
  $('#flt-phone').onclick = () => fltSave(false);
  if (!flt.picked.length) flt.picked = flt.photos.slice(0, 6).map((p) => p.key);
  fltTrayPaint().then(fltDraw);
}

/* ----- 雜誌排版：用 canvas 畫，存成 JPEG ----- */
const FLT_SERIF = '"Didot","Bodoni 72","Playfair Display","Noto Serif TC","Songti TC",Georgia,serif';
const FLT_SANS = '"Helvetica Neue","Noto Sans TC","PingFang TC",Arial,sans-serif';
async function fltBitmaps() {
  const keys = flt.picked.filter((k) => flt.photos.some((p) => p.key === k));
  const out = [];
  for (const k of keys) {
    if (!flt.cache[k]) {
      const b = await DB.get(k).catch(() => null);
      if (!b) continue;
      try { flt.cache[k] = await loadBitmap(b); } catch (e) { continue; }
    }
    out.push(flt.cache[k]);
  }
  return out;
}
function fltCover(g, img, x, y, w, h) {
  if (!img) { g.fillStyle = '#BFB8A8'; g.fillRect(x, y, w, h); return; }
  const iw = img.width, ih = img.height;
  const s = Math.max(w / iw, h / ih);
  const sw = w / s, sh = h / s;
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, x, y, w, h);
  g.restore();
}
function fltText(g, str, x, y, font, color, opts) {
  opts = opts || {};
  g.font = font; g.fillStyle = color; g.textAlign = opts.align || 'left'; g.textBaseline = opts.base || 'alphabetic';
  if ('letterSpacing' in g) g.letterSpacing = opts.ls || '0px';
  g.fillText(str, x, y);
  if ('letterSpacing' in g) g.letterSpacing = '0px';
}
function fltDrawLayout(cv, id, imgs, title, sub) {
  const pick = (i) => imgs.length ? imgs[i % imgs.length] : null;
  const portrait = id !== 'spread';
  const W = portrait ? 1500 : 2400, H = portrait ? 1950 : 1500;
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const PAPER = '#F1EDE4', INK = '#16150F', MUTE = '#6C665A', ACC = '#C2410C';
  const dateTag = '09 DEC 2026';
  if (id === 'cover') {
    g.fillStyle = '#0E0E0C'; g.fillRect(0, 0, W, H);
    fltCover(g, pick(0), 0, 0, W, H);
    const gr = g.createLinearGradient(0, 0, 0, 520); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, 520);
    const gb = g.createLinearGradient(0, H - 620, 0, H); gb.addColorStop(0, 'rgba(0,0,0,0)'); gb.addColorStop(1, 'rgba(0,0,0,.7)');
    g.fillStyle = gb; g.fillRect(0, H - 620, W, 620);
    fltText(g, 'WINDOW', W / 2, 270, '300 250px ' + FLT_SERIF, '#FFFFFF', { align: 'center', ls: '18px' });
    fltText(g, 'SEAT 21F  ·  CGN → BCN  ·  ' + dateTag, W / 2, 340, '500 30px ' + FLT_SANS, 'rgba(255,255,255,.9)', { align: 'center', ls: '8px' });
    if (imgs.length > 1) {
      const sw = 300, sh = 380, x = W - 90 - sw, y = H - 130 - sh;
      g.fillStyle = '#FFFFFF'; g.fillRect(x - 10, y - 10, sw + 20, sh + 20);
      fltCover(g, pick(1), x, y, sw, sh);
    }
    fltText(g, title || '窗外 21F', 90, H - 200, '400 150px ' + FLT_SERIF, '#FFFFFF');
    fltText(g, sub || '', 94, H - 120, '400 40px ' + FLT_SANS, 'rgba(255,255,255,.9)', { ls: '3px' });
  } else if (id === 'spread') {
    g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
    fltCover(g, pick(0), 0, 0, 1200, H);
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(1196, 0, 8, H);
    const x0 = 1290, cw = 1020;
    fltText(g, 'WINDOW SEAT  /  21F', x0, 120, '600 26px ' + FLT_SANS, ACC, { ls: '8px' });
    fltText(g, title || '窗外 21F', x0, 270, '400 130px ' + FLT_SERIF, INK);
    fltText(g, sub || '', x0, 330, '400 34px ' + FLT_SANS, MUTE, { ls: '2px' });
    g.fillStyle = INK; g.fillRect(x0, 380, cw, 3);
    const ph = 540, gap = 40, y1 = 440;
    fltCover(g, pick(1), x0, y1, (cw - gap) / 2, ph + 120);
    fltCover(g, pick(2), x0 + (cw + gap) / 2, y1, (cw - gap) / 2, ph + 120);
    fltText(g, '01 / 起飛後 10 分，摩澤爾河谷', x0, y1 + ph + 200, '500 28px ' + FLT_SANS, MUTE, { ls: '2px' });
    fltText(g, '02 / 庇里牛斯山', x0 + (cw + gap) / 2, y1 + ph + 200, '500 28px ' + FLT_SANS, MUTE, { ls: '2px' });
    g.fillStyle = INK; g.fillRect(x0, H - 150, cw, 2);
    fltText(g, '12.09', x0, H - 90, '600 30px ' + FLT_SANS, INK, { ls: '6px' });
    fltText(g, '2', x0 + cw, H - 90, '400 36px ' + FLT_SERIF, INK, { align: 'right' });
  } else if (id === 'index') {
    g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
    fltText(g, 'INDEX', 90, 150, '600 26px ' + FLT_SANS, ACC, { ls: '10px' });
    fltText(g, title || '窗外 21F', 90, 300, '400 150px ' + FLT_SERIF, INK);
    fltText(g, sub || '', 94, 365, '400 34px ' + FLT_SANS, MUTE, { ls: '2px' });
    const labels = ['離地', '雲海', '河谷', '田野', '山脈', '降落'];
    const m = 90, gap = 36, cw = (W - m * 2 - gap) / 2, ch = 400;
    for (let i = 0; i < 6; i++) {
      const cx = m + (i % 2) * (cw + gap), cy = 440 + Math.floor(i / 2) * (ch + 110);
      fltCover(g, pick(i), cx, cy, cw, ch);
      fltText(g, String(i + 1).padStart(2, '0') + '  —  ' + labels[i], cx, cy + ch + 56, '500 28px ' + FLT_SANS, INK, { ls: '3px' });
    }
    g.fillStyle = INK; g.fillRect(m, H - 100, W - m * 2, 2);
  } else if (id === 'split') {
    g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
    fltCover(g, pick(0), 0, 0, 920, H);
    const x0 = 1000, cw = W - x0 - 80;
    fltText(g, '21F', x0 - 10, 330, '300 300px ' + FLT_SERIF, ACC);
    fltText(g, title || '窗外 21F', x0, 450, '400 92px ' + FLT_SERIF, INK);
    fltText(g, sub || '', x0, 510, '400 28px ' + FLT_SANS, MUTE, { ls: '2px' });
    g.fillStyle = INK; g.fillRect(x0, 560, cw, 3);
    fltCover(g, pick(1), x0, 620, cw, 520);
    fltCover(g, pick(2), x0, 1180, cw, 520);
    fltText(g, 'CGN → BCN', x0, H - 120, '600 26px ' + FLT_SANS, INK, { ls: '8px' });
    fltText(g, dateTag, x0 + cw, H - 120, '500 26px ' + FLT_SANS, MUTE, { align: 'right', ls: '4px' });
  } else {
    g.fillStyle = '#FBF9F4'; g.fillRect(0, 0, W, H);
    fltText(g, 'WINDOW SEAT / 21F', 120, 150, '600 24px ' + FLT_SANS, INK, { ls: '8px' });
    fltText(g, dateTag, W - 120, 150, '500 24px ' + FLT_SANS, MUTE, { align: 'right', ls: '4px' });
    const x = 120, y = 220, w = W - 240, h = 1330;
    fltCover(g, pick(0), x, y, w, h);
    g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(x - 24, y - 24, w + 48, h + 48);
    fltText(g, title || '窗外 21F', x, 1730, '400 96px ' + FLT_SERIF, INK);
    fltText(g, sub || '', x, 1790, '400 30px ' + FLT_SANS, MUTE, { ls: '2px' });
    fltText(g, '50.87°N 7.14°E  →  41.30°N 2.08°E', W - 120, 1790, '500 24px ' + FLT_SANS, MUTE, { align: 'right', ls: '3px' });
  }
  return cv;
}
let fltDrawing = false, fltAgain = false;
async function fltDraw() {
  const cv = $('#flt-canvas'); if (!cv) return;
  if (fltDrawing) { fltAgain = true; return; }
  fltDrawing = true;
  try {
    const lay = FLT_LAYOUTS.find((l) => l.id === flt.layout) || FLT_LAYOUTS[0];
    const sub = $('#flt-layout-sub'); if (sub) sub.textContent = lay.sub + '。' + (flt.picked.length ? '已選 ' + flt.picked.length + ' 張，需要 ' + lay.need + ' 張，不夠會重複使用。' : '先上傳並選取照片，這裡會顯示預覽。');
    const imgs = await fltBitmaps();
    fltDrawLayout(cv, flt.layout, imgs, flt.title, flt.sub);
  } catch (e) { /* 預覽失敗不影響其他功能 */ }
  fltDrawing = false;
  if (fltAgain) { fltAgain = false; fltDraw(); }
}
async function fltSave(toCloud) {
  const msg = $('#flt-savemsg'); const cv = $('#flt-canvas');
  if (!cv) return;
  if (!flt.picked.length) { msg.textContent = '請先上傳照片，並在上面點選要放進排版的照片。'; return; }
  msg.textContent = '製作中…';
  await fltDraw();
  const blob = await new Promise((res) => cv.toBlob(res, 'image/jpeg', 0.9));
  if (!blob) { msg.textContent = '製作失敗，請再試一次。'; return; }
  const lay = FLT_LAYOUTS.find((l) => l.id === flt.layout) || FLT_LAYOUTS[0];
  const ts = Date.now();
  if (toCloud) {
    const key = 'photo:flight:mag:' + lay.id + ':' + ts;
    await DB.put(key, blob);
    await queueKeepPhoto(key, { city: '飛行', cardTitle: 'CGN→BCN 21F 窗外雜誌頁', theme: '雜誌排版', slot: lay.name });
    msg.textContent = '「' + lay.name + '」已存好。' + fltCloudMsg();
    toast('雜誌頁已存好');
  } else {
    await saveBlob(blob, 'window-21F-' + lay.id + '.jpg');
    msg.textContent = '已送出，請在選單選擇「儲存影像」。';
  }
}

/* ================= 頁面：/boarding ================= */
function fltBoardingHtml() {
  const got = fltTicks('boarding');
  const { n, total } = fltTickCount(BRD_GROUPS, got);
  const groups = BRD_GROUPS.map((g) => {
    const rows = g.items.map((it) => `
      <label class="pack-row${got[it.id] ? ' on' : ''}">
        <input type="checkbox" data-ft="${it.id}"${got[it.id] ? ' checked' : ''}>
        <span class="pack-text"><span class="pack-t">${esc(it.t)}</span>${it.n ? `<span class="pack-n">${esc(it.n)}</span>` : ''}</span>
      </label>`).join('');
    return `<div class="card pack-group"><h3>${esc(g.title)}</h3>${g.note ? `<p class="sub" style="margin:0 0 8px">${esc(g.note)}</p>` : ''}${rows}</div>`;
  }).join('');
  return `
    ${back('#/trip', '每日行程')}
    <div class="kicker">12/12 · MSC Euribia · 巴塞隆納出港</div>
    <h1>🛳️ 登船日清單</h1>
    <p class="sub">照時間順序，由上往下做，勾掉就不會忘。</p>
    ${FLT_OFFLINE_NOTE}
    ${fltProgress(n, total, '登船日')}
    ${groups}
    <p class="sub">預約、登船時段和安全演習的方式會依班次調整，以訂位確認信、MSC for Me 和船上的公告為準。</p>
    <button type="button" class="btn small ghost" id="brd-reset">全部取消勾選</button>`;
}
route('/boarding', () => {
  view(fltBoardingHtml());
  const bind = () => {
    fltBindTicks('boarding', () => { const y = window.scrollY; view(fltBoardingHtml()); bind(); window.scrollTo(0, y); });
    const r = $('#brd-reset');
    if (r) r.onclick = () => { if (confirm('確定要把勾選全部取消嗎？')) { LS.set(fltKey('boarding'), {}); view(fltBoardingHtml()); bind(); } };
  };
  bind();
  return 'home';
});
