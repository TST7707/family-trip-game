/* 大胖子抽獎（El Gordo，12/22）：20 分買一組五位數號碼，開獎後依號碼對獎換成積分（簡化版獎金，不是真的歐元） */
const LOTTO_DAY = '2026-12-22', LOTTO_COST = 20, LOTTO_MAX = 5;
const LOTTO_PRIZES = [
  ['g', '大胖子（頭獎）完全相同', 2000], ['s2', '二獎完全相同', 800], ['s3', '三獎完全相同', 400],
  ['s4', '四獎完全相同', 200], ['s5', '五獎完全相同', 100],
  ['near', '跟頭獎號碼差 1（前後一號）', 60], ['e3', '最後 3 碼跟頭獎一樣', 40], ['e2', '最後 2 碼跟頭獎一樣', 30], ['e1', '最後 1 碼跟頭獎一樣（退本）', 20],
];
const lottoTickets = () => LS.get('lotto:tickets', []);
const lottoRes = () => LS.get('lotto:result', null);
function lottoBalance() { const m = localTotals().find((x) => x.name === S.player); return m ? m.total : 0; }
function lottoPrize(n, r) {
  if (!r) return null;
  const hit = [];
  const g = String(r.g || '').padStart(5, '0'), num = Number(n);
  if (n === g) hit.push('g');
  if ((r.s2 || []).includes(n)) hit.push('s2');
  if ((r.s3 || []).includes(n)) hit.push('s3');
  if ((r.s4 || []).includes(n)) hit.push('s4');
  if ((r.s5 || []).includes(n)) hit.push('s5');
  if (/^\d{5}$/.test(g) && n !== g && Math.abs(num - Number(g)) === 1) hit.push('near');
  if (/^\d{5}$/.test(g)) { if (n.slice(-3) === g.slice(-3)) hit.push('e3'); if (n.slice(-2) === g.slice(-2)) hit.push('e2'); if (n.slice(-1) === g.slice(-1)) hit.push('e1'); }
  let best = null;
  LOTTO_PRIZES.forEach((p) => { if (hit.includes(p[0]) && (!best || p[2] > best[2])) best = p; });
  return best || ['', '沒中', 0];
}
function lottoBuy(n) {
  if (!/^\d{5}$/.test(n)) { toast('請填 5 位數字（00000–99999）'); return false; }
  const t = lottoTickets();
  if (t.length >= LOTTO_MAX) { toast('最多買 ' + LOTTO_MAX + ' 組'); return false; }
  if (t.some((x) => x.n === n)) { toast('這組你已經買過了'); return false; }
  if (lottoBalance() < LOTTO_COST) { toast('積分不夠，要 ' + LOTTO_COST + ' 分'); return false; }
  award({ key: 'lotto-buy-' + n, points: -LOTTO_COST, label: '大胖子抽獎：買 ' + n });
  t.push({ n }); LS.set('lotto:tickets', t);
  return true;
}
function lottoSettle() {
  const r = lottoRes(); if (!r) return 0;
  let sum = 0; const t = lottoTickets();
  t.forEach((x) => {
    if (x.done) return;
    const p = lottoPrize(x.n, r); x.done = true; x.pts = p[2]; x.label = p[1];
    if (p[2] > 0) { award({ key: 'lotto-win-' + x.n, points: p[2], label: '大胖子抽獎中獎：' + x.n + '（' + p[1] + '）' }); sum += p[2]; }
  });
  LS.set('lotto:tickets', t); return sum;
}
function lottoDue() { return !!S.player && today() === LOTTO_DAY && !lottoTickets().length && LS.get('lotto:skip', '') !== today() && !lottoRes(); }
function lottoPrompt() {
  if (!lottoDue() || document.getElementById('lotto-modal') || /^#\/(onboard|lotto)/.test(location.hash || '')) return;
  const ov = document.createElement('div'); ov.id = 'lotto-modal'; ov.className = 'streak-modal-overlay';
  ov.innerHTML = `<div class="streak-modal-box"><div class="streak-modal-header"><b>🎄 大胖子抽獎 El Gordo</b><button type="button" class="streak-modal-close" id="lt-x" aria-label="關閉">✕</button></div>
    <p class="sub" style="margin:6px 0 10px">今天是西班牙聖誕彩券開獎日！請填一組你專屬的五位數號碼（00000–99999），${LOTTO_COST} 分換一張，等一下跟著一起開獎，中了就換成積分。</p>
    <input class="text" id="lt-n" inputmode="numeric" maxlength="5" placeholder="例如 07707" style="width:100%;font-size:24px;text-align:center;letter-spacing:6px">
    <p class="sub" id="lt-m" style="margin:6px 0">你現在有 ${lottoBalance()} 分</p>
    <div style="display:flex;flex-direction:column;gap:8px"><button type="button" class="btn block" id="lt-go">用 ${LOTTO_COST} 分買這組</button>
    <button type="button" class="btn ghost block" id="lt-no">今天不玩</button></div></div>`;
  document.body.appendChild(ov);
  const close = () => { ov.remove(); setTimeout(() => { if (typeof checkDailyStreakPopup === 'function') checkDailyStreakPopup(); }, 300); };
  $('#lt-n', ov).oninput = (e) => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 5); };
  $('#lt-x', ov).onclick = $('#lt-no', ov).onclick = () => { LS.set('lotto:skip', today()); close(); };
  $('#lt-go', ov).onclick = () => { if (lottoBuy($('#lt-n', ov).value)) { close(); location.hash = '#/lotto'; } };
}
setTimeout(lottoPrompt, 150);
setInterval(lottoPrompt, 3000);
window.addEventListener('hashchange', () => setTimeout(lottoPrompt, 1500));

