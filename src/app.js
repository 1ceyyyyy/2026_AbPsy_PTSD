const data = JSON.parse(document.querySelector('#pages').textContent);
const SHARED = '<style>' + data['__shared.css'] + '</style>';
const frame = document.querySelector('#site');
const themeBtns = [].slice.call(document.querySelectorAll('#themes button'));
const motionBtn = document.getElementById('motionBtn');
let loaded, quizDone = false, noMotion = false, theme = 'light', focusPending = false;
function readStore(k, d){ try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
function writeStore(k, v){ try { localStorage.setItem(k, v); } catch (e) {} }
var motionPref = readStore('echo-no-motion', '');
noMotion = motionPref === '' ? !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) : motionPref === '1';
theme = readStore('echo-theme', 'light');
if (['light','soft','dark'].indexOf(theme) < 0) theme = 'light';
function applyPrefs(){
  const doc = frame.contentDocument;
  if (doc && doc.documentElement) {
    doc.documentElement.classList.toggle('no-motion', noMotion);
    doc.documentElement.setAttribute('data-theme', theme);
  }
  motionBtn.setAttribute('aria-pressed', String(noMotion));
  motionBtn.textContent = noMotion ? '🌿 动效已关闭' : '🌿 减少动效';
  themeBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-theme') === theme)); });
}
function focusFrame(){
  try { frame.contentWindow.focus(); } catch (e) {}
}
themeBtns.forEach(function (b) {
  b.addEventListener('click', function () {
    theme = b.getAttribute('data-theme');
    writeStore('echo-theme', theme);
    applyPrefs();
    try { b.blur(); } catch (e) {}
    focusFrame();
  });
});
motionBtn.addEventListener('click', function () {
  noMotion = !noMotion;
  writeStore('echo-no-motion', noMotion ? '1' : '0');
  applyPrefs();
  try { motionBtn.blur(); } catch (e) {}
  focusFrame();
});
// 键盘焦点落在最外层时，把方向键/空格转发进页面，进入即可交互
addEventListener('keydown', function (event) {
  if (event.defaultPrevented) return;
  const tag = (event.target && event.target.tagName) || '';
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON' || tag === 'A' || tag === 'SELECT') return;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight' && event.code !== 'Space') return;
  try { frame.contentWindow.postMessage({ type: 'hero-key', key: event.key, code: event.code }, '*'); } catch (e) {}
  if (event.code === 'Space') event.preventDefault();
}, true);
addEventListener('message', function (event) {
  const d = event.data;
  if (d && d.type === 'quiz-done') {
    quizDone = true;
    try { frame.contentWindow.postMessage({ type: 'quiz-state', done: true }, '*'); } catch (e) {}
  }
});
function render(){
  const key = location.hash.slice(1) || 'index.html';
  const page = Object.hasOwn(data, key) ? key : 'index.html';
  if (loaded === page) return;
  loaded = page;
  frame.srcdoc = data[page].replace('<!--@shared-css@-->', SHARED);
}
frame.addEventListener('load', function () {
  const doc = frame.contentDocument;
  applyPrefs();
  doc.addEventListener('click', function (event) {
    const anchor = event.target.closest('a[href]');
    if (!anchor || event.defaultPrevented) return;
    const href = anchor.getAttribute('href');
    if (Object.hasOwn(data, href)) {
      event.preventDefault();
      if (loaded === href) frame.contentWindow.scrollTo(0, 0);
      else location.hash = href;
    }
  }, true);
  try { frame.contentWindow.postMessage({ type: 'quiz-state', done: quizDone }, '*'); } catch (e) {}
  document.title = doc.title || '走出回声';
  if (focusPending) {
    focusPending = false;
    var h = doc.querySelector('h1');
    if (h) { h.tabIndex = -1; try { h.focus({ preventScroll: true }); } catch (e) { h.focus(); } }
  }
});
window.addEventListener('hashchange', function () { focusPending = true; render(); });

/* ============ 危机入口：常驻按钮 + 就地展开（不弹窗） ============ */
const helpBtn = document.getElementById('helpBtn');
const helpPanel = document.getElementById('helpPanel');
function setHelp(open){
  if (!helpBtn || !helpPanel) return;
  helpPanel.hidden = !open;
  helpBtn.setAttribute('aria-expanded', String(open));
  if (open) { var first = helpPanel.querySelector('a'); if (first) { try { first.focus(); } catch (e) {} } }
}
if (helpBtn) {
  helpBtn.addEventListener('click', function () {
    setHelp(helpBtn.getAttribute('aria-expanded') !== 'true');
  });
}
var helpManual = document.getElementById('helpManual');
if (helpManual) {
  helpManual.addEventListener('click', function (e) {
    e.preventDefault();
    location.hash = 'manual.html';
    setHelp(false);
  });
}
addEventListener('keydown', function (e) { if (e.key === 'Escape') setHelp(false); });

applyPrefs();
render();