/* HOLLER GAMES: the running order. Title, cast, events, tables, podium. */
import { stage, drop, size, look, draw, listen, pads, view, cam, held, touch, aside } from './core.js';
import { CAST, who } from './people.js';
import { clamp } from './geo.js';
import { hud, screen, clear, uiKeys, buckle, MED, $, esc, keyed } from './ui.js';
import * as snd from './sound.js';
import { Home, podium } from './home.js';
import dash from './ev_dash.js'; import pie from './ev_pie.js'; import flop from './ev_flop.js'; /* the mower race made way for the corn; its file is still there: './ev_mow.js' */ import corn from './ev_corn.js'; import mullet from './ev_mullet.js'; import kebab from './ev_kebab.js'; import birdie from './ev_birdie.js'; import axe from './ev_axe.js'; import hurd from './ev_hurd.js'; import relay from './ev_relay.js'; import row from './ev_row.js'; import mount from './ev_mount.js'; import donk from './ev_donk.js'; import high from './ev_high.js';
import spud from './ev_spud.js'; import haul from './ev_haul.js'; import barn from './ev_barn.js'; import skil from './ev_skillet.js';
import trail from './ev_trail.js'; import tub from './ev_tub.js'; import silo from './ev_silo.js';
import hog from './ev_hog.js'; import vault from './ev_vault.js'; import hen from './ev_hen.js';
import mud from './ev_mud.js'; import husk from './ev_husk.js'; import leap from './ev_leap.js';
/* the old truck pull made way for the catapult; its file is still there: './ev_pull.js' */ import cata from './ev_cata.js'; import fish from './ev_fish.js'; import sack from './ev_sack.js';
import spit from './ev_spit.js'; import banjo from './ev_banjo.js'; import rope from './ev_rope.js';
import bull from './ev_bull.js'; import toot from './ev_toot.js'; import dogs from './ev_dogs.js';
import chop from './ev_chop.js'; import shear from './ev_shear.js'; import cats from './ev_cats.js';
import slap from './ev_slap.js'; import arm from './ev_arm.js'; import duck from './ev_duck.js'; import noon from './ev_noon.js';
import gourd from './ev_gourd.js'; import milk from './ev_milk.js'; import hurl from './ev_hurl.js'; import stax from './ev_stax.js'; import egg from './ev_egg.js';
import flap from './ev_flap.js'; import suds from './ev_suds.js'; import tooth from './ev_tooth.js'; import gum from './ev_gum.js'; import box from './ev_box.js'; import plane from './ev_plane.js';

export const EVENTS = [dash, milk, pie, flop, corn, spud, haul, barn, skil, trail, tub, silo, hog, vault, hen, mud, husk, leap, cata, fish, sack, spit, banjo, rope, bull, toot, dogs, hurl, chop, shear, cats, slap, arm, duck, noon, gourd, stax, egg, flap, suds, tooth, gum, box, plane, mullet, kebab, birdie, axe, hurd, relay, row, mount, donk, high];
const { sfx } = snd, pick = a => a[Math.random() * a.length | 0];
const KEEP = 'holler.save', SAVE = Object.assign({ best: {}, me: 'earl', lvl: 1, gus: false, wins: 0 }, (() => { try { return JSON.parse(localStorage.getItem(KEEP)) || {}; } catch (e) { return {}; } })()); /* a track that got longer: its old best times do not count any more */ if (!(SAVE.rev >= 2)) delete SAVE.best.hurd; if (!(SAVE.rev >= 3)) { /* the vault adds up six animals now */ delete SAVE.best.vault; SAVE.rev = 3; } if (!(SAVE.rev >= 4)) { /* new targets at the catapult */ delete SAVE.best.cata; SAVE.rev = 4; }
const keep = () => { try { localStorage.setItem(KEEP, JSON.stringify(SAVE)); } catch (e) { } };
const LV = [['TAKE IT EASY', .34], ['COUNTY FAIR', .52], ['STATE FINALS', .72]], PTS = [10, 7, 5, 3, 2, 1];
let side = false, home = null, run = null, act = null, timers = [], paused = false, busy = false;
const after = (s, f) => timers.push([s, f]);

