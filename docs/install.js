'use strict';
/* v3.8 — 開啟時詢問要不要把這個網頁加到手機桌面（iPhone 用 Safari 步驟，Android／三星用瀏覽器安裝提示） */
(function () {
  const KEY = 'ftg:install';
  const standalone = () => (window.navigator.standalone === true) || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
  const write = (o) => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { } };
  let deferred = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; if (document.getElementById('install-sheet')) show(); });
  window.addEventListener('appinstalled', () => { write({ done: true }); const s = document.getElementById('install-sheet'); if (s) s.remove(); });

  const ua = navigator.userAgent || '';
  const isIOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const isSamsung = /SamsungBrowser/i.test(ua);
  const isAndroid = /Android/i.test(ua);
  const isIOSSafari = isIOS && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|Line|FBAN|FBAV|Instagram/i.test(ua);

  function body() {
    if (isIOS) {
      return isIOSSafari
        ? '<ol><li>點畫面最下面的「分享」按鈕（方框加向上箭頭）。</li><li>往下滑，點「加入主畫面」。</li><li>點右上角「加入」，桌面就會出現圖示。</li></ol>'
        : '<p>iPhone 請用 <b>Safari</b> 打開這個網址才能加到桌面。點右上角「…」或分享，選「在 Safari 中打開」，再依畫面步驟加入主畫面。</p>';
    }
    if (deferred) return '<p>按下面的按鈕，就能把它加到手機桌面，像 App 一樣打開。</p>';
    if (isSamsung) return '<ol><li>點瀏覽器右下角的「☰」選單。</li><li>選「新增頁面至」，再選「主畫面」。</li><li>點「新增」。</li></ol>';
    if (isAndroid) return '<ol><li>點瀏覽器右上角的「⋮」選單。</li><li>選「新增至主畫面」或「安裝應用程式」。</li><li>點「新增」或「安裝」。</li></ol>';
    return '<p>用手機瀏覽器打開這個網址，就能加到手機桌面。</p>';
  }
  function show() {
    let s = document.getElementById('install-sheet');
    if (!s) { s = document.createElement('div'); s.id = 'install-sheet'; s.setAttribute('role', 'dialog'); s.setAttribute('aria-label', '加到手機桌面'); document.body.appendChild(s); }
    s.innerHTML = '<h3>要把「家族輕旅行」加到手機桌面嗎？</h3>' + body() +
      '<div class="row">' + (deferred ? '<button type="button" class="btn" id="inst-go">加到桌面</button>' : '') +
      '<button type="button" class="btn ghost" id="inst-later">稍後再問</button>' +
      '<button type="button" class="btn ghost" id="inst-never">不用了</button></div>';
    const go = document.getElementById('inst-go');
    if (go) go.onclick = async () => { try { deferred.prompt(); await deferred.userChoice; } catch (e) { } deferred = null; s.remove(); };
    document.getElementById('inst-later').onclick = () => { write({ until: Date.now() + 24 * 3600 * 1000 }); s.remove(); };
    document.getElementById('inst-never').onclick = () => { write({ done: true }); s.remove(); };
  }
  function start() {
    if (standalone()) return;
    const st = read();
    if (st.done || (st.until && st.until > Date.now())) return;
    if (!(isIOS || isAndroid)) return;
    setTimeout(show, 2500);
  }
  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', start); else start();
})();
