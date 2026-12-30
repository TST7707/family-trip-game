/* 匯入帳本（v3.29）：貼上「日期 項目 金額」的文字，自動去重；同一天同項目金額不同則更新 */
const MI_CAT_KEYS = [
  ['交通', /計程車|taxi|uber|cabify|公車|巴士|bus|火車|高鐵|ave|renfe|地鐵|metro|車票|交通|租車|油|停車|過路|機場快線|電車|渡輪|船票|transportes/i],
  ['餐飲', /餐|吃|飯|麵|咖啡|早餐|午餐|晚餐|飲料|啤酒|酒|超市|冰淇淋|甜點|麵包|tapas|bar\b|restaurant|cafe/i],
  ['門票景點', /門票|票券|景點|博物館|導覽|宮|教堂|入場|展|表演|佛朗明哥/i],
  ['住宿', /住宿|旅館|飯店|酒店|民宿|hotel|airbnb|城市稅/i],
  ['購物伴手禮', /伴手禮|紀念品|購物|買|藥妝|禮物|衣|鞋/i],
  ['郵輪船上', /郵輪|船上|msc|小費|網路|套餐/i],
];
const miNorm = (s) => String(s || '').toLowerCase().replace(/[\s\d.,，。()（）\[\]【】:：;；\-—_·・x×*€$]/g, '').replace(/\u3000/g, '');
function miParse(text, defPayer) {
  const out = [], bad = [];
  String(text || '').split(/\n+/).forEach((raw) => {
    let line = raw.trim(); if (!line) return;
    line = line.replace(/^[*\-•·]\s*/, '').replace(/[|｜\t]/g, ' ');
    let date = null, m = line.match(/(20\d\d)[-/.](\d{1,2})[-/.](\d{1,2})/);
    if (m) { date = m[1] + '-' + m[2].padStart(2, '0') + '-' + m[3].padStart(2, '0'); line = line.replace(m[0], ' '); }
    else if ((m = line.match(/(^|\s)(\d{1,2})[/月](\d{1,2})日?(?=\s|$|[:：])/))) { date = '2026-' + m[2].padStart(2, '0') + '-' + m[3].padStart(2, '0'); line = line.replace(m[0], ' '); }
    if (!date) { bad.push(raw); return; }
    let cur = 'EUR';
    if (/DT|TND|第納爾|突尼/i.test(line)) cur = 'TND'; else if (/NT\$|TWD|台幣|新台幣/i.test(line)) cur = 'TWD';
    const nums = Array.from(line.matchAll(/(?:€|EUR|DT|TND|NT\$)?\s*(\d+(?:[.,]\d{1,3})?)\s*(?:€|EUR|歐元|DT|TND|元)?/gi));
    const withCur = nums.filter((x) => /€|EUR|歐元|DT|TND|NT\$|元/i.test(x[0]));
    const pick = (withCur.length ? withCur : nums).slice(-1)[0];
    if (!pick) { bad.push(raw); return; }
    const amount = Number(pick[1].replace(',', '.'));
    if (!(amount > 0)) { bad.push(raw); return; }
    let item = line.replace(pick[0], ' ').replace(/€|EUR|DT|TND|NT\$|TWD|歐元/gi, ' ');
    let payer = defPayer, cat = '';
    MONEY_PEOPLE.forEach((p) => { const r = new RegExp('(^|\\s)' + p + '(?=\\s|$|付|先付)', 'i'); if (r.test(item)) { payer = p; item = item.replace(r, ' ').replace(/先付|付款/g, ' '); } });
    MONEY_CATS.forEach((c) => { if (item.indexOf(c.id) >= 0) { cat = c.id; item = item.replace(c.id, ' '); } });
    item = item.replace(/[（(]新增[）)]|[（(]更新[）)]|[：:，,]+/g, ' ').replace(/\s+/g, ' ').trim() || '其他';
    if (!cat) { const k = MI_CAT_KEYS.find((x) => x[1].test(item)); cat = k ? k[0] : '其他'; }
    out.push({ date, item, amount: Math.round(amount * 100) / 100, cur, payer, cat });
  });
  return { rows: out, bad };
}
function miPlan(rows) {
  const have = moneyList(), plan = [], seen = new Set();
  rows.forEach((r) => {
    const k = r.date + '|' + miNorm(r.item) + '|' + r.amount + '|' + r.cur;
    if (seen.has(k)) { plan.push({ r, st: 'dup', why: '貼上的內容裡重複了' }); return; }
    seen.add(k);
    if (have.some((e) => e.date === r.date && miNorm(e.item) === miNorm(r.item) && Number(e.amount) === r.amount && e.cur === r.cur)) { plan.push({ r, st: 'dup', why: '已經有了' }); return; }
    const near = have.find((e) => e.date === r.date && e.cur === r.cur && miNorm(e.item) && miNorm(e.item) === miNorm(r.item));
    if (near) plan.push({ r, st: 'upd', old: near }); else plan.push({ r, st: 'new' });
  });
  return plan;
}
route('/money-import', () => {
  const last = LS.get('money:last', { payer: S.player });
  view(`${back('#/money', '記帳')}<h1>匯入帳本</h1>
    <p class="sub">每行一筆，格式：日期　項目　金額。例如：<br>2026-12-26 計程車 €10.00<br>12/27 公車票 12.80<br>可以在行尾加付款人（例如 LEO）或分類。沒寫付款人就用下面選的，分攤預設是當天所有人。已有的會自動略過，同一天同項目但金額不同的會更新。</p>
    <div class="field"><span>沒寫付款人時，誰先付的</span><div class="money-chips" id="mi-payer">${MONEY_PEOPLE.map((p) => `<button type="button" class="mchip${p === (last.payer || S.player) ? ' on' : ''}" data-mip="${p}">${p}</button>`).join('')}</div></div>
    <textarea class="text" id="mi-text" rows="10" style="width:100%" placeholder="把帳本貼在這裡"></textarea>
    <button type="button" class="btn block" id="mi-prev" style="margin-top:8px">先預覽（不會寫入）</button>
    <div id="mi-out"></div>`);
  $$('[data-mip]').forEach((b) => b.onclick = () => { $$('[data-mip]').forEach((x) => x.classList.remove('on')); b.classList.add('on'); });
  $('#mi-prev').onclick = () => {
    const pb = $('[data-mip].on'), { rows, bad } = miParse($('#mi-text').value, pb ? pb.dataset.mip : S.player), plan = miPlan(rows);
    const n = (s) => plan.filter((x) => x.st === s).length, label = { new: '新增', upd: '更新', dup: '略過' };
    $('#mi-out').innerHTML = `<h2>預覽：新增 ${n('new')}、更新 ${n('upd')}、略過 ${n('dup')}${bad.length ? '、看不懂 ' + bad.length : ''}</h2>
      ${plan.map((x) => `<div class="card" style="${x.st === 'dup' ? 'opacity:.55' : ''}"><b>${label[x.st]}</b>　${esc(x.r.date.slice(5))}　${esc(x.r.item)}　${esc(moneyFmt(x.r.cur, x.r.amount))}<br><span class="sub" style="font-size:12.5px">${esc(x.r.cat)}・${esc(x.r.payer)}先付${x.st === 'upd' ? '・取代舊的 ' + esc(moneyFmt(x.old.cur, Number(x.old.amount))) : ''}${x.why ? '・' + esc(x.why) : ''}</span></div>`).join('')}
      ${bad.length ? `<p class="sub">這幾行看不懂（要有日期和金額）：<br>${bad.map(esc).join('<br>')}</p>` : ''}
      ${n('new') + n('upd') ? '<button type="button" class="btn block" id="mi-go">確定匯入</button>' : ''}`;
    const go = $('#mi-go'); if (go) go.onclick = () => {
      let c = 0;
      miPlan(miParse($('#mi-text').value, pb ? pb.dataset.mip : S.player).rows).forEach((x) => {
        if (x.st === 'dup') return;
        if (x.st === 'upd') moneyQueue({ op: 'del', id: x.old.id });
        const e = Object.assign({ id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), split: moneyPeopleFor(x.r.date).slice(), by: S.player, ts: String(Date.now() + c) }, x.r);
        const mc = LS.get('money:cats', {}); mc[e.id] = e.cat; LS.set('money:cats', mc);
        moneyQueue({ op: 'add', e }); c++;
      });
      toast('已匯入 ' + c + ' 筆'); location.hash = '#/money';
    };
  };
  return 'home';
});

