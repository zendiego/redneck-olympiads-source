/* What is written over the picture: panels, bars, words that pop up. */
import { touch, view, down, up, held, feel, letters, KEY, cap } from './core.js';
import { sfx, heard } from './sound.js';
export const $ = id => document.getElementById(id);
export const ui = $('ui');
document.body.classList.toggle('touch', touch);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/* the prize is a belt buckle */
export const buckle = k => { const [a, b] = { gold: ['#ffd23f', '#c98a1e'], silver: ['#e4eaf4', '#8f9ab0'], bronze: ['#e09a5a', '#8f5426'], none: ['#454d78', '#2d3560'] }[k]; return `<svg viewBox="0 0 64 44" aria-label="${k} buckle"><rect x="1" y="3" width="62" height="38" rx="17" fill="${b}"/><rect x="4" y="5" width="56" height="33" rx="15" fill="${a}"/><rect x="9" y="10" width="46" height="23" rx="11" fill="${b}"/><path d="M32 12l2.9 6 6.6.9-4.8 4.6 1.2 6.5-5.9-3.1-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z" fill="${a}"/></svg>`; };
export const MED = ['gold', 'silver', 'bronze'];

/* a screen made of html; buttons carry data-k; arrows and enter walk through them */
let cb = null, sel = -1;
export function screen(html, f, o = {}) {
  ui.innerHTML = html; cb = f; sel = -1; const L = btns(); L.forEach((b, i) => { b.onclick = () => { if (b.classList.contains('lock')) { sfx('bad'); } else sfx(b.dataset.s || 'pick'); f && f(b.dataset.k, b); }; });
  if (!touch && !o.nosel) { const i = Math.max(0, L.findIndex(b => b.dataset.first != null)); mark(i); }
}
const btns = () => [...ui.querySelectorAll('button')];
function mark(i) { const L = btns(); L.forEach(b => b.classList.remove('sel')); sel = i; if (L[i]) { L[i].classList.add('sel'); if (L[i].scrollIntoView) L[i].scrollIntoView({ block: 'nearest' }); if (L[i].dataset.hover) cb && cb('hover', L[i]); } }
export const uiKeys = { down(k) { const L = btns(); if (!L.length) return; if (sel < 0 || !L[sel]) return mark(0); if (k === 'a') { L[sel].dataset.key = 1; L[sel].click(); return; } if (k === 'esc' || k === 'b') { const b = L.find(b => b.dataset.k === 'back'); return b && b.click(); }
    const A = L[sel].getBoundingClientRect(), d = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] }[k]; if (!d) return; let best = -1, bd = 1e9; L.forEach((b, i) => { if (i === sel) return; const R = b.getBoundingClientRect(), x = R.x + R.width / 2 - A.x - A.width / 2, y = R.y + R.height / 2 - A.y - A.height / 2, f = x * d[0] + y * d[1], s = Math.abs(x * d[1]) + Math.abs(y * d[0]); if (f > 4 && f + s * 2.2 < bd) { bd = f + s * 2.2; best = i; } }); if (best >= 0) { sfx('tick'); mark(best); } } };
export const clear = () => { ui.innerHTML = ''; cb = null; };

/* ---- while an event runs ---- */
let popT = 0, capT = 0, bars = [], caps = [], cued = '', ring = null, dot = null, said = '';
/* ---- every press shows ----
   Keys on the screen go down with the real ones, and blink green or red when the event says "good" or "bad" to that very press. */
