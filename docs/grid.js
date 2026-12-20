'use strict';
/* v3.17 — 照片拼貼：一次挑 2–12 張，點兩格對調位置，雜誌風／拼貼風／相冊風共 7 種版型。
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
const GRID_MAX = 12, GRID_MIN = 2;
const GRID_FAMILIES = [
  { id: 'mag', name: '雜誌風', layouts: [
    { id: 'mag-cover', name: '封面大圖', sub: '第 1 張滿版當封面，其餘排在下方' },
    { id: 'mag-split', name: '雙欄專題', sub: '左邊一張大圖，右邊小圖拼成一欄' } ] },
  { id: 'col', name: '拼貼風', layouts: [
    { id: 'col-rows', name: '整齊拼貼', sub: '依照片比例排成整齊的列' },
    { id: 'col-mosaic', name: '馬賽克', sub: '大大小小的方塊緊密拼成一整塊' } ] },
  { id: 'alb', name: '相冊風', layouts: [
    { id: 'alb-polaroid', name: '拍立得', sub: '米色底，白框相片微微歪斜' },
    { id: 'alb-paper', name: '紙本相簿', sub: '深色內頁，白邊相片貼上相角' },
    { id: 'alb-film', name: '底片', sub: '深色底片條' } ] },
];
const GRID_LAYOUTS = GRID_FAMILIES.reduce((a, f) => a.concat(f.layouts.map((l) => Object.assign({ fam: f.id }, l))), []);
const GRID_OLD = { classic: 'col-rows', hero: 'mag-cover', film: 'alb-film' };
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
/* 心情小語：用家人挑的句式和自己寫的字，印在拼貼最下方（沒選就不印） */
let GRID_NOTE = '';
function gridNoteLines(g) {
  if (!GRID_NOTE) return [];
  g.font = '400 40px ' + GRID_SANS;
  const out = [];
  Array.from('「' + GRID_NOTE + '」').forEach((ch) => {
    const cur = out.length ? out[out.length - 1] : '';
    if (!out.length || g.measureText(cur + ch).width > 1300) out.push(ch); else out[out.length - 1] = cur + ch;
  });
  return out;
}
function gridExtra() {
  if (!GRID_NOTE) return 0;
  const g = document.createElement('canvas').getContext('2d');
  return 28 + gridNoteLines(g).length * 58;
}
/* 說明文字：第一行地點（粗體：中文＋當地語言），第二行拍攝者與日期（一般體），第三段起是心情小語 */
function gridCaption(g, x, y, maxW, ink, mute, place, who, date) {
  const line1 = place.local ? place.zh + '　' + place.local : place.zh;
  let size = 56;
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.font = '700 ' + size + 'px ' + GRID_SANS;
  while (size > 26 && g.measureText(line1).width > maxW) { size -= 2; g.font = '700 ' + size + 'px ' + GRID_SANS; }
  g.fillStyle = ink; g.fillText(line1, x, y + size);
  g.font = '400 34px ' + GRID_SANS; g.fillStyle = mute;
  g.fillText('拍攝：' + who + '　' + date.replace(/-/g, '.'), x, y + size + 58);
  const lines = gridNoteLines(g);
  if (lines.length) {
    g.font = '400 40px ' + GRID_SANS; g.fillStyle = ink;
    lines.forEach((ln, k) => g.fillText(ln, x, y + size + 58 + 28 + 40 + k * 58));
  }
}
const gridAr = (img) => (img ? Math.min(1.8, Math.max(0.62, img.width / img.height)) : 1);
/* 依比例排成幾列（每列填滿寬度），回傳每格方塊與總高度 */
function gridRows(imgs, x, y, W, gap) {
  const n = imgs.length, rows = n <= 3 ? 1 : n <= 8 ? 2 : 3;
  const sizes = []; let left = n;
  for (let r = 0; r < rows; r++) { const k = Math.ceil(left / (rows - r)); sizes.push(k); left -= k; }
  const boxes = []; let idx = 0, cy = y;
  sizes.forEach((k) => {
    const row = imgs.slice(idx, idx + k), sum = row.reduce((s, im) => s + gridAr(im), 0);
    const h = (W - gap * (k - 1)) / sum; let cx = x;
    row.forEach((im, j) => { const w = gridAr(im) * h; boxes.push({ i: idx + j, x: cx, y: cy, w, h }); cx += w + gap; });
    idx += k; cy += h + gap;
  });
  return { boxes, h: cy - gap - y };
}
/* 遞迴對切，大小隨張數分配 */
function gridMosaic(ids, x, y, w, h, gap, out) {
  if (!ids.length) return;
  if (ids.length === 1) { out.push({ i: ids[0], x, y, w, h }); return; }
  const a = Math.floor(ids.length / 2), A = ids.slice(0, a), B = ids.slice(a);
  if (w >= h) { const w1 = (w - gap) * A.length / ids.length; gridMosaic(A, x, y, w1, h, gap, out); gridMosaic(B, x + w1 + gap, y, w - w1 - gap, h, gap, out); }
  else { const h1 = (h - gap) * A.length / ids.length; gridMosaic(A, x, y, w, h1, gap, out); gridMosaic(B, x, y + h1 + gap, w, h - h1 - gap, gap, out); }
}
const gridIds = (n) => Array.from({ length: n }, (_, i) => i);
function gridCanvas(cv, W, H, bg) {
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, W, H); return g;
}
/* 每個版型：先算出高度，再畫。imgs 是依序排好的照片（沒有照片時用空格子示範） */
const GRID_DRAW = {
  'mag-cover'(cv, imgs, place, who, date) {
    const W = 1500, n = imgs.length, heroH = 1000, M = 60, gap = 12;
    const rest = imgs.slice(1), rr = rest.length ? gridRows(rest, M, heroH + 30, W - M * 2, gap) : { boxes: [], h: -30 };
    const capY = heroH + 30 + rr.h + 60, H = capY + 40 + 170 + gridExtra();
    const g = gridCanvas(cv, W, H, '#FFFFFF');
    gridCover(g, imgs[0], 0, 0, W, heroH, 1, false);
    rr.boxes.forEach((b) => gridCover(g, rest[b.i], b.x, b.y, b.w, b.h, b.i + 2, false));
    g.fillStyle = '#C2410C'; g.fillRect(M, capY, 120, 6);
    gridCaption(g, M, capY + 30, W - M * 2, '#16150F', '#6C665A', place, who, date);
  },
  'mag-split'(cv, imgs, place, who, date) {
    const W = 1500, M = 70, gap = 14, colH = 1150, n = imgs.length;
    const leftW = n >= 8 ? 700 : 860, rx = M + leftW + gap, rw = W - M - rx;
    const H = M + colH + 60 + 170 + gridExtra();
    const g = gridCanvas(cv, W, H, '#F6F3EC');
    gridCover(g, imgs[0], M, M, leftW, colH, 1, false);
    const boxes = []; gridMosaic(gridIds(n - 1), rx, M, rw, colH, gap, boxes);
    boxes.forEach((b) => gridCover(g, imgs[b.i + 1], b.x, b.y, b.w, b.h, b.i + 2, false));
    g.fillStyle = '#16150F'; g.fillRect(M, M + colH + 40, W - M * 2, 3);
    gridCaption(g, M, M + colH + 70, W - M * 2, '#16150F', '#6C665A', place, who, date);
  },
  'col-rows'(cv, imgs, place, who, date) {
    const W = 1500, M = 60, gap = 12, rr = gridRows(imgs, M, M, W - M * 2, gap);
    const H = M + rr.h + 70 + 170 + gridExtra();
    const g = gridCanvas(cv, W, H, '#FFFFFF');
    rr.boxes.forEach((b) => gridCover(g, imgs[b.i], b.x, b.y, b.w, b.h, b.i + 1, false));
    g.fillStyle = '#16150F'; g.fillRect(M, M + rr.h + 40, W - M * 2, 3);
    gridCaption(g, M, M + rr.h + 70, W - M * 2, '#16150F', '#6C665A', place, who, date);
  },
  'col-mosaic'(cv, imgs, place, who, date) {
    const W = 1500, M = 60, gap = 12, S = W - M * 2, H = M + S + 70 + 170 + gridExtra();
    const g = gridCanvas(cv, W, H, '#F1EDE4');
    const boxes = []; gridMosaic(gridIds(imgs.length), M, M, S, S, gap, boxes);
    boxes.forEach((b) => gridCover(g, imgs[b.i], b.x, b.y, b.w, b.h, b.i + 1, false));
    g.fillStyle = '#C2410C'; g.fillRect(M, M + S + 40, 120, 6);
    gridCaption(g, M, M + S + 70, W - M * 2, '#16150F', '#6C665A', place, who, date);
  },
  'alb-polaroid'(cv, imgs, place, who, date) {
    const W = 1500, M = 90, gap = 56, n = imgs.length, cols = (n <= 4 ? 2 : 3), rows = Math.ceil(n / cols);
    const pw = (W - M * 2 - gap * (cols - 1)) / cols, side = 24, ph = pw + 72, ps = pw - side * 2;
    const gh = rows * ph + (rows - 1) * gap, H = M + gh + 90 + 170 + gridExtra();
    const g = gridCanvas(cv, W, H, '#E6DCC8');
    const rot = [-2.6, 1.8, -1.2, 2.8, -2, 1.2, -2.8, 2.2, -1.6, 1.6, -2.2, 2.6];
    for (let i = 0; i < n; i++) {
      const r = Math.floor(i / cols), c = i % cols, inRow = Math.min(cols, n - r * cols);
      const rowW = inRow * pw + (inRow - 1) * gap, x0 = (W - rowW) / 2 + c * (pw + gap), y0 = M + r * (ph + gap);
      g.save(); g.translate(x0 + pw / 2, y0 + ph / 2); g.rotate(rot[i % 12] * Math.PI / 180);
      g.shadowColor = 'rgba(40,30,15,.35)'; g.shadowBlur = 22; g.shadowOffsetY = 8;
      g.fillStyle = '#FBFAF6'; g.fillRect(-pw / 2, -ph / 2, pw, ph);
      g.shadowColor = 'transparent';
      gridCover(g, imgs[i], -pw / 2 + side, -ph / 2 + side, ps, ps, i + 1, false);
      g.restore();
    }
    g.fillStyle = '#16150F'; g.fillRect(M, M + gh + 40, W - M * 2, 3);
    gridCaption(g, M, M + gh + 70, W - M * 2, '#16150F', '#5E584B', place, who, date);
  },
  'alb-paper'(cv, imgs, place, who, date) {
    const W = 1500, M = 90, gap = 44, n = imgs.length, cols = n <= 4 ? 2 : n <= 9 ? 3 : 4, rows = Math.ceil(n / cols);
    const cw = (W - M * 2 - gap * (cols - 1)) / cols, ch = cw * 0.75, mat = 14;
    const gh = rows * ch + (rows - 1) * gap, H = M + gh + 70 + 170 + gridExtra();
    const g = gridCanvas(cv, W, H, '#2A2622');
    for (let i = 0; i < n; i++) {
      const r = Math.floor(i / cols), c = i % cols, inRow = Math.min(cols, n - r * cols);
      const rowW = inRow * cw + (inRow - 1) * gap, x = (W - rowW) / 2 + c * (cw + gap), y = M + r * (ch + gap);
      g.fillStyle = '#F3EDE0'; g.fillRect(x, y, cw, ch);
      gridCover(g, imgs[i], x + mat, y + mat, cw - mat * 2, ch - mat * 2, i + 1, true);
      const k = Math.min(34, cw * 0.1); g.fillStyle = '#C9B98F';
      [[x, y, 1, 1], [x + cw, y, -1, 1], [x, y + ch, 1, -1], [x + cw, y + ch, -1, -1]].forEach(([px, py, sx, sy]) => {
        g.beginPath(); g.moveTo(px, py); g.lineTo(px + sx * k, py); g.lineTo(px, py + sy * k); g.closePath(); g.fill();
      });
    }
    g.fillStyle = '#C9B98F'; g.fillRect(M, M + gh + 40, 120, 6);
    gridCaption(g, M, M + gh + 70, W - M * 2, '#F3EDE0', '#B5AC9A', place, who, date);
  },
  'alb-film'(cv, imgs, place, who, date) {
    const W = 1500, n = imgs.length, per = n === 1 ? 1 : n === 2 ? 2 : n === 3 ? 3 : n === 4 ? 2 : n <= 9 ? 3 : 4, rows = Math.ceil(n / per);
    const m = 90, gap = 20, band = 40, cell = (W - m * 2 - gap * (per - 1)) / per, rowH = cell + band * 2;
    const H = 60 + rowH * rows + gap * (rows - 1) + 60 + 170 + gridExtra();
    const g = gridCanvas(cv, W, H, '#0E0D0C');
    for (let r = 0; r < rows; r++) {
      const y = 60 + r * (rowH + gap), inRow = Math.min(per, n - r * per);
      g.fillStyle = '#1D1B19'; g.fillRect(40, y, W - 80, rowH);
      g.fillStyle = '#0E0D0C';
      for (let x = 60; x < W - 70; x += 54) { g.fillRect(x, y + 9, 26, 22); g.fillRect(x, y + rowH - 31, 26, 22); }
      const rowW = inRow * cell + (inRow - 1) * gap;
      for (let c = 0; c < inRow; c++) gridCover(g, imgs[r * per + c], (W - rowW) / 2 + c * (cell + gap), y + band, cell, cell, r * per + c + 1, true);
    }
    gridCaption(g, 90, 60 + rowH * rows + gap * (rows - 1) + 50, W - 180, '#F3EDE0', '#B5AC9A', place, who, date);
  },
};
function gridDraw(cv, layout, imgs, place, who, date, note) {
  GRID_NOTE = String(note || '').trim();
  (GRID_DRAW[layout] || GRID_DRAW['col-rows'])(cv, imgs, place, who, date);
  return cv;
}

