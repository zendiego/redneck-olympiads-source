/* BACKYARD BOXING: Lose a Tooth without the turns. Same ring, same fighters, same teeth, same power-ups, all of it live. The fight is in ev_tooth.js: fight(G, rt), the real-time part is live() there. */
import { make, TAU } from './geo.js';
import { fight } from './ev_tooth.js';
import { PROP } from './toothpow.js';
import { tooter } from './sound.js';

/* the fart meter, now a card: a cushion of your own making. Every press is one more squeeze */
PROP.toot = Object.assign(() => b => { b.ball(0, 0, 0, .26, .1, .24, '#8fae4a', 16); b.ball(0, .03, 0, .2, .1, .18, '#a8c85a', 14); b.tube([[.2, .06, .02], [.34, .1, .02]], '#6f8f34', 9); for (let i = 0; i < 7; i++) b.ball(.28 + (i % 3) * .1, .06 + i * .045, (i % 2 ? 1 : -1) * .05, .05 + i * .008, .045 + i * .007, .05, i % 2 ? '#dff08a' : '#c9e86a', 8); }, { o: { rot: [.35, -.4, .1] } });
const toot = { n: 'FART SPLOSION', tag: 'THEY CAN\'T MOVE', x: 'HOLD YOUR NOSE AND HAMMER', col: '#8fae4a', T: 2, make(K) {
  const tn = tooter(); let gas = .7, n = 0; const S = Math.sin;
  return { act: t => [-.12, .75, S(t * 30) * .05 * gas, 0, 0, Math.PI, .05, 0, z => [z * .22, 1.05, .3]], open() { K.jolt(.08); K.foe.stg = 1.2; K.hurt(.7, 1, 'cross'); }, hit() { n++; gas = Math.min(1.6, gas + .3); K.hurt(.17, 0, n % 2 ? 'hook' : 'cross'); K.jolt(.02); },
    step(dt, t) { gas = Math.max(.3, gas - dt * 1.4); tn.set(Math.max(0, Math.min(1, .25 + gas * .35 + S(t * 31) * .12)), .95); for (let i = 0; i < 2 + gas * 3; i++) K.bt.add(K.me.x + .2, K.FL + .95, (Math.random() - .5) * .2, { c: ['#b9cf6a', '#cfe08a', '#8fae4a'][Math.random() * 3 | 0], v: .7, up: .35, s: .05 + gas * .035, g: -.5, gr: 1.7, l: .8, vx: 1.8 + Math.random() * 1.6, vz: (Math.random() - .5) * 1.2 }); },
    fin(k) { tn.set(1, 1); K.jolt(.14); K.sfx('crash'); K.hurt(.9 + Math.min(k, 24) * .03, 1, 'hay', 1); K.foe.vx += 1.8; K.say('SILENT NO MORE!'); K.mouth && K.burst(K.foe.p.head.getWorldPosition(K.foe.p.root.position.clone()), 'BRAAAP!', 1.7, '#c9e86a'); for (let i = 0; i < 60; i++) K.bt.add(K.me.x + .3, K.FL + 1, 0, { c: ['#b9cf6a', '#dff08a', '#8fae4a'][i % 3], v: 1.4, up: .6, s: .11, g: -.5, gr: 1.7, l: 1.1, vx: 1.2 + Math.random() * 2.4, vz: (Math.random() - .5) * 1.8 }); K.after(.5, () => tn.stop()); }, end() { tn.stop(); }, wait: .5 };
} };
export default {
  id: 'box', name: 'BACKYARD BOXING', real: 'BOXING', stat: 'grit', song: 'fire', fmt: v => '$' + Math.round(v), cpu: s => 250 + s * 1850,
  joke: 'RULE ONE: THERE WAS A RULE BOOK.',
  touch: ['Real punches, real time. <b>Left thumb keeps your teeth</b>: BLOCK and DUCK as long as you hold them, BACK and DODGE are quick hops.', 'Look at the pose. Fist by the chin is a <b>jab: BLOCK</b>. Pulled back: <b>DODGE</b>. Up high is a <b>hook: DUCK</b>. Down low is an <b>uppercut: BACK</b>. When they miss, they are <i>wide open</i>.', '<b>Right thumb takes theirs</b>. Gloves up? Hit the <b>belly</b>. Gloves low? <b>Jab</b>. A <b>haymaker</b> busts any guard, an <b>uppercut</b> is for when they wobble.', 'Hits fill the <b>FART METER</b>. Full? You get a card: <i>tap it, then tap like crazy</i>. Try <b>JAB, JAB, HAYMAKER</b> or <b>BELLY, BELLY, UPPERCUT</b>.'],
  keys: ['Real punches, real time. <b>Left hand keeps your teeth</b>: {W} block and {S} duck as long as you hold them, {A} step back, {D} dodge.', 'Look at the pose. Fist by the chin is a <b>jab: BLOCK</b>. Pulled back: <b>DODGE</b>. Up high is a <b>hook: DUCK</b>. Down low is an <b>uppercut: STEP BACK</b>. When they miss, they are <i>wide open</i>.', '<b>Right hand takes theirs</b>: <b>\u25C0</b> jab, <b>\u25BC</b> belly (when their gloves are up), <b>\u25B6</b> haymaker (busts a guard), <b>\u25B2</b> uppercut (when they wobble).', 'Hits fill the <b>FART METER</b>. Full? You get a card: <b>SPACE</b>, then <i>hammer any key</i>. Try <b>\u25C0 \u25C0 \u25B6</b> or <b>\u25BC \u25BC \u25B2</b>.'],
  talk: { top: ['I COUNTED ELEVEN FOULS AND A HEN.', 'BEST FIGHT I EVER SMELLED, VERN.'], low: ['GOT BEAT BY THE RULES.', 'WE DON\'T HAVE ANY, HON.'] },
  make: G => fight(G, { moves: { toot } }),
};
