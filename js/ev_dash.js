/* GREASED HOG DASH: left foot, right foot, then dive into the wallow. */
import { T, make, clamp, lerp, sign, TAU, ease } from './geo.js';
import { stage, look, view, jolt } from './core.js';
import { person, run, POSE } from './people.js';
import * as P from './props.js';

const LEN = 80, LX = [-3.6, -1.2, 1.2, 3.6], BEST = 3.4;
export default {
  id: 'dash', name: 'GREASED HOG DASH', real: '100 METERS', stat: 'zip', song: 'fire', low: 1, fmt: v => v.toFixed(2) + ' s', cpu: s => 12.3 - s * 3.4,
  joke: 'FOUR LANES. FOUR HOGS. ONE TUB OF LARD.',
  touch: ['<b>LEFT, RIGHT, LEFT, RIGHT:</b> run. Same foot twice and you trip.', '<b>DIVE</b> when the marker hits the gold. Land in the mud, not before it.', 'Two runs. Best one counts.'],
  keys: ['{A} and {D}, in turn: run. Same foot twice and you trip.', '<b>SPACE:</b> dive when the marker hits the gold.', 'Two runs. Best one counts.'],
  talk: { top: ['THAT HOG NEVER HAD A CHANCE.', 'THAT HOG HAD PLANS, VERN.'], low: ['THE HOG IS SIGNIN\' AUTOGRAPHS.', 'GOOD FOR HIM.'] },
  make(G) {
    const { hud, sfx } = G, s = stage({ sky: '#8fd0f5', fog: '#cfe8f5', shadow: 15 });
    P.valley(s, { seed: 21, z: 40, clear: (x, z, m = 0) => Math.abs(x) < 15 + m && z > -26 - m && z < LEN + 34 + m, farm: [-30, LEN + 24, .5], tower: [26, LEN + 58], trees: 170 });
    s.add(make(b => { b.box(0, -.1, LEN / 2 - 2, 10.4, .1, LEN + 16, '#d3a468', { top: '#dcae72' }); for (let i = -2; i <= 2; i++) b.box(i * 2.4, -.05, LEN / 2, .09, .07, LEN, '#fff7e6'); b.box(0, -.05, 0, 9.6, .07, .3, '#fff7e6');
      for (let i = 1; i < 8; i++) b.box(0, -.052, i * 10, 9.6, .066, .07, '#c79a60');
      /* the wallow */ b.box(0, -.09, LEN + 3, 11.4, .16, 7.4, '#6b4526'); b.box(0, .02, LEN + 3, 10.6, .06, 6.6, '#7d5330'); for (let i = 0; i < 12; i++) b.disc(Math.sin(i * 2.3) * 4.4, .085, LEN + 3 + Math.cos(i * 1.7) * 2.4, .5 + (i % 3) * .2, i % 2 ? '#8b6038' : '#6b4526', 10);
      for (const q of [-1, 1]) { P.fence(b, q * 6.2, -6, q * 6.2, LEN + 10); for (let i = 0; i < 5; i++) { P.pole(b, q * 6.4, i * 20, 4.6); if (i < 4) P.bunting(b, [q * 6.4, 4.5, i * 20], [q * 6.4, 4.5, i * 20 + 20], 1, 16); } for (let i = 0; i < 9; i++) b.at(q * (7.4 + (i % 2) * .5), 0, i * 9.4 + 3, i % 3 ? P.bale : e => P.cooler(e, '#3f7fd0'), i); }
      for (const z of [8, 32, 56]) { b.at(-9.4, 0, z, q => P.stands(q, 14, 4), Math.PI / 2); } b.at(10.6, 0, 20, q => P.pickup(q, '#5cb0a0'), .2); b.at(10.6, 0, 44, q => P.pickup(q, '#e0b23f'), 3); b.at(11, 0, 66, q => P.trailer(q, '#f0a05a'), -Math.PI / 2 + .1); b.at(9, 0, 31, q => P.chair(q), -1.5); b.at(9, 0, 32.4, q => P.chair(q, '#e8463c'), -1.7);
      for (const x of [-5.6, 5.6]) b.cap([x, 0, LEN], [x, 5.2, LEN], .14, .12, '#f4efe2', 8); }));
    const bn = sign('FINISH (WATCH THE MUD)', 11, 1.5, { bg: '#c4372f', col: '#fff6dc', both: 1 }); bn.position.set(0, 4.7, LEN); bn.rotation.y = Math.PI; s.add(bn);
    const seats = [8, 32, 56].flatMap(z => P.seatsFor(-9.4, z, Math.PI / 2, 14, 4)); for (let i = 0; i < 16; i++) seats.push([7.7 + (i % 3) * .5, 0, 6 + i * 4.6, -Math.PI / 2]); const cr = P.crowd(s, seats), bt = P.bits(s, 170);
    const cast = [G.foes[0], G.me, G.foes[1], G.foes[2]], me = 1, HC = ['#f4a3a8', '#e88f96', '#c9a08a', '#8f8792'];
    const R = cast.map((c, i) => { const p = person(c), h = P.hog(HC[i], .82); s.add(p.root, h.root); return { p, h, c, x: LX[i], best: 99 }; });
    let st = 'wait', t = 0, T0 = 0, z = 0, v = 0, foot = '', ph = 0, dive = null, tries = [], bar = null, trip = 0, fin = 0, cz = -3;
    const zip = 1 + G.stat('zip') * .035, wide = 1 + G.stat('grit') * .25;
    const reset = () => { t = 0; z = 0; v = 0; foot = ''; dive = null; trip = 0; st = 'set'; cz = -3; R.forEach((r, i) => { r.t = i === me ? 0 : this.cpu(G.form(r.c)); r.z = 0; r.ph = i * .3; r.done = 0; r.p.snap(POSE.crouch); r.p.root.position.set(r.x, 0, 0); r.p.root.rotation.set(0, 0, 0); r.gap = 2.6 + i * .2; }); hud.nobars(); bar = null; hud.notitle(); hud.right('RUN ' + (tries.length + 1) + ' OF 2', '0.00', tries.length ? 'BEST ' + Math.min(...tries).toFixed(2) : ''); G.count(() => { st = 'run'; t = 0; sfx('squeal'); G.after(.3, () => sfx('cheer')); }); };
    const over = (time, note, c, x) => { st = 'done'; fin = time; tries.push(time); hud.pop(note, c, 1.8, x); G.after(2.6, () => { if (tries.length < 2) reset(); else { const F = {}; R.forEach((r, i) => { if (i !== me) F[r.c.id] = r.best; }); G.finish(Math.min(...tries), { foes: F, wait: .2 }); } }); };
    const step = k => { if (st !== 'run' || dive) return; if (k === foot) { v *= .72; trip = .35; sfx('bad'); hud.pop('WRONG FOOT', 'bad', .4); return; } foot = k; v += (14.2 * zip - v) * .19; sfx('step'); };
    const jump = () => { if (st !== 'run' || dive || z < LEN - 24) return; const g = LEN - z, e = (g - BEST) / wide; dive = { t: 0, z, g }; sfx('whoosh'); v = Math.max(v, 6);
      dive.q = Math.abs(e) < .75 ? 2 : Math.abs(e) < 1.7 ? 1 : e > 0 ? -1 : 0; dive.land = dive.q < 0 ? Math.min(LEN - .6, z + 3.6) : LEN + 1.6; };
    return {
      scene: s, start() {  hud.pads([['l', 'LEFT'], ['a', 'DIVE'], ['r', 'RIGHT']], 'A, D: RUN &nbsp; SPACE: DIVE'); reset(); },
      down(k) { if (k === 'l' || k === 'r') step(k); if (k === 'a' || k === 'u') jump(); }, tap(x) { step(x < view.w / 2 ? 'l' : 'r'); },
      cue() { return st !== 'run' || dive ? '' : LEN - z < BEST + 1 ? 'a' : (foot === 'l' ? 'r' : 'l'); },
      bot(t2) { /* somebody who plays well, for the tests */ this.n = (this.n || 0) + t2; if (st === 'run' && !dive) { if (LEN - z < BEST + .15) return jump(); if (this.n > .115) { this.n = 0; step(foot === 'l' ? 'r' : 'l'); } } },
      step(dt) {
        t += dt; trip -= dt;
        if (st === 'run') {
          if (!dive) { v -= v * .95 * dt; z += v * dt; ph += v * dt / 2.5; if (z > LEN - 22 && !bar) { hud.title('DIVE!', '', ''); bar = hud.bar([[.5, .72, 'g'], [.575, .665, 'p']]); } if (bar) { const q = (LEN - z), m = u => clamp(.62 + (BEST - u) * .05); bar.zones([[m(BEST + 1.7 * wide), m(BEST - 1.7 * wide), 'g'], [m(BEST + .75 * wide), m(BEST - .75 * wide), 'p']]); bar.mark(m(q)); } if (z >= LEN) { sfx('splat'); over(t + .25, 'RAN RIGHT IN', '', 'NO DIVE, NO STYLE'); z = LEN + .4; bt.burst(30, R[me].x, .2, LEN + 1, { c: ['#6b4526', '#8b6038'], v: 5, s: .14 }); jolt(.2); } }
          else { dive.t += dt; const u = Math.min(1, dive.t / .5); z = lerp(dive.z, dive.land, u); if (u >= 1) { const tm = t + { 2: -.35, 1: -.12, 0: .1, [-1]: .7 }[dive.q]; jolt(.35); if (dive.q < 0) { sfx('drop'); bt.burst(20, R[me].x, .1, z, { c: '#d3a468', v: 3, s: .12, g: 2, gr: 1 }); over(tm, 'TOO SOON!', 'bad', 'THAT WAS DIRT. THE MUD IS OVER THERE.'); } else { sfx('splat'); bt.burst(60, R[me].x, .2, z, { c: ['#6b4526', '#8b6038', '#5a3a1e'], v: 7, s: .16 }); sfx(dive.q > 1 ? 'perfect' : 'good'); over(tm, dive.q > 1 ? 'HOG TIED!' : 'GOT HIM!', 'good', tm.toFixed(2) + ' SECONDS'); } } }
          hud.right('RUN ' + (tries.length + 1) + ' OF 2', t.toFixed(2), tries.length ? 'BEST ' + tries[0].toFixed(2) : Math.round(v * 2.24) + ' MPH');
        } else if (st === 'done') hud.right('RUN ' + tries.length + ' OF 2', fin.toFixed(2), 'BEST ' + Math.min(...tries).toFixed(2));
        R.forEach((r, i) => {
          let q = r.z; if (i === me) { r.z = z; r.v = st === 'run' ? v : 0; } else if (st !== 'set' && st !== 'wait') { const u = clamp(t / r.t), w = u < .18 ? u * u / .36 * 1.0989 : (u - .09) * 1.0989; r.z = Math.min(LEN + 1.6, w * LEN); r.v = (r.z - q) / dt; r.ph += r.v * dt / 2.5; if (u >= 1 && !r.done) { r.done = 1; r.best = Math.min(r.best, r.t); r.z = LEN + 1.6; bt.burst(22, r.x, .2, LEN + 1.6, { c: ['#6b4526', '#8b6038'], v: 5, s: .13 }); sfx('splat'); } }
          const p = r.p, mine = i === me, lie = mine ? dive : r.done || r.z > LEN - 3.2; if (mine && !dive) r.ph = ph;
          if (st === 'set' || st === 'wait') p.pose(POSE.crouch); else if (lie) { const u = mine ? Math.min(1, dive.t / .5) : clamp((r.z - LEN + 3.2) / 4.4), up = st === 'done' && mine ? 1 : 0; p.pose({ L: [2.9, .2, .1], R: [2.9, .2, .1], n: [-.6, 0, 0], l: [-.1, .1, .2], r: [.1, .1, .4] }); p.root.rotation.x = ease(u * 1.6) * 1.45; p.root.position.y = Math.sin(u * Math.PI) * .55 + ease(u) * (mine && dive.q < 0 ? .16 : .1); r.lie = 1; } else { p.pose(mine && st === 'done' ? POSE.cheer : mine && trip > 0 ? { ...run(r.ph, .6), b: [-.1, .7, 0, .2] } : run(r.ph, clamp((r.v || 0) / 9))); p.root.rotation.x = 0; p.root.position.y = 0; r.lie = 0; }
          p.root.position.z = r.z - (r.lie ? .9 : 0); p.step(dt, 16);
          const hz = Math.min(LEN + 3.4 + i % 2, r.z + (st === 'set' || st === 'wait' ? 3 : 3.4 + Math.sin(t * 1.5 + i) * .5 + clamp(r.z / LEN) * 1.2)); r.h.root.position.set(r.x + Math.sin(t * 2.2 + i * 2) * .3 * (r.z > 1 ? 1 : 0), hz > LEN ? -.08 : 0, hz); r.h.trot(hz > LEN + 3 ? .25 : t * 3.2 + i * .3, hz > LEN + 3 ? .1 : st === 'run' ? 1 : .12); r.h.root.rotation.y = Math.cos(t * 2.2 + i * 2) * .2;
          if (r.v > 4 && Math.random() < dt * 14) bt.add(r.x, .05, r.z - .3, { c: '#efd6aa', v: .8, s: .08, g: .4, gr: 1.5, l: .6 });
        });
        if (st === 'run' || st === 'set') hud.left('PLACE', ['1ST', '2ND', '3RD', '4TH'][R.filter((r, i) => i !== me && r.z > z + .01).length]);
        bt.step(dt); cr.jump(t, st === 'run' ? .5 : .15); const tz = Math.min(z, LEN - 2.5); cz += (tz - cz) * (1 - Math.exp(-dt * 7)); const c = !this.live ? ease(Math.min(1, t / 5)) * 6 : 0;
        if (!this.live) look([5.4, 2.2, 7.5 - c * .3], [0, .9, -.4], 44); else look([R[me].x + (view.tall ? .9 : 1.7), view.tall ? 3.5 : 2.7, cz - (view.tall ? 6.2 : 5.6)], [R[me].x + .35, .9, cz + 4.5], 52 + clamp(v / 12) * 8, 9, dt); s.follow(0, 0, cz + 4);
      },
    };
  },
};