/* ---------- 心情小語：家人點選句式，也可以自己寫 ---------- */
const NOTE_BASE = [
  { t: '天氣', chips: ['天晴雲交替', '豔陽高照', '冷風呼呼', '陰陰涼涼', '小雨綿綿', '霧氣濛濛', '風好大', '藍天白雲', '夕陽好美'] },
  { t: '心情', chips: ['超開心', '好放鬆', '被治癒了', '好感動', '有點累', '肚子餓了', '好期待', '想再來一次', '家人都在，很幸福'] },
];
const NOTE_EXTRA = {
  'barcelona-s8': [
    { t: '山上的風景', chips: ['岩石形狀好奇特', '雲霧在腳下', '走小路好舒服', '纜車好刺激', '空氣好清新', '像到了另一個世界'] },
    { t: '聽少年合唱團', chips: ['歌聲好乾淨', '像天使唱歌', '聽到起雞皮疙瘩', '男孩們好認真', '想跟著一起唱', '安靜到心都靜下來'] },
  ],
};
for (let i = 0; i < 6; i++) NOTE_EXTRA['stay' + i] = [{ t: '這個住的地方', chips: ['房間好舒服', '床好好睡', '窗外風景很美', '離景點很近', '早餐很棒', '有點吵', '很有家的感覺', '想再住一次'] }];
function noteGroups(card) { return NOTE_BASE.concat(NOTE_EXTRA[card.id] || []); }

