/* 日記本（v3.19）：每天的景點 → 每個景點可以做很多頁，頁面用拼貼編輯器做（/grid/dy<景點>/D<頁碼>） */
const DIARY_CUSTOM_KEY = 'diary:custom', DIARY_REN_KEY = 'diary:rename', DIARY_PAGES_KEY = 'diary:pages';
function diaryAll() {
  const ren = LS.get(DIARY_REN_KEY, {}), cus = LS.get(DIARY_CUSTOM_KEY, []);
  return DIARY_DAYS.slice().reverse().map((day) => {
    const list = (DIARY_SPOTS[day.d] || []).map((s) => ({ id: s[0], zh: (ren[s[0]] || {}).zh || s[1], local: (ren[s[0]] || {}).local != null ? ren[s[0]].local : s[2], paras: s[3], custom: false }))
      .concat(cus.filter((c) => c.date === day.d).map((c) => ({ id: c.id, zh: c.zh, local: c.local || '', paras: [], custom: true })));
    return Object.assign({}, day, { spots: list });
  });
}
function diarySpot(spotId) {
  for (const d of diaryAll()) { const s = d.spots.find((x) => x.id === spotId); if (s) return Object.assign({ day: d }, s); }
  return null;
}
function registerDiary(spotId) {
  const s = diarySpot(spotId); if (!s) return null;
  const id = 'dy' + spotId;
  EXTRA_CARDS[id] = { id, title: s.zh, city: s.day.cityKey, cityName: s.day.city, type: 'spot', themes: [], back: '#/diary/' + spotId, diary: { spotId, date: s.day.d, paras: s.paras } };
  PLACE[id] = [s.zh, s.local];
  return EXTRA_CARDS[id];
}
const diaryPages = (spotId) => LS.get(DIARY_PAGES_KEY, {})[spotId] || 0;
const diaryDone = (spotId, k) => LS.get('diary:done', []).includes('dy' + spotId + '|D' + k);

route('/diary', () => {
  const days = diaryAll();
  const total = days.reduce((n, d) => n + d.spots.reduce((m, s) => m + diaryPages(s.id), 0), 0);
  view(`${back('#/', '回首頁')}<h1>📖 我們的日記本</h1>
    <p class="sub">每天去過的景點都在這裡。點一個景點，就可以幫它做日記頁：挑照片、挑介紹段落、寫心情和評語，不限制頁數。目前全家共 ${total} 頁（這支手機上的）。</p>
    ${days.map((d) => `<h2>${esc(d.d.slice(5).replace('-', '/'))}　${esc(d.city)}</h2>
      ${d.spots.map((s) => { const n = diaryPages(s.id); return `<a class="card link" href="#/diary/${esc(s.id)}" style="display:block"><b>${esc(s.zh)}</b>${s.local ? '<br><span class="sub" style="font-size:13px">' + esc(s.local) + '</span>' : ''}<br><span class="sub" style="font-size:13px">${n ? '已做 ' + n + ' 頁' : '還沒做'}</span></a>`; }).join('')}
      <button type="button" class="btn ghost" data-addspot="${esc(d.d)}">＋ 新增這天的景點</button>`).join('')}`);
  $$('[data-addspot]').forEach((b) => b.onclick = () => {
    const zh = (prompt('景點名稱（中文）') || '').trim(); if (!zh) return;
    const local = (prompt('當地語言名稱（可空白）') || '').trim();
    const cus = LS.get(DIARY_CUSTOM_KEY, []); cus.push({ id: 'c' + Date.now().toString(36), date: b.dataset.addspot, zh, local });
    LS.set(DIARY_CUSTOM_KEY, cus); route_refresh();
  });
  return 'home';
});
function route_refresh() { const h = location.hash; location.hash = '#/'; setTimeout(() => { location.hash = h; }, 0); }