const FACE = { LEFT: ['ArrowLeft', '\u25C0'], RIGHT: ['ArrowRight', '\u25B6'], UP: ['ArrowUp', '\u25B2'], DOWN: ['ArrowDown', '\u25BC'], SPACE: ['Space', 'SPACE', 'wide'], MOUSE: ['', '<svg viewBox="0 0 12 18"><rect x="1" y="1" width="10" height="16" rx="5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M6 4v3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'] };
const face = n => { const f = FACE[n] || ['Key' + n, cap('Key' + n)]; return `<kbd class="${f[2] || ''}" ${f[0] ? `data-c="${f[0]}"` : 'data-k="m"'}>${f[1]}</kbd>`; };
/* one bit of the line, 'A, D: RUN' or 'HOLD SPACE: TWIRL': words that are keys become keys. The house layout: letters move you, arrows do the special moves, space is for holding, angles and the main act */
const WORD = /\b(LEFT|RIGHT|UP|DOWN|SPACE|MOUSE)\b/g, CAP = /\b(LEFT|RIGHT|UP|DOWN|SPACE|MOUSE|[A-Z])\b/g;
const group = g => { const [, h, l] = /^([^:]*):?(.*)$/.exec(g.trim()), hand = /HAND/.test(h), src = hand ? l : h.replace(/ARROWS/g, 'LEFT UP DOWN RIGHT').replace(/WASD/g, 'W A S D'), only = l && !src.replace(CAP, '').replace(/\b(OR|HOLD|TAP)\b|[\s,]/g, ''), K = src.match(hand ? /\b[A-Z]\b/g : only ? CAP : WORD); if (!K) return l ? `<span>${/^LET GO/.test(h) ? '<em>LET GO</em>' : h}<b>${l}</b></span>` : `<span><b>${g.trim()}</b></span>`; const q = /^(HOLD|TAP)\b/.exec(h); return `<span>${q ? `<em>${q[1]}</em>` : ''}${K.map(face).join('')}<b>${hand ? h : l}</b></span>`; };
/* in an event's instructions: {W} is the key in that place on this keyboard, {WASD} all four */
export const keyed = t => t.replace(/\{([A-Z]+)\}/g, (_, w) => `<b>${[...w].map(c => cap('Key' + c)).join('')}</b>`);
const codeOf = c => c.dataset.k || (letters() || {})[c.dataset.c] || KEY[c.dataset.c] || '?';
const press = (k, on) => { for (const c of caps) if (codeOf(c) === k) c.classList.toggle('on', !!on); };
const verdict = () => { said = ''; heard.id = ''; }, judged = () => said || (/^(perfect|good)$/.test(heard.id) ? 'ok' : /^(bad|ratchet|aww)$/.test(heard.id) ? 'no' : '');
const flash = (k, c) => { if (!c) return; for (const e of caps) if (codeOf(e) === k) { e.classList.remove('ok', 'no'); void e.offsetWidth; e.classList.add(c); clearTimeout(e._f); e._f = setTimeout(() => e.classList.remove(c), 380); } };
feel.f = (k, n) => { if (!k) { for (const c of caps) c.classList.remove('on'); return; } if (n === 0) { press(k, 1); verdict(); } else if (n === 2) { press(k, 0); verdict(); } else flash(k, judged()); };
export const hud = {
  show(v) { $('hud').classList.toggle('hide', !v); document.body.classList.toggle('play', !!v); if (!v) hud.wipe(); },
  wipe() { for (const i of ['hl', 'hr', 'ht', 'hbar', 'hs', 'pop', 'floats', 'extra', 'pads']) $(i).innerHTML = ''; $('hm').classList.add('hide'); $('cap').classList.add('hide'); popT = capT = 0; bars = []; caps = []; cued = ''; dot = null; hud._l = hud._r = hud._t = hud._s = ''; },
  left(l, v, x) { const h = `<div class="l">${l}</div><div class="v">${v}</div>${x ? `<div class="l">${x}</div>` : ''}`; if (h !== hud._l) $('hl').innerHTML = hud._l = h; },
  right(l, v, x) { const h = `<div class="l">${l}</div><div class="v">${v}</div>${x ? `<div class="l">${x}</div>` : ''}`; if (h !== hud._r) $('hr').innerHTML = hud._r = h; },
  title(t, v, s) { $('hm').classList.remove('hide'); const h = `<div>${t}</div><span>${v || ''}</span>`; if (h !== hud._t) $('ht').innerHTML = hud._t = h; if (s != null && s !== hud._s) $('hs').innerHTML = hud._s = s; }, notitle() { $('hm').classList.add('hide'); },
  /* a power bar: zones [from, to, kind g p r], returns {mark(x), pin(x), fill(x), zones(z), flag(x)} */
  bar(z) { const e = document.createElement('div'); e.className = 'bar'; $('hbar').append(e); const zs = document.createElement('div'); e.append(zs); const el = c => { const q = document.createElement('div'); q.className = c; q.style.display = 'none'; e.append(q); return q; }, f = el('z f'), k = el('k'), fl = el('fl'), m = el('m'), p = (q, x) => { q.style.display = x == null ? 'none' : ''; if (x != null) q.style.left = Math.max(0, Math.min(1, x)) * 100 + '%'; }; const B = { e, mark: x => p(m, x), pin: x => p(k, x), flag: x => p(fl, x), fill: x => { f.style.display = x == null ? 'none' : ''; f.style.width = (x || 0) * 100 + '%'; }, zones: z => { zs.innerHTML = z.map(([a, b, c]) => `<div class="z ${c}" style="left:${a * 100}%;width:${(b - a) * 100}%"></div>`).join(''); }, gone: () => e.remove() }; B.zones(z || []); return B; },
  nobars() { $('hbar').innerHTML = ''; },
  pop(t, c = '', s = 1.1, x) { if (c) said = c === 'bad' ? 'no' : 'ok'; const e = $('pop'); e.innerHTML = t + (x ? `<small>${x}</small>` : ''); e.className = c; void e.offsetWidth; e.classList.add('go'); popT = s; },
  float(x, y, t, c = '') { const e = document.createElement('span'); e.className = c; e.textContent = t; e.style.left = x + 'px'; e.style.top = y + 'px'; $('floats').append(e); setTimeout(() => e.remove(), 900); },
  say(who, t, s = 3.2) { const e = $('cap'); e.innerHTML = `<b>${who}:</b> ${esc(t)}`; e.classList.remove('hide'); capT = s; },
  /* buttons for thumbs. With a keyboard the same line of text ('LEFT, RIGHT: RUN &nbsp; SPACE: HOP') becomes little keys that go down with the real ones */
  pads(L, keys, big) {
    const e = $('pads'); e.innerHTML = ''; caps = []; cued = '';
    if (!touch) { if (keys && keys[0] === '<') e.innerHTML = keys; else if (keys) e.innerHTML = `<div class="keys${big ? ' big' : ''}">` + keys.split('&nbsp;').map(group).join('') + '</div>'; caps = [...e.querySelectorAll('kbd')]; caps.forEach(c => c.classList.toggle('on', !!held[codeOf(c)])); return; }
    for (const [k, l] of L) { const b = document.createElement('button'); b.textContent = l; b.dataset.k = k; b.onpointerdown = v => { v.preventDefault(); v.stopPropagation(); try { b.setPointerCapture(v.pointerId); } catch (e) { } down(k, v); }; const o = () => up(k); b.onpointerup = b.onpointercancel = b.onlostpointercapture = o; b.oncontextmenu = v => v.preventDefault(); if (held[k]) b.classList.add('on'); e.append(b); caps.push(b); }
  },
  /* the buttons that count right now ('lr', 'a', ''): they glow */
  face, cue(s) { if (s === cued) return; cued = s; for (const c of caps) c.classList.toggle('cue', s.includes(codeOf(c))); },
  /* a finger or the mouse on the picture: a ring where it is; 0 down, 1 dealt with, 2 moved, 3 up */
  touch(e, n) {
    if (n === 0) { verdict(); const r = document.createElement('i'); r.className = 'ring'; r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px'; $('floats').append(r); setTimeout(() => r.remove(), 450); ring = r; press('m', 1); if (!dot && e.pointerType !== 'mouse') { dot = document.createElement('i'); dot.className = 'dot'; dot.dataset.id = e.pointerId; $('floats').append(dot); } }
    if (n === 1 && ring) { const c = judged(); if (c) ring.classList.add(c); flash('m', c); }
    if (dot && dot.dataset.id == e.pointerId) { dot.style.left = e.clientX + 'px'; dot.style.top = e.clientY + 'px'; if (n === 3) { dot.remove(); dot = null; } }
    if (n === 3) press('m', 0);
  },
  step(dt) { if (popT > 0 && (popT -= dt) <= 0) $('pop').innerHTML = ''; if (capT > 0 && (capT -= dt) <= 0) $('cap').classList.add('hide'); },
};
export { esc };
