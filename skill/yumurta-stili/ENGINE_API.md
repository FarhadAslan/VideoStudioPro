# Engine API — everything a story uses, on one page

Read this instead of the engine source. It lists every export, its arguments and defaults, and what the sample does
with it. Open a source file only for one concrete question this page does not answer, and then only the lines you
need (`grep -n` first, then `sed -n a,bp`). Never `cat` a whole engine file, `story.js` of another story or `mix.py`.

Paths are relative to the skill folder (`ys/` in Video Studio). Units: metres, seconds, radians unless noted.

## The story file — `stories/<name>/story.js`

```js
import * as THREE from 'three';
import { Toon, Arm3D, LOOKS, HATS, PROPS, PLUM, flap, blinkAt, shadedFill, shadeHex, OUT } from '/engine/src/toon.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { Smoke, glow, ribbon, shaft, beam, addBlend } from '/engine/src/fx.js';
import { D, rng, shade, flat, painted, stoneTex, woodTex, carpetTex, wallTex, tileTex, ciniTex, frizTex, domeTex, roundelTex, sootTex } from '/engine/src/paint.js';
import { holedWall, vistaMat, nightCityTex, dayGardenTex } from '/engine/src/vista.js';
import { kandil, voussoirArch, spandrel, kandilParts } from '/engine/src/props.js';
// absolute /engine/src/… paths: the engine's own server serves the skill folder as its root

export const NAME = '<slug>';  export const FPS = 30;  export let DUR = 40;  export const CUES = [];
export const LOOK = { name: { /* Toon look */ } };          // faces.mjs needs it
export async function setup(ctx) { … }                       // build sets, cast, camera; recompute DUR from the last word
export function frame(t, ctx) { …; return look; }            // place everything for time t; return the post "look"
// optional: export const WORDS = 'voice/words.json', ENV = 'voice/env.json'; export function overlay(g2d, t, ctx) {}
```

