'use strict';
// Оформления трасс. weather: snow, blizzard, rain, fog, sand, leaves, confetti, glitter
const THEMES = {
  moon: { place: 'Красная луна', sky: 'Лёгкий снег', weather: 'snow', top: '#071820', mid: '#1d4650', hot: '#8c2a1f', sun: '#ff3b24', sunY: .16, sunR: .15, stars: 1, ground: '#b9cdd6', bank: '#dbe7ec', road: '#4c565c', hill: '#0a1f28', amb: 1.0, key: '#ffe2c8', accent: '#ff4a2b', accent2: '#ffd9a0', tree: 'pine', leaf: '#e8f1f4', wood: '#1f4038', gate: 'torii', house: '#46565e', city: .5, lamps: '#ffb45e', spray: '#f4faff', far: 230, grip: 3 },
  gold: { place: 'Золотой час', sky: 'Листопад, ясно', weather: 'leaves', top: '#5b7f93', mid: '#f0b56a', hot: '#ff9340', sun: '#fff0b8', sunY: .13, sunR: .09, ground: '#a8773a', bank: '#8a6434', road: '#6d6560', hill: '#9a6a48', amb: 1.25, key: '#ffd08a', accent: '#fff1c4', accent2: '#ffc95e', tree: 'round', leaf: '#dd7a1e', wood: '#4a3222', gate: 'torii', house: '#b48a66', city: .25, lamps: null, spray: '#e2a65a', far: 260, grip: 3.1 },
  bridge: { place: 'Мост в тумане', sky: 'Густой туман', weather: 'fog', top: '#4d5b62', mid: '#a5a79f', hot: '#c79a78', sun: '#f3e6cf', sunY: .2, sunR: .07, ground: '#5d6462', bank: '#7f7a72', road: '#53575a', hill: '#8f938e', amb: 1.1, key: '#fff0dd', accent: '#ffb03a', accent2: '#ff6a3a', tree: null, gate: 'bridge', house: '#8a4b38', city: 2.2, lamps: '#ffd28a', spray: '#d8d6d0', far: 120, grip: 3 },
  champ: { place: 'Утро чемпиона', sky: 'Солнце и конфетти', weather: 'confetti', top: '#1f86d8', mid: '#bfe6fa', hot: '#ffe9a6', sun: '#fffbe0', sunY: .42, sunR: .07, ground: '#6fa944', bank: '#e9e4d6', road: '#73787d', hill: '#7fb08a', amb: 1.45, key: '#fff6de', accent: '#ffd21f', accent2: '#e8322b', tree: 'round', leaf: '#3f8f3a', wood: '#5a4128', gate: 'finish', house: '#e6dccb', city: .5, lamps: null, spray: '#ffffff', far: 300, grip: 3.2 },
  deep: { place: 'Тёмный омут', sky: 'Ливень', weather: 'rain', top: '#02110f', mid: '#0e4642', hot: '#15817a', sun: '#a9fff0', sunY: .3, sunR: .06, ground: '#10302c', bank: '#1b4943', road: '#24383a', hill: '#04201d', amb: .9, key: '#b8f5ea', accent: '#3df0d2', accent2: '#d8fff6', tree: 'bare', leaf: '#0d2622', wood: '#17322e', gate: 'torii', house: '#17403c', city: .4, lamps: '#7dffe6', spray: '#bff3ea', far: 170, grip: 2.8, wet: 1 },
  chase: { place: 'Ночная погоня', sky: 'Метель, боковой ветер', weather: 'blizzard', top: '#080c12', mid: '#3d4a58', hot: '#5c6f86', sun: '#dfe9f5', sunY: .3, sunR: .04, ground: '#aab7c4', bank: '#d5dee7', road: '#5b636b', hill: '#1c242d', amb: .95, key: '#dfeaff', accent: '#ff2438', accent2: '#2a6bff', tree: 'pine', leaf: '#eef4fa', wood: '#22333a', gate: 'police', house: '#3c454f', city: .8, lamps: '#cfe0ff', spray: '#ffffff', far: 135, grip: 2.75, wind: 1, siren: 1 },
  euro: { place: 'Неоновый проспект', sky: 'Звёздная пыль', weather: 'glitter', top: '#090909', mid: '#0d3f5e', hot: '#c2157a', sun: '#ff5fb4', sunY: .15, sunR: .17, bars: 1, stars: 1, ground: '#121519', bank: '#23272e', road: '#2a2e36', hill: '#101820', amb: .95, key: '#ffd3ec', accent: '#ff2f9e', accent2: '#22e4ff', tree: 'palm', leaf: '#138a8f', wood: '#2b2b33', gate: 'neon', house: '#22303c', city: 2.4, lamps: '#ff7cc6', spray: '#ff9ed4', far: 230, grip: 3.1, wet: 1, signs: 1 },
  heat: { place: 'Закат и жара', sky: 'Песчаная буря', weather: 'sand', top: '#7a2c1a', mid: '#f0813a', hot: '#ff5a1e', sun: '#ffe08a', sunY: .12, sunR: .2, ground: '#c47a3c', bank: '#d99a58', road: '#6b5148', hill: '#8f3f22', amb: 1.2, key: '#ffc890', accent: '#fff04a', accent2: '#ff3a1a', tree: 'palm', leaf: '#5a6b2a', wood: '#6a4326', gate: 'neon', house: '#c98a5c', city: .3, lamps: null, spray: '#eab273', far: 170, grip: 2.9, wind: .5 }
};
const TRACKS = [
  { id: 'tokio', name: 'Tokio Drift', by: 'Teriyaki Boyz, Phonk Remix', theme: 'moon', diff: 4 },
  { id: 'nasledstvo', name: 'Наследство', by: 'PRIME42, ICEGERGERT, SKY RAE', theme: 'gold', diff: 2 },
  { id: 'brooklyn', name: 'Brooklyn', by: 'Rimckie', theme: 'bridge', diff: 2 },
  { id: 'winner', name: 'WINNER', by: 'PEREKUPCHINO', theme: 'champ', diff: 1 },
  { id: 'omut', name: 'Омут', by: 'Полка, YASMI', theme: 'deep', diff: 3 },
  { id: 'nevinoven', name: 'Не виновен', by: 'ICEGERGERT, A-THIS 52', theme: 'chase', diff: 5 },
  { id: 'eurodance', name: 'Евродэнс.ru', by: 'ICEGERGERT', theme: 'euro', diff: 4 },
  { id: 'pumpit', name: 'Pump It', by: 'The Black Eyed Peas, Travis Barker Remix', theme: 'heat', diff: 5 }
];
TRACKS.forEach(t => { const b = BEATS[t.id]; Object.assign(t, b, { src: 'music/' + t.id + '.mp4', energy: [...b.energy].map(c => c / 9) }) });

// Своему треку трасса подбирается по темпу, плотности и громкости
function autoTheme(a, name) {
  const cl = v => Math.min(1, Math.max(0, v)), avg = a.energy.reduce((x, y) => x + y, 0) / a.energy.length;
  const s = .5 * cl((a.bpm - 80) / 75) + .3 * cl((avg - .35) / .5) + .2 * cl((a.loud - .15) / .28), diff = 1 + Math.min(4, Math.floor(s * 5));
  const pick = [['champ', 'gold'], ['gold', 'bridge'], ['deep', 'bridge', 'champ'], ['moon', 'euro'], ['chase', 'heat', 'euro']][diff - 1];
  let h = 0; for (const c of name) h = (h * 31 + c.codePointAt(0)) >>> 0;
  return { diff, theme: pick[h % pick.length] };
}
