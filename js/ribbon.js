/* THE BLUE RIBBON: a county fair rosette that says how close the haircut is to the picture, with the picture above it. Both stand still at the side.
   show(cut, svg) = a new picture, set(0..1) = how close, slip() = wrong wool cut, stamp(word, good) = the verdict on the picture, gone() */
import { $ } from './ui.js';
const O = 'stroke="#141a3c" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"', R = 47, LEN = Math.PI * 2 * R;
const STEP = [[.95, '#3f7bff', 'BLUE RIBBON'], [.8, '#36c25a', 'LOOKIN\' SHARP'], [.6, '#ffd23f', 'GETTIN\' THERE'], [.35, '#ff9a2f', 'HALF DONE'], [0, '#ff5a4a', 'JUST STARTIN\'']];
export const ribbon = () => {
  const e = document.createElement('div'); e.className = 'shr'; e.innerHTML = `<div class="shc"><i class="pin"></i><div class="pic"></div><b class="nam"></b><em class="stp"></em></div><div class="ros"><svg viewBox="-80 -80 160 190"><g class="tails"><path d="M-30 40L-50 100L-32 92L-22 108L-2 50z" ${O}/><path d="M30 40L50 100L32 92L22 108L2 50z" ${O}/></g><g class="rim">${Array.from({ length: 20 }, (_, i) => `<path d="M-13 -52Q-14 -76 0 -76Q14 -76 13 -52z" transform="rotate(${i * 18})" ${O}/>`).join('')}</g><circle r="58" fill="#fff6dc" ${O}/><circle r="${R}" fill="none" stroke="#d8cba8" stroke-width="12"/><circle class="arc" r="${R}" fill="none" stroke-width="12" stroke-dasharray="${LEN}" stroke-dashoffset="${LEN}" transform="rotate(-90)"/><circle r="39" fill="#141a3c"/></svg><b class="pc">0%</b><span class="wrd"></span></div>`; $('extra').append(e);
  const q = c => e.querySelector(c), ros = q('.ros'), again = (o, k) => { o.classList.remove(k); void o.offsetWidth; o.classList.add(k); }; let v = 0, now = 0, st = -1, ten = 0;
  return {
    show(name, svg) { q('.pic').innerHTML = svg; q('.nam').textContent = name; q('.stp').className = 'stp'; e.classList.add('on'); again(q('.shc'), 'in'); v = now = 0; st = -1; ten = 0; },
    set(x) { v = x; }, slip() { again(ros, 'no'); }, hide() { e.classList.remove('on'); }, stamp(w, good) { const s = q('.stp'); s.textContent = w; s.className = 'stp ' + (good ? 'ok' : 'bad'); },
    step(dt) { now += (v - now) * Math.min(1, dt * 9); const k = STEP.findIndex(s => now >= s[0] - .002); if (k !== st) { if (st >= 0 && k < st) again(ros, 'up'); st = k; ros.style.setProperty('--c', STEP[k][1]); q('.wrd').textContent = STEP[k][2]; ros.classList.toggle('blue', k === 0); } const n = Math.round(now * 100); q('.pc').textContent = n + '%'; q('.arc').setAttribute('stroke-dashoffset', (LEN * (1 - Math.max(0, now))).toFixed(1)); const d = Math.floor(now * 10 + .01); if (d > ten) again(ros, 'pop'); ten = d; },
    gone() { e.remove(); },
  };
};
