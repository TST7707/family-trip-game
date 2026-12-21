'use strict';
/* v3.12 — 額外地點頁（El Born 遺址博物館、海洋聖母教堂附近）與住宿入住／退房記錄。
   共同功能：照片上傳（九宮格）、評分、評價勾選與自填，並做成「評價卡」圖片排進雲端上傳（旅遊紀念手冊用）。
   依賴 app.js 與 grid.js。 */

const PLACES = {
  elborn: {
    zh: 'El Born 文化記憶中心', local: 'El Born Centre de Cultura i Memòria', title: 'El Born 文化記憶中心（遺址博物館）', city: 'barcelona',
    q: 'El Born Centre de Cultura i Memòria, Plaça Comercial 12, Barcelona',
    from: 'Pla de la Seu, Barcelona', to: 'El Born Centre de Cultura i Memòria, Plaça Comercial 12, Barcelona',
    intro: [
      '它在 1876 年落成的舊 Born 市場裡，是一座鐵構建築。地板底下保存著一整塊 1714 年被戰爭打斷的街區，房子的牆、街道和生活用品都還在，可以直接走在上面看。',
      '它現在隸屬巴塞隆納歷史博物館（MUHBA），官方名稱是「El Born. Museu d’Història de Barcelona」。',
    ],
    route: [
      '大教堂前的聖露西亞市集（Fira de Santa Llúcia，今年開到 12/23）',
      '沿 Via Laietana 走到 Jaume I 地鐵站',
      '走進 Carrer de Montcada 附近的小巷（畢卡索美術館就在這一帶），往海的方向走',
      '經過海洋聖母教堂，再沿 Passeig del Born 走到盡頭，就是遺址博物館',
    ],
    routeNote: '全程步行約 15 到 20 分鐘。這是大略的走法，實際走哪條巷子，用下面的地圖按鈕開步行導航最準。',
    tips: [
      '12 月是冬季時間：週一休館，週二到週六 10:00–19:00，週日 10:00–20:00。12/25 和 1/1 休館。',
      '進入中心大廳是免費的；常設展和遺址要另外買票，不同來源寫的價格約 3 到 4.4 歐元，以現場公告為準。展覽和購票在關門前 30 分鐘截止。',
      '常設展覽叫「Barcelona 1700. De les pedres a les persones」，遺址通常要預留 1 到 1.5 小時。',
    ],
    chips: [
      '展覽做得很精彩', '復原影片做得很好', '環境再設計做得很棒', '遺址保存得很震撼', '鐵構建築很好看',
      '說明文字和展板很清楚', '適合帶小孩', '空間舒適不擁擠', '免費大廳也很值得', '讓我了解 1714 年的故事',
    ],
  },
  santamaria: {
    zh: '海洋聖母教堂附近', local: 'Santa Maria del Mar', title: '海洋聖母教堂（Santa Maria del Mar）附近逛逛', city: 'barcelona',
    q: 'Basílica de Santa Maria del Mar, Barcelona',
    from: 'El Born Centre de Cultura i Memòria, Barcelona', to: 'Basílica de Santa Maria del Mar, Barcelona',
    intro: [
      '這次沒有進教堂，只在外面和附近的巷弄逛逛。海洋聖母教堂是巴塞隆納海邊舊城區（La Ribera）的加泰隆尼亞哥德式教堂，離遺址博物館只有幾分鐘路。',
      '小說《大海的教堂》（La catedral del mar）的故事就發生在這一帶，喜歡這本書的人在這裡會特別有感覺。',
    ],
    route: [
      '從遺址博物館出來，沿 Passeig del Born 往教堂方向走',
      '看教堂外牆和 Plaça de Santa Maria',
      '教堂旁的 Fossar de les Moreres 是紀念 1714 年守城者的地方，和剛剛的遺址是同一段歷史',
      '再往 Carrer de Montcada 的方向走走，逛小店和咖啡館',
    ],
    routeNote: '路很短，隨意走走就好。想進教堂參觀的話，開放時間和票價以現場公告為準。',
    tips: [],
    chips: [
      '外觀很莊嚴好看', '廣場氣氛很棒', '周圍小巷很好逛', '很適合拍照', '咖啡和甜點很好吃',
      '讀過《大海的教堂》很有感', '人潮剛剛好', '傍晚的光線很美', '想下次進去參觀', '值得多花時間逛逛',
    ],
  },
};

