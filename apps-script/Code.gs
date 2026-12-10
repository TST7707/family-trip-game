/**
 * 家族任務遊戲：照片上傳、分數、留言、讚、主辦人後台
 * 這段程式貼在一份 Google 試算表的「擴充功能 → Apps Script」裡。
 * 只要改下面三行，其他都不用動。
 * 不會再自動清空：從 v5 起一切都正式記錄。同一個名字（不分大小寫、前後空白）在不同裝置算同一個玩家。
 */
const FOLDER_ID = '請貼上共享雲端硬碟資料夾的 ID';     // 資料夾網址最後那一串英數字（不要貼整段網址）
const FAMILY_CODE = '請自己設一組家庭密碼';             // 家人加入時要用
const ADMIN_CODE = '請設一組只有主辦人知道的後台密碼';   // 後台刪人、清空、設定截止時間用

/* ---------- 以下不用改 ---------- */

const DOCS_FOLDER = '住宿確認';   // 訂房確認單放這個子資料夾（在 FOLDER_ID 裡面），只有輸入家庭密碼的人讀得到

/* 帳本不放在 SHEETS 裡：後台「清空」不會刪掉帳 */
const LEDGER = '帳本';
const LEDGER_HEADERS = ['id', 'date', 'item', 'amount', 'cur', 'payer', 'split', 'by', 'ts', 'cat'];   // v6：新增 cat（花費分類，做圓餅圖用）

const SHEETS = {
  '分數': ['id', 'player', 'points', 'label', 'cardId', 'date', 'ts'],
  '照片': ['id', 'player', 'kind', 'slot', 'city', 'cardId', 'cardTitle', 'theme', 'date', 'fileId', 'ts'],
  '讚': ['factId', 'player', 'ts'],
  '留言': ['id', 'fileId', 'player', 'text', 'ts'],
  '設定': ['key', 'value'],
};

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.code !== FAMILY_CODE) return json_({ ok: false, error: '家庭密碼不對' });
  if (p.action === 'ping') return json_({ ok: true, version: 6 });
  if (p.action === 'mine') return json_(mine_(p.player || ''));
  if (p.action === 'expenses') return json_(expenses_());
  if (p.action === 'videoFolder') return json_(videoFolder_(p));
  if (p.action === 'feed') return json_(feed_(p.date || ''));
  if (p.action === 'image') return json_(image_(p.id));
  if (p.action === 'docs') return json_(docs_());
  if (p.action === 'doc') return json_(doc_(p.id));
  return json_({ ok: false, error: 'unknown action' });
}

function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'bad json' }); }
  if (body.code !== FAMILY_CODE) return json_({ ok: false, error: '家庭密碼不對' });
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    switch (body.action) {
      case 'score': return json_(saveScores_(body.entries || []));
      case 'photo': return json_(savePhoto_(body));
      case 'comment': return json_(saveComment_(body));
      case 'like': return json_(saveLike_(body));
      case 'expense': return json_(saveExpense_(body));
      case 'admin': return json_(admin_(body));
      default: return json_({ ok: false, error: 'unknown action' });
    }
  } finally {
    lock.releaseLock();
  }
}

/* 第一次用：在編輯器上方選 setup 再按「執行」。會建立工作表、檢查資料夾，並取消舊的 12/7 自動清空排程。 */
function setup() {
  Object.keys(SHEETS).forEach((n) => sheet_(n, SHEETS[n]));
  const folder = DriveApp.getFolderById(FOLDER_ID);
  removeResetTriggers_();
  Logger.log('設定完成，照片會存到：' + folder.getName() + '。不會再自動清空。');
}

function removeResetTriggers_() {
  ScriptApp.getProjectTriggers().forEach((t) => {
    if (t.getHandlerFunction() === 'resetAll') ScriptApp.deleteTrigger(t);
  });
}

/* 一次性：在編輯器上方選 resetKeepSimon 再按「執行」。
   只保留 Simon 的分數，其他分數、照片、留言、讚全部清掉，並取消 12/7 自動清空。 */
