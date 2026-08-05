/**
 * film.js — the screenplay.
 *
 * Adapted from Romance of the Three Kingdoms (三國演義), attributed to Luo
 * Guanzhong, c. 14th century — public domain. Chapters 91–104: Zhuge Liang's
 * northern expeditions, 227–234 AD.
 *
 * The dramatic problem here is different from a single battle. There is no one
 * decisive day: there are six campaigns over seven years, and every one of them
 * ends with the same army walking back down the same mountains. Repetition IS
 * the subject, so the film is built on a returning shot — the same view of
 * Qishan, numbered 一 through 六, coming back with the season changed and the
 * man older each time. The episodes hang off that spine.
 *
 * cam: [x, y, zoom] start → end, in fractions of frame. Zoom 1 = full frame.
 */

export const META = {
  title: 'THE SIX EXPEDITIONS',
  titleZh: '六出祁山',
  source: 'Romance of the Three Kingdoms, ch. 91–104 · Luo Guanzhong · public domain',
  format: 'Animatic / previsualisation',
};

const SEC = (n) => n;

export const SHOTS = [
  /* ------------------------------ 出師 ---------------------------------- */
  {
    scene: 'titleCard', dur: SEC(5.5), palette: 'ink', trans: 'fade', cue: 'silence',
    slug: 'MAIN TITLE',
    action: 'Ink on paper. The title bleeds into the fibre and settles.',
    card: { zh: '六出祁山', en: 'THE SIX EXPEDITIONS' },
    footer: 'from ROMANCE OF THE THREE KINGDOMS',
  },
  {
    scene: 'memorial', dur: SEC(7.5), palette: 'night', trans: 'dissolve', cue: 'guqin',
    cam: [0.5, 0.5, 1.2, 0.5, 0.5, 1.04],
    slug: 'INT. THE CHANCELLOR\'S OFFICE, CHENGDU — NIGHT',
    action: 'A lamp, a low desk, and a memorial being written to a twenty-year-old emperor.',
    sub: 'Chengdu, 227 AD. Before the first campaign.',
    fx: { writing: true },
  },
  {
    scene: 'memorial', dur: SEC(8), palette: 'night', trans: 'cut', cue: 'guqin',
    cam: [0.46, 0.52, 1.3, 0.54, 0.5, 1.22],
    slug: 'INT. THE CHANCELLOR\'S OFFICE — CONTINUOUS',
    action: 'He finishes it, and cannot see the page.',
    portrait: 'zhuge-liang',
    speaker: 'ZHUGE LIANG', line: '今當遠離，臨表涕零，不知所言。',
    sub: '"Now I go far away. Facing this memorial I weep, and do not know what I have written."',
    fx: { writing: true, done: true },
  },
  {
    scene: 'characterPlate', dur: SEC(4.4), palette: 'ink', trans: 'cut', cue: 'strings',
    portrait: 'zhuge-liang',
    slug: 'CHARACTER PLATE — ZHUGE LIANG',
    action: 'Portrait plate. Sancai Tuhui, 1609.',
  },

  /* ------------------------------ 一出 ---------------------------------- */
  {
    scene: 'qishanWide', dur: SEC(7.5), palette: 'alpine', trans: 'dissolve', cue: 'drone',
    cam: [0.5, 0.52, 1.12, 0.5, 0.46, 1.0],
    slug: 'EXT. QISHAN — SPRING, 228 AD',
    action: 'The mountains. A column on the road below them, small, going north.',
    sub: 'The road north runs through Qishan. There is no other road.',
    fx: { campaign: 1, season: 'spring', column: 1, strength: 1 },
  },
  {
    scene: 'jieting', dur: SEC(7), palette: 'alpine', trans: 'cut', cue: 'unease',
    cam: [0.5, 0.55, 1.22, 0.5, 0.48, 1.05],
    slug: 'EXT. JIETING — DAY',
    action: 'A road through a pass, a spring beside it, and a bare hill above. The orders were to hold the road.',
    sub: 'Ma Su is sent to hold the road at Jieting.',
    fx: { onHill: 0, onRoad: 1 },
  },
  {
    scene: 'characterPlate', dur: SEC(4), palette: 'ink', trans: 'cut', cue: 'unease',
    portrait: 'ma-su',
    slug: 'CHARACTER PLATE — MA SU',
    action: 'Portrait plate. Qing dynasty portrait.',
  },
  {
    scene: 'jieting', dur: SEC(7), palette: 'alpine', trans: 'cut', cue: 'unease',
    cam: [0.5, 0.5, 1.05, 0.5, 0.4, 1.25],
    slug: 'EXT. JIETING — CONTINUOUS',
    action: 'He puts the camp on the hill instead. High ground, commanding, and a long way from the water.',
    portrait: 'ma-su',
    speaker: 'MA SU', line: '憑高視下，勢如破竹。',
    sub: '"From the heights, looking down — it will split them like bamboo."',
    fx: { onHill: 1, onRoad: 0 },
  },
  {
    scene: 'jieting', dur: SEC(6.5), palette: 'alpine', trans: 'cut', cue: 'impact',
    cam: [0.5, 0.42, 1.2, 0.5, 0.5, 1.08],
    slug: 'EXT. JIETING — LATER',
    action: 'Wei takes the road, and the spring with it, and does not attack the hill at all. It only waits.',
    sub: 'Wei takes the road below and cuts the water. Nothing else is needed.',
    fx: { onHill: 1, onRoad: 2, encircled: true },
  },

  /* ------------------------------ 空城 ---------------------------------- */
  {
    scene: 'chapterCard', dur: SEC(3.6), palette: 'ink', trans: 'fade', cue: 'silence',
    slug: 'CHAPTER CARD',
    action: 'Ink title.',
    card: { zh: '空城計', en: 'THE EMPTY FORT' },
  },
  {
    scene: 'emptyCity', dur: SEC(7), palette: 'alpine', trans: 'dissolve', cue: 'hold',
    cam: [0.5, 0.5, 1.25, 0.5, 0.5, 1.02],
    slug: 'EXT. XICHENG — DAY',
    action: 'A small walled town with two thousand clerks in it and no army. The gates stand open. Men are sweeping the road outside.',
    sub: 'Xicheng. Two thousand men, no soldiers among them.',
    fx: { gateOpen: true, sweepers: 2, army: 0, onWall: 1 },
  },
  {
    scene: 'characterPlate', dur: SEC(4.2), palette: 'ink', trans: 'cut', cue: 'approach',
    portrait: 'sima-yi',
    slug: 'CHARACTER PLATE — SIMA YI',
    action: 'Portrait plate. Qing dynasty illustrated edition.',
  },
  {
    scene: 'emptyCity', dur: SEC(6.5), palette: 'alpine', trans: 'cut', cue: 'approach',
    cam: [0.5, 0.5, 1.0, 0.5, 0.52, 1.2],
    slug: 'EXT. XICHENG — CONTINUOUS',
    action: 'A hundred and fifty thousand men come up the valley and stop.',
    sub: 'A hundred and fifty thousand men arrive, and halt.',
    fx: { gateOpen: true, sweepers: 2, army: 1, onWall: 1 },
  },
  {
    scene: 'emptyCity', dur: SEC(8), palette: 'alpine', trans: 'cut', cue: 'hold',
    cam: [0.5, 0.42, 1.3, 0.5, 0.38, 1.45],
    slug: 'EXT. XICHENG, THE WALL — CONTINUOUS',
    action: 'One man on the parapet with a zither, two boys beside him, playing without hurrying.',
    portrait: 'sima-yi',
    speaker: 'SIMA YI', line: '亮平生謹慎，不曾弄險。今大開城門，必有埋伏。',
    sub: '"Liang has been careful his whole life and has never gambled. The gates are open — there is an ambush."',
    fx: { gateOpen: true, sweepers: 2, army: 1, onWall: 1, qin: true },
  },
  {
    scene: 'emptyCity', dur: SEC(6), palette: 'alpine', trans: 'cut', cue: 'swell',
    cam: [0.5, 0.5, 1.2, 0.5, 0.5, 1.0],
    slug: 'EXT. XICHENG — CONTINUOUS',
    action: 'The army turns round and goes back down the valley. The playing does not stop until it is out of sight.',
    sub: 'They withdraw.',
    fx: { gateOpen: true, sweepers: 2, army: -1, onWall: 1, qin: true },
  },
  {
    scene: 'execution', dur: SEC(7.5), palette: 'night', trans: 'dissolve', cue: 'ritual',
    cam: [0.5, 0.5, 1.15, 0.5, 0.5, 1.3],
    slug: 'INT. THE CAMP, AFTER — NIGHT',
    action: 'Ma Su is executed. Zhuge Liang gives the order himself and then cannot watch it.',
    sub: 'He has Ma Su executed, and weeps doing it.',
    fx: { figures: 2, weeping: true },
  },

  /* ------------------------ 二出 · 三出 · 四出 ---------------------------- */
  {
    scene: 'chapterCard', dur: SEC(3.4), palette: 'ink', trans: 'fade', cue: 'silence',
    slug: 'CHAPTER CARD',
    action: 'Ink title.',
    card: { zh: '再出', en: 'AGAIN' },
  },
  {
    scene: 'qishanWide', dur: SEC(5.5), palette: 'alpine', trans: 'dissolve', cue: 'drone',
    cam: [0.5, 0.5, 1.06, 0.5, 0.48, 1.0],
    slug: 'EXT. QISHAN — WINTER, 228 AD',
    action: 'The same view. Snow on the upper faces. The column is going north again.',
    sub: 'The second campaign. Twenty days, then the grain runs out.',
    fx: { campaign: 2, season: 'winter', column: 1, strength: 0.9 },
  },
  {
    scene: 'plankRoadScene', dur: SEC(7), palette: 'alpine', trans: 'cut', cue: 'unease',
    cam: [0.5, 0.55, 1.25, 0.5, 0.45, 1.05],
    slug: 'EXT. THE PLANK ROADS — DAY',
    action: 'The supply road is a walkway of boards bracketed into a cliff face, hundreds of feet up, and it is the only one.',
    sub: 'Everything the army eats comes along a road of planks pinned to a rock wall.',
    fx: { carts: 3 },
  },
  {
    scene: 'qishanWide', dur: SEC(5), palette: 'alpine', trans: 'cut', cue: 'drone',
    cam: [0.5, 0.48, 1.0, 0.5, 0.5, 1.1],
    slug: 'EXT. QISHAN — 229 AD',
    action: 'The same view. Two commanderies taken. The column comes back down anyway.',
    sub: 'The third campaign. Two commanderies taken, then the grain runs out.',
    fx: { campaign: 3, season: 'spring', column: -1, strength: 0.85 },
  },
  {
    scene: 'supplyTrain', dur: SEC(7), palette: 'alpine', trans: 'dissolve', cue: 'strings',
    cam: [0.5, 0.5, 1.28, 0.5, 0.5, 1.06],
    slug: 'EXT. THE MOUNTAIN ROAD — DAY',
    action: 'He builds machines to solve it: wooden oxen and gliding horses, single-axled carts that one man can push up a grade.',
    sub: 'He invents transport that does not need feeding.',
    fx: { carts: 6 },
  },
  {
    scene: 'qishanWide', dur: SEC(5), palette: 'alpine', trans: 'cut', cue: 'unease',
    cam: [0.5, 0.5, 1.12, 0.5, 0.46, 1.0],
    slug: 'EXT. QISHAN — 231 AD',
    action: 'The same view. Rain on the passes. The column comes back down.',
    sub: 'The fourth campaign. It rains for a month, and the grain does not arrive.',
    fx: { campaign: 4, season: 'rain', column: -1, strength: 0.75 },
  },

  /* ------------------------------ 上方谷 --------------------------------- */
  {
    scene: 'chapterCard', dur: SEC(3.4), palette: 'ink', trans: 'fade', cue: 'silence',
    slug: 'CHAPTER CARD',
    action: 'Ink title.',
    card: { zh: '上方谷', en: 'SHANGFANG VALLEY' },
  },
  {
    scene: 'valleyFire', dur: SEC(6.5), palette: 'alpine', trans: 'dissolve', cue: 'approach',
    cam: [0.5, 0.55, 1.2, 0.5, 0.5, 1.04],
    slug: 'EXT. SHANGFANG VALLEY — DAY',
    action: 'A gourd-shaped valley with one narrow mouth, stacked with brushwood and buried powder, and a grain train left in it as bait.',
    sub: 'A valley with one way in, and a grain train left inside it.',
    fx: { intensity: 0, rain: 0, trapped: 0 },
  },
  {
    scene: 'valleyFire', dur: SEC(6.5), palette: 'fire', trans: 'cut', cue: 'ignite',
    cam: [0.5, 0.5, 1.1, 0.5, 0.5, 1.3],
    slug: 'EXT. SHANGFANG VALLEY — CONTINUOUS',
    action: 'Sima Yi comes in after the grain with both his sons. The mouth is blocked and the valley is lit.',
    sub: 'Sima Yi rides in after it. The mouth of the valley closes.',
    fx: { intensity: 1, rain: 0, trapped: 1 },
  },
  {
    scene: 'valleyFire', dur: SEC(7.5), palette: 'alpine', trans: 'cut', cue: 'impact',
    cam: [0.5, 0.5, 1.25, 0.5, 0.46, 1.0],
    slug: 'EXT. SHANGFANG VALLEY — CONTINUOUS',
    action: 'Then it rains. Hard enough to put the whole valley out, and they ride out through it.',
    portrait: 'zhuge-liang',
    speaker: 'ZHUGE LIANG', line: '謀事在人，成事在天。不可強也！',
    sub: '"Man proposes; heaven disposes. It cannot be forced."',
    fx: { intensity: 0.25, rain: 1, trapped: 0.5 },
  },

  /* ------------------------------ 五丈原 --------------------------------- */
  {
    scene: 'chapterCard', dur: SEC(3.6), palette: 'ink', trans: 'fade', cue: 'silence',
    slug: 'CHAPTER CARD',
    action: 'Ink title.',
    card: { zh: '五丈原', en: 'THE WUZHANG PLAINS' },
  },
  {
    scene: 'qishanWide', dur: SEC(6), palette: 'autumn', trans: 'dissolve', cue: 'aftermath',
    cam: [0.5, 0.5, 1.0, 0.5, 0.48, 1.12],
    slug: 'EXT. QISHAN — AUTUMN, 234 AD',
    action: 'The same view, the sixth time, in late autumn light. The column going north is thinner than it was.',
    sub: 'The sixth campaign. Seven years since the first.',
    fx: { campaign: 6, season: 'autumn', column: 1, strength: 0.55 },
  },
  {
    scene: 'wuzhangCamp', dur: SEC(7), palette: 'autumn', trans: 'cut', cue: 'strings',
    cam: [0.5, 0.52, 1.2, 0.5, 0.5, 1.05],
    slug: 'EXT. THE CAMP AT WUZHANG — DUSK',
    action: 'A timber stockade on a high plain. Wei will not come out to fight, and has not for a hundred days.',
    sub: 'Sima Yi will not give battle. He does not have to.',
    fx: { lampLit: false, wind: 0.5 },
  },
  {
    scene: 'wuzhangCamp', dur: SEC(7.5), palette: 'night', trans: 'cut', cue: 'ritual',
    cam: [0.5, 0.5, 1.1, 0.5, 0.5, 1.3],
    slug: 'INT./EXT. THE COMMAND TENT — NIGHT',
    action: 'He is fifty-four and has been ill for weeks, and is still signing off on the punishments of clerks himself.',
    sub: 'He is fifty-four, and doing all of it himself.',
    fx: { lampLit: true, wind: 0.7, figure: true },
  },
  {
    scene: 'wuzhangCamp', dur: SEC(8), palette: 'night', trans: 'cut', cue: 'end',
    cam: [0.5, 0.48, 1.22, 0.5, 0.44, 1.12],
    slug: 'EXT. THE CAMP — LATER',
    action: 'He is carried out to look at the northern sky, and at the road he has not managed to take in seven years.',
    portrait: 'zhuge-liang',
    speaker: 'ZHUGE LIANG', line: '再不能臨陣討賊矣！悠悠蒼天，曷此其極！',
    sub: '"Never again to take the field against them. Vast heaven — where does this end?"',
    fx: { lampLit: true, wind: 1, figure: true, stars: true },
  },
  {
    scene: 'starFallScene', dur: SEC(8), palette: 'night', trans: 'cut', cue: 'end',
    cam: [0.5, 0.45, 1.05, 0.5, 0.5, 1.0],
    slug: 'EXT. THE NORTHERN SKY — NIGHT',
    action: 'A large red star comes down out of the north-east, drops toward the Shu camp, rises a little, and goes out.',
    sub: 'Autumn, 234 AD.',
    fx: { fall: true },
  },

  /* ------------------------------ 走仲達 --------------------------------- */
  {
    scene: 'pursuit', dur: SEC(6.5), palette: 'autumn', trans: 'dissolve', cue: 'retreat',
    cam: [0.5, 0.55, 1.25, 0.5, 0.5, 1.06],
    slug: 'EXT. THE ROAD SOUTH — DAY',
    action: 'The Shu army withdraws in good order. Wei scouts report it and Sima Yi comes after them at last.',
    sub: 'The army withdraws. Sima Yi finally pursues.',
    fx: { chasing: 1, reveal: 0 },
  },
  {
    scene: 'pursuit', dur: SEC(7), palette: 'autumn', trans: 'cut', cue: 'impact',
    cam: [0.5, 0.5, 1.1, 0.5, 0.5, 1.32],
    slug: 'EXT. THE ROAD — CONTINUOUS',
    action: 'The rear of the column turns about. In the carriage at its centre, upright, fan in hand, is a carved wooden likeness of a dead man.',
    sub: 'The rearguard turns to face them.',
    fx: { chasing: 1, reveal: 1 },
  },
  {
    scene: 'pursuit', dur: SEC(6.5), palette: 'autumn', trans: 'cut', cue: 'retreat',
    cam: [0.5, 0.5, 1.2, 0.5, 0.5, 1.0],
    slug: 'EXT. THE ROAD — CONTINUOUS',
    action: 'Wei breaks and runs fifty li without stopping.',
    sub: '"The dead Zhuge puts the living Zhongda to flight."',
    fx: { chasing: -1, reveal: 1 },
  },
  {
    scene: 'characterPlate', dur: SEC(4), palette: 'ink', trans: 'cut', cue: 'strings',
    portrait: 'jiang-wei',
    slug: 'CHARACTER PLATE — JIANG WEI',
    action: 'Portrait plate. Qing dynasty illustrated edition.',
  },
  {
    scene: 'qishanWide', dur: SEC(7), palette: 'autumn', trans: 'dissolve', cue: 'aftermath',
    cam: [0.5, 0.5, 1.0, 0.5, 0.5, 1.08],
    slug: 'EXT. QISHAN — DAY',
    action: 'The same view, empty. The road is still there and still runs north.',
    sub: 'Jiang Wei will go north eleven more times. The road does not change.',
    fx: { campaign: 0, season: 'autumn', column: 0, strength: 0 },
  },
  {
    scene: 'endCard', dur: SEC(8.5), palette: 'ink', trans: 'fade', cue: 'end',
    slug: 'END CARD',
    action: 'Ink on paper.',
    card: { zh: '六出祁山', en: 'THE SIX EXPEDITIONS' },
    footer: 'Romance of the Three Kingdoms · Luo Guanzhong · c. 14th century',
  },
];

export const RUNTIME = SHOTS.reduce((a, s) => a + s.dur, 0);

/**
 * Cumulative start time of each shot, so the scrubber can seek.
 *
 * Shot numbers are derived from position rather than authored, so inserting a
 * shot mid-reel doesn't require renumbering everything after it.
 */
export const TIMELINE = (() => {
  let t = 0;
  return SHOTS.map((s, i) => {
    const entry = { ...s, id: i + 1, start: t, end: t + s.dur };
    t += s.dur;
    return entry;
  });
})();

export function shotAt(time) {
  for (const s of TIMELINE) if (time >= s.start && time < s.end) return s;
  return TIMELINE[TIMELINE.length - 1];
}
