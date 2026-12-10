'use strict';
/* v3.11 — 九宮格照片：一次挑至多 9 張，點兩格對調位置，3 種拼貼版型。
   拼貼上只寫：地點（中文＋當地語言，粗體）、拍攝者與日期（一般體）。
   依賴 app.js：route / view / back / esc / $ / $$ / LS / S / DB / CARD / CITY / toast / today / shrinkPhoto / loadBitmap / saveBlob / flush / award / slotKey / gridTheme。 */

/* 每張卡的地點名稱：[中文, 當地語言]。城市卡用該城市（港口）名稱。 */
const PLACE = {
  'barcelona-c1': ['巴塞隆納', 'Barcelona'], 'barcelona-c2': ['巴塞隆納', 'Barcelona'], 'barcelona-c3': ['巴塞隆納', 'Barcelona'],
  'barcelona-c4': ['巴塞隆納', 'Barcelona'], 'barcelona-c5': ['巴塞隆納', 'Barcelona'], 'barcelona-c6': ['巴塞隆納', 'Barcelona'], 'barcelona-c7': ['巴塞隆納', 'Barcelona'],
  'barcelona-s1': ['聖家堂', 'Sagrada Família'], 'barcelona-s2': ['米拉之家', 'Casa Milà (La Pedrera)'], 'barcelona-s3': ['聖保羅醫院', 'Hospital de Sant Pau'],
  'barcelona-s4': ['桂爾公園', 'Park Güell'], 'barcelona-s5': ['巴特略之家', 'Casa Batlló'], 'barcelona-s6': ['哥德區與聖誕市集', 'Barri Gòtic · Fira de Santa Llúcia'],
  'barcelona-s7': ['加泰隆尼亞音樂宮', 'Palau de la Música Catalana'], 'barcelona-s8': ['蒙特塞拉特', 'Montserrat'], 'barcelona-s9': ['桂爾宮', 'Palau Güell'],
  'barcelona-s10': ['波蓋利亞市場', 'Mercat de la Boqueria'], 'barcelona-s11': ['畢卡索美術館', 'Museu Picasso'], 'barcelona-s12': ['蒙特惠克山', 'Montjuïc'],
  'cruise-c1': ['馬賽', 'Marseille'], 'cruise-c2': ['熱那亞', 'Genova'], 'cruise-c3': ['那不勒斯', 'Napoli'], 'cruise-c4': ['巴勒摩', 'Palermo'],
  'cruise-c5': ['突尼西亞', 'Tunis · تونس'], 'cruise-c6': ['地中海', 'Mar Mediterráneo'],
  'cruise-s1': ['守護聖母院', 'Notre-Dame de la Garde'], 'cruise-s2': ['舊港與帕尼耶老城區', 'Vieux-Port · Le Panier'], 'cruise-s3': ['老城與新街', 'Caruggi · Via Garibaldi'],
  'cruise-s4': ['熱那亞舊港與燈塔', 'Porto Antico · La Lanterna'], 'cruise-s5': ['龐貝', 'Pompei'], 'cruise-s6': ['巴勒摩主教座堂', 'Cattedrale · Cappella Palatina'],
  'cruise-s7': ['巴拉羅市場與馬西莫劇院', 'Ballarò · Teatro Massimo'], 'cruise-s8': ['迦太基遺址', 'Carthage · قرطاج'], 'cruise-s9': ['西迪布賽義德', 'Sidi Bou Saïd'],
  'sevilla-c1': ['塞維亞', 'Sevilla'], 'sevilla-c2': ['塞維亞', 'Sevilla'], 'sevilla-c3': ['塞維亞', 'Sevilla'], 'sevilla-c4': ['塞維亞', 'Sevilla'],
  'sevilla-s1': ['塞維亞大教堂與吉拉達塔', 'Catedral y Giralda'], 'sevilla-s2': ['塞維亞王宮', 'Real Alcázar'], 'sevilla-s3': ['西班牙廣場', 'Plaza de España · Parque de María Luisa'],
  'sevilla-s4': ['特里亞納區', 'Triana'], 'sevilla-s5': ['西印度群島檔案館', 'Archivo de Indias'],
  'guadix-c1': ['瓜迪斯', 'Guadix'], 'guadix-c2': ['瓜迪斯', 'Guadix'], 'guadix-c3': ['格拉那達', 'Granada'],
  'guadix-s1': ['瓜迪斯洞穴屋區', 'Barrio de las Cuevas, Guadix'], 'guadix-s2': ['瓜迪斯大教堂', 'Catedral de Guadix'], 'guadix-s3': ['阿爾罕布拉宮', 'Alhambra'],
  'guadix-s4': ['阿爾拜辛與聖尼古拉斯觀景台', 'Albaicín · Mirador de San Nicolás'], 'guadix-s5': ['皇家禮拜堂與主教座堂', 'Capilla Real · Catedral de Granada'],
  'cordoba-c1': ['哥多華', 'Córdoba'], 'cordoba-c2': ['哥多華', 'Córdoba'],
  'cordoba-s1': ['哥多華大清真寺', 'Mezquita-Catedral'], 'cordoba-s2': ['羅馬橋與卡拉奧拉塔', 'Puente Romano · Torre de la Calahorra'],
  'cordoba-s3': ['猶太區與猶太會堂', 'Judería · Sinagoga'], 'cordoba-s4': ['基督教君主城堡', 'Alcázar de los Reyes Cristianos'],
  'madrid-c1': ['馬德里', 'Madrid'], 'madrid-c2': ['馬德里', 'Madrid'], 'madrid-c3': ['馬德里', 'Madrid'], 'madrid-c4': ['馬德里', 'Madrid'],
  'madrid-c5': ['馬德里', 'Madrid'], 'madrid-c6': ['馬德里', 'Madrid'], 'madrid-c7': ['馬德里', 'Madrid'],
  'madrid-s1': ['太陽門與主廣場', 'Puerta del Sol · Plaza Mayor'], 'madrid-s2': ['馬德里王宮', 'Palacio Real'], 'madrid-s3': ['普拉多美術館', 'Museo del Prado'],
  'madrid-s4': ['蘇菲亞王后藝術中心', 'Museo Reina Sofía'], 'madrid-s5': ['麗池公園', 'Parque del Retiro'], 'madrid-s6': ['托雷多', 'Toledo'],
  'madrid-s7': ['賽哥維亞', 'Segovia'], 'madrid-s8': ['國立考古博物館', 'Museo Arqueológico Nacional'],
};
/* 地點資訊：zh 中文、local 當地語言、folder 雲端資料夾裡的「地點名稱」 */
function placeOf(card) {
  const city = CITY[card.city] || { name: '' };
  const p = PLACE[card.id];
  const zh = p ? p[0] : String(card.title || '').replace(/（.*?）/g, '').trim();
  const local = p ? p[1] : '';
  return { zh, local, city: city.name, folder: zh === city.name ? '城市' : zh };
}