route('/diary/:spotId', (spotId) => {
  const s = diarySpot(spotId); if (!s) { location.hash = '#/diary'; return; }
  const cid = 'dy' + spotId, n = diaryPages(spotId);
  const paint = () => {
    const pages = Array.from({ length: diaryPages(spotId) }, (_, i) => i + 1);
    view(`${back('#/diary', '日記本')}<h1>${esc(s.zh)}</h1>
      <p class="sub">${s.local ? esc(s.local) + '　' : ''}${esc(s.day.d)}　${esc(s.day.city)}</p>
      ${s.paras.length ? `<details class="read"><summary>看這個景點的介紹（${s.paras.length} 段）</summary><div class="inner reading">${s.paras.map((p, i) => { const who = (META.likes['pick:dp-' + spotId + '.' + i] || []).concat(LS.get('likes', {})['pick:dp-' + spotId + '.' + i] ? [S.player] : []).filter((x, k, a) => a.indexOf(x) === k); return `<p>${esc(p)}${who.length ? '<br><span class="sub" style="font-size:12px">已被 ' + esc(who.join('、')) + ' 用在日記頁</span>' : ''}</p>`; }).join('')}</div></details>` : '<p class="sub">這個景點沒有預寫介紹，可以自己寫。</p>'}
      <h2>日記頁</h2>
      ${pages.map((k) => `<a class="card link" href="#/grid/${cid}/D${k}" style="display:block"><b>第 ${k} 頁</b>　<span class="sub">${diaryDone(spotId, k) ? '已上傳過' : '還沒上傳'}</span></a>`).join('') || '<p class="sub">還沒有日記頁。</p>'}
      <button type="button" class="btn block" id="dy-new">＋ 新增一頁</button>
      <button type="button" class="btn ghost block" id="dy-ren" style="margin-top:10px">修改景點名稱</button>`);
    $('#dy-new').onclick = () => {
      const m = LS.get(DIARY_PAGES_KEY, {}); m[spotId] = (m[spotId] || 0) + 1; LS.set(DIARY_PAGES_KEY, m);
      registerDiary(spotId); location.hash = '#/grid/' + cid + '/D' + m[spotId];
    };
    $('#dy-ren').onclick = () => {
      const zh = (prompt('景點名稱（中文）', s.zh) || '').trim(); if (!zh) return;
      const local = prompt('當地語言名稱', s.local);
      const r = LS.get(DIARY_REN_KEY, {}); r[spotId] = { zh, local: local == null ? s.local : local.trim() }; LS.set(DIARY_REN_KEY, r);
      location.hash = '#/diary'; setTimeout(() => { location.hash = '#/diary/' + spotId; }, 0);
    };
  };
  registerDiary(spotId);
  paint();
  if (S.server.url) apiGet({ action: 'feed', date: today() }).then(syncMeta).then(() => { if (location.hash === '#/diary/' + spotId) paint(); }).catch(() => { });
  return 'home';
});

/* 新版第一次打開：問有沒有寫日記 */
function diaryIntro() {
  if (!S.player || LS.get('diary:intro', '') === 'v3.22' || document.querySelector('.streak-modal-overlay, #install-sheet') || (typeof lottoDue === 'function' && lottoDue())) return;
  if (/^#\/(onboard|grid|diary|wall)/.test(location.hash || '')) return;
  const ov = document.createElement('div'); ov.id = 'diary-modal'; ov.className = 'streak-modal-overlay';
  ov.innerHTML = `<div class="streak-modal-box"><div class="streak-modal-header"><b>📖 日記本</b><button type="button" class="streak-modal-close" id="di-x" aria-label="關閉">✕</button></div>
    <p style="margin:6px 0 12px;font-weight:700">旅行進行到一半了，你有寫日記了嗎？</p>
    <div style="display:flex;flex-direction:column;gap:8px"><button type="button" class="btn block" id="di-yes">有，我寫了，看看別人寫的</button>
    <button type="button" class="btn ghost block" id="di-no">還沒寫，現在去寫</button></div></div>`;
  document.body.appendChild(ov);
  const done = (h) => { LS.set('diary:intro', 'v3.22'); ov.remove(); if (h) location.hash = h; };
  $('#di-x', ov).onclick = () => done('');
  $('#di-yes', ov).onclick = () => done('#/wall');
  $('#di-no', ov).onclick = () => done('#/diary');
}
setInterval(diaryIntro, 4000);