/* ---- menus ---- */
function goHome() { act = null; run = null; timers = []; hud.show(false); if (home && home.dead) home = null; if (!home) home = new Home(); listen(uiKeys); snd.level(.5); snd.play('porch'); }
function title() {
  goHome(); home.mode = 'title'; home.cast(view.tall ? ['meemaw', 'dale', 'cletus', 'loretta'] : ['wanda', 'earl', 'meemaw', 'dale', 'cletus', 'tammy', 'otis', 'scooter', 'smoke']);
  screen(`<div class="scr" id="title"><div><h1>HOLLER <span>GAMES</span></h1><div class="sub">THE POSSUM HOLLOW INVITATIONAL. EST. LAST TUESDAY.</div></div><div class="menu"><button data-k="all" data-first>THE WHOLE HOG<small>ALL ${EVENTS.length} EVENTS</small></button><button class="alt" data-k="few">SHORT ORDER<small>4 EVENTS, CHEF'S CHOICE</small></button><button class="alt" data-k="one">A LA CARTE<small>PICK ONE EVENT</small></button></div></div>`,
    k => { if (k === 'hover') return; const L = k === 'all' ? EVENTS.slice() : k === 'few' ? EVENTS.slice().sort(() => Math.random() - .5).slice(0, 4) : null; cast(L); });
}
const img = (d, id) => `img/${d}_${id}.webp`, bars = c => ['ZIP zip', 'HEFT heft', 'AIM aim', 'GRIT grit'].map(q => { const [l, k] = q.split(' '); return `<div>${l}<p>${[1, 2, 3, 4, 5].map(i => `<u class="${i <= c[k] ? 'f' : ''}"></u>`).join('')}</p></div>`; }).join('');
function cast(list) {
  goHome(); home.mode = 'cast'; let id = SAVE.me; const L = CAST;
  const lv = () => LV.forEach((_, i) => document.querySelector(`[data-k=lv${i}]`).classList.toggle('on', i === SAVE.lvl));
  const show = () => { const c = who(id); home.one(id); document.querySelectorAll('.card').forEach(b => b.classList.toggle('on', b.dataset.k === id)); let q = $('one').querySelector('.row'); $('one').querySelectorAll(':scope > :not(.row)').forEach(e => e.remove()); if (!q) { q = document.createElement('div'); q.className = 'row'; q.innerHTML = '<button class="alt" data-k="back" data-s="back">BACK</button><button data-k="go">THAT\'S MY PEOPLE</button>'; $('one').append(q); q.querySelectorAll('button').forEach(b => b.onclick = () => { sfx(b.dataset.s || 'pick'); if (b.dataset.k === 'back') return title(); SAVE.me = id; keep(); list ? games(list) : events(); }); } q.insertAdjacentHTML('beforebegin', `<h3>${c.name}</h3><div class="fr">${c.from}</div><div class="tg">${c.tag}</div><div>${c.bio}</div><div class="st">${bars(c)}</div>`); };
  screen(`<div class="scr" id="cast"><div class="left"><h2>WHO'S YOUR PEOPLE?</h2><div id="cards">${L.map(c => `<button class="card ${c.secret && !SAVE.gus ? 'lock' : ''}" data-k="${c.id}" data-hover="1" data-s="tick" ${c.id === id ? 'data-first' : ''}><img src="${img('c', c.id)}" alt=""><span>${c.secret && !SAVE.gus ? '???' : c.name.split(' ')[0] === 'BIG' || c.name.split(' ')[0] === 'BROTHER' || c.name.split(' ')[0] === 'CAPTAIN' || c.name.split(' ')[0] === 'COUSIN' ? c.name.split(' ')[1] : c.name.split(' ')[0]}</span></button>`).join('')}</div><div class="lv">${LV.map((l, i) => `<button class="alt" data-k="lv${i}">${l[0]}</button>`).join('')}</div></div><div class="gap"></div><div id="one" class="glass"></div></div>`,
    (k, b) => { if (k === 'hover') { k = b.dataset.k; if (!who(k) || b.classList.contains('lock')) return; } if (/^lv/.test(k)) { SAVE.lvl = +k[2]; keep(); return lv(); } if (k === 'go') { SAVE.me = id; keep(); return list ? games(list) : events(); } if (k === 'back') return title(); if (who(k) && !b.classList.contains('lock')) { if (id === k && b.dataset.key) { SAVE.me = id; keep(); return list ? games(list) : events(); } id = k; show(); } });
  lv(); show();
}
function events() {
  goHome(); home.mode = 'title'; home.cast([]);
  screen(`<div class="scr shade" id="evs"><h2>PICK YOUR POISON</h2><div id="evg">${EVENTS.map((e, i) => { const b = SAVE.best[e.id]; return `<button class="ev" data-k="${e.id}" ${i ? '' : 'data-first'}><img src="${img('e', e.id)}" alt=""><div><strong>${e.name}</strong><small>${e.real}${b ? `<i>${e.fmt(b.v)}</i>` : ''}</small></div></button>`; }).join('')}</div><button class="alt" data-k="back" data-s="back">BACK</button></div>`,
    k => { if (k === 'back') return cast(null); const e = EVENTS.find(e => e.id === k); if (e) { run = { list: [e], i: 0, pts: {}, foes: foes(), one: true }; begin(); } });
}
const foes = () => CAST.filter(c => c.id !== SAVE.me && !c.secret).sort(() => Math.random() - .5).slice(0, 5).map(c => c.id);
function games(list) { run = { list, i: 0, pts: {}, med: {}, foes: foes() }; [SAVE.me, ...run.foes].forEach(id => { run.pts[id] = 0; run.med[id] = [0, 0, 0]; }); begin(); }