/* 登記成「額外地點」，讓九宮格照片頁、影片資料夾可以直接使用 */
Object.keys(PLACES).forEach((id) => {
  const p = PLACES[id];
  EXTRA_CARDS[id] = { id, title: p.title, city: p.city, type: 'spot', themes: [], back: '#/place/' + id };
  PLACE[id] = [p.zh, p.local];
});

/* 住宿：入住日、退房日、所在城市。12/12–12/19 在郵輪上，沒有旅館。 */
const STAY_DATES = [
  { in: '2026-12-09', out: '2026-12-12', city: 'barcelona' },
  { in: '2026-12-19', out: '2026-12-22', city: 'barcelona' },
  { in: '2026-12-22', out: '2026-12-26', city: 'sevilla' },
  { in: '2026-12-26', out: '2026-12-29', city: 'guadix' },
  { in: '2026-12-29', out: '2026-12-31', city: 'cordoba' },
  { in: '2026-12-31', out: '2027-01-06', city: 'madrid' },
];
const STAY_ASPECTS = ['地理位置', '裝潢與設計', '舒適程度', '乾淨程度', '安靜程度', '房東或櫃台服務', '設備（廚房、衛浴、網路）', '性價比'];
function stayShortName(i) {
  const n = (STAYS[i] && STAYS[i].name) || '住宿';
  return n.length > 28 ? n.slice(0, 28) + '…' : n;
}
function registerStay(i) {
  const id = 'stay' + i;
  if (!EXTRA_CARDS[id]) {
    EXTRA_CARDS[id] = { id, title: '住宿：' + stayShortName(i), city: (STAY_DATES[i] || {}).city || 'barcelona', type: 'spot', themes: [], back: '#/stays' };
    PLACE[id] = ['住宿', stayShortName(i)];
  }
  return EXTRA_CARDS[id];
}

