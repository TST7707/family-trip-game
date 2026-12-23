/* 步數統計（v3.25）：每人每天一筆，可補登、可修改；家人在雲端互相看得到（借用「讚」表存資料，不用改 Apps Script） */
const STEPS_START = '2026-12-09', STEPS_BASE = 28500;
const stDays = () => LS.get('steps:day', {});           // 這支手機登記過的 { 'date|who': n }
function stCloud() {                                      // 雲端：{ 'date|who': 最大值 }
  const out = {};
  Object.keys(META.likes || {}).forEach((k) => {
    if (k.slice(0, 3) !== 'st|') return;
    const p = k.split('|'); if (p.length !== 4 || !(META.likes[k] || []).length) return;
    const key = p[1] + '|' + p[2], n = Number(p[3]); if (!(n > 0)) return;
    if (!(out[key] > n)) out[key] = n;
  });
  return out;
}
function stMerged() { const c = stCloud(), l = stDays(), o = Object.assign({}, c); Object.keys(l).forEach((k) => { o[k] = Math.max(o[k] || 0, l[k]); }); return o; }
function stepsTotal() { const m = stMerged(); const sum = Object.keys(m).reduce((a, k) => a + m[k], 0); return Math.max(S.familySteps, STEPS_BASE + sum); }
function stCloudPut(date, who, n, off) {
  const id = 'st|' + date + '|' + who + '|' + n;
  DB.qPut({ id: 'l:' + id, type: 'like', factId: id, player: S.player, on: !off }).then(flush);
}
function stepsSet(date, who, n, src) {
  const d = stDays(), k = date + '|' + who, old = d[k];
  if (old && old !== n) stCloudPut(date, who, old, true);
  if (old !== n) stCloudPut(date, who, n, false);
  d[k] = n; LS.set('steps:day', d);
  const log = LS.get('steps_log', []).filter((x) => !(x.date === date && x.who === who)); log.push({ date, who, n, src, by: S.player, ts: Date.now() }); LS.set('steps_log', log);
  S.familySteps = STEPS_BASE + Object.keys(stMerged()).reduce((a, x) => a + stMerged()[x], 0);
  award({ key: 'steps|' + date + '|' + who, points: 15, label: '步行貢獻：' + who + '・' + n + ' 步（' + src + '）' });
}
function stMigrate() {                                    // 舊紀錄（只存在這支手機）一次補上雲端
  if (LS.get('steps:migrated', false)) return;
  const sum = {}; LS.get('steps_log', []).forEach((l) => { const k = l.date + '|' + l.who; sum[k] = (sum[k] || 0) + l.n; });
  const d = stDays();
  Object.keys(sum).forEach((k) => { if (!d[k]) { d[k] = sum[k]; const p = k.split('|'); stCloudPut(p[0], p[1], sum[k], false); } });
  LS.set('steps:day', d); LS.set('steps:migrated', true);
}
function stNames() {
  const set = new Set([S.player].concat(S.family || [], MONEY_PEOPLE).filter(Boolean));
  Object.keys(stMerged()).forEach((k) => set.add(k.split('|')[1]));
  return Array.from(set);
}
function stDates() {
  const out = [], end = today() < '2027-01-06' ? today() : '2027-01-06';
  for (let t = new Date(STEPS_START + 'T12:00:00'); ; t.setDate(t.getDate() + 1)) {
    const s = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
    if (s > end) break; out.push(s);
  }
  return out;
}