/* ---- one event ---- */
/* s 0 to 1: how well somebody does today */
const form = (c, e, r = Math.random) => clamp(LV[SAVE.lvl][1] + (c[e.stat] - 3) * .05 + (r() + r() + r() - 1.5) * .34);
function begin() {
  const e = run.list[run.i]; if (home) { drop(home.s); home = null; } cam.clearViewOffset(); timers = []; side = false; paused = false; hud.wipe(); clear();
  const G = { me: who(SAVE.me), foes: run.foes.map(who), lvl: SAVE.lvl, one: !!run.one, after, hud, sfx, form: (c, r) => form(c, e, r), /* a stat as -1 .. 1 */ stat: k => (who(SAVE.me)[k] - 3) / 2, over: false,
    count(f) { ['3', '2', '1'].forEach((n, i) => after(i * .62, () => { hud.pop(n, '', .58); sfx('count'); })); after(1.86, () => { hud.pop('GIT!', 'good', .7); sfx('go'); f(); }); },
    finish(v, o = {}) { if (G.over) return; G.over = true; after(o.wait == null ? 1.3 : o.wait, () => result(e, v, o)); } };
  act = e.make(G); act.G = G; act.live = false; listen(uiKeys); snd.level(.32); snd.play(e.song === 'barn' ? 'porch' : e.song);
  side = true; screen(`<div class="mid side"><h2>${e.name}</h2><div class="real">${run.one ? '' : `EVENT ${run.i + 1} OF ${run.list.length}. `}WHAT THEY CALL IT ON TV: ${e.real}</div><p class="joke">${e.joke}</p><div class="how">${(touch ? e.touch : e.keys).map(q => `<div>${keyed(q)}</div>`).join('')}</div><div class="row"><button class="alt" data-k="quit" data-s="back">QUIT</button><button data-k="go" data-first>LET'S GIT IT</button></div></div>`,
    k => { if (k === 'quit') return leave(); if (k === 'go') { side = false; aside(0); clear(); hud.show(true); listen({ down: (q, v) => q === 'esc' ? pause() : q === 'mute' ? mute() : act && act.live && !G.over && act.down && act.down(q, v), up: (q, v) => act && act.live && act.up && act.up(q, v) }); snd.level(.42); act.live = true; act.start(); } });
}
function leave() { side = false; cam.clearViewOffset(); const d = act; if (d && d.end) d.end(); act = null; hud.show(false); if (d) drop(d.scene); const one = run && run.one; run = null; paused = false; one ? events() : title(); }
const VERN = 'VERN', DAR = 'DARLENE';
const TALK = { top: [['I HAVEN\'T SEEN ANYTHING LIKE IT SINCE THE FIRE.', 'WHICH FIRE, VERN?'], ['THAT IS HOW YOU DO IT, FOLKS.', 'MY EX-HUSBAND NEVER ONCE DID IT LIKE THAT.'], ['SOMEBODY CHECK THAT ONE FOR A TAIL.', 'IT\'S JUST TALENT, VERN. YOU WOULDN\'T RECOGNIZE IT.']], mid: [['RESPECTABLE. LIKE A CLEAN TRUCK.', 'NOBODY TRUSTS A CLEAN TRUCK, VERN.'], ['NOT BAD, NOT GOOD, JUST KINDA THURSDAY.', 'I\'VE MARRIED WORSE.'], ['THE JUDGES ARE DELIBERATIN\'.', 'THE JUDGES ARE EATIN\', VERN.']], low: [['WELL. THEY SHOWED UP.', 'AND THEY WORE SHOES. THAT\'S SOMETHIN\'.'], ['THAT\'S GONNA HURT IN THE MORNIN\'.', 'IT HURT ME, AND I WAS SITTIN\' DOWN.'], ['BLESS THEIR HEART.', 'BLESS IT TWICE.']] };
function result(e, v, o) {
  if (!run) return; side = false; const me = SAVE.me, S = [{ id: me, v }, ...run.foes.map(id => ({ id, v: o.foes && o.foes[id] != null ? o.foes[id] : e.cpu(form(who(id), e)) }))]; S.sort((a, b) => e.low ? a.v - b.v : b.v - a.v || (a.id === me ? -1 : 1)); const r = S.findIndex(q => q.id === me);
  if (!run.one) S.forEach((q, i) => { run.pts[q.id] += PTS[i]; if (i < 3) run.med[q.id][i]++; }); const b = SAVE.best[e.id], rec = v != null && isFinite(v) && (!b || (e.low ? v < b.v : v > b.v)); if (rec) { SAVE.best[e.id] = { v, who: me }; } keep(); run.last = S;
  sfx(r < 3 ? 'cheer' : 'aww'); if (r === 0) after(.5, () => sfx('yeehaw')); listen(uiKeys); hud.show(false); if (act) { act.end && act.end(); } snd.level(.3); if (e.song === 'barn') snd.play('porch'); const L = r === 0 ? (e.talk && Math.random() < .6 ? e.talk.top : pick(TALK.top)) : r < 4 ? pick(TALK.mid) : (e.talk && Math.random() < .6 ? e.talk.low : pick(TALK.low));
  cam.clearViewOffset(); screen(`<div class="mid res"><div class="rl"><div class="medal">${r < 3 ? buckle(MED[r]) : ''}</div><h2>${['GOLD BUCKLE!', 'SILVER BUCKLE!', 'BRONZE BUCKLE!', 'FOURTH. SO CLOSE.', 'FIFTH. OUT OF SIX.', 'DEAD LAST, BUT LOUD.'][r]}</h2><div>${e.name}: <b>${e.fmt(v)}</b>${rec ? ' <i>YOUR BEST YET</i>' : ''}</div><div class="talk"><div><b>${VERN}:</b> ${L[0]}</div><div><b>${DAR}:</b> ${L[1]}</div></div></div><div class="rr"><table>${S.map((q, i) => `<tr class="${q.id === me ? 'me' : ''}"><td>${i + 1}</td><td>${who(q.id).name}<span class="fr">${who(q.id).from}</span></td><td class="n">${e.fmt(q.v)}</td></tr>`).join('')}</table></div><div class="row">${run.one ? '<button class="alt" data-k="back" data-s="back">EVENTS</button><button data-k="again" data-first>AGAIN!</button>' : '<button data-k="next" data-first>STANDINGS</button>'}</div></div>`,
    k => { if (k === 'again') { drop(act && act.scene); act = null; begin(); } if (k === 'back') leave(); if (k === 'next') table(); });
}
function table() {
  const L = Object.keys(run.pts).sort((a, b) => run.pts[b] - run.pts[a] || (a === SAVE.me ? -1 : 1)), last = run.i === run.list.length - 1;
  screen(`<div class="mid"><h2>${last ? 'FINAL STANDINGS' : 'THE BIG BOARD'}</h2><div class="real">AFTER ${run.i + 1} OF ${run.list.length} EVENTS</div><table>${L.map((id, i) => `<tr class="${id === SAVE.me ? 'me' : ''}"><td>${i + 1}</td><td>${who(id).name}</td><td>${run.med[id].map((n, k) => n ? buckle(MED[k]).repeat(n > 3 ? 1 : n) + (n > 3 ? '×' + n : '') : '').join('')}</td><td class="n">${run.pts[id]}</td></tr>`).join('')}</table>${last ? '' : `<div>NEXT UP: <b>${run.list[run.i + 1].name}</b></div>`}<div class="row"><button data-k="next" data-first>${last ? 'TO THE PODIUM' : 'NEXT EVENT'}</button></div></div>`, () => { drop(act && act.scene); act = null; if (last) finale(L); else { run.i++; begin(); } });
}
function finale(L) {
  const r = L.indexOf(SAVE.me), c = who(SAVE.me); const p = podium(L, SAVE.me); act = { scene: p.scene, step: p.step, live: true, show: true }; snd.level(.5); snd.play('fire'); sfx('cheer'); after(.6, () => sfx('yeehaw')); let gus = ''; if (r === 0) { SAVE.wins++; if (!SAVE.gus) { SAVE.gus = true; gus = '<div><i>SOMETHING TALL STEPPED OUT OF THE TREE LINE. COUSIN GUS JOINS THE CAST.</i></div>'; } } keep(); listen(uiKeys);
  screen(`<div class="mid low"><h2>${r === 0 ? 'CHAMPION OF POSSUM HOLLOW' : r < 3 ? 'ON THE HAY!' : 'THERE\'S ALWAYS PIE'}</h2><div><b>${c.name}:</b> "${r < 3 ? c.win : c.lose}"</div>${gus}<div class="row"><button data-k="t" data-first>BACK TO THE BARN</button></div></div>`, () => { drop(act.scene); act = null; run = null; title(); });
}
function pause() { if (paused || !act || !act.live || act.show || act.G.over) return; paused = true; snd.level(.15); for (const k in held) held[k] = false; const L = act; listen(uiKeys); screen(`<div class="mid"><h2>HOLD YOUR HORSES</h2><div class="row"><button class="alt" data-k="quit" data-s="back">QUIT</button><button data-k="go" data-first>CARRY ON</button></div></div>`, k => { if (k === 'quit') return leave(); clear(); paused = false; snd.level(.42); const G = L.G; listen({ down: (q, v) => q === 'esc' ? pause() : q === 'mute' ? mute() : act && act.live && !G.over && act.down && act.down(q, v), up: (q, v) => act && act.live && act.up && act.up(q, v) }); }); }
function mute() { const m = snd.mute(); $('bm').textContent = m ? 'SOUND OFF' : 'SOUND ON'; }
$('bm').textContent = snd.muted ? 'SOUND OFF' : 'SOUND ON'; $('bm').onclick = e => { snd.wake(); mute(); e.target.blur(); }; $('bq').onclick = e => { e.target.blur(); pause(); };
for (const t of ['pointerdown', 'keydown', 'touchend']) addEventListener(t, () => snd.wake(), { passive: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
/* a tap anywhere on the picture goes to the event */
$('gl').addEventListener('pointerdown', e => { if (act && act.live && !paused && !(act.G && act.G.over) && act.tap) { hud.touch(e, 0); act.tap(e.clientX, e.clientY, e); hud.touch(e, 1); } });
$('gl').addEventListener('pointermove', e => { if (act && act.live && !paused && !(act.G && act.G.over) && act.move) act.move(e.clientX, e.clientY, e); hud.touch(e, 2); }); for (const t of ['pointerup', 'pointercancel']) $('gl').addEventListener(t, e => { hud.touch(e, 3); if (act && act.live && act.lift) act.lift(e.clientX, e.clientY, e); });
addEventListener('contextmenu', e => e.preventDefault());

/* ---- every frame ---- */
let last = 0, slow = 0, frames = 0;
export function tick(dt) {
  if (!paused) { for (const t of timers.slice()) { t[0] -= dt; if (t[0] <= 0) { timers.splice(timers.indexOf(t), 1); t[1](); } } hud.step(dt); }
  const s = act ? act.scene : home && home.s; if (!s) return null; if (!paused) { if (act) { act.step(dt); if (act.live && act.cue) hud.cue(act.G && act.G.over ? '' : act.cue() || ''); } else home.step(dt); if (act && side) aside(1); } if (s.clouds) s.clouds.rotation.y += dt * .002; return act ? act.scene : home && home.s;
}
function frame(t) { requestAnimationFrame(frame); pads(); const raw = (t - last) / 1000, dt = Math.min(.05, raw || .016); last = t; const s = tick(dt); if (s) { if (s.sky) s.sky.position.set(cam.position.x, 0, cam.position.z); draw(s, dt); }
  /* a slow phone gets fewer pixels, never fewer jokes */ if (raw < .3) { frames++; slow += raw; if (frames >= 90) { const f = slow / frames; if (f > .027 && view.q > .55) { view.q *= .82; size(); } frames = 0; slow = 0; } } }
document.fonts.load('700 20px Fredoka').catch(() => { }).then(() => { size(); if (window.HG_TEST) window.HG_TEST({ title, cast, events, begin, tick, draw, EVENTS, SAVE, foes, set: r => run = r, act: () => act, home: () => home, finale, podium, result, table, games, CAST }); else { title(); requestAnimationFrame(frame); } });
addEventListener('resize', () => { if (home && home.mode === 'title' && document.getElementById('title')) title(); });
