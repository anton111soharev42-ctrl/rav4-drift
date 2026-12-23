'use strict';
// Темп, сдвиг первой доли, энергия по секундам и место дропа для чужого файла
async function analyseSong(buf) {
  const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext, sr = 22050;
  const ab = await new Promise((ok, no) => { const p = new OC(1, sr, sr).decodeAudioData(buf, ok, no); if (p && p.catch) p.catch(no) });
  await new Promise(r => setTimeout(r, 30));
  const rate = ab.sampleRate, d = ab.getChannelData(0), h = Math.round(rate / 100), fps = rate / h, n = Math.floor(d.length / h), lo = new Float32Array(n), hi = new Float32Array(n), al = new Float32Array(n), a = 1 - Math.exp(-2 * Math.PI * 150 / rate), c = 1 - Math.exp(-2 * Math.PI * 4000 / rate);
  let l1 = 0, l2 = 0, m = 0;
  for (let i = 0; i < n; i++) { let x = 0, y = 0, z = 0; for (let j = 0; j < h; j++) { const v = d[i * h + j]; l1 += (v - l1) * a; l2 += (l1 - l2) * a; m += (v - m) * c; const q = v - m; x += l2 * l2; y += q * q; z += v * v } lo[i] = Math.sqrt(x / h); hi[i] = Math.sqrt(y / h); al[i] = Math.sqrt(z / h) }
  const on = e => { let s = 0; const o = e.map((v, i) => { const q = i > 1 ? Math.max(0, v - e[i - 2]) : 0; s += q; return q }); s = s / n || 1; return o.map(v => v / s) }, A = on(lo), B = on(hi), O = A.map((v, i) => Math.max(v, A[i + 1] || 0, A[i - 1] || 0) + Math.max(B[i], B[i + 1] || 0, B[i - 1] || 0));
  const score = b => { const p = 60 * fps / b; let best = [0, 0]; for (let ph = 0; ph < p; ph += 1) { let s = 0, k = 0; for (let t = ph; t < n - 1; t += p) { s += O[Math.round(t)] || 0; k++ } s /= k; if (s > best[0]) best = [s, ph] } return best };
  let win = [0, 0, 120]; for (let b = 78; b < 176; b += .1) { const [s, ph] = score(b), w = s * (1 - .12 * Math.abs(Math.log2(b / 125))); if (w > win[0]) win = [w, ph, b]; if ((b * 10 | 0) % 60 == 0) await new Promise(r => setTimeout(r)) }
  const bpm = Math.abs(win[2] - Math.round(win[2])) < .11 ? Math.round(win[2]) : win[2], P = 60 / bpm, off = (bpm == win[2] ? win[1] : score(bpm)[1]) / fps, dur = ab.duration;
  const sec = [], bass = []; for (let s = 0; s < Math.floor(dur); s++) { let x = 0, y = 0, k = 0; for (let i = Math.floor(s * fps); i < (s + 1) * fps && i < n; i++) { x += al[i]; y += lo[i]; k++ } sec.push(x / k); bass.push(y / k) }
  const q9 = v => [...v].sort((x, y) => x - y)[Math.floor(v.length * .9)] || 1, ms = q9(sec), mb = q9(bass), energy = sec.map((v, i) => +Math.min(1, .45 * v / ms + .55 * bass[i] / mb).toFixed(2));
  let drop = 8 * P; for (let i = 0; i < Math.min(90, dur * .4); i++) if (energy[i] > .72 && (energy[i + 1] || 0) > .72 && (energy[i + 2] || 0) > .72) { drop = i; break }
  drop = off + Math.max(8, Math.round((drop - off) / P)) * P;
  let onset = 0; for (let i = 1; i < n - 1; i++) if (B[i] > 2.5 && B[i] >= B[i - 1] && B[i] > B[i + 1]) onset++;
  return { bpm: +bpm.toFixed(1), off, dur, drop, energy, loud: ms, bassy: mb / ms, busy: onset / dur };
}

// Простой бит в темпе трека на случай, когда файла песни нет. Повторяет длину, дроп и тихие места.
async function stubBeat(t) {
  const sr = 22050, P = 60 / t.bpm, bar = 4 * P, n = Math.ceil(t.dur * sr), out = new Int16Array(new ArrayBuffer(44 + n * 2), 44), T = 2 * Math.PI, len = Math.ceil(bar * sr);
  const root = 29 + Math.round(t.bpm) % 7, line = [0, 3, 7, 5, 0, 7, 3, 10], f = m => 440 * 2 ** ((m - 69) / 12);
  const make = (full, b) => { const d = new Float32Array(len), put = (s, l, v, fn) => { const a = Math.round(s * P / 4 * sr), k = Math.min(len - a, l * sr | 0); for (let i = 0; i < k; i++) d[a + i] += v * fn(i / sr) }, r = root + [0, 0, 3, -2][b];
    if (full) { for (const s of [0, 6, 8]) put(s, .25, .7, x => Math.tanh(2 * Math.sin(T * (46 * x + 4.5 * (1 - Math.exp(-x * 34))))) * Math.exp(-x * 9)); for (const s of [4, 12]) put(s, .18, .35, x => (Math.random() * 2 - 1) * Math.exp(-x * 20)); for (const s of [0, 6, 10]) put(s, P * .9, .32, x => Math.tanh(3 * Math.sin(T * f(r + 12) * x)) * Math.exp(-x * 2)) }
    for (let s = 0; s < 16; s += 2) put(s, .04, full ? .1 : .05, x => (Math.random() * 2 - 1) * Math.exp(-x * 90));
    line.forEach((m, i) => { if ((i + b) % 3) put(i * 2, P * .8, full ? .13 : .1, x => (Math.sin(T * f(r + 36 + m) * x) + .3 * Math.sign(Math.sin(T * f(r + 36 + m) * x))) * Math.exp(-x * 7)) });
    return d.map(v => Math.tanh(v) * .8) };
  const V = [0, 1].map(k => [0, 1, 2, 3].map(b => make(k, b)));
  for (let b = 0; ; b++) { const s = t.off + b * bar, a = Math.round(s * sr); if (a >= n) break; const e = t.energy[Math.min(t.energy.length - 1, Math.floor(s + bar / 2))], d = V[e > .6 ? 1 : 0][b % 4], g = e < .05 ? 0 : 1; for (let i = 0; i < len && a + i < n; i++) out[a + i] = d[i] * g * 32000 }
  const v = new DataView(out.buffer), w = (o, x) => [...x].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
  return new Blob([out.buffer], { type: 'audio/wav' });
}