/* ---------- 地點小介紹（顯示在照片上傳區下方，也出現在拼貼頁） ---------- */
const PLACE_INTRO = {
  'barcelona-s8': {
    title: '🎶 小知識：蒙瑟拉特少年合唱團',
    body: [
      '蒙瑟拉特的修道院裡，住著歐洲最古老的少年合唱團之一，叫 Escolania（艾斯科拉尼亞）。文件顯示，這裡 14 世紀就有宗教和音樂學校，合唱團自己的說法是「在蒙瑟拉特唱了七百年」。',
      '現在有大約 46 到 48 個男孩，年紀 9 到 14 歲，從加泰隆尼亞各地來。他們不只唱歌，也在這裡上學、吃飯、玩耍，要通過聲音、成績、適應力和人緣的考驗才能進來。',
      '他們最有名的兩首歌：中午的〈Salve Regina〉（聖母頌），還有〈Virolai〉，這是獻給黑聖母的歌，詞是詩人 Jacint Verdaguer 1880 年寫的，大家叫它「四月玫瑰（Rosa d\'abril）」。',
      '傳統上平日中午前後會唱，傍晚有晚禱；週六合唱團不唱，週日有彌撒。但時間會隨學校行事曆和節日改變，聖誕假期更要小心，請到現場看公告或查 escolania.cat。',
      '聽的時候可以想：這些孩子和你們差不多大，每天要站在這麼大的教堂裡唱歌，是什麼感覺？',
    ],
  },
};
function placeIntroHtml(card) {
  const it = card && PLACE_INTRO[card.id]; if (!it) return '';
  return `<details class="read" style="margin-top:12px"><summary>${esc(it.title)}</summary><div class="inner reading">${it.body.map((t) => `<p>${esc(t)}</p>`).join('')}</div></details>`;
}