/* ---------- 星星 ---------- */
function starRowHtml(group, val) {
  return `<span class="star-row" role="radiogroup" aria-label="${esc(group)}">${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="star${n <= val ? ' on' : ''}" data-sg="${esc(group)}" data-v="${n}" role="radio" aria-checked="${n === val}" aria-label="${n} 顆星">★</button>`).join('')}</span>`;
}
function bindStars(state, onChange) {
  $$('.star').forEach((b) => b.onclick = () => {
    const g = b.dataset.sg, v = Number(b.dataset.v);
    state[g] = state[g] === v ? 0 : v;
    $$(`.star[data-sg="${g}"]`).forEach((x) => { const on = Number(x.dataset.v) <= state[g]; x.classList.toggle('on', on); x.setAttribute('aria-checked', String(Number(x.dataset.v) === state[g])); });
    if (onChange) onChange();
  });
}

/* ---------- 評價卡：畫成圖片，排進雲端上傳 ---------- */
function wrapLines(g, text, maxW) {
  const out = [];
  String(text || '').split('\n').forEach((para) => {
    let line = '';
    for (const ch of Array.from(para)) {
      if (g.measureText(line + ch).width > maxW && line) { out.push(line); line = ch; } else line += ch;
    }
    out.push(line);
  });
  return out;
}
function drawReviewCard(d) {
  const W = 1200, M = 80, SANS = '"Helvetica Neue","Noto Sans TC","PingFang TC",Arial,sans-serif';
  const cv = document.createElement('canvas'); cv.width = W; cv.height = 3200;
  const g = cv.getContext('2d');
  g.fillStyle = '#F1EDE4'; g.fillRect(0, 0, W, 3200);
  let y = M;
  g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  g.fillStyle = '#C2410C'; g.font = '600 28px ' + SANS; g.fillText(d.tag, M, y + 24); y += 70;
  const title = d.local ? d.zh + '　' + d.local : d.zh;
  let size = 54; g.font = '700 ' + size + 'px ' + SANS;
  while (size > 28 && g.measureText(title).width > W - M * 2) { size -= 2; g.font = '700 ' + size + 'px ' + SANS; }
  g.fillStyle = '#16150F'; g.fillText(title, M, y + size); y += size + 40;
  const stars = (x, yy, v, sz) => {
    g.font = '400 ' + sz + 'px ' + SANS;
    for (let i = 0; i < 5; i++) { g.fillStyle = i < v ? '#E39B2D' : '#CFC8B8'; g.fillText('★', x + i * (sz + 6), yy); }
  };
  if (d.like) { g.fillStyle = '#16150F'; g.font = '700 38px ' + SANS; g.fillText('喜不喜歡：' + d.like, M, y + 36); y += 80; }
  if (d.overall) { g.fillStyle = '#16150F'; g.font = '700 34px ' + SANS; g.fillText('整體', M, y + 34); stars(W - M - 5 * 60, y + 40, d.overall, 54); y += 84; }
  (d.rows || []).forEach(([label, v]) => {
    if (!v) return;
    g.fillStyle = '#3B372F'; g.font = '400 32px ' + SANS; g.fillText(label, M, y + 30); stars(W - M - 5 * 48, y + 34, v, 42); y += 64;
  });
  if ((d.chips || []).length) {
    y += 20; g.fillStyle = '#6C665A'; g.font = '600 26px ' + SANS; g.fillText('我覺得', M, y + 24); y += 50;
    g.font = '400 34px ' + SANS; g.fillStyle = '#16150F';
    d.chips.forEach((c) => { wrapLines(g, '・' + c, W - M * 2).forEach((ln) => { g.fillText(ln, M, y + 34); y += 50; }); });
  }
  if (d.text) {
    y += 24; g.fillStyle = '#6C665A'; g.font = '600 26px ' + SANS; g.fillText('我想說', M, y + 24); y += 50;
    g.font = '400 34px ' + SANS; g.fillStyle = '#16150F';
    wrapLines(g, d.text, W - M * 2).forEach((ln) => { g.fillText(ln, M, y + 34); y += 52; });
  }
  y += 40; g.fillStyle = '#16150F'; g.fillRect(M, y, W - M * 2, 3); y += 28;
  g.fillStyle = '#6C665A'; g.font = '400 28px ' + SANS; g.fillText('評價：' + d.who + '　' + d.date.replace(/-/g, '.'), M, y + 28); y += 28 + M;
  const out = document.createElement('canvas'); out.width = W; out.height = Math.min(3200, y);
  out.getContext('2d').drawImage(cv, 0, 0);
  return out;
}
async function saveReview(opts) {
  const cv = drawReviewCard(opts.data);
  const blob = await new Promise((res) => cv.toBlob(res, 'image/jpeg', 0.9));
  const key = 'photo:review:' + opts.id + ':' + Date.now();
  await DB.put(key, blob);
  await queueKeepPhoto(key, { city: opts.cityName, cardTitle: opts.folder, theme: '評價', slot: opts.slot });
  return blob;
}
function reviewKey(id) { return 'review:' + (S.player || 'x') + ':' + id; }

/* ---------- 頁面：地點（/place/:id） ---------- */
route('/place/:id', (id) => {
  const p = PLACES[id];
  if (!p) { location.hash = '#/'; return; }
  const card = EXTRA_CARDS[id];
  const saved = LS.get(reviewKey(id), { overall: 0, chips: [], text: '', custom: '' });
  const st = { overall: saved.overall || 0 };
  const picked = new Set(saved.chips || []);
  const gUrl = 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent(p.from) + '&destination=' + encodeURIComponent(p.to) + '&travelmode=walking';
  view(`${back('#/trip', '每日行程')}
    <div class="kicker">12/10 · BARCELONA</div><h1>${esc(p.title)}</h1>
    ${photoSetsHtml(card)}
    ${p.intro.map((t) => `<p>${esc(t)}</p>`).join('')}
    <h2>${id === 'elborn' ? '從聖露西亞市集走過來' : '附近可以這樣逛'}</h2>
    <ol class="place-route">${p.route.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>
    <p class="sub">${esc(p.routeNote)}</p>
    <div class="row"><a class="btn small ghost" href="${esc(gUrl)}" target="_blank" rel="noopener">步行導航</a><a class="btn small ghost" href="${esc(mapUrl(p.q))}" target="_blank" rel="noopener">地圖</a></div>
    ${p.tips.length ? `<h2>參觀小提醒</h2><ul class="place-tips">${p.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul><p class="sub" style="font-size:12.5px">開放時間與票價來自巴塞隆納市政府與觀光網站，會調整，出發前請再看一次官方公告。</p>` : ''}
    <h2>給這裡評分</h2>
    <div class="card review-card">
      <div class="review-row"><b>整體</b>${starRowHtml('overall', st.overall)}</div>
      <p class="section-label">你覺得這裡怎麼樣？（可複選）</p>
      <div class="money-chips" id="rv-chips">${p.chips.map((c) => `<button type="button" class="mchip${picked.has(c) ? ' on' : ''}" data-chip="${esc(c)}">${esc(c)}</button>`).join('')}</div>
      <label class="field"><span>自己寫（選填）</span><input class="text" id="rv-custom" maxlength="40" placeholder="例如：復原的街道讓我想起..." value="${esc(saved.custom || '')}"></label>
      <label class="field"><span>想跟家人說的話（選填）</span><textarea class="text" id="rv-text" rows="3" maxlength="300">${esc(saved.text || '')}</textarea></label>
      <button type="button" class="btn block" id="rv-save">存好評價，做成評價卡上傳</button>
      <p class="sub" id="rv-msg" style="margin:8px 0 0">${S.server.url ? '' : '還沒連上家庭雲端，評價只存在這支手機。'}</p>
    </div>`);
  bindStars(st);
  $$('[data-chip]').forEach((b) => b.onclick = () => { const c = b.dataset.chip; if (picked.has(c)) picked.delete(c); else picked.add(c); b.classList.toggle('on', picked.has(c)); });
  $('#rv-save').onclick = async () => {
    const custom = $('#rv-custom').value.trim(), text = $('#rv-text').value.trim();
    const chips = Array.from(picked).concat(custom ? [custom] : []);
    if (!st.overall && !chips.length && !text) { toast('先給個星星或選幾項'); return; }
    LS.set(reviewKey(id), { overall: st.overall, chips: Array.from(picked), custom, text, ts: Date.now() });
    const place = placeOf(card);
    try {
      const blob = await saveReview({ id, cityName: place.city, folder: place.folder, slot: '評價', data: { tag: '評價', zh: place.zh, local: place.local, who: S.player, date: today(), overall: st.overall, chips, text } });
      $('#rv-msg').textContent = S.server.url ? '已存好，評價卡已排進上傳清單，連上網路就會上傳。' : '已存在手機。連上家庭雲端後，再按一次存好評價就會上傳。';
      toast('評價已存好');
      if (blob && navigator.canShare === undefined) { /* 不支援分享也沒關係 */ }
    } catch (e) { toast('存評價失敗，請再試一次'); }
  };
  return 'home';
});

/* ---------- 頁面：住宿入住／退房記錄（/stay/:i/:phase） ---------- */
route('/stay/:i/:phase', (si, phase) => {
  const i = Number(si);
  const stay = STAYS[i], dates = STAY_DATES[i];
  if (!stay || !dates || (phase !== 'in' && phase !== 'out')) { location.hash = '#/trip'; return; }
  const card = registerStay(i);
  const isIn = phase === 'in';
  const tag = isIn ? '入住第一印象' : '退房總評';
  const rk = 'stay' + i + phase;
  const saved = LS.get(reviewKey(rk), { rows: {}, like: '', text: '' });
  const st = Object.assign({}, saved.rows || {});
  let like = saved.like || '';
  const LIKES = ['❤️ 很喜歡', '👍 還可以', '😐 普通', '👎 不太喜歡'];
  view(`${back('#/trip', '每日行程')}
    <div class="kicker">${isIn ? '入住' : '退房'} · ${esc(isIn ? dates.in : dates.out)}</div><h1>${esc(stayShortName(i))}</h1>
    <p class="sub">${isIn ? '剛住進來，想記錄一下嗎？照片和第一印象之後都能放進旅遊紀念手冊。' : '要退房了，想記錄一下這次的住宿嗎？照片和評價之後都能放進旅遊紀念手冊。'}</p>
    ${photoSetsHtml(card)}
    <h2>喜不喜歡這裡？</h2>
    <div class="money-chips" id="st-like">${LIKES.map((l) => `<button type="button" class="mchip${l === like ? ' on' : ''}" data-like="${esc(l)}">${esc(l)}</button>`).join('')}</div>
    <h2>幫每一項打星星</h2>
    <div class="card review-card">${STAY_ASPECTS.map((a) => `<div class="review-row"><span>${esc(a)}</span>${starRowHtml(a, st[a] || 0)}</div>`).join('')}</div>
    <label class="field"><span>自由評價（選填）</span><textarea class="text" id="st-text" rows="4" maxlength="400" placeholder="例如：離聖家堂很近，早上走路就到，樓中樓很有趣…">${esc(saved.text || '')}</textarea></label>
    <button type="button" class="btn block" id="st-save">存好評價，做成評價卡上傳</button>
    <p class="sub" id="st-msg" style="margin-top:8px">${S.server.url ? '' : '還沒連上家庭雲端，評價只存在這支手機。'}</p>`);
  bindStars(st);
  $$('[data-like]').forEach((b) => b.onclick = () => { like = like === b.dataset.like ? '' : b.dataset.like; $$('[data-like]').forEach((x) => x.classList.toggle('on', x.dataset.like === like)); });
  $('#st-save').onclick = async () => {
    const text = $('#st-text').value.trim();
    const rows = STAY_ASPECTS.map((a) => [a, st[a] || 0]);
    if (!like && !rows.some((r) => r[1]) && !text) { toast('先選喜不喜歡或打幾顆星'); return; }
    LS.set(reviewKey(rk), { rows: st, like, text, ts: Date.now() });
    const place = placeOf(card);
    try {
      await saveReview({ id: rk, cityName: place.city, folder: place.folder, slot: tag, data: { tag, zh: '住宿評價', local: stayShortName(i), who: S.player, date: today(), like: like.replace(/^\S+\s/, ''), rows, text } });
      LS.set('stay:prompt:' + (S.player || 'x') + ':' + i + ':' + phase, 'done');
      $('#st-msg').textContent = S.server.url ? '已存好，評價卡已排進上傳清單，連上網路就會上傳。' : '已存在手機。連上家庭雲端後，再按一次存好評價就會上傳。';
      toast('評價已存好');
    } catch (e) { toast('存評價失敗，請再試一次'); }
  };
  return 'home';
});

/* ---------- 入住／退房當天跳出來問 ---------- */
function stayPromptKey(i, phase) { return 'stay:prompt:' + (S.player || 'x') + ':' + i + ':' + phase; }
function nextStayPrompt() {
  const t = today();
  for (let i = 0; i < STAY_DATES.length; i++) {
    const d = STAY_DATES[i];
    for (const phase of ['out', 'in']) {
      const date = phase === 'in' ? d.in : d.out;
      const lastDay = phase === 'in' ? d.out : addDays(d.out, 1);   // 入住的提醒到退房日前都還會問；退房的提醒到隔天
      if (t < date || t > lastDay) continue;
      const v = LS.get(stayPromptKey(i, phase), '');
      if (v === 'done' || v === 'never' || v === 'later:' + t) continue;
      return { i, phase };
    }
  }
  return null;
}
function showStayPrompt(it) {
  if (document.getElementById('stay-modal')) return;
  const isIn = it.phase === 'in';
  const ov = document.createElement('div');
  ov.id = 'stay-modal'; ov.className = 'streak-modal-overlay';
  ov.innerHTML = `<div class="streak-modal-box"><div class="streak-modal-header"><b>${isIn ? '🏨 今天入住' : '🧳 今天退房'}</b><button type="button" class="streak-modal-close" id="sm-x" aria-label="關閉">✕</button></div>
    <p style="margin:6px 0 4px;font-weight:700">${esc(stayShortName(it.i))}</p>
    <p class="sub" style="margin:0 0 12px">${isIn ? '有沒有照片想記錄？喜不喜歡這裡？幫它打幾顆星，之後可以放進旅遊紀念手冊。' : '有沒有照片想記錄？這次住得喜不喜歡？幫它打星星並寫幾句，之後可以放進旅遊紀念手冊。'}</p>
    <div style="display:flex;flex-direction:column;gap:8px">
      <button type="button" class="btn block" id="sm-go">好，現在記錄</button>
      <button type="button" class="btn ghost block" id="sm-later">稍後再說</button>
      <button type="button" class="btn ghost block" id="sm-never">這次不用了</button></div></div>`;
  document.body.appendChild(ov);
  const k = stayPromptKey(it.i, it.phase);
  const close = () => ov.remove();
  $('#sm-x', ov).onclick = () => { LS.set(k, 'later:' + today()); close(); };
  $('#sm-later', ov).onclick = () => { LS.set(k, 'later:' + today()); close(); };
  $('#sm-never', ov).onclick = () => { LS.set(k, 'never'); close(); };
  $('#sm-go', ov).onclick = () => { LS.set(k, 'later:' + today()); close(); location.hash = '#/stay/' + it.i + '/' + it.phase; };
}
function stayPromptTick() {
  if (!S.player || document.getElementById('streak-modal') || document.getElementById('install-sheet') || document.getElementById('stay-modal') || document.getElementById('lotto-modal') || document.getElementById('diary-modal') || (typeof lottoDue === 'function' && lottoDue()) || LS.get('last_streak_dialog_date', '') !== today()) return;
  if ((location.hash || '').startsWith('#/onboard') || /^#\/(stay\/|stays|grid\/)/.test(location.hash || '')) return;
  const it = nextStayPrompt();
  if (it) showStayPrompt(it);
}
setInterval(stayPromptTick, 6000);
window.addEventListener('hashchange', () => setTimeout(stayPromptTick, 1500));


/* ---------- 住宿專頁（/stays）：隨時挑一個住宿點上傳照片，或補入住／退房記錄 ---------- */
route('/stays', () => {
  const t = today();
  const rows = STAY_DATES.map((d, i) => {
    registerStay(i);
    const now = t >= d.in && t <= d.out, soon = t < d.in;
    const tag = now ? '<span class="chip plan">現在住這裡</span>' : soon ? '' : '<span class="chip">已退房</span>';
    return `<div class="card stay-card${now ? ' now' : ''}">
      <div class="row" style="justify-content:space-between;align-items:center"><span class="stay-date">${esc(fmtDate(d.in))} → ${esc(fmtDate(d.out))}</span>${tag}</div>
      <h3 style="margin:6px 0 10px">${esc(stayShortName(i))}</h3>
      <a class="btn block" href="#/grid/stay${i}/P">📷 上傳這裡的照片</a>
      <div class="row" style="margin-top:8px"><a class="btn small ghost" href="#/stay/${i}/in">入住第一印象</a><a class="btn small ghost" href="#/stay/${i}/out">退房總評</a></div>
    </div>`;
  }).join('');
  view(`${back('#/trip', '每日行程')}
    <div class="kicker">STAYS</div><h1>🏨 住宿專頁</h1>
    <p class="sub">想到就上傳，不用等提醒。選一個住宿點，照片會存到雲端的「上傳日期／城市｜住宿」資料夾，之後做旅遊手冊直接用。</p>
    <div class="stack">${rows}</div>`);
  return 'home';
});