`ctx = { THREE, scene, cam, renderer, W, H, words, env, fps }`. `words` = `[{ word, start, end }]` from
`voice/words.json` (the script's spelling, punctuation attached: `"Sinan,"`); `env` = per-frame mouth envelope (0..1)
from `voice/env.json`.

Sample helpers worth copying from `stories/is-odasi/story.js` (grep the name, read only that function):

- `wordTimes(words)`, which builds `W('word', n=1)`: the start of the n-th occurrence of a word. It ignores case and punctuation (Turkish lower-casing) and throws if the word is missing. Pin EVERY time to it.
- `shadows(g)`: Lambert meshes receive, solids cast.
- `gobo(draw)`: a white-on-black canvas for a spotlight `map` (window lattice).
- `keySpot(color, intensity, pos, target, angle, { map, size, near, far, penumbra })`: a shadow-casting key `SpotLight`.
- `ramp(t,a,b)` (smooth 0→1), `lin`, `lerpN`, `V(...)` (Vector3), `HDR(r,g,b)` (a colour above 1, which blooms), `DEG`, `backOut`.
- `vis(set, on)`: shows one set (its group and its lights).
- Per-set tables `GRADE` (the grade tint) and `FACE` (what a white head shows there); `WARM`, `NIGHT`, `DAY` shade colours.
- Structure: `buildHall / buildKitchen / buildSootRoom / buildCalligrapher` (one function per set, sets at x = 0, 200, 300, 400), `cameraPath()`, `setup`, `frame`.

## Characters — `engine/src/toon.js`

`new Toon(look, scene)` is a flat card that faces the camera (layer 1), with a contact shadow and an invisible shadow
caster (layer 0, in `scene.userData.shadowOnly`).

**look** (all optional):

| key | meaning |
|---|---|
| `headW` 276, `headH` 258 | head size in design units |
| `height` 1.72 | figure height (m) |
| `body` | `'coat'` (legs show) · `'robe'` (bell to the floor) · `'sit'` (seated bell) |
| `bodyW` 184 | body width |
| `cloth`, `clothDark` | body colour and its shade (default: cloth × .62) |
| `trim`, `sash`, `apron`, `buttons`, `pocket`, `pattern:'stripes'`, `collar:false` | details |
| `tie`, `tieLoose`, `shirt` | necktie; `shirt` shows a white V around it |
| `hat` | `'sarik'`, `'sarik-big'` (turban), `'kulah'` (felt cap, `hatColor`), `'cook'` (toque), or any `HATS[kind]` the story adds; `hatBack` draws it behind the head; `hatShade` |
| `beard` (colour), `beardLen` .8, `mustache` (true or colour), `hair` (patch under a hat), `shade` (head shade) | |
| `over(g, w, h, p, lit)` | the story draws something over the face (glasses, a hood brim) |

**Per frame:** `toon.place(x, y, z, cam, tint=[1,1,1], scale=1, pitch=0)`, then `toon.castFrom(lightPos)` or
`castFrom(dir, true)`, then `toon.draw(p)`. `draw` redraws only when `p` changes, so keep `p` stable during holds.

**p** (all optional):

- `expr`: `neutral`, `smile`, `smug`, `focused`, `angry`, `proud`, `surprised`, `worried`, `laugh`, `grin`.
- `mouth: flap(env, t)`, used only while that character speaks.
- `blink: blinkAt(t, seed, [expression change times])`.
- `look`, `lookY` (-1..1): turn the face. `gazeX`, `gazeY`: pupils only. `lid` (+closes), `brow` (+raises).
- `armL`, `armR: [upperAngle°, elbowBend°]`: the default is `[12, 8]`. The angle counts from straight down (0) to straight up (180), + is away from the body; the bend adds to it at the elbow. Upper arm 120 units, forearm 112.
- `propL`, `propR`: `brush`, `trowel`, `lantern`, `scroll`, `pen`, `phone`, `spoon`, or any `PROPS[name]` the story adds.
- `noArmL`, `noArmR`: leave the arm out (`Arm3D` draws it).
- `lean`° (whole figure, from the soles), `tilt`° (head), `bob` (design units), `flip`.
- `legsUp: ±1`: feet up on a desk at that side.
- `sweat`, `soot`, `laughMarks` (0..1).
- `lit: -1|1` (the side the key light is on), `shade: '#hex'` (cool at night), `rim: { color, a<.5, w=.42 }`.

**Other members:**

- `toon.hand(side, dx, dy)` and `toon.shoulder(side)` return world Vector3s (side -1 is L, 1 is R). Call them after `draw`.
- `toon.toWorld(dx, y)`: design space to world. Soles are at y = 1000, the head centre is at about y = 200.
- `toon.hide()`, `toon.show()`, `toon.mesh` (`userData.touch = [obj]` for the clash check), `toon.px` (m per design unit).
- Body sizes in design units (soles at y = 1000): the body runs from y = 306 down to 648 (`coat`, legs below), 965
  (`robe`) or 820 (`sit`). Its width is `bodyW` (184); a `sit` bell is 1.85 × that wide, a robe 1.3 ×. Use these to
  place a seat or a desk top against a card without reading toon.js.

**Extending (in the story, never by editing the engine):**

- `HATS.helmet = (g, w, h, look, lit) => { … }`: g is at the head centre, w and h are the head size.
- `PROPS.cup = (g, x, y, s, p) => { … }`: x, y are the hand, s is the side.
- Draw with `shadedFill(g, pathFn, {cx,cy,w,h}, base, dark, { lit, blur, push, lift })` and `shadeHex(hex, k)`. The outline is `PLUM`, the width `OUT`.

**Other exports:**

- `new Arm3D(scene, toon)`, then `arm.set(side, worldPoint, { sag=.06, tint })` each frame and `arm.hide()`.
- `flap(env, t, fps)`, `blinkAt(t, seed, swaps, fps)`.
- `PLUM` `#2a1a2c`, `LOOKS`.

## Camera — `engine/src/camera.js`

- `new CamPath(keys, { fps=30, creep=.25, drift=.12 })`.
- A key is `{ t, pos:[x,y,z], look:[x,y,z], fov, move:'glide'|'whip'|'cut', dur=1, creep, roll° }`. `move` and `dur` describe how the camera ARRIVES at this key: the move runs from `t − dur` to `t`.
- Holds creep in (fov × (1−creep%) per frame) and drift sideways.
- A whip between points more than 30 m apart becomes a whip PAN.
- `cp.kick(t, amp)` adds an impact shake. `cp.apply(cam, t)` goes in `frame()`, and `cp.at(t)` returns `{pos, look, fov, roll, moving}`.
- `smoother(x)` is a quintic ease.

## The look returned by `frame()` — `engine/src/post.js`

| key | default | effect |
|---|---|---|
| `focus` | 5 | focus distance (m) |
| `coc` | 0 | max lens blur (px at 1080); 6–14 for depth |
| `range` | 6 | in-focus depth range |
| `bloom` | .9 | glow strength (only colours above 1 bloom) |
| `bloomAt` | 1.0 | bloom threshold |
| `sat` | 1.12 | saturation |
| `contrast` | 1.06 | |
| `lift` | [.055,.045,.09] | darkest tone (navy or violet, never black) |
| `tint` | [1,1,1] | grade per set |
| `vignette` | .22 | |
| `flash` | 0 | white flash 0..1 (impact) |
| `blur` | — | motion-blur sub-frames, `16` on whip frames (main.js) |
| `captions` | — | `false` hides captions on this frame |

The world ink is `#0b0a0c`: 3.4 px near and 2.2 px far, drawn on layer 0 only. Layer 1 (cards, fx, Arm3D) gets no ink.

## Light, glow, smoke, air — `engine/src/fx.js`

- `glow(scene, [x,y,z], color='#ffc070', size=.6, strength=.9)`: an additive sprite for a lamp's halo.
- `beam(scene, from, to, { r0=.4, r1=1.6, color='#bcd0ff', strength=.25 })`: a soft cone; `from` is the source.
- `shaft(scene, from, to, width=1.2, color, strength=.18)`: a flat light shaft from a window.
- `new Smoke(scene, { color='#3b3442', maxPoints=6000, additive=false, near=0 })`:
  - `smoke.wisps.push({ path:(u,t,i)=>[x,y,z], n=40, size=.25, alpha=.35, speed=.22, seed, on:t=>bool, fade:t=>0..1 })`;
  - call `smoke.update(t)` every frame;
  - `additive:true` gives dust or sparks in a beam.
- `ribbon(scene, points, { radius=.06, color })`: wind streaks; drive `m.material.uniforms.uT` and `.uOn`.
- `addBlend(material)`: additive that never darkens.

## Paint and textures — `engine/src/paint.js`

- `D('#hex', a)`: the canvas colour that DISPLAYS as that hex (the frame has no sRGB encode). Use it for every painted colour.
- `rng(seed)`, `shade(hex, k)`, `flat(color, opts)` (Lambert), `painted(map, opts)`.
- Textures (CanvasTexture); each takes `rep:[u,v]` (repeat):
  - `stoneTex({ base, seam, bw=128, bh=64, seed })`, `woodTex({ base, seam, plank=64, vertical })`, `carpetTex({ base, band, rows })`
  - `wallTex({ base, frame, glass, cols=3, night, rows, ashlar })`, `tileTex({ a, b, ink })`
  - `ciniTex({ kind:'lale'|'yildiz', ground, a, b, c, ink })`, `frizTex({ ground, a, b, c, gold, ink })` (a band for a tall wall)
  - `domeTex({ windows=28, glass })`, `roundelTex({ ground, gold })`, `sootTex({ base, scraped })`

## Walls, windows, views — `engine/src/vista.js`

- `holedWall(w, h, [x0,y0,x1,y1], mat)`: a wall with one opening (ShapeGeometry, casts shadows). Texture `rep = [1/tileW, 1/tileH]`.
- `vistaMat(nightCityTex() | dayGardenTex(), { yaw, az=π/2, el=[-.2,.6], gain=1 })` on a plane behind the opening, with `yaw = atan2(dx, dz)` from the camera's hold position.

## Props — `engine/src/props.js`

- `kandil({ chain=.2, s=1, light=5, range=7, decay=1.6, halo=0 })`: a hanging oil lamp. Its origin is the ring; it has `.flameAt()` and its own `PointLight`.
- `voussoirArch({ span=8, rise=3, thick=.7, depth=1, n=17, colors, bevel=.035 })`, `spandrel({ width, height, span, rise, thick, mat })`.
- Anything else (desks, chairs, doors, beds) is built in the story from boxes and cylinders, one `THREE.Group` per piece with `userData.solid = 'name'`.

## Captions — `engine/src/captions.js` (main.js draws them)

`groupWords(words)` gives one word per caption. `drawCaption(g, groups, t, W, H, { size=74, y=.70 })`. Faces stay at
35–60 % height; captions sit at 70 %.

## What `clash.mjs` counts — `engine/src/clash.js`

- **Cards:** rows and columns of each character's opaque pixels (read at 48 px across) are traced through the scene.
  Every solid surface they cross is a clash: a desk top or side, a wall, a door casing or leaf. Floors (horizontal
  hits below .08 m) are skipped, and so is whatever `toon.mesh.userData.touch = [chairGroup, …]` lists for that frame.
- **Furniture:** pieces tagged `userData.solid = 'name'` (a Group or one Mesh) must not overlap each other; pieces
  meant to touch list each other in `userData.touch`.
- Only what is on screen counts: nothing behind the camera, outside the frame or hidden behind another solid thing.
- It steps every 0.1 s. A hidden object (`visible = false` on it or a parent) is ignored.

## Commands (run in `engine/`; Video Studio: `ys/engine/`)

| command | output |
|---|---|
| `node clash.mjs <story> [--step=0.1 --from --to --out]` | `out/clash.json`; one line per clash; `CLASH: N` |
| `node render.mjs <story> --stills=1,5.5,12 --scale=0.5` | `out/stills.jpg` contact sheet |
| `node render.mjs <story> --scale=0.5 [--from=s --to=s]` | draft or part |
| `node render.mjs <story> --cues` | `audio/cues.json` only |
| `node render.mjs <story>` | final `out/<name>.mp4` (crf 16, with `audio/mix.wav`) |
| `node faces.mjs <story> [--zoom]` | every LOOK and expression on one sheet |
| `python audio/mix.py stories/<story>` | `audio/mix.wav` (+ stems) from `voice/voice.wav` + cues |
| `python tools/kelime_saat.py voice.wav script.txt words.json <lang>` | word times |
| `python tools/bosluk_kes.py raw.wav raw_words.json voice.wav <tempo>` | pauses capped + atempo |
| `python tools/zarf.py voice.wav env.json` | mouth envelope |

CUES types for `mix.py`: `whoosh`, `rise`, `lock`, `shutters`, `wind`, `cut`, `simmer`, `boom`, `scrape`, `stir`, `pen`,
`shimmer`, `lamps`, `coin`, `thud`, `hiss` (uses `dur`), `boot`, `tear`, `lids` (uses `dur`), `sting` (orchestral hit).
Each cue is `{ t, type, dur }`, pinned to words. A new sound is one more `elif ty == '…'` in mix.py in the same
synthesis style (`noise`, `band`, `env_ad`, `pluck`, `drum`, `put(sfx, t0, x, gain)`).

The score (Hicaz on D, 100 bpm, synthesised oud plucks, frame drum and drones) has four sections, set by cues:
the first `cut` ends section 1 (default 60 % of the video), the second `whoosh` starts section 3 (the drop: drums only,
a low drone) and the third `whoosh` starts section 4 (quieter, ends on a resolving chord at DUR − 1.4 s).