function resetKeepSimon() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try { removeResetTriggers_(); resetCore_('Simon'); } finally { lock.releaseLock(); }
  Logger.log('已清空，只保留 Simon 的分數。12/7 不會再自動清空。');
}

/* 舊排程呼叫的名字；保留函式但不再排程。 */
function resetAll() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try { resetCore_(); } finally { lock.releaseLock(); }
}

/* keep：要保留分數的玩家名字（不分大小寫）；留空就全部清掉 */
function resetCore_(keep) {
  const k = norm_(keep);
  Object.keys(SHEETS).forEach((n) => {
    if (n === '設定') return;
    const sh = sheet_(n, SHEETS[n]);
    if (n === '分數' && k) { removeRows_(sh, SHEETS[n].length, (r) => norm_(r[1]) !== k); return; }
    const last = sh.getLastRow();
    if (last > 1) sh.deleteRows(2, last - 1);
  });
  setSetting_('deleted', '[]');   // 被刪掉的玩家名單也清空
  const root = DriveApp.getFolderById(FOLDER_ID);
  const it = root.getFolders();
  while (it.hasNext()) {
    const f = it.next();
    if (f.getName() !== DOCS_FOLDER) f.setTrashed(true);   // 日期資料夾整包丟到垃圾桶；住宿確認保留
  }
  const props = PropertiesService.getScriptProperties();
  props.setProperty('EPOCH', String(Number(props.getProperty('EPOCH') || 0) + 1));
}

function sheet_(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(headers);
    sh.setFrozenRows(1);
  }
  return sh;
}

function existingIds_(sh) {
  const n = sh.getLastRow();
  if (n < 2) return new Set();
  return new Set(sh.getRange(2, 1, n - 1, 1).getValues().map(function (r) { return String(r[0]); }));
}

function dataRows_(sh, ncols) {
  const n = sh.getLastRow();
  if (n < 2) return [];
  return sh.getRange(2, 1, n - 1, ncols).getValues();
}

function removeRows_(sh, ncols, pred) {
  const rows = dataRows_(sh, ncols);
  for (let i = rows.length - 1; i >= 0; i--) {
    if (pred(rows[i])) sh.deleteRow(i + 2);
  }
}

function deletedSet_() {
  let list = [];
  try { list = JSON.parse(getSetting_('deleted') || '[]'); } catch (e) { list = []; }
  const s = new Set(list.map(norm_));
  return { has: (name) => s.has(norm_(name)) };
}

/* 同一個名字不分大小寫、前後空白都算同一個人 */
function norm_(name) { return String(name || '').trim().replace(/\s+/g, ' ').toLowerCase(); }

/* 找雲端上已經有的寫法；沒有就用這次輸入的 */
function canon_(name) {
  const n = String(name || '').trim().replace(/\s+/g, ' ');
  const k = norm_(n);
  if (!k) return n;
  const hit = dataRows_(sheet_('分數', SHEETS['分數']), 2).find((r) => norm_(r[1]) === k);
  return hit ? String(hit[1]) : n;
}

/* 把 id 開頭的玩家名字換成統一寫法，避免同一題在兩台裝置各算一次 */
function canonId_(id, raw, name) {
  id = String(id);
  const i = id.indexOf('|');
  if (i > 0 && norm_(id.slice(0, i)) === norm_(raw)) return name + id.slice(i);
  return id;
}

/* 換新裝置時，把這個玩家在雲端的分數紀錄抓回去 */
function mine_(player) {
  const name = canon_(player);
  const k = norm_(name);
  if (!k) return { ok: true, name: name, entries: [] };
  const entries = dataRows_(sheet_('分數', SHEETS['分數']), 7).filter((r) => norm_(r[1]) === k).map((r) => ({
    id: String(r[0]), player: String(r[1]), points: Number(r[2]) || 0, label: String(r[3]), cardId: String(r[4]), date: dateStr_(r[5]), ts: Number(r[6]) || 0,
  }));
  const props = PropertiesService.getScriptProperties();
  return { ok: true, name: name, entries: entries, epoch: Number(props.getProperty('EPOCH') || 0) };
}

