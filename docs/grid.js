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
  const cn = card.cityName || city.name;
  return { zh, local, city: cn, folder: zh === cn ? '城市' : zh };
}

/* 不在內容檔裡的額外「地點」（遺址博物館、住宿等），由 places.js 登記，照片上傳共用同一套九宮格 */
const EXTRA_CARDS = {};
const GRID_MAX = 12, GRID_MIN = 2;
const GRID_FAMILIES = [
  { id: 'mag', name: '雜誌風', layouts: [
    { id: 'mag-cover', name: '封面大圖', sub: '第 1 張滿版當封面，其餘排在下方' },
    { id: 'mag-split', name: '雙欄專題', sub: '左邊一張大圖，右邊小圖拼成一欄' },
    { id: 'mag-gallery', name: '畫廊白', sub: '大量留白，每張照片像掛在牆上' },
    { id: 'mag-textfirst', name: '文字在上', sub: '先讀日記文字，下面再接照片' },
    { id: 'mag-dark', name: '夜色封面', sub: '黑底大圖封面，字是白色' } ] },
  { id: 'a4', name: 'A4 直式單頁', layouts: [
    { id: 'a4-hero', name: '上圖下文', sub: '上方一張大圖，小圖一排，下面是文字（A4 直式）' },
    { id: 'a4-trio', name: '大圖加小圖', sub: '一張大圖，下面一排排小圖，再接文字' },
    { id: 'a4-grid', name: '拼貼置中字', sub: '照片拼成一塊，文字置中在下方' },
    { id: 'a4-mag', name: '文字在上', sub: '標題和文字在上，下面大圖加小圖' },
    { id: 'a4-paper', name: '牛皮紙方格', sub: '牛皮紙底，方形相片整齊貼上，文字寫在下面' },
    { id: 'a4-full', name: '滿版大圖', sub: '一張大圖滿版，白色文字框壓在底部' } ] },
  { id: 'sp', name: 'A4 跨頁', layouts: [
    { id: 'sp-full', name: '跨頁滿版', sub: '一張大圖橫跨兩頁（A3 橫式），文字和小圖放在底部' },
    { id: 'sp-band', name: '三連圖帶', sub: '照片排成橫帶橫跨兩頁，文字在下面' },
    { id: 'sp-split', name: '左圖右文', sub: '左頁一張大圖，右頁小圖加文字（A4 直式雙頁）' } ] },
  { id: 'col', name: '拼貼風', layouts: [
    { id: 'col-rows', name: '整齊拼貼', sub: '依照片比例排成整齊的列' },
    { id: 'col-mosaic', name: '馬賽克', sub: '大大小小的方塊緊密拼成一整塊' },
    { id: 'col-grid', name: '方格', sub: '每張都裁成正方形，整整齊齊' } ] },
  { id: 'alb', name: '相冊風', layouts: [
    { id: 'alb-polaroid', name: '拍立得', sub: '米色底，白框相片微微歪斜' },
    { id: 'alb-paper', name: '紙本相簿', sub: '深色內頁，白邊相片貼上相角' },
    { id: 'alb-film', name: '底片', sub: '深色底片條' },
    { id: 'alb-scrap', name: '剪貼簿', sub: '牛皮紙底，貼上紙膠帶，文字寫在橫線紙上' },
    { id: 'alb-postcard', name: '明信片', sub: '航空信邊框，右上角貼郵票' } ] },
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
/* 文字區塊：心情小語或日記本的段落，印在拼貼最下方（沒有就不印）。每個區塊 {h: 小標題, t: 內文} */
let GRID_BODY = [];
function gridBodyOps(g) {
  const ops = []; let y = 0;
  GRID_BODY.forEach((b) => {
    const t = String(b.t || '').trim(), h = String(b.h || '').trim();
    if (!t && !h) return;
    if (h) { y += 46; ops.push({ k: 'h', t: h, y }); y += 6; }
    g.font = '400 38px ' + GRID_SANS;
    let cur = '';
    const lines = [];
    String(t).split('\n').forEach((para) => {
      cur = '';
      Array.from(para).forEach((ch) => { if (g.measureText(cur + ch).width > 1320) { lines.push(cur); cur = ch; } else cur += ch; });
      lines.push(cur);
    });
    lines.forEach((ln) => { y += 54; ops.push({ k: 't', t: ln, y }); });
    y += 18;
  });
  return { ops, h: y };
}
function gridExtra() {
  if (!GRID_BODY.length) return 0;
  const o = gridBodyOps(document.createElement('canvas').getContext('2d'));
  return o.ops.length ? 30 + o.h : 0;
}
/* 說明文字：第一行地點（粗體：中文＋當地語言），第二行拍攝者與日期（一般體），再來是文字區塊 */
let GRID_ALIGN = 'l';
function gridCaption(g, x, y, maxW, ink, mute, place, who, date) {
  const line1 = place.local ? place.zh + '　' + place.local : place.zh;
  let size = 56;
  const ctr = GRID_ALIGN === 'c'; if (ctr) x += maxW / 2;
  g.textAlign = ctr ? 'center' : 'left'; g.textBaseline = 'alphabetic';
  g.font = '700 ' + size + 'px ' + GRID_SANS;
  while (size > 26 && g.measureText(line1).width > maxW) { size -= 2; g.font = '700 ' + size + 'px ' + GRID_SANS; }
  g.fillStyle = ink; g.fillText(line1, x, y + size);
  g.font = '400 34px ' + GRID_SANS; g.fillStyle = mute;
  g.fillText('拍攝：' + who + '　' + date.replace(/-/g, '.'), x, y + size + 58);
  const o = gridBodyOps(g), base = y + size + 58 + 30;
  o.ops.forEach((op) => {
    if (op.k === 'h') { g.font = '700 30px ' + GRID_SANS; g.fillStyle = mute; }
    else { g.font = '400 38px ' + GRID_SANS; g.fillStyle = ink; }
    g.fillText(op.t, x, base + op.y);
  });
  g.textAlign = 'left';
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

/* ---------- A4 直式（2480×3508，畫在 1240×1754 座標）---------- */
function a4Canvas(cv, bg) { const g = gridCanvas(cv, 2480, 3508, bg); g.scale(2, 2); return g; }
function a4Text(g, x, y, w, maxH, ink, mute, place, who, date, center) {
  const need = 170 + gridExtra(), s = Math.max(0.28, Math.min(w / 1320, maxH / need, 0.85));
  GRID_ALIGN = center ? 'c' : 'l';
  g.save(); g.translate(x, y); g.scale(s, s); gridCaption(g, 0, 0, 1320, ink, mute, place, who, date); g.restore();
  GRID_ALIGN = 'l'; return need * s;
}
const a4Need = () => 170 + gridExtra();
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
  'mag-textfirst'(cv, imgs, place, who, date) {
    const W = 1500, M = 80, gap = 12, capH = 170 + gridExtra() + 40;
    const rr = gridRows(imgs, M, M + capH, W - M * 2, gap), H = M + capH + rr.h + M;
    const g = gridCanvas(cv, W, H, '#FFFDF7');
    g.fillStyle = '#C2410C'; g.fillRect(M, M - 20, 120, 6);
    gridCaption(g, M, M + 10, W - M * 2, '#16150F', '#7A7260', place, who, date);
    rr.boxes.forEach((b) => gridCover(g, imgs[b.i], b.x, b.y, b.w, b.h, b.i + 1, false));
  },
  'a4-hero'(cv, imgs, place, who, date) {
    const W = 1240, H = 1754, M = 70, g = a4Canvas(cv, '#F7F5F0'), rest = imgs.slice(1);
    const heroH = rest.length ? 900 : 1080;
    gridCover(g, imgs[0], 0, 0, W, heroH, 1, true);
    let y = heroH + 30;
    if (rest.length) { const b = []; gridMosaic(gridIds(rest.length), M, y, W - M * 2, 260, 10, b); b.forEach((q) => gridCover(g, rest[q.i], q.x, q.y, q.w, q.h, q.i + 2, false)); y += 260 + 40; } else y += 30;
    g.fillStyle = '#C2410C'; g.fillRect(M, y, 90, 5);
    a4Text(g, M, y + 24, W - M * 2, H - y - 24 - 50, '#16150F', '#6C665A', place, who, date, false);
  },
  'a4-grid'(cv, imgs, place, who, date) {
    const W = 1240, H = 1754, M = 70, g = a4Canvas(cv, '#FFFFFF');
    const th = Math.min(1000, H - 2 * M - 80 - Math.min(a4Need() * 0.6, 640));
    const b = []; gridMosaic(gridIds(imgs.length), M, M, W - M * 2, th, 12, b);
    b.forEach((q) => gridCover(g, imgs[q.i], q.x, q.y, q.w, q.h, q.i + 1, false));
    const y = M + th + 50;
    g.fillStyle = '#16150F'; g.fillRect(W / 2 - 30, y - 22, 60, 3);
    a4Text(g, M, y + 10, W - M * 2, H - y - 10 - 50, '#16150F', '#8A8474', place, who, date, true);
  },
  'a4-mag'(cv, imgs, place, who, date) {
    const W = 1240, H = 1754, M = 80, g = a4Canvas(cv, '#FFFDF9');
    g.fillStyle = '#C2410C'; g.fillRect(M, M - 20, 100, 6);
    const th = a4Text(g, M, M + 6, W - M * 2, 560, '#16150F', '#7A7260', place, who, date, false);
    const top = M + th + 50, area = H - top - M, rest = imgs.slice(1);
    const h0 = rest.length ? area * 0.62 : area;
    gridCover(g, imgs[0], M, top, W - M * 2, h0, 1, false);
    if (rest.length) { const b = []; gridMosaic(gridIds(rest.length), M, top + h0 + 12, W - M * 2, area - h0 - 12, 12, b); b.forEach((q) => gridCover(g, rest[q.i], q.x, q.y, q.w, q.h, q.i + 2, false)); }
  },
  'a4-paper'(cv, imgs, place, who, date) {
    const W = 1240, H = 1754, M = 90, g = a4Canvas(cv, '#E4D8C0'), n = imgs.length;
    let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let k = 0; k < 500; k++) { g.strokeStyle = rnd() > 0.5 ? 'rgba(255,255,255,.22)' : 'rgba(120,95,50,.10)'; g.lineWidth = 1; g.beginPath(); const x = rnd() * W, y = rnd() * H; g.moveTo(x, y); g.lineTo(x + rnd() * 60 - 30, y + rnd() * 40 - 20); g.stroke(); }
    const cols = n <= 4 ? 2 : 3, rows = Math.ceil(n / cols), gap = 26;
    const textH = Math.min(a4Need() * 0.62, 520), avail = H - M * 2 - textH - 50;
    const cell = Math.min(340, (W - M * 2 - gap * (cols - 1)) / cols, (avail - gap * (rows - 1)) / rows);
    for (let i = 0; i < n; i++) {
      const r = Math.floor(i / cols), c = i % cols, inRow = Math.min(cols, n - r * cols), rowW = inRow * cell + (inRow - 1) * gap;
      const x = (W - rowW) / 2 + c * (cell + gap), y = M + r * (cell + gap);
      g.fillStyle = '#FBF8EE'; g.fillRect(x - 6, y - 6, cell + 12, cell + 12);
      gridCover(g, imgs[i], x, y, cell, cell, i + 1, false);
    }
    const ty = M + rows * (cell + gap) + 20;
    a4Text(g, M + 20, ty, W - M * 2 - 40, H - ty - M, '#3B3224', '#7A6E58', place, who, date, false);
  },
  'a4-full'(cv, imgs, place, who, date) {
    const W = 1240, H = 1754, g = a4Canvas(cv, '#111'), rest = imgs.slice(1);
    gridCover(g, imgs[0], 0, 0, W, H, 1, true);
    const need = a4Need(), s = Math.min(0.62, 640 / need), bh = need * s + 60, by = H - 60 - bh;
    if (rest.length) { const k = rest.length, tw = Math.min(190, (W - 120 - 10 * (k - 1)) / k), th = tw * 0.75; rest.forEach((im, i) => { const x = 60 + i * (tw + 10), y = by - 24 - th; g.fillStyle = '#fff'; g.fillRect(x - 4, y - 4, tw + 8, th + 8); gridCover(g, im, x, y, tw, th, i + 2, false); }); }
    g.fillStyle = 'rgba(255,253,247,.92)'; g.fillRect(60, by, W - 120, bh);
    a4Text(g, 90, by + 28, W - 180, bh - 40, '#16150F', '#6C665A', place, who, date, false);
  },
  'a4-trio'(cv, imgs, place, who, date) {
    const W = 1240, H = 1754, M = 70, g = a4Canvas(cv, '#FFFFFF'), rest = imgs.slice(1);
    const h0 = rest.length ? 780 : 1100;
    gridCover(g, imgs[0], M, M, W - M * 2, h0, 1, false);
    let y = M + h0 + 18;
    if (rest.length) {
      const cols = rest.length <= 3 ? rest.length : rest.length <= 8 ? 4 : 4, rows = Math.ceil(rest.length / cols), gap = 12, cw = (W - M * 2 - gap * (cols - 1)) / cols, ch = Math.min(cw, 300);
      rest.forEach((im, i) => { const r = Math.floor(i / cols), c = i % cols, inRow = Math.min(cols, rest.length - r * cols), rowW = inRow * cw + (inRow - 1) * gap; gridCover(g, im, (W - rowW) / 2 + c * (cw + gap), y + r * (ch + gap), cw, ch, i + 2, false); });
      y += rows * (ch + gap) + 20;
    } else y += 20;
    g.fillStyle = '#C2410C'; g.fillRect(M, y, 80, 4);
    a4Text(g, M, y + 20, W - M * 2, H - y - 20 - 50, '#16150F', '#6C665A', place, who, date, false);
  },
  'sp-band'(cv, imgs, place, who, date) {
    const g = gridCanvas(cv, 3508, 2480, '#ECEBE6'); g.scale(2, 2);
    g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(872, 0, 10, 1240);
    const M = 90, rr = gridRows(imgs, M, 150, 1754 - M * 2, 10), k = Math.min(1, 520 / rr.h);
    const b = []; gridMosaic(gridIds(imgs.length), M, 150, 1754 - M * 2, 560, 10, b);
    b.forEach((q) => gridCover(g, imgs[q.i], q.x, q.y, q.w, q.h, q.i + 1, false));
    g.fillStyle = '#16150F'; g.fillRect(M, 90, 4, 40);
    const y = 150 + 560 + 50, need = 170 + gridExtra(), s = Math.max(0.3, Math.min(0.58, (1240 - y - 50) / need));
    g.save(); g.translate(M, y); g.scale(s, s); gridCaption(g, 0, 0, 1320, '#16150F', '#6C665A', place, who, date); g.restore();
  },
  'sp-full'(cv, imgs, place, who, date) {
    /* A4 直式雙頁跨頁（A3 橫式）：3508×2480。畫在 1754×1240 的座標裡，中線 x=877 是裝訂線，重要的字避開它 */
    const g = gridCanvas(cv, 3508, 2480, '#FFFFFF'); g.scale(2, 2);
    gridCover(g, imgs[0], 0, 0, 1754, 1240, 1, true);
    const rest = imgs.slice(1);
    if (rest.length) {
      const k = rest.length, tw = Math.min(250, (800 - 12 * (k - 1)) / k), th = tw * 0.75;
      rest.forEach((im, i) => { const x = 940 + i * (tw + 12), y = 1240 - 40 - th; g.fillStyle = '#fff'; g.fillRect(x - 5, y - 5, tw + 10, th + 10); gridCover(g, im, x, y, tw, th, i + 2, false); });
    }
    const need = 170 + gridExtra(), s = Math.min(0.58, 700 / need), bh = need * s + 30, by = 1240 - 40 - bh;
    g.fillStyle = 'rgba(255,253,247,.9)'; g.fillRect(40, by - 20, 800, bh + 30);
    g.save(); g.translate(60, by - 5); g.scale(s, s);
    gridCaption(g, 0, 0, 1320, '#16150F', '#6C665A', place, who, date); g.restore();
  },
  'sp-split'(cv, imgs, place, who, date) {
    const g = gridCanvas(cv, 3508, 2480, '#FFFDF7'); g.scale(2, 2);
    gridCover(g, imgs[0], 0, 0, 877, 1240, 1, true);
    const rest = imgs.slice(1), M = 60, bx = 877 + M, bw = 877 - M * 2;
    let y = M;
    if (rest.length) {
      const boxes = []; gridMosaic(gridIds(rest.length), bx, M, bw, 560, 8, boxes);
      boxes.forEach((b) => gridCover(g, rest[b.i], b.x, b.y, b.w, b.h, b.i + 2, false));
      y = M + 560 + 40;
    }
    g.fillStyle = '#C2410C'; g.fillRect(bx, y, 90, 4);
    const need = 170 + gridExtra(), s = Math.max(0.3, Math.min(0.56, (1240 - 40 - y - 20) / need));
    g.save(); g.translate(bx, y + 20); g.scale(s, s);
    gridCaption(g, 0, 0, 1320, '#16150F', '#6C665A', place, who, date); g.restore();
  },
  'mag-dark'(cv, imgs, place, who, date) {
    const W = 1500, heroH = 960, M = 50, gap = 8;
    const rest = imgs.slice(1), rr = rest.length ? gridRows(rest, M, heroH + 40, W - M * 2, gap) : { boxes: [], h: -40 };
    const capY = heroH + 40 + rr.h + 70, H = capY + 40 + 170 + gridExtra();
    const g = gridCanvas(cv, W, H, '#0F0F10');
    gridCover(g, imgs[0], 0, 0, W, heroH, 1, true);
    rest.length && rr.boxes.forEach((b) => gridCover(g, rest[b.i], b.x, b.y, b.w, b.h, b.i + 2, true));
    g.fillStyle = '#E3A247'; g.fillRect(M + 10, capY, 120, 6);
    gridCaption(g, M + 10, capY + 30, W - M * 2 - 20, '#F4F1EA', '#A39D90', place, who, date);
  },
  'mag-gallery'(cv, imgs, place, who, date) {
    const W = 1500, M = 90, gap = 40, rr = gridRows(imgs, M, M, W - M * 2, gap);
    const H = M + rr.h + 90 + 170 + gridExtra();
    const g = gridCanvas(cv, W, H, '#FAFAF7');
    rr.boxes.forEach((b) => {
      gridCover(g, imgs[b.i], b.x, b.y, b.w, b.h, b.i + 1, false);
      g.strokeStyle = '#CFCBC0'; g.lineWidth = 2; g.strokeRect(b.x - 1, b.y - 1, b.w + 2, b.h + 2);
    });
    g.fillStyle = '#16150F'; g.fillRect(M, M + rr.h + 50, 60, 3);
    gridCaption(g, M, M + rr.h + 80, W - M * 2, '#16150F', '#77715F', place, who, date);
  },
  'col-grid'(cv, imgs, place, who, date) {
    const W = 1500, M = 60, gap = 10, n = imgs.length, cols = n <= 1 ? 1 : n <= 4 ? 2 : n <= 9 ? 3 : 4, rows = Math.ceil(n / cols);
    const cw = (W - M * 2 - gap * (cols - 1)) / cols, gh = rows * cw + (rows - 1) * gap, H = M + gh + 70 + 170 + gridExtra();
    const g = gridCanvas(cv, W, H, '#FFFFFF');
    for (let i = 0; i < n; i++) {
      const r = Math.floor(i / cols), c = i % cols, inRow = Math.min(cols, n - r * cols), rowW = inRow * cw + (inRow - 1) * gap;
      gridCover(g, imgs[i], (W - rowW) / 2 + c * (cw + gap), M + r * (cw + gap), cw, cw, i + 1, false);
    }
    g.fillStyle = '#C2410C'; g.fillRect(M, M + gh + 40, 120, 6);
    gridCaption(g, M, M + gh + 70, W - M * 2, '#16150F', '#6C665A', place, who, date);
  },
  'alb-scrap'(cv, imgs, place, who, date) {
    const W = 1500, M = 70, gap = 60, n = imgs.length, cols = n <= 1 ? 1 : n <= 4 ? 2 : 3, rows = Math.ceil(n / cols);
    const pw = (W - M * 2 - gap * (cols - 1)) / cols, side = 20, ph = pw * 0.9 + side * 2;
    const gh = rows * ph + (rows - 1) * gap, cardH = 40 + 170 + gridExtra() + 20, H = M + gh + 70 + cardH + M;
    const g = gridCanvas(cv, W, H, '#C9B48A');
    let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let k = 0; k < 900; k++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,.10)' : 'rgba(90,60,20,.08)'; g.fillRect(rnd() * W, rnd() * H, 4 + rnd() * 6, 2 + rnd() * 3); }
    const rot = [-2.8, 2.2, -1.4, 3, -2.2, 1.6, -3, 2.4, -1.8, 1.2, -2.4, 2.8], tape = ['rgba(232,160,70,.78)', 'rgba(110,180,200,.78)', 'rgba(220,110,130,.78)'];
    for (let i = 0; i < n; i++) {
      const r = Math.floor(i / cols), c = i % cols, inRow = Math.min(cols, n - r * cols), rowW = inRow * pw + (inRow - 1) * gap;
      const x0 = (W - rowW) / 2 + c * (pw + gap), y0 = M + r * (ph + gap);
      g.save(); g.translate(x0 + pw / 2, y0 + ph / 2); g.rotate(rot[i % 12] * Math.PI / 180);
      g.shadowColor = 'rgba(50,30,5,.4)'; g.shadowBlur = 18; g.shadowOffsetY = 7;
      g.fillStyle = '#FFFEFA'; g.fillRect(-pw / 2, -ph / 2, pw, ph); g.shadowColor = 'transparent';
      gridCover(g, imgs[i], -pw / 2 + side, -ph / 2 + side, pw - side * 2, ph - side * 2, i + 1, false);
      g.fillStyle = tape[i % 3]; g.save(); g.translate(0, -ph / 2); g.rotate(((i % 2) ? 5 : -5) * Math.PI / 180); g.fillRect(-75, -20, 150, 40); g.restore();
      g.restore();
    }
    const cy = M + gh + 70;
    g.save(); g.shadowColor = 'rgba(50,30,5,.35)'; g.shadowBlur = 16; g.shadowOffsetY = 6;
    g.fillStyle = '#FBF8EF'; g.fillRect(M, cy, W - M * 2, cardH); g.restore();
    g.strokeStyle = 'rgba(80,110,170,.18)'; g.lineWidth = 2;
    for (let y = cy + 100; y < cy + cardH - 20; y += 54) { g.beginPath(); g.moveTo(M + 30, y); g.lineTo(W - M - 30, y); g.stroke(); }
    gridCaption(g, M + 20, cy + 40, W - M * 2 - 40, '#2B2620', '#7A7260', place, who, date);
  },
  'alb-postcard'(cv, imgs, place, who, date) {
    const W = 1500, B = 30, M = 100, S = W - M * 2, ph = 880, H = M + ph + 70 + 170 + gridExtra() + M;
    const g = gridCanvas(cv, W, H, '#F4EEDF');
    g.save(); g.beginPath(); g.rect(0, 0, W, H); g.rect(B, B, W - B * 2, H - B * 2); g.clip('evenodd');
    for (let x = -H, k = 0; x < W + H; x += 56, k++) { g.fillStyle = k % 2 ? '#2D4F9E' : '#C8372D'; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 56, 0); g.lineTo(x + 56 - H, H); g.lineTo(x - H, H); g.closePath(); g.fill(); }
    g.restore();
    g.fillStyle = '#F4EEDF'; g.fillRect(B, B, W - B * 2, 6);
    const boxes = []; gridMosaic(gridIds(imgs.length), M, M, S, ph, 10, boxes);
    boxes.forEach((b) => gridCover(g, imgs[b.i], b.x, b.y, b.w, b.h, b.i + 1, false));
    const sx = W - M - 190, sy = M + 20, sw = 170, sh = 210;
    g.save(); g.translate(sx + sw / 2, sy + sh / 2); g.rotate(3 * Math.PI / 180);
    g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 10; g.shadowOffsetY = 4;
    g.fillStyle = '#FFFEFA'; g.fillRect(-sw / 2, -sh / 2, sw, sh); g.shadowColor = 'transparent';
    g.strokeStyle = '#C8372D'; g.lineWidth = 4; g.strokeRect(-sw / 2 + 14, -sh / 2 + 14, sw - 28, sh - 28);
    g.fillStyle = '#C8372D'; g.font = '700 54px ' + GRID_SANS; g.textAlign = 'center'; g.fillText(date.slice(5).replace('-', '.'), 0, 12);
    g.font = '700 22px ' + GRID_SANS; g.fillText('TRIP', 0, 56); g.restore();
    g.fillStyle = '#16150F'; g.fillRect(M, M + ph + 40, S, 3);
    gridCaption(g, M, M + ph + 70, S, '#16150F', '#6C665A', place, who, date);
  },
};
function gridDraw(cv, layout, imgs, place, who, date, body) {
  GRID_BODY = Array.isArray(body) ? body : (String(body || '').trim() ? [{ h: '', t: '「' + String(body).trim() + '」' }] : []);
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
  if (/^dy/.test(cardId) && typeof registerDiary === 'function') registerDiary(cardId.slice(2));
  if (/^stay\d+$/.test(cardId) && typeof registerStay === 'function') registerStay(Number(cardId.slice(4)));
  const card = CARD[cardId] || EXTRA_CARDS[cardId];
  const theme = card && gridTheme(card, key);
  if (!theme) { location.hash = '#/'; return; }
  const place = placeOf(card);
  const city = { name: place.city };
  const D = card.diary || null, MINP = D ? 1 : GRID_MIN, dateOf = D ? D.date : today();
  let layout = LS.get('gridlayout', 'mag-cover');
  if (GRID_OLD[layout]) layout = GRID_OLD[layout];
  if (!GRID_LAYOUTS.some((l) => l.id === layout)) layout = 'mag-cover';
  const blobs = Array(GRID_MAX).fill(null);
  const nk = 'gridnote:' + cardId;
  const nst = LS.get(nk, { chips: [], text: '' });
  const dk = 'dpage:' + cardId + ':' + key;
  const dst = LS.get(dk, { paras: [], texts: {}, f: {}, stars: 0 });
  const DF = ['天氣', '心情', '獨特之處', '驚喜之處', '失望之處', '一句話評語'];
  const picked = new Set(nst.chips || []);
  const noteText = () => { const t = ($('#gp-ntext') ? $('#gp-ntext').value : (nst.text || '')).trim(); return Array.from(picked).concat(t ? [t] : []).join('・'); };
  const urls = [];
  const bmps = new WeakMap();
  let sel = -1, busy = false;
  const isP = key === 'P';
  view(`${back(card.back || ('#/card/' + card.id), '回去')}<h1>${D ? '日記本：' + esc(theme.title) : isP ? '上傳照片' : '照片拼貼：' + esc(theme.title)}</h1>
    <p class="sub"><b>${esc(place.zh)}</b>${place.local ? '　' + esc(place.local) : ''}。${isP ? '一次挑 2 到 12 張，再選版型、調整順序。' : esc(theme.desc)}</p>
    <label class="btn block gp-pick">選照片（${MINP}–12 張）<input type="file" id="gp-files" accept="image/*" multiple></label>
    <div class="slots" id="slots"></div>
    <p class="sub" id="gp-hint" style="margin:8px 0"></p>
    ${D ? '<h2>挑介紹段落</h2><p class="sub" style="margin:0 0 6px">點一段放進這一頁，放進去後可以改字。別人已經用過的段落會鎖起來。</p><div id="dy-paras"></div><h2>自己寫</h2><div class="card" id="dy-fields"></div>' : placeIntroHtml(card)}
    ${D ? '' : `<h2>寫一句心情（選填）</h2>
    <div class="card" id="gp-note">${noteGroups(card).map((gr) => `<p class="section-label">${esc(gr.t)}</p><div class="money-chips">${gr.chips.map((c) => `<button type="button" class="mchip${picked.has(c) ? ' on' : ''}" data-nchip="${esc(c)}">${esc(c)}</button>`).join('')}</div>`).join('')}
      <label class="field"><span>自己寫（選填，會印在拼貼最下面）</span><input class="text" id="gp-ntext" maxlength="500" placeholder="例如：今天的雲好像棉花糖" value="${esc(nst.text || '')}"></label></div>`}
    <div class="flt-tabs" id="gp-fam"></div>
    <div class="flt-tabs" id="gp-tabs"></div>
    <p class="sub" id="gp-lsub" style="margin:0 0 6px"></p>
    <div class="flt-preview"><canvas id="gp-canvas" aria-label="拼貼預覽"></canvas></div>
    <div class="stack" style="margin-top:8px">
      <button class="btn block" id="gp-up" type="button">上傳到家庭雲端</button>
      <button class="btn ghost block" id="gp-save" type="button">存到手機</button>
    </div>
    <p class="sub" id="gp-msg" style="margin-top:8px">${S.server.url ? '' : '還沒連上家庭雲端，可以先存到手機。'}</p>`);

  /* ---------- 日記本編輯區 ---------- */
  const claimId = (i) => 'pick:dp-' + D.spotId + '.' + i;
  const claimedByOther = (i) => D && (META.likes[claimId(i)] || []).find((n) => n !== S.player);
  const bodyBlocks = () => {
    const out = [];
    (dst.paras || []).forEach((i, k) => { const t = (dst.texts && dst.texts[i] != null) ? dst.texts[i] : D.paras[i]; if (t) out.push({ h: k === 0 ? '景點小介紹' : '', t }); });
    DF.forEach((f) => { const v = (dst.f[f] || '').trim(); if (v) out.push({ h: f, t: v }); });
    if (dst.stars) out.push({ h: '我的評分', t: '★'.repeat(dst.stars) + '☆'.repeat(5 - dst.stars) });
    return out;
  };
  const saveD = () => { LS.set(dk, dst); redraw(); };
  const diaryClaim = () => {
    const m = LS.get('likes', {});
    (dst.paras || []).forEach((i) => {
      const id = claimId(i); if (claimedByOther(i) || m[id]) return;
      m[id] = true; DB.qPut({ id: 'l:' + id, type: 'like', factId: id, player: S.player, on: true });
    });
    LS.set('likes', m);
    const done = LS.get('diary:done', []); if (!done.includes(cardId + '|' + key)) { done.push(cardId + '|' + key); LS.set('diary:done', done); }
    paintParas();
  };
  const paintParas = () => {
    const box = $('#dy-paras'); if (!box) return;
    box.innerHTML = D.paras.map((p, i) => {
      const on = (dst.paras || []).includes(i), other = claimedByOther(i);
      if (other && !on) return `<div class="card" style="opacity:.55"><p class="sub" style="margin:0">🔒 已被 ${esc(other)} 用在他的日記頁</p><p style="margin:4px 0 0;font-size:13px">${esc(p.slice(0, 24))}…</p></div>`;
      if (on) return `<div class="card"><textarea class="text" data-ptext="${i}" rows="4" style="width:100%">${esc(dst.texts[i] != null ? dst.texts[i] : p)}</textarea><button type="button" class="btn ghost" data-pdel="${i}" style="margin-top:6px">拿掉這段</button></div>`;
      return `<div class="card"><p style="margin:0 0 8px">${esc(p)}</p><button type="button" class="btn" data-padd="${i}">用這段</button></div>`;
    }).join('');
    $$('[data-padd]').forEach((b) => b.onclick = () => { const i = Number(b.dataset.padd); dst.paras = (dst.paras || []).concat([i]); saveD(); paintParas(); });
    $$('[data-pdel]').forEach((b) => b.onclick = () => { const i = Number(b.dataset.pdel); dst.paras = dst.paras.filter((x) => x !== i); delete dst.texts[i]; saveD(); paintParas(); });
    $$('[data-ptext]').forEach((t) => t.oninput = () => { dst.texts[Number(t.dataset.ptext)] = t.value; saveD(); });
  };
  const paintFields = () => {
    const box = $('#dy-fields'); if (!box) return;
    box.innerHTML = DF.map((f) => {
      const chips = (NOTE_BASE.find((gr) => gr.t === f) || { chips: [] }).chips;
      return `<label class="field"><span>${esc(f)}</span><textarea class="text" data-f="${esc(f)}" rows="${f === '一句話評語' ? 2 : 2}" style="width:100%" placeholder="${f === '天氣' ? '可以點下面的句子' : '自己寫幾句'}">${esc(dst.f[f] || '')}</textarea></label>` +
        (chips.length ? `<div class="money-chips">${chips.map((c) => `<button type="button" class="mchip" data-fchip="${esc(f)}" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : '');
    }).join('') + `<p class="section-label">給這個景點幾顆星</p>${starRowHtml('dstar', dst.stars || 0)}`;
    $$('[data-f]').forEach((t) => t.oninput = () => { dst.f[t.dataset.f] = t.value; saveD(); });
    $$('[data-fchip]').forEach((b) => b.onclick = () => { const f = b.dataset.fchip, ta = $('[data-f="' + f + '"]'); dst.f[f] = ((dst.f[f] || '') + (dst.f[f] ? '，' : '') + b.dataset.c); ta.value = dst.f[f]; saveD(); });
    const sst = { dstar: dst.stars || 0 };
    bindStars(sst, () => { dst.stars = sst.dstar; saveD(); });
  };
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
      while (imgs.length < MINP) imgs.push(null);   // 還沒選照片時，用空格示範版型
      gridDraw(cv, layout, imgs, place, S.player, dateOf, D ? bodyBlocks() : noteText());
    } catch (e) { /* 預覽失敗時，上傳仍可進行 */ }
    drawing = false;
    if (again) { again = false; redraw(); }
  };
  const saveNote = () => { LS.set(nk, { chips: Array.from(picked), text: ($('#gp-ntext') ? $('#gp-ntext').value : '') }); redraw(); };
  if (!D) $$('[data-nchip]').forEach((b) => b.onclick = () => { const c = b.dataset.nchip; if (picked.has(c)) picked.delete(c); else picked.add(c); b.classList.toggle('on', picked.has(c)); saveNote(); });
  if (!D) $('#gp-ntext').oninput = () => saveNote();
  if (D) { paintParas(); paintFields(); if (S.server.url) apiGet({ action: 'feed', date: today() }).then(syncMeta).then(() => { if ($('#dy-paras')) paintParas(); }).catch(() => { }); }
  const famOf = () => (GRID_LAYOUTS.find((l) => l.id === layout) || {}).fam || 'mag';
  const paint = () => {
    urls.splice(0).forEach((u) => { try { URL.revokeObjectURL(u); } catch (e) { } });
    const box = $('#slots'); if (!box) return;
    box.innerHTML = blobs.map((b, i) => {
      if (b) { const u = URL.createObjectURL(b); urls.push(u); return `<div class="slot filled${sel === i ? ' sel' : ''}" data-i="${i}" role="button" tabindex="0" aria-label="第 ${i + 1} 格，點一下選取"><img src="${u}" alt=""><i class="gp-num">${i + 1}</i><button type="button" class="gp-rm" data-rm="${i}" aria-label="移除第 ${i + 1} 張">✕</button></div>`; }
      return `<div class="slot${sel === i ? ' sel' : ''}" data-i="${i}" role="button" tabindex="0" aria-label="第 ${i + 1} 格，空的">${i + 1}</div>`;
    }).join('');
    const n = filled();
    $('#gp-hint').textContent = (sel >= 0 ? '已選第 ' + (sel + 1) + ' 格，再點另一格就會對調。' : '點一格，再點另一格，兩張照片就會對調位置。') + '　已放 ' + n + ' / ' + GRID_MAX + ' 張' + (n < MINP ? '（至少要 ' + MINP + ' 張）' : '') + '。';
    const fam = famOf();
    $('#gp-fam').innerHTML = GRID_FAMILIES.map((f) => `<button type="button" class="chip flt-tab${f.id === fam ? ' on' : ''}" data-fam="${f.id}">${esc(f.name)}</button>`).join('');
    $('#gp-tabs').innerHTML = GRID_FAMILIES.find((f) => f.id === fam).layouts.map((l) => `<button type="button" class="chip flt-tab${l.id === layout ? ' on' : ''}" data-lay="${l.id}">${esc(l.name)}</button>`).join('');
    $('#gp-lsub').textContent = (GRID_LAYOUTS.find((l) => l.id === layout) || {}).sub || '';
    $('#gp-up').disabled = n < MINP || busy;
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
    saveBlob(out, place.zh + '-' + dateOf + '.jpg');
  };
  $('#gp-up').onclick = async () => {
    if (filled() < MINP) { toast('至少要選 ' + MINP + ' 張'); return; }
    if (!S.server.url) { toast('請先到「我的」連上家庭雲端，或先按「存到手機」'); return; }
    busy = true; paint();
    try {
      await redraw();
      const out = await makeBlob();
      await DB.put(slotKey(cardId, key, 'collage'), out);
      const base = { player: S.player, cardId: card.id, cardTitle: place.folder, city: city.name, theme: theme.title, date: dateOf };
      const ts = Date.now();
      for (let i = 0; i < GRID_MAX; i++) {
        if (!blobs[i]) continue;
        await DB.qPut({ id: 'p:' + slotKey(cardId, key, i) + ':' + ts, type: 'photo', ts: ts + i, key: slotKey(cardId, key, i), meta: Object.assign({ slot: i + 1, kind: 'original' }, base) });
      }
      await DB.qPut({
        id: 'p:' + slotKey(cardId, key, 'collage') + ':' + ts, type: 'photo', ts: ts + GRID_MAX, key: slotKey(cardId, key, 'collage'),
        meta: Object.assign({ slot: 0, kind: 'collage' }, base),
        award: { key: 'grid|' + card.id + '|' + key, points: 20, label: (D ? '日記本：' : '照片拼貼：') + place.zh, cardId: card.id },
      });
      if (D) diaryClaim(); else LS.set(nk, { chips: [], text: '' });
      $('#gp-msg').textContent = '已排進上傳清單，連上網路就會上傳到「' + dateOf + '／' + city.name + '｜' + place.folder + '」。';
      toast('已排進上傳清單');
      flush();
    } catch (e) { toast('排進上傳清單失敗，請再試一次'); }
    busy = false; paint();
  };
  return 'home';
});
