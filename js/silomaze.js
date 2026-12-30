/* SILO SCRAMBLE'S MAZE: 24 ladders all the way around the silo, N rows high. No drawing in here, so it can be tested alone (node mazes.js).
   K: 0 bare steel, 1 rung, 2 loose rung, 3 buttered rung, 4 doorway (goes through the silo to the other side).
   A window has no rungs: go around it. The rule is: from every spot you can get to, there is a way to the top. maze() keeps drawing until that is so. */
export const NC = 24, N = 126, BELTS = [[22, 26], [48, 52], [78, 82], [104, 108]], M = c => ((c % NC) + NC) % NC;
const one = rd => {
  const d = rd() < .5 ? 1 : -1, K = Array.from({ length: NC }, () => new Uint8Array(N + 1).fill(1)), C = c => M(c * d), set = (c, a, b, k) => { for (let r = a; r <= b; r++) K[C(c)][r] = k; }, keep = new Set(), hold = (c, a, b, w = 1) => { for (let i = -w; i <= w; i++) for (let r = a; r <= b; r++) keep.add(C(c + i) + '/' + r); }, plates = [], ways = [];
  /* the belts: painted bare steel, with a few ways through. [column, how wide, kind] */
  const OP = [[[5, 2, 1], [-4, 1, 2], [14, 2, 1]], [[-1, 2, 1], [12, 1, 2]], [[10, 2, 1], [7, 1, 2]], [[15, 1, 3], [4, 2, 1], [-3, 1, 2]]];
  BELTS.forEach(([a, b], i) => { for (let c = 0; c < NC; c++) set(c, a, b, 0); for (const [c, w, k] of OP[i]) for (let j = 0; j < w; j++) { set(c + j, a, b, k); hold(c + j, a - 3, b + 3); ways.push({ c: C(c + j), a, b, k, first: !j }); } });
  /* the third floor is cut in two: one half has a lid on it, and the only way on is through the silo */
  for (const c of [-8, -7, 5, 6]) set(c, 53, 77, 0); for (let c = -6; c < 5; c++) set(c, 71, 77, 0);
  /* doorways: in here, out on the other side, three rows up */
  const doors = [[7, 34], [-4, 60], [0, 70], [12, 86]].map(([c, r]) => { set(c, r, r + 2, 4); set(c + 12, r - 1, r + 5, 1); hold(c, r - 3, r + 4); hold(c + 12, r - 1, r + 6); return { c: C(c), r, to: C(c + 12), n: r + 3 }; });
  /* butter, all the way around */ for (let c = 0; c < NC; c++) for (let r = 92; r < 97; r++) { if (K[c][r] === 1) K[c][r] = 3; keep.add(c + '/' + r); }
  hold(0, 0, 9, 1); const bal = [[-7, 13], [13, 98]].map(([c, r]) => { hold(c, r - 3, r + 2); return { c: C(c), r }; });
  /* bare plates here and there */
  for (let i = 0; i < 500 && plates.length < 44; i++) { const c = rd() * NC | 0, w = 1 + (rd() * 3 | 0), h = 3 + (rd() * 5 | 0), r = 6 + (rd() * (N - 16) | 0); let ok = 1; for (let x = -1; x <= w && ok; x++) for (let y = -2; y < h + 2; y++) { const q = M(c + x), n = r + y; if (n > N - 5 || !K[q][n] || (x >= 0 && x < w && y >= 0 && y < h && (keep.has(q + '/' + n) || K[q][n] !== 1))) { ok = 0; break; } } if (!ok) continue; for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) K[M(c + x)][r + y] = 0; plates.push({ c, w, r, h }); }
  /* loose ones */ for (let c = 0; c < NC; c++) for (let r = 28; r < N - 6; r++) if (K[c][r] === 1 && !keep.has(c + '/' + r) && rd() < (r > 109 ? .09 : .08)) K[c][r] = 2;
  /* windows: every twelve rows on a ladder, in steps of three, but never on a doorway, a way through or butter. Two rows without rungs */ const wins = [];
  for (let r = 7, k = 0; r < N - 7; r += 3, k++) for (let c = k % 4; c < NC; c += 4) { if (keep.has(c + '/' + r) || keep.has(c + '/' + (r + 1)) || (c % 2 === 0 && BELTS.some(([a, b]) => r > a - 3 && r < b + 2))) continue; K[c][r] = K[c][r + 1] = 0; wins.push({ c, r }); }
  return { K, doors, plates, ways, bal, d, wins };
};
/* where a move takes you: [column, row] or null */
export const up = (k, c, n) => n < N && k(c, n + 1) ? [c, n + 1] : null;
export const down = (k, c, n) => n > 0 && k(c, n - 1) ? [c, n - 1] : null;
export const side = (k, c, n, d) => { for (const q of n ? [0, 1, -1] : [0]) if (n + q <= N && k(c + d, n + q)) return [c + d, n + q]; return null; };
export const solve = z => {
  const k = (c, n) => z.K[M(c)][n], id = (c, n) => M(c) * (N + 1) + n, back = Array.from({ length: NC * (N + 1) }, () => []), go = (c, n) => [up(k, c, n), side(k, c, n, -1), side(k, c, n, 1), down(k, c, n)].map(t => { if (!t) return null; if (k(...t) !== 4) return t; const o = z.doors.find(o => o.c === M(t[0]) && t[1] >= o.r && t[1] <= o.r + 2); return [o.to, o.n]; });
  for (let c = 0; c < NC; c++) for (let n = 0; n <= N; n++) if (k(c, n) && k(c, n) !== 4) for (const t of go(c, n)) if (t) back[id(...t)].push(id(c, n));
  const D = new Int32Array(NC * (N + 1)).fill(1e6); let Q = []; for (let c = 0; c < NC; c++) { D[id(c, N)] = 0; Q.push(id(c, N)); } while (Q.length) { const R = []; for (const q of Q) for (const b of back[q]) if (D[b] > D[q] + 1) { D[b] = D[q] + 1; R.push(b); } Q = R; }
  /* everything you can get to from the ground must have a way up */ const seen = new Set([id(0, 0)]), st = [[0, 0]]; let bad = 0; const visit = (c, n) => { const i = id(c, n); if (!seen.has(i)) { seen.add(i); st.push([M(c), n]); } }; for (const b of z.bal) for (let n = b.r + 8; n <= N; n++) if (k(b.c, n) && n >= b.r + 11) { visit(b.c, n); break; } while (st.length) { const [c, n] = st.pop(); if (D[id(c, n)] >= 1e6) bad++; for (const t of go(c, n)) if (t) visit(...t); }
  return { D, bad, id, go, seen: seen.size };
};
export const maze = rd => { for (let i = 0; ; i++) { const z = one(rd), s = solve(z); if (!s.bad || i > 200) return Object.assign(z, s, { tries: i + 1 }); } };