/* v3.31：已核對的帳（收據、補登）。每支手機打開 App 時自動補進去、傳到共用帳本；同一筆 id 只會有一筆 */
const MONEY_SEEDS = [
  { id: 'sd-1226-taxi', date: '2026-12-26', item: '計程車', amount: 10, cat: '交通' },
  { id: 'sd-1227-taxi', date: '2026-12-27', item: '計程車來回', amount: 20, cat: '交通' },
  { id: 'sd-1227-bus', date: '2026-12-27', item: 'Transportes Rober 公車票（4人x2次）', amount: 12.8, cat: '交通', drop: { date: '2026-12-27', amount: 1.6, re: /rober|公車/i } },
  { id: 'sd-1222-mas', date: '2026-12-22', item: 'MAS 超市（塞維亞）', amount: 59.6, cat: '餐飲' },
  { id: 'sd-1228-carrefour', date: '2026-12-28', item: 'Carrefour Express（瓜迪斯）', amount: 13.19, cat: '餐飲' },
  { id: 'sd-1228-granada', date: '2026-12-28', item: 'Bar Granada 晚餐（瓜迪斯）', amount: 72.5, cat: '餐飲' },
  { id: 'sd-1230-pasillo', date: '2026-12-30', item: 'Pasillo Oriental 埃及料理晚餐（哥多華）', amount: 62.8, cat: '餐飲' },
  { id: 'sd-1230-carmen', date: '2026-12-30', item: 'Exclusivas Carmen（哥多華）', amount: 23.4, cat: '其他' },
  { id: 'sd-1210-carrefour', date: '2026-12-10', item: '超市食材 Carrefour Express（巴塞隆納）', amount: 8.93, cat: '餐飲', drop: { date: '2026-12-09', amount: 8.93, re: /超市/ } },
];
function moneySeed() {
  if (!S.player) return;
  const done = LS.get('money:seeded', []); let n = 0;
  MONEY_SEEDS.forEach((s) => {
    if (done.includes(s.id)) return;
    const list = moneyList();
    if (list.some((e) => e.id === s.id)) { done.push(s.id); return; }
    if (s.drop) list.filter((e) => e.date === s.drop.date && Math.abs(Number(e.amount) - s.drop.amount) < 0.005 && e.cur === 'EUR' && s.drop.re.test(e.item)).slice(0, 1).forEach((e) => moneyQueue({ op: 'del', id: e.id }));
    const e = { id: s.id, date: s.date, item: s.item, amount: s.amount, cur: 'EUR', payer: 'SANDY', cat: s.cat, split: moneyPeopleFor(s.date).slice(), by: 'SANDY', ts: String(Date.now() + n) };
    const mc = LS.get('money:cats', {}); mc[e.id] = e.cat; LS.set('money:cats', mc);
    moneyQueue({ op: 'add', e }); done.push(s.id); n++;
  });
  LS.set('money:seeded', done);
}
setTimeout(moneySeed, 2500);
