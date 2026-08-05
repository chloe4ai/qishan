# 六出祁山 The Six Expeditions

An **animatic** of Zhuge Liang's northern expeditions, adapted from *Romance of the Three
Kingdoms* (三國演義), chapters 91–104. 227–234 AD.

38 shots, 3 minutes 56 seconds, with a synthesised score — and it exports a real `.webm`
video file.

Third in a set, after [**Red Cliffs 赤壁**](https://github.com/chloe4ai/red-cliffs) and
[**Guandu 官渡**](https://github.com/chloe4ai/guandu). Same engine, third kind of war.

---

## The structural problem, and the answer

Red Cliffs is one night. Guandu is a hundred days. This is **six campaigns over seven
years**, and every one of them ends with the same army walking back down the same
mountains. There is no decisive day to build toward.

So repetition is not something to hide — it is the subject. The film is built on a
**returning shot**: the same view of Qishan, captioned 一出祁山 through 六出祁山, coming
back with the season changed, the light changed, and the column on the road thinner each
time. The mountains do not change at all. The episodes hang off that spine.

That is also why the last shot is the same view, empty, with a note that Jiang Wei will go
north eleven more times.

| | |
|---|---|
| 出師 | The memorial to a twenty-year-old emperor. *"Facing this memorial I weep, and do not know what I have written."* |
| 一出 · 街亭 | Ma Su camps on the hill instead of holding the road, and loses the water. |
| 空城計 | Two thousand clerks, the gates open, one man on the wall with a zither. |
| 再出 | Second, third, fourth. Wooden oxen, plank roads, and the grain never quite arriving. |
| 上方谷 | The fire trap closes on Sima Yi — and then it rains. |
| 五丈原 | Autumn, a hundred days of an enemy who will not come out, and a falling star. |
| 走仲達 | A carved wooden likeness turns the pursuit around. |

## What the drawing library gained

Mountains are a different problem from water or from plains: the terrain is the antagonist,
and it has to be composed as one — bigger than everything, unmoved, repeated.

New primitives: `peaks` and `peakLight` (angular ranges with real height, snow on the upper
faces), `gorgeWall`, `plankRoad` (棧道 — boards bracketed into a cliff, which is how the
entire campaign was supplied), `supplyCart` (木牛流馬), `cityWall` with a gate that can
stand open, `stockade`, `rain`, and `fallingStar`.

## Portraits

Public domain, provenance printed in-frame on each plate.

| Character | Source |
|---|---|
| 諸葛亮 Zhuge Liang | 《三才圖會》萬曆三十七年 (1609) |
| 司馬懿 Sima Yi | 清代繡像本 |
| 馬謖 Ma Su | 清代人物畫 |
| 姜維 Jiang Wei | 清代繡像本 |

Details in [`assets/portraits/sources.json`](assets/portraits/sources.json).

Swap in your own: drop a **video file** on the page and grab a frame, use the cast panel,
or put images in `characters/` (gitignored — nothing you add there is committed or
uploaded).

## Running and exporting

```bash
python3 -m http.server 4794 --directory .
```

**Space** plays/pauses, **←/→** skip five seconds, clicking a shot jumps to it,
**Director's view** burns shot data into the frame.

**Export .webm** writes a real VP9 + Opus file at 1280×720. It records in real time (3:56),
and live-recorded WebM carries no duration header — `ffmpeg -i in.webm -c copy out.webm`
fixes that without re-encoding. Export needs Chrome or Edge.

## Layout

```
assets/js/
  film.js       the screenplay — 38 shots
  ink.js        drawing library, mountain vocabulary
  scenes.js     one composition function per scene type
  portraits.js  portrait loading, tonal normalisation, plates and cut-ins
  engine.js     timeline, camera, transitions, captions, letterbox
  audio.js      the score, synthesised with Web Audio
  export.js     canvas capture → WebM
  app.js        transport, shot list, cast panel, frame grabber
```

Adapted from **Romance of the Three Kingdoms**, attributed to Luo Guanzhong, c. 14th
century. Public domain. Code: MIT.