/* 登記視窗：可選日期（補登）、可修改（同一天同一個人再登記就是覆蓋） */
function openStepsDialog(pre) {
  if (document.getElementById('steps-modal')) return;
  pre = pre || {};
  const names = stNames(), dates = stDates().slice().reverse(), lastSrc = LS.get('steps:src', STEP_SOURCES[0]);
  const ov = document.createElement('div'); ov.id = 'steps-modal'; ov.className = 'streak-modal-overlay';
  ov.innerHTML = `<div class="streak-modal-box"><div class="streak-modal-header"><b>登記步數</b><button type="button" class="streak-modal-close" id="st-x" aria-label="關閉">✕</button></div>
    <label class="field"><span>哪一天</span><select class="text" id="st-d">${dates.map((d) => `<option value="${d}"${d === (pre.date || today()) ? ' selected' : ''}>${d.slice(5).replace('-', '/')}${d === today() ? '（今天）' : ''}</option>`).join('')}</select></label>
    <label class="field"><span>步數提供者（誰走的）</span><select class="text" id="st-who">${names.map((n) => `<option${n === (pre.who || S.player) ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
    <label class="field"><span>這一天的總步數（同一天再登記會覆蓋）</span><input class="text" id="st-n" type="number" inputmode="numeric" min="1" placeholder="例如 12000" value="${pre.n || ''}"></label>
    <label class="field"><span>步數來源</span><select class="text" id="st-src">${STEP_SOURCES.map((x) => `<option${x === lastSrc ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select></label>
    <p class="sub" id="st-old" style="margin:4px 0"></p>
    <button type="button" class="btn block" id="st-ok" style="margin-top:12px">登記</button></div>`;
  document.body.appendChild(ov);
  const upd = () => { const v = stMerged()[$('#st-d', ov).value + '|' + $('#st-who', ov).value]; $('#st-old', ov).textContent = v ? '目前記錄：' + v.toLocaleString() + ' 步，登記後會改成新的數字' : ''; };
  $('#st-d', ov).onchange = $('#st-who', ov).onchange = upd; upd();
  $('#st-x', ov).onclick = () => ov.remove();
  $('#st-ok', ov).onclick = () => {
    const n = parseInt(String($('#st-n', ov).value).replace(/,/g, ''), 10);
    if (isNaN(n) || n <= 0) return toast('請輸入正確的數字');
    const date = $('#st-d', ov).value, who = $('#st-who', ov).value, src = $('#st-src', ov).value;
    LS.set('steps:src', src); stepsSet(date, who, n, src);
    toast('已登記 ' + who + ' ' + date.slice(5).replace('-', '/') + '　' + n.toLocaleString() + ' 步'); ov.remove(); render();
  };
}

route('/steps', () => {
  stMigrate();
  const paint = () => {
    const m = stMerged(), dates = stDates(), names = stNames().filter((n) => dates.some((d) => m[d + '|' + n]) || n === S.player || MONEY_PEOPLE.includes(n));
    const tot = {}; names.forEach((n) => { tot[n] = dates.reduce((a, d) => a + (m[d + '|' + n] || 0), 0); });
    const grand = names.reduce((a, n) => a + tot[n], 0);
    const rows = dates.slice().reverse().map((d) => {
      const vals = names.map((n) => m[d + '|' + n] || 0), mx = Math.max.apply(null, vals), sum = vals.reduce((a, b) => a + b, 0);
      return `<tr><th>${d.slice(5).replace('-', '/')}</th>${names.map((n, i) => `<td data-d="${d}" data-w="${esc(n)}" class="st-c${vals[i] && vals[i] === mx ? ' st-top' : ''}">${vals[i] ? vals[i].toLocaleString() : '<span style="opacity:.3">＋</span>'}</td>`).join('')}<td><b>${sum ? sum.toLocaleString() : '—'}</b></td></tr>`;
    }).join('');
    view(`${back('#/tools', '遊戲間')}<h1>👣 步數統計</h1>
      <p class="sub">每個人每一天的步數。點表格裡任何一格可以補登或修改（同一天同一個人再登記會覆蓋）。🥇 是那天走最多的人。全家累計約 ${(STEPS_BASE + grand).toLocaleString()} 步（含出發前 ${STEPS_BASE.toLocaleString()} 步）。</p>
      <button type="button" class="btn block" id="st-add">＋ 登記或補登步數</button>
      <div style="overflow-x:auto;margin-top:12px"><table class="st-table" style="border-collapse:collapse;font-size:13px;min-width:100%">
        <thead><tr><th>日期</th>${names.map((n) => `<th>${esc(n)}</th>`).join('')}<th>合計</th></tr></thead>
        <tbody>${rows}</tbody>
        <tfoot><tr><th>總計</th>${names.map((n) => `<td><b>${tot[n].toLocaleString()}</b></td>`).join('')}<td><b>${grand.toLocaleString()}</b></td></tr></tfoot></table></div>`);
    $('#st-add').onclick = () => openStepsDialog();
    $$('.st-c').forEach((c) => c.onclick = () => openStepsDialog({ date: c.dataset.d, who: c.dataset.w, n: m[c.dataset.d + '|' + c.dataset.w] || '' }));
    const st = document.createElement('style'); st.textContent = '.st-table th,.st-table td{padding:7px 6px;border-bottom:1px solid rgba(128,128,128,.25);text-align:right;white-space:nowrap}.st-table th:first-child{text-align:left}.st-top{font-weight:800;color:#C2410C}.st-top::before{content:"🥇 ";font-size:11px}'; if (!document.getElementById('st-style')) { st.id = 'st-style'; document.head.appendChild(st); }
  };
  paint();
  if (S.server.url) apiGet({ action: 'feed', date: today() }).then(syncMeta).then(() => { if (location.hash === '#/steps') paint(); }).catch(() => { });
  return 'tools';
});
