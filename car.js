'use strict';
// Белый Toyota RAV4 (кузов XA50). Метры, нос смотрит в +z, +x это левый борт.
const lin = h => new THREE.Color(h).convertSRGBToLinear();

function mergeGeo(list) { // [[geometry, цвет], ...] в одну геометрию с цветами вершин
  const P = [], N = [], C = [];
  for (const [g0, c] of list) {
    const g = g0.index ? g0.toNonIndexed() : g0, k = lin(c);
    P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array);
    for (let i = 0; i < g.attributes.position.count; i++) C.push(k.r, k.g, k.b);
  }
  const o = new THREE.BufferGeometry();
  o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  o.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  return o;
}
const boxAt = (w, h, d, x, y, z, rx = 0, rz = 0) => new THREE.BoxGeometry(w, h, d).rotateX(rx).rotateZ(rz).translate(x, y, z);

function buildCar() {
  const car = new THREE.Group(), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const TOP = [[-2.3, 1.02], [-2.26, 1.12], [-2.03, 1.585], [-1.95, 1.61], [-1.2, 1.655], [-.4, 1.67], [.05, 1.645], [.3, 1.58], [1.08, 1.13], [1.2, 1.1], [1.75, 1.07], [2.12, 1.01], [2.25, .95], [2.3, .88]];
  const top = z => { let i = 0; while (i < TOP.length - 2 && z > TOP[i + 1][0]) i++; const [a, b] = [TOP[i], TOP[i + 1]]; return a[1] + (b[1] - a[1]) * clamp((z - a[0]) / (b[0] - a[0]), 0, 1) };
  const NL = 10, NU = 5, NR = 9;
  const section = z => {
    const T = top(z), a = Math.abs(z), t = Math.max(0, (a - 1.5) / .8), W = .925 * (1 - .15 * t ** 2.6);
    const yb = .29 + .1 * clamp((a - 1.9) / .4, 0, 1) ** 2, belt = Math.min(1.07, T - .05), gh = clamp((T - belt - .05) / .5, 0, 1), o = [];
    for (let i = 0; i < NL; i++) { const y = yb + (belt - yb) * i / (NL - 1); o.push([W * (.945 + .055 * Math.sin(Math.PI * clamp((y - .15) / 1.15, 0, 1))), y]) }
    const xb = o[NL - 1][0], xe = W * (.95 - .2 * gh), ye = T - .03 - .03 * gh;
    for (let i = 1; i <= NU; i++) { const q = i / NU; o.push([xb + (xe - xb) * q + .015 * gh * Math.sin(q * Math.PI), belt + (ye - belt) * q]) }
    for (let i = 1; i <= NR; i++) { const x = xe * (1 - (i / NR) ** 1.5); o.push([x, ye + (T - ye) * (1 - (x / xe) ** 2.6)]) }
    return o;
  };
  const Z = []; for (let i = 0; i <= 92; i++) Z.push(-2.3 + 4.6 * i / 92);
  const warp = (z, y) => { // наклон носа и кормы
    if (z > 1.9) { const k = (z - 1.9) / .4; return z - k * (.13 * clamp((y - .72) / .35, 0, 1) ** 1.5 + .1 * clamp((.5 - y) / .2, 0, 1)) }
    if (z < -1.9) { const k = (-1.9 - z) / .4; return z + k * .09 * clamp((.5 - y) / .2, 0, 1) }
    return z;
  };
  const G = Z.map(z => section(z).map(([x, y]) => new THREE.Vector3(x, y, warp(z, y))));
  const nI = G.length, nJ = G[0].length, E0 = NL + NU - 1;
  const Nn = G.map((r, i) => r.map((p, j) => {
    const u = G[Math.min(i + 1, nI - 1)][j].clone().sub(G[Math.max(i - 1, 0)][j]), v = (j == nJ - 1 ? new THREE.Vector3(-1, 0, 0) : G[i][j + 1].clone().sub(G[i][Math.max(j - 1, 0)]));
    return v.cross(u).normalize().multiplyScalar(-1);
  }));
  Nn.forEach(r => r.forEach(n => { if (n.x < -.001) n.multiplyScalar(-1); if (n.x < .01 && n.y < 0) n.multiplyScalar(-1) }));

  // ---- рисованные карты: цвет, свечение, шероховатость ----
  const INK = { white: ['#eef1f4', '#000', 60], shade: ['#c4cad1', '#000', 70], line: ['#8b939c', '#000', 120], glass: ['#0b1015', '#000', 14], black: ['#17191c', '#000', 190], deep: ['#08090a', '#000', 220], trim: ['#2a2d31', '#000', 120], chrome: ['#c9d0d6', '#000', 40], silver: ['#8f969d', '#000', 110], red: ['#b3121c', '#ff1a22', 40], redDim: ['#7c0d14', '#5a060a', 40], lamp: ['#dfe9f2', '#e8f4ff', 30], lens: ['#39424b', '#0c1218', 20], amber: ['#e08a1c', '#5a2c00', 40] };
  function maps(w, h, x0, x1, y0, y1, draw) {
    return [0, 1, 2].map(m => {
      const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
      g.setTransform(w / (x1 - x0), 0, 0, -h / (y1 - y0), -x0 * w / (x1 - x0), y1 * h / (y1 - y0));
      const ink = k => m == 2 ? `rgb(${INK[k][2]},${INK[k][2]},${INK[k][2]})` : INK[k][m];
      const A = {
        fill(k, pts) { g.fillStyle = ink(k); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill() },
        soft(k, pts, r) { this.fill(k, pts); g.strokeStyle = ink(k); g.lineWidth = r; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.stroke() },
        line(k, pts, t) { g.strokeStyle = ink(k); g.lineWidth = t; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke() },
        disc(k, x, y, rx, ry = rx) { g.fillStyle = ink(k); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill() },
        ring(k, x, y, rx, ry, t) { g.strokeStyle = ink(k); g.lineWidth = t; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.stroke() },
        text(k, s, x, y, h, flip, wd) { g.save(); g.translate(x, y); g.scale(flip ? -h / 100 : h / 100, -h / 100); g.fillStyle = ink(k); g.font = '800 100px Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, 0, wd ? wd * 100 / h : undefined); g.restore() }
      };
      A.fill('white', [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]); draw(A);
      const t = new THREE.CanvasTexture(c); t.anisotropy = 8; if (m < 2) t.encoding = THREE.sRGBEncoding; return t;
    });
  }
  const mat = (M, ei) => new THREE.MeshStandardMaterial({ map: M[0], emissiveMap: M[1], emissive: 0xffffff, emissiveIntensity: ei, roughnessMap: M[2], roughness: 1, metalness: .06, envMapIntensity: .9 });
  const emblem = (A, x, y, s, k = 'chrome') => { A.ring(k, x, y, .062 * s, .042 * s, .009 * s); A.ring(k, x, y + .012 * s, .034 * s, .017 * s, .007 * s); A.ring(k, x, y - .004 * s, .015 * s, .034 * s, .007 * s) };
  const AX = [1.375, -1.315];

  const side = maps(1536, 640, -2.32, 2.32, .15, 1.75, A => {
    A.fill('shade', [[-2.32, .4], [2.32, .4], [2.32, .56], [.9, .6], [-.9, .6], [-2.32, .56]]);
    A.line('shade', [[-2.2, .93], [-1.2, .9], [.8, .88], [1.95, .9]], .02);
    A.fill('black', [[-2.32, 0], [2.32, 0], [2.32, .5], [1.9, .46], [-1.85, .46], [-2.32, .56]]);
    for (const c of AX) { A.soft('black', [[c - .53, .3], [c - .47, .66], [c - .27, .84], [c + .27, .84], [c + .47, .66], [c + .53, .3]], .05); A.disc('deep', c, .37, .425) }
    A.soft('glass', [[1.0, 1.105], [.26, 1.53], [-.3, 1.59], [-1.3, 1.57], [-1.72, 1.52], [-1.93, 1.4], [-1.62, 1.18], [-1.5, 1.1]], .02);
    A.fill('white', [[-1.36, 1.0], [-1.5, 1.0], [-2.0, 1.36], [-1.72, 1.62], [-1.55, 1.62], [-1.62, 1.36], [-1.42, 1.16]]);
    A.soft('glass', [[-1.5, 1.14], [-1.67, 1.36], [-1.62, 1.5], [-1.84, 1.5], [-1.95, 1.4]], .01);
    A.fill('trim', [[.04, 1.08], [-.09, 1.08], [-.11, 1.62], [0, 1.62]]); A.fill('trim', [[-.98, 1.08], [-1.05, 1.08], [-1.02, 1.62], [-.96, 1.62]]);
    A.line('chrome', [[1.02, 1.088], [-1.42, 1.088]], .013);
    A.line('line', [[.93, 1.07], [.98, .85], [.9, .47]], .009); A.line('line', [[-.03, 1.07], [-.03, .47]], .009); A.line('line', [[-1.36, 1.07], [-1.13, .86], [-.88, .7], [-.8, .47]], .009);
    A.line('line', [[1.0, 1.02], [1.95, 1.0]], .007);
    A.line('chrome', [[.1, .95], [.29, .955]], .03); A.line('chrome', [[-1.08, .955], [-.89, .96]], .03);
    A.soft('lens', [[1.8, .93], [2.3, .86], [2.3, .95], [1.95, 1.0]], .015); A.line('lamp', [[1.86, .925], [2.3, .87]], .022);
    A.soft('redDim', [[-2.3, 1.0], [-1.93, 1.03], [-2.0, 1.1], [-2.3, 1.13]], .012); A.line('red', [[-2.3, 1.03], [-1.98, 1.05]], .03);
    A.ring('line', -1.6, .93, .075, .075, .007);
  });
  const roof = maps(512, 1280, -.95, .95, -2.32, 2.32, A => {
    A.fill('glass', [[-.80, 1.07], [.80, 1.07], [.655, .27], [-.655, .27]]); A.fill('trim', [[-.84, 1.18], [.84, 1.18], [.8, 1.06], [-.8, 1.06]]);
    A.line('trim', [[-.5, 1.1], [.12, 1.03]], .025); A.line('trim', [[.05, 1.1], [.62, 1.03]], .025);
    A.fill('glass', [[-.5, .08], [.5, .08], [.5, -.72], [-.5, -.72]]);
    A.line('shade', [[-.52, 1.2], [-.46, 2.05]], .035); A.line('shade', [[.52, 1.2], [.46, 2.05]], .035); A.line('line', [[-.82, 1.2], [-.74, 2.13], [.74, 2.13], [.82, 1.2]], .009);
    A.fill('black', [[-.62, -1.93], [.62, -1.93], [.6, -2.1], [-.6, -2.1]]);
  });
  const rear = maps(1280, 1024, -1, 1, .15, 1.75, A => {
    for (const s of [1, -1]) A.fill('white', [[0, 1.62], [s, 1.62], [s, .5], [0, .5]]);
    A.soft('glass', [[-.7, 1.17], [.7, 1.17], [.6, 1.5], [-.6, 1.5]], .04);
    A.line('trim', [[-.02, 1.17], [.34, 1.24]], .016);
    A.fill('shade', [[-.72, .73], [.72, .73], [.66, .95], [-.66, .95]]); A.line('line', [[-.8, 1.13], [-.76, .66], [.76, .66], [.8, 1.13]], .009);
    A.fill('trim', [[-.42, 1.0], [.42, 1.0], [.42, 1.105], [-.42, 1.105]]);
    for (const s of [1, -1]) {
      A.soft('redDim', [[s * .42, 1.015], [s * .9, .985], [s * .92, 1.13], [s * .8, 1.12], [s * .42, 1.095]], .012);
      A.line('red', [[s * .46, 1.055], [s * .74, 1.05], [s * .84, 1.09]], .03); A.line('red', [[s * .75, 1.03], [s * .85, 1.015]], .02);
      A.fill('amber', [[s * .6, 1.012], [s * .73, 1.006], [s * .73, 1.026], [s * .6, 1.03]]);
      A.soft('red', [[s * .74, .57], [s * .87, .575], [s * .87, .595], [s * .74, .59]], .008);
    }
    emblem(A, 0, 1.055, .95);
    A.text('trim', 'RAV4', -.6, .885, .062, true, .24); A.text('trim', 'TOYOTA', .6, .885, .05, true, .24);
    A.fill('black', [[-1, .1], [1, .1], [1, .62], [.72, .53], [-.72, .53], [-1, .62]]); A.fill('silver', [[-.45, .32], [.45, .32], [.5, .43], [-.5, .43]]);
    A.disc('chrome', -.6, .39, .062, .042); A.disc('deep', -.6, .39, .045, .028); A.disc('chrome', .6, .39, .062, .042); A.disc('deep', .6, .39, .045, .028);
  });
  const front = maps(1280, 1024, -1, 1, .15, 1.75, A => {
    A.soft('black', [[-.44, .8], [.44, .8], [.5, .93], [-.5, .93]], .02); A.line('chrome', [[-.46, .795], [.46, .795]], .012);
    emblem(A, 0, .865, 1.25);
    for (const s of [1, -1]) {
      A.soft('lens', [[s * .5, .83], [s * .9, .86], [s * .92, .96], [s * .52, .93]], .012); A.line('lamp', [[s * .53, .835], [s * .88, .865], [s * .9, .94]], .024); A.disc('lamp', s * .64, .885, .036); A.disc('lamp', s * .77, .9, .032);
      A.soft('black', [[s * .72, .44], [s * .93, .48], [s * .9, .7], [s * .78, .66]], .015); A.disc('lamp', s * .82, .55, .034);
    }
    A.soft('black', [[-.6, .47], [.6, .47], [.5, .73], [-.5, .73]], .02);
    for (let y = .5; y < .74; y += .045) A.line('trim', [[-.55, y], [.55, y]], .012);
    A.fill('black', [[-1, .1], [1, .1], [1, .44], [-1, .44]]); A.fill('silver', [[-.45, .33], [.45, .33], [.52, .42], [-.52, .42]]);
  });
  const M = { side: mat(side, 1), top: mat(roof, 0), rear: mat(rear, 1), front: mat(front, 1.3) };

  function region(material, jA, jB, iA, iB, uv) {
    const P = [], N = [], U = [], I = [], w = jB - jA + 1;
    for (const s of [1, -1]) {
      const o = P.length / 3;
      for (let i = iA; i <= iB; i++) for (let j = jA; j <= jB; j++) { const p = G[i][j], n = Nn[i][j]; P.push(p.x * s, p.y, p.z); N.push(n.x * s, n.y, n.z); U.push(...uv(p.x * s, p.y, Z[i])) }
      for (let i = 0; i < iB - iA; i++) for (let j = 0; j < jB - jA; j++) { const a = o + i * w + j, q = [a, a + 1, a + w, a + 1, a + w + 1, a + w]; I.push(...(s > 0 ? q : q.reverse())) }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
    body.add(new THREE.Mesh(g, material));
  }
  const body = new THREE.Group(); car.add(body);
  const uS = (x, y, z) => [(z + 2.32) / 4.64, (y - .15) / 1.6], uT = (x, y, z) => [(x + .95) / 1.9, (z + 2.32) / 4.64], uE = (x, y) => [(x + 1) / 2, (y - .15) / 1.6];
  const iR = Z.findIndex(z => z > -2.0);
  region(M.side, 0, E0, 0, nI - 1, uS); region(M.top, E0, nJ - 1, iR, nI - 1, uT); region(M.rear, E0, nJ - 1, 0, iR, uE);
  for (const [i, m, d] of [[0, M.rear, -1], [nI - 1, M.front, 1]]) { // торцы
    const P = [], N = [], U = [], I = [], r = G[i];
    r.forEach(p => { for (const s of [1, -1]) { P.push(p.x * s, p.y, p.z); const n = new THREE.Vector3(s * .25 * p.x, d > 0 ? .12 : .05, d).normalize(); N.push(n.x, n.y, n.z); U.push(...uE(p.x * s, p.y)) } });
    for (let j = 0; j < nJ - 1; j++) { const a = j * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(d > 0 ? I.reverse() : I); body.add(new THREE.Mesh(g, m));
  }

  // ---- навесные детали ----
  const bits = mergeGeo([
    [boxAt(.05, .05, 1.75, .66, 1.685, -.75), '#24272a'], [boxAt(.05, .05, 1.75, -.66, 1.685, -.75), '#24272a'],
    ...[.66, -.66].flatMap(x => [-1.55, .05].map(z => [boxAt(.045, .08, .12, x, 1.645, z), '#24272a'])),
    [boxAt(1.2, .035, .3, 0, 1.612, -2.08, -.1), '#eef1f4'], [boxAt(.4, .02, .03, 0, 1.592, -2.235), '#d01520'],
    [boxAt(.035, .07, .2, 0, 1.7, -1.62, -.25), '#eef1f4'],
    ...[1, -1].flatMap(s => [[boxAt(.2, .15, .11, s * .98, 1.14, .74, 0, 0), '#eef1f4'], [boxAt(.17, .115, .02, s * .98, 1.14, .68), '#0b1015'], [boxAt(.12, .035, .08, s * .92, 1.08, .77), '#17191c'],
      [boxAt(.05, .09, 1.75, s * .915, .33, .03), '#1b1d20']]),
    [boxAt(1.5, .1, 4.1, 0, .3, 0), '#08090a']
  ]);
  body.add(new THREE.Mesh(bits, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .4, metalness: .05 })));
  for (const z of AX) for (const s of [1, -1]) { // арки из чёрного пластика
    const a = new THREE.Mesh(new THREE.TorusGeometry(.45, .038, 5, 20, Math.PI * 1.06), new THREE.MeshStandardMaterial({ color: lin('#16181b'), roughness: .8 }));
    a.rotation.y = Math.PI / 2; a.position.set(s * .905, .35, z); body.add(a);
  }

  // ---- номер М100СК142 ----
  const pc = document.createElement('canvas'); pc.width = 1040; pc.height = 224; const g = pc.getContext('2d');
  g.fillStyle = '#fbfbf8'; g.fillRect(0, 0, 1040, 224); g.strokeStyle = g.fillStyle = '#0c0c0c'; g.lineWidth = 9; g.beginPath(); (g.roundRect ? g.roundRect(8, 8, 1024, 208, 22) : g.rect(8, 8, 1024, 208)); g.stroke(); g.beginPath(); g.moveTo(782, 8); g.lineTo(782, 216); g.stroke();
  const tx = (s, x, y, h, w) => { g.save(); g.font = `700 ${h}px "Arial Narrow",Arial,sans-serif`; g.textAlign = 'center'; const m = g.measureText(s).width; g.translate(x, y); g.scale(w / m, 1); g.fillText(s, 0, 0); g.restore() };
  tx('М', 112, 184, 166, 118); tx('100', 348, 184, 206, 294); tx('С', 572, 184, 166, 104); tx('К', 694, 184, 166, 106); tx('142', 908, 140, 150, 200); tx('RUS', 862, 200, 54, 104);
  [['#fff', 160], ['#1c3f94', 174], ['#d1202c', 188]].forEach(([c, y]) => { g.fillStyle = c; g.fillRect(936, y, 66, 14) }); g.strokeStyle = '#555'; g.lineWidth = 2; g.strokeRect(936, 160, 66, 42);
  const pt = new THREE.CanvasTexture(pc); pt.encoding = THREE.sRGBEncoding; pt.anisotropy = 16;
  const pm = new THREE.MeshBasicMaterial({ map: pt, color: 0xe4e4e4, polygonOffset: true, polygonOffsetFactor: -2 }), pg = new THREE.PlaneGeometry(.56, .121);
  const p1 = new THREE.Mesh(pg, pm); p1.position.set(0, .845, -2.325); p1.rotation.y = Math.PI; const p2 = new THREE.Mesh(pg, pm); p2.position.set(0, .6, 2.325); body.add(p1, p2);
  body.add(new THREE.Mesh(mergeGeo([[boxAt(.6, .155, .02, 0, .845, -2.308), '#111'], [boxAt(.6, .155, .02, 0, .6, 2.31), '#111']]), new THREE.MeshLambertMaterial({ vertexColors: true })));

  // ---- колёса ----
  const wc = document.createElement('canvas'); wc.width = wc.height = 256; const w = wc.getContext('2d'); w.translate(128, 128);
  const D = (c, r) => { w.fillStyle = c; w.beginPath(); w.arc(0, 0, r, 0, 7); w.fill() };
  D('#0d0e0f', 128); D('#2b2f33', 97); D('#c8ced4', 94); D('#0b0c0d', 85);
  for (let i = 0; i < 5; i++) { w.save(); w.rotate(i * Math.PI * .4); w.fillStyle = '#c3c9cf'; for (const s of [-1, 1]) { w.beginPath(); w.moveTo(s * 4, -14); w.lineTo(s * 14, -90); w.lineTo(s * 30, -87); w.lineTo(s * 20, -10); w.fill() } w.restore() }
  D('#aeb5bc', 24); D('#2a2d31', 14);
  const wt = new THREE.CanvasTexture(wc); wt.encoding = THREE.sRGBEncoding;
  const wg = new THREE.CylinderGeometry(.365, .365, .24, 28).rotateZ(Math.PI / 2), rub = new THREE.MeshStandardMaterial({ color: lin('#111214'), roughness: .9 }), face = new THREE.MeshStandardMaterial({ map: wt, roughness: .35, metalness: .3 });
  const wheels = [];
  for (const z of AX) for (const s of [1, -1]) {
    const piv = new THREE.Group(), spin = new THREE.Mesh(wg, [rub, face, face]); piv.position.set(s * .83, .365, z); piv.add(spin); car.add(piv); wheels.push({ piv, spin, front: z > 0 });
  }
  return { car, body, wheels, M };
}