/* 不在內容檔裡的額外「地點」（遺址博物館、住宿等），由 places.js 登記，照片上傳共用同一套九宮格 */
const EXTRA_CARDS = {};
const GRID_LAYOUTS = [
  { id: 'classic', name: '紙本經典', sub: '米白底，3×3 整齊排列' },
  { id: 'hero', name: '大圖雜誌', sub: '第 1 格放大，其餘 8 格圍繞' },
  { id: 'film', name: '底片', sub: '深色底片條，3 排各 3 張' },
];
const GRID_SERIF = '"Didot","Bodoni 72","Playfair Display","Noto Serif TC","Songti TC",Georgia,serif';
const GRID_SANS = '"Helvetica Neue","Noto Sans TC","PingFang TC",Arial,sans-serif';

function gridCover(g, img, x, y, w, h, n, dark) {
  if (!img) {
    g.fillStyle = dark ? '#2B2926' : '#D9D2C2'; g.fillRect(x, y, w, h);
    g.fillStyle = dark ? '#6F695E' : '#9A9283'; g.font = '700 ' + Math.round(Math.min(w, h) * 0.3) + 'px ' + GRID_SANS;
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), x + w / 2, y + h / 2);
    return;
  }
  const iw = img.width, ih = img.height, s = Math.max(w / iw, h / ih), sw = w / s, sh = h / s;
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, x, y, w, h);
  g.restore();
}
/* 說明文字：第一行地點（粗體：中文＋當地語言），第二行拍攝者與日期（一般體） */
function gridCaption(g, x, y, maxW, ink, mute, place, who, date) {
  const line1 = place.local ? place.zh + '　' + place.local : place.zh;
  let size = 56;
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.font = '700 ' + size + 'px ' + GRID_SANS;
  while (size > 26 && g.measureText(line1).width > maxW) { size -= 2; g.font = '700 ' + size + 'px ' + GRID_SANS; }
  g.fillStyle = ink; g.fillText(line1, x, y + size);
  g.font = '400 34px ' + GRID_SANS; g.fillStyle = mute;
  g.fillText('拍攝：' + who + '　' + date.replace(/-/g, '.'), x, y + size + 58);
}
function gridDraw(cv, layout, imgs, place, who, date) {
  const W = 1500;
  if (layout === 'hero') {
    const m = 70, gap = 14, cell = (W - m * 2 - gap * 3) / 4, big = cell * 2 + gap;
    const gh = cell * 3 + gap * 2, H = m + gh + 60 + 170;
    cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, H);
    const pos = [[0, 0, big], [2, 0, cell], [3, 0, cell], [2, 1, cell], [3, 1, cell], [0, 2, cell], [1, 2, cell], [2, 2, cell], [3, 2, cell]];
    pos.forEach((p, i) => gridCover(g, imgs[i], m + p[0] * (cell + gap), m + p[1] * (cell + gap), p[2], p[2], i + 1, false));
    g.fillStyle = '#C2410C'; g.fillRect(m, m + gh + 40, 120, 6);
    gridCaption(g, m, m + gh + 70, W - m * 2, '#16150F', '#6C665A', place, who, date);
  } else if (layout === 'film') {
    const m = 90, gap = 20, band = 40, cell = (W - m * 2 - gap * 2) / 3, rowH = cell + band * 2;
    const H = 60 + rowH * 3 + gap * 2 + 60 + 170;
    cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    g.fillStyle = '#0E0D0C'; g.fillRect(0, 0, W, H);
    for (let r = 0; r < 3; r++) {
      const y = 60 + r * (rowH + gap);
      g.fillStyle = '#1D1B19'; g.fillRect(40, y, W - 80, rowH);
      g.fillStyle = '#0E0D0C';
      for (let x = 60; x < W - 70; x += 54) {
        g.fillRect(x, y + 9, 26, 22);
        g.fillRect(x, y + rowH - 31, 26, 22);
      }
      for (let c = 0; c < 3; c++) gridCover(g, imgs[r * 3 + c], m + c * (cell + gap), y + band, cell, cell, r * 3 + c + 1, true);
    }
    gridCaption(g, 90, 60 + rowH * 3 + gap * 2 + 50, W - 180, '#F3EDE0', '#B5AC9A', place, who, date);
  } else {
    const m = 70, gap = 14, cell = (W - m * 2 - gap * 2) / 3, gh = cell * 3 + gap * 2, H = m + gh + 60 + 170;
    cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    g.fillStyle = '#F1EDE4'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++) gridCover(g, imgs[i], m + (i % 3) * (cell + gap), m + Math.floor(i / 3) * (cell + gap), cell, cell, i + 1, false);
    g.fillStyle = '#16150F'; g.fillRect(m, m + gh + 40, W - m * 2, 3);
    gridCaption(g, m, m + gh + 70, W - m * 2, '#16150F', '#6C665A', place, who, date);
  }
  return cv;
}