route('/grid/:cardId/:key', (cardId, key) => {
  if (/^stay\d+$/.test(cardId) && typeof registerStay === 'function') registerStay(Number(cardId.slice(4)));
  const card = CARD[cardId] || EXTRA_CARDS[cardId];
  const theme = card && gridTheme(card, key);
  if (!theme) { location.hash = '#/'; return; }
  const place = placeOf(card);
  const city = CITY[card.city] || { name: '' };
  let layout = LS.get('gridlayout', 'mag-cover');
  if (GRID_OLD[layout]) layout = GRID_OLD[layout];
  if (!GRID_LAYOUTS.some((l) => l.id === layout)) layout = 'mag-cover';
  const blobs = Array(GRID_MAX).fill(null);
  const nk = 'gridnote:' + cardId;
  const nst = LS.get(nk, { chips: [], text: '' });
  const picked = new Set(nst.chips || []);
  const noteText = () => { const t = ($('#gp-ntext') ? $('#gp-ntext').value : (nst.text || '')).trim(); return Array.from(picked).concat(t ? [t] : []).join('・'); };
  const urls = [];
  const bmps = new WeakMap();
  let sel = -1, busy = false;
  const isP = key === 'P';
  view(`${back(card.back || ('#/card/' + card.id), '回去')}<h1>${isP ? '上傳照片' : '照片拼貼：' + esc(theme.title)}</h1>
    <p class="sub"><b>${esc(place.zh)}</b>${place.local ? '　' + esc(place.local) : ''}。${isP ? '一次挑 2 到 12 張，再選版型、調整順序。' : esc(theme.desc)}</p>
    <label class="btn block gp-pick">選照片（2–12 張）<input type="file" id="gp-files" accept="image/*" multiple></label>
    <div class="slots" id="slots"></div>
    <p class="sub" id="gp-hint" style="margin:8px 0"></p>
    ${placeIntroHtml(card)}
    <h2>寫一句心情（選填）</h2>
    <div class="card" id="gp-note">${noteGroups(card).map((gr) => `<p class="section-label">${esc(gr.t)}</p><div class="money-chips">${gr.chips.map((c) => `<button type="button" class="mchip${picked.has(c) ? ' on' : ''}" data-nchip="${esc(c)}">${esc(c)}</button>`).join('')}</div>`).join('')}
      <label class="field"><span>自己寫（選填，會印在拼貼最下面）</span><input class="text" id="gp-ntext" maxlength="60" placeholder="例如：今天的雲好像棉花糖" value="${esc(nst.text || '')}"></label></div>
    <div class="flt-tabs" id="gp-fam"></div>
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
      for (const b of blobs) if (b) imgs.push(await bitmapOf(b));
      while (imgs.length < GRID_MIN) imgs.push(null);   // 還沒選照片時，用空格示範版型
      gridDraw(cv, layout, imgs, place, S.player, today(), noteText());
    } catch (e) { /* 預覽失敗時，上傳仍可進行 */ }
    drawing = false;
    if (again) { again = false; redraw(); }
  };
  const saveNote = () => { LS.set(nk, { chips: Array.from(picked), text: ($('#gp-ntext') ? $('#gp-ntext').value : '') }); redraw(); };
  $$('[data-nchip]').forEach((b) => b.onclick = () => { const c = b.dataset.nchip; if (picked.has(c)) picked.delete(c); else picked.add(c); b.classList.toggle('on', picked.has(c)); saveNote(); });
  $('#gp-ntext').oninput = () => saveNote();
  const famOf = () => (GRID_LAYOUTS.find((l) => l.id === layout) || {}).fam || 'mag';
  const paint = () => {
    urls.splice(0).forEach((u) => { try { URL.revokeObjectURL(u); } catch (e) { } });
    const box = $('#slots'); if (!box) return;
    box.innerHTML = blobs.map((b, i) => {
      if (b) { const u = URL.createObjectURL(b); urls.push(u); return `<div class="slot filled${sel === i ? ' sel' : ''}" data-i="${i}" role="button" tabindex="0" aria-label="第 ${i + 1} 格，點一下選取"><img src="${u}" alt=""><i class="gp-num">${i + 1}</i><button type="button" class="gp-rm" data-rm="${i}" aria-label="移除第 ${i + 1} 張">✕</button></div>`; }
      return `<div class="slot${sel === i ? ' sel' : ''}" data-i="${i}" role="button" tabindex="0" aria-label="第 ${i + 1} 格，空的">${i + 1}</div>`;
    }).join('');
    const n = filled();
    $('#gp-hint').textContent = (sel >= 0 ? '已選第 ' + (sel + 1) + ' 格，再點另一格就會對調。' : '點一格，再點另一格，兩張照片就會對調位置。') + '　已放 ' + n + ' / ' + GRID_MAX + ' 張' + (n < GRID_MIN ? '（至少要 ' + GRID_MIN + ' 張）' : '') + '。';
    const fam = famOf();
    $('#gp-fam').innerHTML = GRID_FAMILIES.map((f) => `<button type="button" class="chip flt-tab${f.id === fam ? ' on' : ''}" data-fam="${f.id}">${esc(f.name)}</button>`).join('');
    $('#gp-tabs').innerHTML = GRID_FAMILIES.find((f) => f.id === fam).layouts.map((l) => `<button type="button" class="chip flt-tab${l.id === layout ? ' on' : ''}" data-lay="${l.id}">${esc(l.name)}</button>`).join('');
    $('#gp-lsub').textContent = (GRID_LAYOUTS.find((l) => l.id === layout) || {}).sub || '';
    $('#gp-up').disabled = n < GRID_MIN || busy;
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
    $$('[data-fam]').forEach((b) => b.onclick = () => { layout = GRID_FAMILIES.find((f) => f.id === b.dataset.fam).layouts[0].id; LS.set('gridlayout', layout); paint(); redraw(); });
    $$('[data-lay]').forEach((b) => b.onclick = () => { layout = b.dataset.lay; LS.set('gridlayout', layout); paint(); redraw(); });
  };
  (async () => {
    for (let i = 0; i < GRID_MAX; i++) blobs[i] = (await DB.get(slotKey(cardId, key, i)).catch(() => null)) || null;
    paint(); redraw();
  })();

  $('#gp-files').onchange = async (ev) => {
    const files = Array.from(ev.target.files || []);
    if (!files.length) return;
    const empty = []; blobs.forEach((b, i) => { if (!b) empty.push(i); });
    const use = files.slice(0, empty.length);
    if (!empty.length) toast(GRID_MAX + ' 格都放滿了，先移除一張再選');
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
    if (filled() < GRID_MIN) { toast('至少要選 ' + GRID_MIN + ' 張'); return; }
    if (!S.server.url) { toast('請先到「我的」連上家庭雲端，或先按「存到手機」'); return; }
    busy = true; paint();
    try {
      await redraw();
      const out = await makeBlob();
      await DB.put(slotKey(cardId, key, 'collage'), out);
      const base = { player: S.player, cardId: card.id, cardTitle: place.folder, city: city.name, theme: theme.title, date: today() };
      const ts = Date.now();
      for (let i = 0; i < GRID_MAX; i++) {
        if (!blobs[i]) continue;
        await DB.qPut({ id: 'p:' + slotKey(cardId, key, i) + ':' + ts, type: 'photo', ts: ts + i, key: slotKey(cardId, key, i), meta: Object.assign({ slot: i + 1, kind: 'original' }, base) });
      }
      await DB.qPut({
        id: 'p:' + slotKey(cardId, key, 'collage') + ':' + ts, type: 'photo', ts: ts + GRID_MAX, key: slotKey(cardId, key, 'collage'),
        meta: Object.assign({ slot: 0, kind: 'collage' }, base),
        award: { key: 'grid|' + card.id + '|' + key, points: 20, label: '照片拼貼：' + place.zh, cardId: card.id },
      });
      LS.set(nk, { chips: [], text: '' });
      $('#gp-msg').textContent = '已排進上傳清單，連上網路就會上傳到「' + today() + '／' + city.name + '｜' + place.folder + '」。';
      toast('已排進上傳清單');
      flush();
    } catch (e) { toast('排進上傳清單失敗，請再試一次'); }
    busy = false; paint();
  };
  return 'home';
});
