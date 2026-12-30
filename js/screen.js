/* How the game sits on a phone. It starts upright; SIDEWAYS on the menus lays it down, UPRIGHT brings it back, and the choice is remembered. Nothing is forced.
   Sideways on Android: full screen with landscape locked. Anywhere that is refused (iPhone, a frame, after backing out) the page itself is turned a quarter while the phone is upright.
   Full screen is its own button. Safari on an iPhone has none for web pages: there it plays without the browser's bars from the Home Screen (manifest).
   While turned, touches and element boxes are translated here, so the rest of the game only ever sees a landscape screen. */
const root = document.documentElement, body = document.body, hand = matchMedia('(pointer: coarse)').matches;
const KEEP = 'holler.side'; let turned = false, side = false; try { side = localStorage.getItem(KEEP) === '1'; } catch (e) { }
export function win() {
  const W = innerWidth, H = innerHeight; turned = hand && side && H > W * 1.05; body.classList.toggle('turn', turned);
  body.style.width = turned ? H + 'px' : ''; body.style.height = turned ? W + 'px' : ''; body.style.left = turned ? W + 'px' : ''; scrollTo(0, 0); label();
  return turned ? { w: H, h: W } : { w: W, h: H };
}

const box = Element.prototype.getBoundingClientRect;
Element.prototype.getBoundingClientRect = function () { const r = box.call(this); return turned ? new DOMRect(r.top, innerWidth - r.right, r.height, r.width) : r; };
const fix = e => { if (!turned) return; const x = e.clientY, y = innerWidth - e.clientX; Object.defineProperty(e, 'clientX', { value: x }); Object.defineProperty(e, 'clientY', { value: y }); };
for (const t of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) addEventListener(t, fix, true);

/* a turned page cannot leave scrolling lists to the browser (it takes up and down from the glass): roll them by hand, with a little run-out */
let roll = null;
const list = e => { for (; e && e !== body; e = e.parentElement) if (e.scrollHeight > e.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(e).overflowY)) return e; return null; };
addEventListener('pointerdown', e => { if (!e.isPrimary) return; const b = turned && e.target.closest && list(e.target); roll = b ? { b, id: e.pointerId, y: e.clientY, top: b.scrollTop, v: 0, t: e.timeStamp, l: e.clientY } : null; }, true);
addEventListener('pointermove', e => { const r = roll; if (!r || e.pointerId !== r.id || r.free) return; r.b.scrollTop = r.top + r.y - e.clientY; const dt = Math.max(1, e.timeStamp - r.t); r.v = r.v * .6 + (r.l - e.clientY) / dt * .4; r.l = e.clientY; r.t = e.timeStamp; if (Math.abs(r.y - e.clientY) > 9) r.far = 1; }, true);
addEventListener('pointerup', e => {
  const r = roll; if (!r || e.pointerId !== r.id) return; r.free = 1; if (r.far) { r.quiet = performance.now(); if (e.timeStamp - r.t > 90) r.v = 0; }
  let at = performance.now(), y = r.b.scrollTop; const go = n => { if (roll !== r || Math.abs(r.v) < .02) return; const d = Math.min(40, n - at); at = n; y += r.v * d; r.b.scrollTop = y; r.v *= Math.exp(-d / 320); requestAnimationFrame(go); }; requestAnimationFrame(go);
}, true);
/* a roll is not a choice */
addEventListener('click', e => { if (roll && roll.quiet && performance.now() - roll.quiet < 60) { e.preventDefault(); e.stopPropagation(); } }, true);

/* ---- the two buttons ---- */
const $ = id => document.getElementById(id), bf = $('bf'), bs = $('bs');
const req = root.requestFullscreen || root.webkitRequestFullscreen, can = !!req && !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
const app = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true, iphone = /iPhone|iPod/.test(navigator.userAgent) && window === top;
const full = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
/* the phone may only be told which way to sit while the game has the whole screen */
const sit = () => { try { const o = screen.orientation; if (side) { const p = o.lock('landscape'); if (p) p.catch(() => { }); } else o.unlock(); } catch (e) { } };
const enter = () => { try { const p = req.call(root, { navigationUI: 'hide' }); p && p.then ? p.then(sit, () => { }) : sit(); } catch (e) { } };
function label() {
  if (!hand || !bs) return; bs.textContent = side ? 'UPRIGHT' : 'SIDEWAYS'; bs.classList.toggle('hide', !side && innerWidth > innerHeight);
  bf.textContent = full() ? 'SMALL SCREEN' : 'FULL SCREEN'; bf.classList.toggle('hide', app || !(can || iphone));
}
if (hand && bs) {
  bs.onclick = () => { side = !side; try { localStorage.setItem(KEEP, side ? '1' : '0'); } catch (e) { } if (full() || app) sit(); else if (side && can) enter(); dispatchEvent(new Event('resize')); };
  bf.onclick = () => {
    if (full()) return (document.exitFullscreen || document.webkitExitFullscreen).call(document); if (can) return enter();
    const d = document.createElement('div'); d.id = 'tip';
    d.innerHTML = '<div class="glass"><b>FULL SCREEN ON IPHONE</b><p>1. Tap the <b>Share</b> button.</p><p>2. Pick <b>Add to Home Screen</b>.</p><p>3. Open HOLLER from there.</p><button>ALRIGHTY</button></div>';
    d.onclick = e => { if (e.target === d || e.target.closest('button')) d.remove(); }; body.append(d);
  };
  for (const t of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(t, label);
  if (app) sit();
}