route('/grid/:cardId/:key', (cardId, key) => {
  const card = CARD[cardId] || EXTRA_CARDS[cardId];
  const theme = card && gridTheme(card, key);
  if (!theme) { location.hash = '#/'; return; }
  const place = placeOf(card);
  const city = CITY[card.city] || { name: '' };
  let layout = LS.get('gridlayout', 'classic');
  if (!GRID_LAYOUTS.some((l) => l.id === layout)) layout = 'classic';
  const blobs = Array(9).fill(null);
  const urls = [];
  const bmps = new WeakMap();
  let sel = -1, busy = false;
  const isP = key === 'P';
  view(`${back(card.back || ('#/card/' + card.id), '回去')}<h1>${isP ? '上傳照片' : '九宮格：' + esc(theme.title)}</h1>
    <p class="sub"><b>${esc(place.zh)}</b>${place.local ? '　' + esc(place.local) : ''}。${isP ? '一次最多挑 9 張，再排每一格要放哪一張。' : esc(theme.desc)}</p>
    <label class="btn block gp-pick">選照片（一次最多 9 張）<input type="file" id="gp-files" accept="image/*" multiple></label>
    <div class="slots" id="slots"></div>
    <p class="sub" id="gp-hint" style="margin:8px 0"></p>
    <div class="flt-tabs" id="gp-tabs"></div>
    <p class="sub" id="gp-lsub" style="margin:0 0 6px"></p>
    <div class="flt-preview"><canvas id="gp-canvas" aria-label="拼貼預覽"></canvas></div>
    <div class="stack" style="margin-top:8px">
      <button class="btn block" id="gp-up" type="button">上傳到家庭雲端</button>
      <button class="btn ghost block" id="gp-save" type="button">存到手機</button>
    </div>
    <p class="sub" id="gp-msg" style="margin-top:8px">${S.server.url ? '' : '還沒連上家庭雲端，可以先存到手機。'}</p>`);

  const filled = () => blobs.filter(Boolean).length;
  const bitmapOf = async (b) => {
    if (!b) return null;
    if (!bmps.has(b)) { try { bmps.set(b, await loadBitmap(b)); } catch (e) { return null; } }
    return bmps.get(b);
  };
  let drawing = false, again = false;
  const redraw = async () => {
    const cv = $('#gp-canvas'); if (!cv) return;
    if (drawing) { again = true; return; }
    drawing = true;
    try {
      const imgs = [];
      for (let i = 0; i < 9; i++) imgs.push(await bitmapOf(blobs[i]));
      gridDraw(cv, layout, imgs, place, S.player, today());
    } catch (e) { /* 預覽失敗時，上傳仍可進行 */ }
    drawing = false;
    if (again) { again = false; redraw(); }
  };
  const paint = () => {
    urls.splice(0).forEach((u) => { try { URL.revokeObjectURL(u); } catch (e) { } });
    const box = $('#slots'); if (!box) return;
    box.innerHTML = blobs.map((b, i) => {
      if (b) { const u = URL.createObjectURL(b); urls.push(u); return `<div class="slot filled${sel === i ? ' sel' : ''}" data-i="${i}" role="button" tabindex="0" aria-label="第 ${i + 1} 格，點一下選取"><img src="${u}" alt=""><i class="gp-num">${i + 1}</i><button type="button" class="gp-rm" data-rm="${i}" aria-label="移除第 ${i + 1} 格">✕</button></div>`; }
      return `<div class="slot${sel === i ? ' sel' : ''}" data-i="${i}" role="button" tabindex="0" aria-label="第 ${i + 1} 格，空的">${i + 1}</div>`;
    }).join('');
    const n = filled();
    $('#gp-hint').textContent = (sel >= 0 ? '已選第 ' + (sel + 1) + ' 格，再點另一格就會對調。' : '點一格，再點另一格，兩張照片就會對調位置。') + '　已放 ' + n + ' / 9 張。';
    $('#gp-tabs').innerHTML = GRID_LAYOUTS.map((l) => `<button type="button" class="chip flt-tab${l.id === layout ? ' on' : ''}" data-lay="${l.id}">${esc(l.name)}</button>`).join('');
    $('#gp-lsub').textContent = (GRID_LAYOUTS.find((l) => l.id === layout) || {}).sub || '';
    $('#gp-up').disabled = n < 1 || busy;
    $$('.slot', box).forEach((el) => {
      const i = Number(el.dataset.i);
      el.onclick = async (ev) => {
        if (ev.target.closest('[data-rm]')) return;
        if (sel < 0) { sel = i; paint(); return; }
        if (sel === i) { sel = -1; paint(); return; }
        const a = sel; sel = -1;
        const t = blobs[a]; blobs[a] = blobs[i]; blobs[i] = t;
        for (const j of [a, i]) { if (blobs[j]) await DB.put(slotKey(cardId, key, j), blobs[j]); else await DB.del(slotKey(cardId, key, j)); }
        paint(); redraw();
      };
    });
    $$('[data-rm]', box).forEach((b) => b.onclick = async () => {
      const i = Number(b.dataset.rm); blobs[i] = null; sel = -1;
      await DB.del(slotKey(cardId, key, i)); paint(); redraw();
    });
    $$('[data-lay]').forEach((b) => b.onclick = () => { layout = b.dataset.lay; LS.set('gridlayout', layout); paint(); redraw(); });
  };
  (async () => {
    for (let i = 0; i < 9; i++) blobs[i] = (await DB.get(slotKey(cardId, key, i)).catch(() => null)) || null;
    paint(); redraw();
  })();

  $('#gp-files').onchange = async (ev) => {
    const files = Array.from(ev.target.files || []);
    if (!files.length) return;
    const empty = []; blobs.forEach((b, i) => { if (!b) empty.push(i); });
    const use = files.slice(0, empty.length);
    if (!empty.length) toast('9 格都放滿了，先移除一張再選');
    else if (files.length > empty.length) toast('只剩 ' + empty.length + ' 格，多的 ' + (files.length - empty.length) + ' 張沒放進去');
    for (let k = 0; k < use.length; k++) {
      const out = await shrinkPhoto(use[k]);
      blobs[empty[k]] = out; await DB.put(slotKey(cardId, key, empty[k]), out);
      paint();
    }
    ev.target.value = '';
    redraw();
  };
  const makeBlob = () => new Promise((res) => $('#gp-canvas').toBlob(res, 'image/jpeg', 0.9));
  $('#gp-save').onclick = async () => {
    if (!filled()) { toast('先選照片'); return; }
    await redraw();
    const out = await makeBlob(); if (!out) return;
    saveBlob(out, place.zh + '-' + today() + '.jpg');
  };
  $('#gp-up').onclick = async () => {
    if (!filled()) { toast('先選照片'); return; }
    if (!S.server.url) { toast('請先到「我的」連上家庭雲端，或先按「存到手機」'); return; }
    busy = true; paint();
    try {
      await redraw();
      const out = await makeBlob();
      await DB.put(slotKey(cardId, key, 'collage'), out);
      const base = { player: S.player, cardId: card.id, cardTitle: place.folder, city: city.name, theme: theme.title, date: today() };
      const ts = Date.now();
      for (let i = 0; i < 9; i++) {
        if (!blobs[i]) continue;
        await DB.qPut({ id: 'p:' + slotKey(cardId, key, i) + ':' + ts, type: 'photo', ts: ts + i, key: slotKey(cardId, key, i), meta: Object.assign({ slot: i + 1, kind: 'original' }, base) });
      }
      await DB.qPut({
        id: 'p:' + slotKey(cardId, key, 'collage') + ':' + ts, type: 'photo', ts: ts + 9, key: slotKey(cardId, key, 'collage'),
        meta: Object.assign({ slot: 0, kind: 'collage' }, base),
        award: { key: 'grid|' + card.id + '|' + key, points: 20, label: '九宮格：' + place.zh, cardId: card.id },
      });
      $('#gp-msg').textContent = '已排進上傳清單，連上網路就會上傳到「' + today() + '／' + city.name + '｜' + place.folder + '」。';
      toast('已排進上傳清單');
      flush();
    } catch (e) { toast('排進上傳清單失敗，請再試一次'); }
    busy = false; paint();
  };
  return 'home';
});
