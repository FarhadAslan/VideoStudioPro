# The rich look: relief, light on one place, sparkle

An addition to the original skill. Everything here is off until a scene asks for it. A complete film that uses all of it: `films/kosmik_tualet_v3.cpp` (its words are in `films/captions.inc`; keep the two together).

## Final finish (`w->look`)

| Field | Does | Used in the film |
|---|---|---|
| `hdr` | finer detail, deeper blacks, richer colour, glow; 0 = off | 0.62, in space 0.4 |
| `mirror`, `mirrorY` | floor that reflects, and its height | 0.22 cabin, 0.34 tiles, 0.10 near many pipes |
| `stars` above 1.5 | several star layers and a nebula; shiny things then reflect dark space, not a town | 2 |
| `figDim` | brightness of the figures outside the spotlight, 1 = unchanged | 0.42 to 1 |

Helpful with it: `bloom` 0.32, `bloomAt` 1.5, `sat` 1.12, `ink` 0.72.

## Surfaces with relief

`surf("#84858c", {.pattern = Pat::Plate, .w = 0.75, .h = 0.6, .rough = 0.45, .local = true})`

| Pattern | Looks like | `.w` / `.h` |
|---|---|---|
| `Plate` | wall panels in a straight grid, dark seam, lit edge, rivets in the corners | size of a panel |
| `Hull` | the same, wrapped round an upright cylinder | `.w` is an angle: `PI / 6` = 12 panels round |
| `Quilt` | padded wall of small pyramids | 0.17 |
| `Studs` | rubber floor with raised dots | 0.062 |
| `Ribs` | ribbed suitcase, corrugated wall | 0.09 |
| `Flecks` | carpet with small light squares | 0.026 |
| `Brushed` | brushed metal | not needed |
| `Foil` | crumpled foil | not needed |

`rough` below 0.4 gives full gloss, 0.4 to 0.7 a soft one, 0.7 and above none. Relief needs light from the side: straight from the front it disappears.

## Light that falls on one place

```cpp
w->lamps.insert(w->lamps.begin(), Lamp{.at = {-0.9, 2.92, 0.9}, .col = hex("#fff0d6"), .k = 9, .dist = 9,
                                       .aim = {-0.9, 0, 0.45}, .cone = 24, .edge = 0.45, .beam = 0.035});
```

- `cone` is half the opening angle in degrees; 0 is an ordinary lamp that shines everywhere. `edge` is the soft share of the rim.
- Only the first lamp with a cone throws shadows and shows its beam in the air. At most 8 lamps in a shot.
- `beam` 0.004 is barely there, 0.035 is a stage light.
- The place only stands out when the rest steps back: lower `look.sun.k` to 0.3 to 0.6 and `look.amb.k` a little.
- If a roof keeps the sun out of a room, set `cast = false` on the roof.

## Sparkle

Put it where light would really catch: rivets, metal rims, ceramic, foil, ice. Gloss comes from a low `rough` plus a lamp close by; `Star` adds a flash. Two or three flashes at a time are enough.

## Colours that worked

White is about 200, not 255; black tiles are dark grey (about 50, 51, 58), so the relief stays visible. Red: `#c8061c`, because brighter reds turn orange.