route('/lotto', () => {
  const paint = () => {
    const t = lottoTickets(), r = lottoRes();
    view(`${back('#/', '回首頁')}<h1>🎄 大胖子抽獎</h1>
      <p class="sub">El Gordo 是西班牙聖誕彩券，12/22 早上開獎。${LOTTO_COST} 分買一組五位數號碼（最多 ${LOTTO_MAX} 組），開獎後依下面的規則換成積分。獎金是簡化的積分版，不是真的歐元。你現在有 ${lottoBalance()} 分。</p>
      <h2>我的號碼</h2>
      ${t.map((x) => `<div class="card"><b style="font-size:26px;letter-spacing:6px">${esc(x.n)}</b>　<span class="sub">${x.done ? (x.pts ? '中了 +' + x.pts + ' 分（' + esc(x.label) + '）' : '沒中') : '等開獎'}</span></div>`).join('') || '<p class="sub">還沒買。</p>'}
      ${t.length < LOTTO_MAX ? `<input class="text" id="lt-n" inputmode="numeric" maxlength="5" placeholder="五位數號碼" style="width:100%;font-size:22px;text-align:center;letter-spacing:6px"><button type="button" class="btn block" id="lt-buy" style="margin-top:8px">用 ${LOTTO_COST} 分買這組</button>` : ''}
      <h2>開獎結果</h2>
      <p class="sub">開獎後把號碼填進來（頭獎、二獎、三獎各一組；四獎兩組、五獎八組，用逗號隔開，可以先只填頭獎到三獎）。填一次，這支手機就會自動對獎。</p>
      <div class="card">${[['g', '頭獎 El Gordo'], ['s2', '二獎'], ['s3', '三獎'], ['s4', '四獎（2 組，逗號隔開）'], ['s5', '五獎（8 組，逗號隔開）']].map(([k, l]) => `<label class="field"><span>${l}</span><input class="text" data-r="${k}" inputmode="numeric" style="width:100%" value="${esc(r ? [].concat(r[k] || []).join(',') : '')}"></label>`).join('')}
      <button type="button" class="btn block" id="lt-res">對獎</button></div>
      <h2>獎項規則（取最高的一項）</h2>
      <div class="card">${LOTTO_PRIZES.map((p) => `<p style="margin:2px 0">${esc(p[1])}：${p[2]} 分</p>`).join('')}</div>`);
    const b = $('#lt-buy'); if (b) b.onclick = () => { if (lottoBuy($('#lt-n').value)) paint(); };
    $('#lt-res').onclick = () => {
      const o = {}; $$('[data-r]').forEach((i) => { const l = i.value.split(/[,，\s]+/).map((x) => x.replace(/\D/g, '')).filter((x) => x).map((x) => x.padStart(5, '0')).filter((x) => /^\d{5}$/.test(x)); o[i.dataset.r] = l; });
      if (!o.g.length) { toast('至少要填頭獎號碼'); return; }
      LS.set('lotto:result', { g: o.g[0], s2: o.s2, s3: o.s3, s4: o.s4, s5: o.s5 });
      const sum = lottoSettle(); toast(sum ? '恭喜！共中 ' + sum + ' 分' : '這次沒中，下次再來'); paint();
    };
  };
  paint(); return 'home';
});