function getSetting_(k) {
  const sh = sheet_('設定', SHEETS['設定']);
  const row = dataRows_(sh, 2).find((r) => String(r[0]) === k);
  return row ? String(row[1]) : '';
}

function setSetting_(k, v) {
  const sh = sheet_('設定', SHEETS['設定']);
  const rows = dataRows_(sh, 2);
  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i][0]) === k) { sh.getRange(i + 2, 2).setValue(v); return; }
  }
  sh.appendRow([k, v]);
}

function sanitize_(s) {
  return String(s || '').replace(/[\/\\:*?"<>|]/g, '·').slice(0, 60) || '未命名';
}

function saveScores_(entries) {
  const sh = sheet_('分數', SHEETS['分數']);
  const seen = existingIds_(sh);
  const deleted = deletedSet_();
  const rows = [];
  const names = {};
  entries.forEach(function (x) {
    if (!x || !x.id) return;
    const k = norm_(x.player);
    const name = names[k] || (names[k] = canon_(x.player));
    const id = canonId_(x.id, x.player, name);
    if (seen.has(id) || deleted.has(name)) return;
    seen.add(id);
    rows.push([id, name, Number(x.points) || 0, x.label || '', x.cardId || '', "'" + (x.date || ''), x.ts || Date.now()]);
  });
  if (rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, SHEETS['分數'].length).setValues(rows);
  return { ok: true, added: rows.length };
}

function subfolder_(parent, name) {
  const it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}

function savePhoto_(b) {
  const sh = sheet_('照片', SHEETS['照片']);
  if (existingIds_(sh).has(String(b.id))) return { ok: true, duplicate: true };
  b.player = canon_(b.player);
  if (deletedSet_().has(b.player)) return { ok: true, skipped: true };
  const root = DriveApp.getFolderById(FOLDER_ID);
  const day = subfolder_(root, b.date || 'unknown');
  const place = subfolder_(day, sanitize_((b.city || '') + '｜' + (b.cardTitle || '')));
  const folder = subfolder_(place, sanitize_(b.theme || '九宮格'));
  const suffix = b.kind === 'collage' ? '-九宮格' : (b.kind === 'task' ? '-任務' : '-' + b.slot);
  const name = (b.player || '家人') + suffix + '.jpg';
  const blob = Utilities.newBlob(Utilities.base64Decode(b.data), b.mime || 'image/jpeg', name);
  const file = folder.createFile(blob);
  if (b.kind === 'collage') {
    try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (err) { /* 管理員不允許也沒關係，網頁會改用縮圖 */ }
  }
  sh.appendRow([b.id, b.player, b.kind, b.slot, b.city, b.cardId, b.cardTitle, b.theme, "'" + (b.date || ''), file.getId(), Date.now()]);
  return { ok: true, fileId: file.getId() };
}

function saveComment_(b) {
  const sh = sheet_('留言', SHEETS['留言']);
  if (!b.id || existingIds_(sh).has(String(b.id))) return { ok: true, duplicate: true };
  b.player = canon_(b.player);
  if (deletedSet_().has(b.player)) return { ok: true, skipped: true };
  sh.appendRow([b.id, b.fileId, b.player, String(b.text || '').slice(0, 80), b.ts || Date.now()]);
  return { ok: true };
}

function saveLike_(b) {
  const sh = sheet_('讚', SHEETS['讚']);
  b.player = canon_(b.player);
  if (deletedSet_().has(b.player)) return { ok: true, skipped: true };
  const rows = dataRows_(sh, 3);
  const exists = rows.some((r) => String(r[0]) === String(b.factId) && String(r[1]) === String(b.player));
  if (b.on && !exists) sh.appendRow([b.factId, b.player, Date.now()]);
  if (!b.on && exists) removeRows_(sh, 3, (r) => String(r[0]) === String(b.factId) && String(r[1]) === String(b.player));
  return { ok: true };
}

/* 主辦人後台：刪人、設定截止時間、清空全部。需要 ADMIN_CODE。 */
function admin_(b) {
  if (String(b.admin) !== ADMIN_CODE) return { ok: false, error: '後台密碼不對' };
  if (b.op === 'check') return { ok: true };
  if (b.op === 'setCutoff') {
    const v = String(b.value || '').trim();
    if (v && !/^\d{1,2}:\d{2}$/.test(v)) return { ok: false, error: '時間格式請寫成 21:30' };
    setSetting_('cutoff', v);
    return { ok: true };
  }
  if (b.op === 'deletePlayer') {
    const name = String(b.name || '');
    if (!name) return { ok: false, error: '沒有名字' };
    let deleted = [];
    try { deleted = JSON.parse(getSetting_('deleted') || '[]'); } catch (e) { deleted = []; }
    if (deleted.indexOf(name) < 0) deleted.push(name);
    setSetting_('deleted', JSON.stringify(deleted));
    const k = norm_(name);
    removeRows_(sheet_('分數', SHEETS['分數']), 7, (r) => norm_(r[1]) === k);
    removeRows_(sheet_('留言', SHEETS['留言']), 5, (r) => norm_(r[2]) === k);
    removeRows_(sheet_('讚', SHEETS['讚']), 3, (r) => norm_(r[1]) === k);
    removeRows_(sheet_('照片', SHEETS['照片']), 11, function (r) {
      if (norm_(r[1]) !== k) return false;
      try { DriveApp.getFileById(String(r[9])).setTrashed(true); } catch (err) { /* 檔案已不在就略過 */ }
      return true;
    });
    return { ok: true };
  }
  if (b.op === 'wipe') {
    resetCore_(String(b.keep || ''));
    return { ok: true };
  }
  return { ok: false, error: 'unknown op' };
}

function feed_(date) {
  const deleted = deletedSet_();
  const players = {};
  const scoreRows = dataRows_(sheet_('分數', SHEETS['分數']), 7).filter((r) => !deleted.has(r[1]));
  scoreRows.forEach(function (r) {
    const name = String(r[1]);
    const p = players[norm_(name)] || (players[norm_(name)] = { name: name, total: 0, today: 0 });
    p.total += Number(r[2]) || 0;
    if (dateStr_(r[5]) === date) p.today += Number(r[2]) || 0;
  });
  const recent = scoreRows.slice(-40).reverse().map(function (r) {
    return { player: r[1], label: r[3], points: Number(r[2]) || 0, date: dateStr_(r[5]) };
  });
  const collages = [];
  const photoRows = dataRows_(sheet_('照片', SHEETS['照片']), 11);
  for (let i = photoRows.length - 1; i >= 0 && collages.length < 60; i--) {
    const r = photoRows[i];
    if (r[2] !== 'collage' || deleted.has(r[1])) continue;
    collages.push({ player: r[1], city: r[4], cardTitle: r[6], theme: r[7], date: dateStr_(r[8]), fileId: r[9] });
  }
  const likes = {};
  const likeLog = [];
  dataRows_(sheet_('讚', SHEETS['讚']), 3).forEach(function (r) {
    if (deleted.has(r[1])) return;
    (likes[r[0]] = likes[r[0]] || []).push(r[1]);
    if (String(r[0]).indexOf('#') > 0) likeLog.push({ factId: r[0], player: r[1], ts: Number(r[2]) || 0 });
  });
  const comments = {};
  dataRows_(sheet_('留言', SHEETS['留言']), 5).forEach(function (r) {
    if (deleted.has(r[2])) return;
    (comments[r[1]] = comments[r[1]] || []).push({ player: r[2], text: r[3] });
  });
  Object.keys(comments).forEach(function (k) { comments[k] = comments[k].slice(-10); });
  const list = Object.keys(players).map(function (k) { return players[k]; }).sort(function (a, b) { return b.total - a.total; });
  const props = PropertiesService.getScriptProperties();
  return {
    ok: true,
    players: list,
    collages: collages,
    recent: recent,
    likes: likes,
    likeLog: likeLog.slice(-400),
    comments: comments,
    cutoff: getSetting_('cutoff'),
    epoch: Number(props.getProperty('EPOCH') || 0),
  };
}

function image_(id) {
  const ph = sheet_('照片', SHEETS['照片']);
  const ids = dataRows_(ph, 10).map(function (r) { return String(r[9]); });
  if (ids.indexOf(String(id)) < 0) return { ok: false, error: 'not found' };
  const file = DriveApp.getFileById(id);
  const blob = file.getBlob();
  return { ok: true, dataUrl: 'data:' + blob.getContentType() + ';base64,' + Utilities.base64Encode(blob.getBytes()) };
}

function docsFolder_() {
  const it = DriveApp.getFolderById(FOLDER_ID).getFoldersByName(DOCS_FOLDER);
  return it.hasNext() ? it.next() : null;
}

function docs_() {
  const folder = docsFolder_();
  if (!folder) return { ok: true, files: [] };
  const files = [];
  const it = folder.getFiles();
  while (it.hasNext()) { const f = it.next(); files.push({ id: f.getId(), name: f.getName() }); }
  files.sort(function (a, b) { return a.name < b.name ? -1 : 1; });
  return { ok: true, files: files };
}

function doc_(id) {
  const folder = docsFolder_();
  if (!folder) return { ok: false, error: '找不到「' + DOCS_FOLDER + '」資料夾' };
  const it = folder.getFiles();
  while (it.hasNext()) {
    const f = it.next();
    if (f.getId() === String(id)) {
      const blob = f.getBlob();
      return { ok: true, name: f.getName(), dataUrl: 'data:' + blob.getContentType() + ';base64,' + Utilities.base64Encode(blob.getBytes()) };
    }
  }
  return { ok: false, error: '找不到這份確認單' };
}

function dateStr_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  return String(v);
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}


/* ---------- 記帳與分帳（v4） ---------- */
function expenses_() {
  const sh = sheet_(LEDGER, LEDGER_HEADERS);
  const items = dataRows_(sh, LEDGER_HEADERS.length).filter((r) => r[0]).map((r) => ({
    id: String(r[0]),
    date: r[1] instanceof Date ? Utilities.formatDate(r[1], 'Asia/Taipei', 'yyyy-MM-dd') : String(r[1]),
    item: String(r[2]), amount: Number(r[3]), cur: String(r[4]), payer: String(r[5]),
    split: String(r[6]).split(',').filter(String), by: String(r[7]), ts: String(r[8]), cat: String(r[9] || ''),
  }));
  return { ok: true, items: items };
}
function saveExpense_(b) {
  const sh = sheet_(LEDGER, LEDGER_HEADERS);
  if (!sh.getRange(1, 10).getValue()) sh.getRange(1, 10).setValue('cat');   // 舊的帳本補上分類欄標題
  if (b.op === 'add' && b.e) {
    const e = b.e;
    if (!e.id || existingIds_(sh).has(String(e.id))) return { ok: true, duplicate: true };
    const amount = Number(e.amount);
    if (!(amount > 0)) return { ok: false, error: '金額不對' };
    sh.appendRow([String(e.id), "'" + String(e.date || ''), String(e.item || '').slice(0, 60), amount, String(e.cur || 'EUR'),
      String(e.payer || ''), (e.split || []).join(','), String(e.by || ''), String(e.ts || Date.now()), String(e.cat || '')]);
    return { ok: true };
  }
  if (b.op === 'del' && b.id) {
    removeRows_(sh, LEDGER_HEADERS.length, (r) => String(r[0]) === String(b.id));
    return { ok: true };
  }
  return { ok: false, error: 'bad expense op' };
}


/* ---------- 影片資料夾（v6）：建立「上傳日期 / 城市｜卡片名稱 / 影片」，回傳 Drive 資料夾網址，家人直接在 Drive 上傳影片 ---------- */
function videoFolder_(p) {
  const root = DriveApp.getFolderById(FOLDER_ID);
  const day = subfolder_(root, sanitize_(p.date || 'unknown'));
  const place = subfolder_(day, sanitize_((p.city || '') + '｜' + (p.cardTitle || '')));
  const folder = subfolder_(place, '影片');
  let shared = false;
  try { folder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.EDIT); shared = true; } catch (err) { /* 管理員不允許連結分享時，家人需要已經是上層資料夾的編輯者 */ }
  return { ok: true, url: folder.getUrl(), shared: shared };
}
