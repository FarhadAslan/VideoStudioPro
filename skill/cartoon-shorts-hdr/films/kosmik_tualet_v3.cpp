// Kosmik tualet: one forbidden flush, hundreds of false stars, and a ship that loses its way home.
// Every shot has its own clock, starting at 0. The lengths follow the caption times in captions.inc.
#include "kit.h"
#include <thread>
using namespace rk;

namespace {
using W = std::shared_ptr<World>;
using Fn = std::function<double(double)>;
double track(const std::vector<std::pair<double, double>>& k, double t) {
  if (t <= k.front().first) return k.front().second;
  for (size_t i = 1; i < k.size(); i++) if (t < k[i].first) return lerp(k[i - 1].second, k[i].second, smoothstep(k[i - 1].first, k[i].first, t));
  return k.back().second;
}
const char *const FAT = "ArchivoBlack-Regular", *const TALL = "Anton-Regular", *const COND = "BarlowCondensed-ExtraBold";
Mat paint(const std::string& c, double emit = 0, double rough = 0.6) { return surf(c, {.pattern = Pat::None, .rough = rough, .emit = emit, .local = true}); }

/** A turned body whose outline is written from the top down. */
Geo turned(std::vector<vec2> p, int n) { std::reverse(p.begin(), p.end()); return latheGeo(p, n); }

// ================================================================== outside: the ship, the Earth, the ice
/** The finish every shot shares: deep black, local contrast, a halo round everything that shines. */
void finish(World& w, double bloom = 0.32) { Look& L = w.look; L.hdr = 0.62; L.bloom = bloom; L.bloomAt = 1.5; L.lift = 0; L.vig = 0.2; L.sat = 1.12; L.grey = 0; L.ink = 0.72; }
W space(vec3 sun = {0.55, 0.45, 0.7}) {
  auto w = std::make_shared<World>("night"); w->sun(sun); breathe(*w, {.place = "space"}); Look& L = w->look;
  L.sky = {"#010108", "#020214", "#030420"}; L.stars = 2; L.moon = 0; L.clouds = 0; L.haze = 0; L.mist = 0; L.veil = 0; L.fogNear = 2000; L.fogFar = 9000; L.sun = {"#fff1dc", 2.35}; L.amb = {"#5570d8", 0.16}; L.side = {"#4058b8", 0.13}; L.bounce = {"#3f86f0", 0.42}; L.expo = 1;
  w->nearShadow = {{0, 0, 0}, 16}; finish(*w, 0.4); return w;
}
Mat gloss(const std::string& c, double rough = 0.3, double emit = 0) { return surf(c, {.pattern = Pat::None, .rough = rough, .emit = emit, .local = true}); }
Mat neon(const std::string& c, double k = 3) { return surf(c, {.pattern = Pat::None, .emit = k, .local = true}); }
/** Screwed-on metal panels. */
Mat panel(const std::string& c, double w, double h, double rough = 0.42, const char* seam = "#05070d") { return surf(c, {.pattern = Pat::Plate, .w = w, .h = h, .rough = rough, .ink = 0.9, .inkCol = seam, .joint = 0.005, .local = true}); }
/** The same plates wrapped round the hull. */
Mat hull(const std::string& c, double w, double h, double rough = 0.42, const char* seam = "#05070d") { return surf(c, {.pattern = Pat::Hull, .w = w, .h = h, .rough = rough, .ink = 0.9, .inkCol = seam, .joint = 0.007, .local = true}); }
Mat brushed(const std::string& c, double rough = 0.34) { return surf(c, {.pattern = Pat::Brushed, .rough = rough, .metal = 0.25, .local = true}); }
Mat foil() { return surf("#d9921a", {.pattern = Pat::Foil, .rough = 0.42, .metal = 0.15, .local = true}); }

/** Window with the navigator behind it, painted. */
Tex porthole(const char* who, const char* face, vec2 gaze) {
  return tex(360, 360, [=](Canvas& c) { c.clear(); c.fillStyle("#ffd98a"); c.beginPath(); c.arc(180, 180, 172, 0, 2 * PI); c.fill(); clipped(c, [&] {}); drawPerson(c, who, Key{.t = 0, .dur = 0, .face = face, .pose = "relaxed", .gaze = gaze}, 180, 300, 1.12, true, FaceLight{}); });
}
struct Ship { N node; vec3 nozzle{1.42, -1.35, 0}; };
/** The ship stands upright: nose +y, the toilet's hose looks out to +x. About 8.5 m tall. */
Ship ship(const char* face = "content", vec2 gaze = {0, 0}) {
  Ship s; s.node = group(); s.node->dynamic = true; Mat white = hull("#b4bac6", PI / 6, 0.62, 0.45, "#2b3246"), graph = hull("#2c3547", PI / 7, 0.49, 0.36), dark = gloss("#171c2a", 0.35), red = gloss("#ff5a1f", 0.35, 0.18), gold = gloss("#f0a51e", 0.3), steel = brushed("#9aa3b6"), glow = neon("#ffa53a", 2.6), cell = surf("#14358f", {.pattern = Pat::Paving, .w = 0.23, .h = 0.23, .rough = 0.22, .ink = 0.9, .inkCol = "#9fb6ff", .local = true, .env = 0.12});
  N b = group();
  b->add(mesh(turned({{0.0, 4.3}, {0.22, 4.15}, {0.55, 3.55}, {0.86, 2.75}, {1.0, 2.1}, {1.0, -2.6}, {0.86, -2.9}, {0.0, -2.9}}, 56), white)); b->add(mesh(turned({{0.0, 4.33}, {0.24, 4.17}, {0.57, 3.57}, {0.60, 3.5}, {0.0, 3.5}}, 48), red));
  b->add(mesh(cylinderGeo(1.012, 1.012, 1.95, 56, true), graph, {0, -1.72, 0})); b->add(mesh(cylinderGeo(1.02, 1.02, 0.17, 56, true), red, {0, -0.70, 0})); b->add(mesh(cylinderGeo(1.02, 1.02, 0.05, 56, true), red, {0, -2.28, 0})); b->add(mesh(cylinderGeo(1.016, 1.016, 0.26, 56, true), foil(), {0, -2.47, 0})); b->add(mesh(cylinderGeo(1.012, 1.012, 0.16, 56, true), graph, {0, 2.22, 0})); b->add(mesh(cylinderGeo(1.02, 1.02, 0.045, 56, true), gold, {0, 2.32, 0}));
  for (double y : {2.1, 0.62, -0.58, -2.62}) { Geo r = torusGeo(1.0, 0.02, 8, 56); r->rotateX(PI / 2).translate(0, y, 0); b->add(mesh(r, dark)); }
  { static Geo g = sphereGeo(0.018, 8, 6); for (double y : {2.03, 0.70, 0.54, -0.52, -0.84, -2.18}) for (int i = 0; i < 40; i++) { double a = i * PI / 20; b->add(mesh(g, y > -0.7 ? steel : gold, {1.004 * std::cos(a), y, 1.004 * std::sin(a)})); } }
  b->add(mesh(turned({{0.42, -2.9}, {0.48, -3.05}, {0.62, -3.45}, {0.84, -3.95}, {0.80, -3.95}, {0.55, -3.4}, {0.3, -3.0}}, 40), steel)); for (double q : {0.2, 0.5, 0.8}) { Geo r = torusGeo(lerp(0.49, 0.80, q), 0.022, 8, 40); r->rotateX(PI / 2).translate(0, lerp(-3.05, -3.85, q), 0); b->add(mesh(r, dark)); }
  for (int k : {-1, 1}) { b->add(bar({k * 0.95, 1.2, -0.1}, {k * 1.75, 1.2, -0.1}, 0.07, steel, true)); b->add(box({2.3, 1.15, 0.05}, {k * 2.85, 1.2, -0.1}, cell)); b->add(box({2.42, 1.27, 0.03}, {k * 2.85, 1.2, -0.12}, steel)); b->add(mesh(sphereGeo(0.06, 12, 8), neon(k < 0 ? "#ff2a1a" : "#2aff6a", 4), {k * 4.05, 1.2, -0.06})); }
  for (double a : {-0.62, 0.0, 0.62}) { N w = group(); Geo r = torusGeo(0.17, 0.045, 10, 32); w->add(mesh(r, steel, {0, 0, 0.99})); static Tex pane = tex(128, 128, [](Canvas& c) { auto g = c.createRadialGradient(64, 78, 6, 64, 64, 66); g.addColorStop(0, "#fff1c4"); g.addColorStop(0.55, "#ffc257"); g.addColorStop(1, "#b8620c"); c.fillStyle(g); c.fillRect(0, 0, 128, 128); }); static Mat warm = surf("#9a7a50", {.pattern = Pat::None, .emit = 0.75, .emitCol = "#ffb860", .map = pane, .local = true}); (void)glow; w->add(mesh(planeGeo(0.29, 0.29), warm, {0, 0, 1.006})); w->pos = {0, -0.18, 0}; w->rot = quat::axis({0, 1, 0}, a); b->add(w); }
  for (int k : {-1, 1}) b->add(bar({k * 0.78, 0.75, 0.70}, {k * 0.78, 1.95, 0.70}, 0.035, gold, true));   // hand rails
  { Geo r = torusGeo(0.56, 0.085, 14, 48); r->translate(0, 1.32, 1.05); b->add(mesh(r, steel)); Geo back = cylinderGeo(0.56, 0.56, 0.2, 40); back->rotateX(PI / 2).translate(0, 1.32, 0.95); b->add(mesh(back, dark)); static Geo g = sphereGeo(0.028, 8, 6); for (int i = 0; i < 12; i++) { double a = i * PI / 6; b->add(mesh(g, gold, {0.56 * std::cos(a), 1.32 + 0.56 * std::sin(a), 1.13})); } }
  static Tex name = tex(620, 170, [](Canvas& c) { c.clear(); c.fillStyle("#ffffff"); c.textAlign("center"); c.font(TALL, 150); c.letterSpacing(10); c.fillText("HOPE 7", 315, 144); });
  { Mat m = surf("#f4f8ff", {.pattern = Pat::None, .emit = 2.0, .map = name, .alphaTest = 0.35, .local = true}); Geo g = gridGeo(24, 1, [](double u, double v) { double a = (u - 0.5) * 1.18; return vec3{1.026 * std::sin(a), -1.72 + 0.34 * v, 1.026 * std::cos(a)}; }); b->add(mesh(g, m)); }
  // the outlet: a warning plate with the hose end in it
  b->add(mesh([] { Geo g = boxGeo(0.06, 0.66, 0.66); g->translate(1.0, -1.35, 0); return g; }(), gold)); b->add(mesh([] { Geo g = cylinderGeo(0.20, 0.25, 0.24, 28); g->rotateZ(-PI / 2).translate(1.08, -1.35, 0); return g; }(), steel)); b->add(mesh([] { Geo g = cylinderGeo(0.13, 0.10, 0.30, 24, true); g->rotateZ(-PI / 2).translate(1.28, -1.35, 0); return g; }(), surf("#ff6a1e", {.pattern = Pat::None, .rough = 0.35, .side = Side::Double, .local = true})));
  s.node->add(bake(b)); s.node->add(decal(porthole("ivy", face, gaze), 1.06, 1.06, {0, 1.32, 1.07}, {.emit = 0.25, .local = true})); return s;
}
/** The Earth is far away: nothing near the lens may throw a shadow on it. */
void noShadow(N n) { n->cast = false; for (auto& k : n->kids) noShadow(k); }
double noise3(vec3 p) { auto h = [](int x, int y, int z) { unsigned n = (unsigned)x * 374761393u + (unsigned)y * 668265263u + (unsigned)z * 2147483647u; n = (n ^ (n >> 13)) * 1274126177u; return ((n ^ (n >> 16)) & 0xffffff) / 16777215.0; }; int x = (int)std::floor(p.x), y = (int)std::floor(p.y), z = (int)std::floor(p.z); double a = p.x - x, b = p.y - y, c = p.z - z; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c); auto X = [&](int j, int k) { return lerp(h(x, y + j, z + k), h(x + 1, y + j, z + k), a); }; return lerp(lerp(X(0, 0), X(1, 0), b), lerp(X(0, 1), X(1, 1), b), c); }
double cloudy(vec3 p, int n) { double s = 0, k = 0.5, t = 0; for (int i = 0; i < n; i++) { s += k * noise3(p); t += k; k *= 0.52; p = p * 2.07 + vec3{3.1, 1.7, 5.3}; } return s / t; }
/** The Earth, worked out point by point: deep and shallow sea, green and dry land, ice, and clouds drawn out by the wind. */
N earth(double r, const char* tint = "#c2c7d2") {
  static Tex t = tex(2560, 1280, [](Canvas& c) { auto mixc = [](color a, color b, double k) { return a + (b - a) * clamp(k); };
    const color deep{0.010, 0.13, 0.62}, shore{0.04, 0.34, 0.85}, green{0.06, 0.22, 0.07}, lush{0.13, 0.34, 0.09}, dry{0.62, 0.50, 0.26}, snow{0.95, 0.97, 1.0};
    auto row = [&](int y) { for (int x = 0; x < 2560; x++) { double th = PI * (y + 0.5) / 1280, ph = 2 * PI * x / 2560; vec3 v{std::sin(th) * std::cos(ph), std::cos(th), std::sin(th) * std::sin(ph)}; double land = cloudy(v * 1.9 + vec3{4.2, 1.1, 7.7}, 6), damp = cloudy(v * 3.1 + vec3{9, 2, 4}, 4), lat = std::fabs(v.y);
      color q = land < 0.525 ? mixc(deep, shore, smoothstep(0.44, 0.525, land)) : mixc(mixc(lush, green, smoothstep(0.45, 0.62, damp)), dry, smoothstep(0.52, 0.36, damp) * (1 - smoothstep(0.55, 0.75, lat))); q = mixc(q, snow, smoothstep(0.86, 0.92, lat + 0.10 * (damp - 0.5)));
      vec3 w = v * 2.4 + vec3{cloudy(v * 2.0, 3), cloudy(v * 2.0 + vec3{5, 5, 5}, 3) * 0.4, cloudy(v * 2.0 + vec3{8, 1, 3}, 3)} * 2.6; double cl = cloudy({w.x, w.y * 1.7, w.z}, 9); q = mixc(q, {0.97, 0.98, 1.0}, 0.95 * smoothstep(0.55, 0.69, cl));
      auto e = [](double k) { k = clamp(k); return (unsigned char)std::lround(255 * (k <= 0.0031308 ? 12.92 * k : 1.055 * std::pow(k, 1 / 2.4) - 0.055)); }; auto* d = c.px.data() + 4 * (size_t)(y * 2560 + x); d[0] = e(q.r); d[1] = e(q.g); d[2] = e(q.b); d[3] = 255; } }; std::vector<std::thread> pool; for (int k = 0; k < 8; k++) pool.emplace_back([&, k] { for (int y = k; y < 1280; y += 8) row(y); }); for (auto& q : pool) q.join(); }, true);
  N g = group(); g->add(mesh(sphereGeo(r, 96, 64), surf(tint, {.pattern = Pat::None, .emit = 0.05, .map = t, .sheen = "#3f9dff", .local = true}))); for (auto [k, a] : {std::pair{1.012, 0.35}, {1.035, 0.16}}) { Mat air = surf("#3f9bff", {.pattern = Pat::None, .side = Side::Back, .local = true, .opacity = a, .blend = Blend::Add, .depthWrite = false, .unlit = true}); N n = mesh(sphereGeo(r * k, 64, 40), air); n->cast = false; g->add(n); } g->dynamic = true; return g;
}
/** One ice crystal, size 1: a six-sided needle with two points. */
Geo crystalGeo() { static Geo g = [] { Geo a = cylinderGeo(0.32, 0.32, 0.9, 6), b = coneGeo(0.32, 0.45, 6), c = coneGeo(0.32, 0.45, 6); b->translate(0, 0.675, 0); c->rotateX(PI).translate(0, -0.675, 0); a->add(*b).add(*c); a->computeNormals(0); return a; }(); return g; }
Mat iceMat(bool big = false) { return surf("#cfe6fa", {.pattern = Pat::None, .rough = 0.18, .emit = big ? 0.10 : 1.1, .emitCol = "#cfe8ff", .local = true, .env = 0.3}); }
/** Moves many copies: f(i, t) gives place, size and turn. */
struct Bit { vec3 p; double s = 0; quat q; };
N swarm(World& w, Geo g, Mat m, int n, std::function<Bit(int, double)> f) {
  N k = many(g, m, std::vector<Put>(n), false); k->dynamic = true; w.add(k);
  w.tick([=](double t, World&) { for (int i = 0; i < n; i++) { Bit b = f(i, t); k->inst[i] = mat4::compose(b.p, b.q, vec3{1, 1, 1} * std::max(b.s, 1e-4)); } k->instDirty = true; }); return k;
}
double hash(int i, int k) { double v = std::sin(i * 127.1 + k * 311.7) * 43758.5453; return v - std::floor(v); }
quat spin(int i, double t) { return quat::axis(normalize(vec3{hash(i, 1) - 0.5, hash(i, 2) - 0.5, hash(i, 3) + 0.1}), 6 * hash(i, 4) + t * (0.6 + 2.2 * hash(i, 5))); }
/** Glitter: mostly small, now and then a flash. */
double twinkle(int i, double t) { double a = std::sin(t * (1.6 + 2.4 * hash(i, 6)) + 6.28 * hash(i, 7)); return 0.55 + 0.25 * a + 1.1 * std::pow(std::max(0., a), 14); }
/** Spray out of the hose from second t0 on for d seconds: blue drops that freeze to crystals. from(t) = the nozzle at a time. */
void spray(World& w, std::function<vec3(double)> from, double t0, double d, int n = 420, double speed = 5.5, double size = 0.05, double spread = 0.28) {
  auto at = [=](int i, double t, double& age) { double born = t0 + d * (i + 0.5) / n; age = t - born; double v = speed * (0.55 + 0.6 * hash(i, 8)), run = v * (1 - std::exp(-1.3 * std::max(0., age))) / 1.3; double a = 2 * PI * hash(i, 9), r = spread * std::sqrt(hash(i, 10)); return from(born) + vec3{run, run * r * std::cos(a), run * r * std::sin(a)}; };
  swarm(w, sphereGeo(1, 8, 6), surf("#8fd0ff", {.pattern = Pat::None, .rough = 0.3, .emit = 0.35, .local = true}), n, [=](int i, double t) { double g; vec3 p = at(i, t, g); return Bit{p, g < 0 ? 0 : size * (0.9 + 0.7 * hash(i, 11)) * (1 - smoothstep(0.18, 0.42, g))}; });
  swarm(w, crystalGeo(), iceMat(), n, [=](int i, double t) { double g; vec3 p = at(i, t, g); return Bit{p, g < 0 ? 0 : size * 1.25 * smoothstep(0.2, 0.45, g) * twinkle(i, t), spin(i, t)}; });
}
/** A cloud of glitter that hangs round a place and drifts a little. */
void glitter(World& w, vec3 mid, vec3 half, int n, double size = 0.05) { swarm(w, crystalGeo(), iceMat(), n, [=](int i, double t) { return Bit{mid + vec3{half.x * (2 * hash(i, 12) - 1), half.y * (2 * hash(i, 13) - 1), half.z * (2 * hash(i, 14) - 1)} + vec3{0.12 * t * (hash(i, 15) - 0.3), 0.10 * std::sin(t * 0.5 + i), 0}, size * (0.6 + 0.9 * hash(i, 16)) * twinkle(i, t), spin(i, t * 0.5)}; }); }
/** A few big flashes among the glitter. */
void flashes(World& w, std::vector<vec3> at, double size = 0.8) { int i = 0; for (vec3 p : at) { auto s = std::make_shared<Star>(4, false, "#f2fbff"); w.add(s->node); int k = i++; w.lateTick([=](double t, World& q) { double a = std::sin(t * 3.1 + k * 1.9); s->show(std::pow(std::max(0., a), 5), p, size, q, 0.2); }); } }
/** How far the ship has been pushed by kicks at these seconds. */
double pushed(double t, std::initializer_list<double> at, double far) { double s = 0; for (double a : at) if (t > a) s += far * (1 - std::exp(-2.2 * (t - a))) + 0.10 * far * (t - a); return s; }

// ================================================================== inside
/** The main cabin: window on the right, big screen on the left. Open to the camera (+z). */
constexpr double BACK = -1.8;
void buttons(N s, vec3 a, int nx, int ny, double d, unsigned seed) { rng r(seed); const char* col[] = {"#ff5a3c", "#ffc83c", "#5dff9a", "#59b8ff", "#e9ebf0"}; for (int i = 0; i < nx; i++) for (int k = 0; k < ny; k++) { s->add(box({d * 0.55, d * 0.55, 0.03}, a + vec3{i * d, k * d, 0}, paint(col[(int)(r() * 5)], r() < 0.5 ? 0.8 : 0.1), {.r = 0.008})); } }

N cabinSet(bool night) {
  N s = group(); Mat wall1 = panel("#84858c", 0.75, 0.6, 0.45), pad = gloss("#59607a", 0.5), trim = gloss("#2b3145", 0.4), dark = gloss("#0d111c", 0.3), yellow = gloss("#ffb01c", 0.3), steel = brushed("#a9aeb9"), lit = night ? neon("#5f7ad0", 0.12) : neon("#f3f8ff", 3.2), cyan = neon("#43c8ff", 3.0), floor = surf("#a69e94", {.pattern = Pat::Studs, .w = 0.062, .rough = 0.5});
  s->add(wall(-3, 3, 0, 3.0, BACK, {{0.35, 1.0, 1.85, 2.15}}, 0.3, wall1)); s->add(box({6, 0.1, 5}, {0, -0.05, 0.6}, floor)); s->add(box({6, 0.1, 5}, {0, 3.05, 0.6}, panel("#5c6377", 0.9, 0.9, 0.8), {.cast = false})); for (int k : {-1, 1}) s->add(box({0.1, 3, 5}, {k * 2.75, 1.5, 0.6}, wall1, {.cast = false}));
  s->add(box({5.5, 0.82, 0.03}, {0, 0.56, BACK + 0.01}, surf("#a0968b", {.pattern = Pat::Quilt, .w = 0.17, .rough = 0.5, .ink = 0.8, .inkCol = "#1d1916"}))); s->add(box({6, 0.05, 0.06}, {0, 0.98, BACK + 0.03}, gloss("#17b3a6", 0.35, 0.2)));
  for (double y : {0.96, 2.19}) s->add(box({1.78, 0.15, 0.2}, {1.1, y, BACK + 0.05}, steel, {.r = 0.06})); for (double x : {0.28, 1.92}) s->add(box({0.15, 1.36, 0.2}, {x, 1.575, BACK + 0.05}, steel, {.r = 0.06}));
  for (double x : {0.28, 1.92}) for (double y : {0.96, 1.575, 2.19}) { Geo b = cylinderGeo(0.024, 0.024, 0.03, 6); b->rotateX(PI / 2); s->add(mesh(b, dark, {x, y, BACK + 0.16})); }
  for (double x : {-1.6, 0.2, 2.0}) { s->add(box({0.98, 0.07, 0.30}, {x, 2.99, -0.6}, dark, {.r = 0.02})); s->add(box({0.88, 0.05, 0.20}, {x, 2.96, -0.6}, lit, {.r = 0.02})); } s->add(box({6, 0.12, 0.10}, {0, 0.06, BACK + 0.06}, trim)); s->add(box({6, 0.2, 0.2}, {0, 2.9, BACK + 0.1}, trim)); s->add(box({6, 0.028, 0.03}, {0, 2.79, BACK + 0.20}, cyan));
  s->add(box({1.74, 1.18, 0.1}, {-0.95, 1.72, BACK + 0.05}, dark, {.r = 0.04})); s->add(slab({-1.85, 0.55, BACK}, {-0.05, 0.98, BACK + 0.34}, trim, {.r = 0.04})); buttons(s, {-1.68, 0.66, BACK + 0.35}, 13, 2, 0.125, 5);
  s->add(bar({-2.5, 2.5, BACK + 0.15}, {2.5, 2.5, BACK + 0.15}, 0.045, yellow, true)); for (double x : {-2.5, -0.95, 0.1, 2.5}) s->add(bar({x, 2.5, BACK}, {x, 2.5, BACK + 0.15}, 0.04, yellow)); for (double z : {-1.0, 0.2}) s->add(bar({2.62, 0.8, z}, {2.62, 2.2, z}, 0.045, yellow, true));
  int i = 0; for (auto [x, col] : {std::pair{0.62, "#1f4fd8"}, {1.55, "#ff8a12"}, {-2.3, "#d8261c"}}) { s->add(box({0.62, 0.34, 0.3}, {x, i == 2 ? 2.28 : 2.42, BACK + 0.34}, surf(col, {.pattern = Pat::Ribs, .w = 0.09, .rough = 0.36, .local = true}), {.r = 0.05})); for (int k : {-1, 1}) s->add(box({0.05, 0.36, 0.31}, {x + 0.17 * k, i == 2 ? 2.28 : 2.42, BACK + 0.345}, trim, {.r = 0.02})); i++; }
  s->add(decal(tex(260, 330, [](Canvas& c) { c.fillStyle("#f6f3ea"); c.fillRect(0, 0, 260, 330); c.fillStyle("#d8261c"); c.fillRect(0, 0, 260, 60); c.fillStyle("#39415a"); for (int k = 0; k < 7; k++) c.fillRect(24, 90 + k * 32, 120 + 90 * ((k * 5) % 3) / 2, 10); }), 0.2, 0.25, {2.2, 1.72, BACK + 0.01}, {.rot = {0, 0, 0.06}}));
  s->add(box({0.42, 0.62, 0.2}, {-2.22, 1.55, BACK + 0.1}, trim, {.r = 0.04})); s->add(box({0.3, 0.12, 0.02}, {-2.22, 1.72, BACK + 0.21}, neon("#4dff9a", 1.6)));
  for (int k = 0; k < 3; k++) s->add(mesh(tubeGeo(catmull({{-0.02, 0.75, BACK + 0.15}, {0.14, 0.52 - 0.06 * k, BACK + 0.12}, {0.6 + 0.1 * k, 0.40 - 0.07 * k, BACK + 0.07}, {2.6, 0.42 - 0.07 * k, BACK + 0.06}}, 10), 0.016, 8), gloss(k == 1 ? "#ff8a12" : "#11151f", 0.35)));
  return bake(s);
}
/** Hard white key light from the front above, little fill: crisp shadows on the wall, gloss on every edge. */
void airy(World& w, double mirror = 0.22) { Look& L = w.look; L.sky = {"#010206", "#02040b", "#040716"}; L.stars = 2; L.sun = {"#fff4e8", 1.85}; L.amb = {"#b8b4c0", 0.25}; L.side = {"#98a2c8", 0.20}; L.bounce = {"#c09a78", 0.24}; L.expo = 1; L.lamp = 1; L.face.cast = "#8f8ab8"; L.face.shade = "#a7a2dc"; L.face.amt = 0.95; L.face.body = 0.45; w.sun({0.36, 0.66, 0.72}); w.nearShadow = {{0, 1, -0.5}, 8}; finish(w); L.mirror = mirror; L.mirrorY = 0; }
W cabin(bool asleep = false) {
  static N rooms[2]; N& set = rooms[asleep]; if (!set) set = cabinSet(asleep); auto w = std::make_shared<World>("ship"); breathe(*w, {.place = "space"}); airy(*w); Look& L = w->look; w->add(set);
  if (asleep) { L.sun = {"#7f98f0", 0.85}; L.amb = {"#5a68b8", 0.40}; L.side = {"#4c589c", 0.32}; L.bounce = {"#30206a", 0.2}; L.expo = 0.8; L.face.key = "#a9b8f2"; L.face.shade = "#4c5ab4"; L.face.amt = 0.95; L.face.cast = "#5a66b8"; L.mirror = 0.3; w->sun({0.75, 0.62, 0.55}); w->lamps = {{{0.9, 2.5, -0.4}, hex("#4f74ff"), 1.0, 4}, {{-2.2, 1.7, -1.2}, hex("#4dff9a"), 0.18, 2}}; }
  else w->lamps = {{{-1.9, 2.55, -0.6}, hex("#dfeaff"), 0.9, 4.5}, {{0.2, 2.75, -0.7}, hex("#fff0d8"), 0.8, 4.5}, {{2.1, 2.5, -0.6}, hex("#ffb46a"), 0.9, 4}, {{-0.95, 1.7, -1.35}, hex("#ff6a50"), 0.12, 2}};
  if (asleep) { w->lamps.insert(w->lamps.begin(), Lamp{{2.9, 4.0, -5.4}, hex("#8fb4ff"), 60, 13, {-0.55, 0.55, 0.3}, 13, 0.3, 0.030}); L.sun.k = 0.22; L.figDim = 0.34; L.face = FaceLight{.cast = "#8f8ab8"}; }
  else { w->lamps[0].k = 0.5; w->lamps[1].k = 0.5; }
  return w;
}
/** One hard lamp from the ceiling on one place; the rest of the room steps back. key = what stays of the general light. */
void spot(World& w, vec3 at, vec3 aim, double k, double cone, double key, double fig = 1, double beam = 0.02, const char* col = "#fff0d6") { Look& L = w.look; L.sun.k *= key; L.amb.k *= lerp(1, key, 0.4); L.side.k *= lerp(1, key, 0.4); L.figDim = fig; w.lamps.insert(w.lamps.begin(), Lamp{at, hex(col), k, 9, aim, cone, 0.45, beam}); }
/** The picture on the cabin's screen. */
void screen(World& w, Tex t) { w.add(decal(t, 1.58, 1.02, {-0.95, 1.72, BACK + 0.105}, {.emit = 0.35})); }
Tex sheet(const std::function<void(Canvas&)>& f, const char* back = "#10182e") { return tex(790, 510, [=](Canvas& c) { c.fillStyle(back); c.fillRect(0, 0, 790, 510); c.textAlign("center"); f(c); }); }
Tex orderTex() { static Tex t = sheet([](Canvas& c) { c.fillStyle("#8fb4ff"); c.font(COND, 84); c.fillText("TONIGHT'S ORDER", 395, 110); c.fillStyle("#c8061c"); c.fillRect(40, 150, 710, 310); c.fillStyle("#fff6e8"); c.font(TALL, 148); c.fillText("NO", 395, 300); c.font(TALL, 124); c.fillText("FLUSHING", 395, 438); }); return t; }
Tex starsTex(bool lost) { static Tex T[2]; Tex& t = T[lost]; if (!t) t = sheet([=](Canvas& c) { c.fillStyle("#8fb4ff"); c.font(COND, 74); c.fillText(lost ? "GPS" : "STAR MAP", 395, 84); if (lost) { c.fillStyle("#ff5a3c"); c.font(TALL, 150); c.fillText("NO SIGNAL", 395, 330); c.font(COND, 62); c.fillStyle("#8fb4ff"); c.fillText("NEAREST SATELLITE: EARTH", 395, 440); return; }
    rng r(6); c.fillStyle("#eaf4ff"); for (int i = 0; i < 26; i++) { c.beginPath(); c.arc(40 + r() * 710, 120 + r() * 350, 3 + 5 * r(), 0, 2 * PI); c.fill(); } }); return t; }
/** Somebody who floats: hangs in a slowly rocking group. */
struct Floater { N g; std::shared_ptr<Actor> a; };
Floater floater(World& w, const char* who, vec3 at, double phase = 0, double base = 0, Fn lean = nullptr) {
  Floater f; f.g = group(); f.g->dynamic = true; f.a = w.keep(std::make_shared<Actor>(who, ActorOpt{.at = at, .base = base, .groundShadow = false, .cast = true})); f.g->add(f.a->node); w.add(f.g); N g = f.g;
  w.tick([=](double t, World&) { double r = 0.045 * std::sin(1.1 * t + phase) + (lean ? lean(t) : 0); quat q = quat::axis({0, 0, 1}, r); vec3 c = at + vec3{0, 0.9, 0}; g->rot = q; g->pos = c - q * c + vec3{0.03 * std::sin(0.9 * t + phase * 2), 0.055 * std::sin(1.4 * t + phase), 0}; }); return f;
}

/** The smallest room on board. The hose leaves the bowl and ends in the wall on the right. */
const vec3 KNOB{0.02, 1.32, -1.38};
Tex checker() { static Tex t = tex(1600, 1000, [](Canvas& c) { rng q(9); for (int i = 0; i < 16; i++) for (int k = 0; k < 10; k++) { bool w = (i + k) % 2; c.fillStyle(w ? "#dcdcdc" : "#53555f"); c.fillRect(i * 100, k * 100, 100, 100); if (q() < 0.4) { c.strokeStyle(w ? "rgba(120,126,150,.16)" : "rgba(150,160,190,.14)"); c.lineWidth(1.6); c.beginPath(); double x = i * 100 + 100 * q(), y = k * 100; c.moveTo(x, y); for (int j = 1; j <= 5; j++) c.lineTo(clamp(x + (q() - 0.5) * 70, i * 100, i * 100 + 100), y + j * 20); c.stroke(); } } c.strokeStyle("#1c1e26"); c.lineWidth(2.5); for (int i = 0; i <= 16; i++) { c.beginPath(); c.moveTo(i * 100, 0); c.lineTo(i * 100, 1000); c.stroke(); } for (int k = 0; k <= 10; k++) { c.beginPath(); c.moveTo(0, k * 100); c.lineTo(1600, k * 100); c.stroke(); } }); return t; }
N toiletSet() {
  N s = group(); Mat tile = panel("#676c7a", 0.56, 0.5, 0.40), white = gloss("#f4f5f7", 0.16), steel = brushed("#98a0b0"), dark = gloss("#0d111c", 0.3), yellow = gloss("#ffb01c", 0.28), hose = gloss("#aeb6c6", 0.3), ring = gloss("#4e586e", 0.3), wood = surf("#6e3d22", {.pattern = Pat::Planks, .w = 1.2, .h = 0.08, .rough = 0.4}), lit = neon("#f3f8ff", 3.4), cyan = neon("#43c8ff", 3);
  const std::array<double, 4> W0{-1.62, 1.36, -0.42, 2.36}; s->add(wall(-3.5, 3.5, 0, 3.0, -1.6, {W0}, 0.3, tile)); s->add(box({7, 0.1, 4}, {0, -0.052, 0}, dark)); s->add(plane(7, 4, surf("#ffffff", {.pattern = Pat::None, .rough = 0.3, .map = checker()}), {0, 0, 0}, {-PI / 2, 0, 0})); s->add(box({7, 0.1, 4}, {0, 2.95, 0}, panel("#2b3145", 0.8, 0.8), {.cast = false})); s->add(box({0.2, 3, 4}, {2.35, 1.5, 0}, tile, {.cast = false})); s->add(box({0.2, 3, 4}, {-2.6, 1.5, 0}, tile, {.cast = false})); s->add(box({1.5, 0.06, 0.32}, {0.2, 2.88, -0.8}, dark)); s->add(box({1.4, 0.05, 0.2}, {0.2, 2.85, -0.8}, lit)); s->add(box({7, 0.026, 0.03}, {0, 2.68, -1.58}, cyan));
  for (double y : {W0[1] - 0.03, W0[3] + 0.03}) s->add(box({W0[2] - W0[0] + 0.22, 0.14, 0.18}, {(W0[0] + W0[2]) / 2, y, -1.55}, steel, {.r = 0.05})); for (double x : {W0[0] - 0.03, W0[2] + 0.03}) s->add(box({0.14, W0[3] - W0[1], 0.18}, {x, (W0[1] + W0[3]) / 2, -1.55}, steel, {.r = 0.05}));
  s->add(box({7, 0.07, 0.24}, {0, 0.98, -1.5}, wood, {.r = 0.02})); s->add(box({7, 0.14, 0.05}, {0, 0.07, -1.58}, dark));
  s->add(mesh(latheGeo({{0.0, 0.0}, {0.30, 0.0}, {0.29, 0.05}, {0.24, 0.12}, {0.20, 0.26}, {0.24, 0.40}, {0.36, 0.55}, {0.41, 0.64}, {0.41, 0.69}, {0.33, 0.70}, {0.27, 0.62}, {0.12, 0.48}, {0.0, 0.45}}, 56), white, {0.75, 0, -0.85}));
  { Geo r = torusGeo(0.36, 0.05, 14, 56); r->rotateX(PI / 2); s->add(mesh(r, yellow, {0.75, 0.72, -0.85})); } s->add(box({0.62, 0.72, 0.26}, {0.75, 1.06, -1.34}, white, {.r = 0.07})); s->add(box({0.66, 0.07, 0.30}, {0.75, 1.44, -1.34}, white, {.r = 0.03})); s->add(box({0.12, 0.05, 0.05}, {0.58, 1.28, -1.2}, steel, {.r = 0.02}));
  for (int k : {-1, 1}) s->add(bar({0.75 + k * 0.5, 0.5, -1.3}, {0.75 + k * 0.5, 0.95, -0.75}, 0.05, yellow, true));   // hand rails: nobody sits still without them
  std::vector<vec3> p = catmull({{1.02, 0.35, -0.80}, {1.35, 0.26, -0.62}, {1.62, 0.52, -0.55}, {1.70, 0.98, -0.72}, {1.95, 1.22, -0.90}, {2.28, 1.22, -0.95}}, 14); s->add(mesh(tubeGeo(p, 0.085, 18), hose));
  for (size_t i = 1; i + 1 < p.size(); i += 2) { Geo r = torusGeo(0.09, 0.016, 8, 22); N n = mesh(r, ring, p[i]); vec3 d = normalize(p[i + 1] - p[i - 1]); vec3 a = cross({0, 0, 1}, d); double l = length(a); if (l > 1e-4) n->rot = quat::axis(a * (1 / l), std::acos(clamp(d.z, -1, 1))); s->add(n); }
  { Geo r = cylinderGeo(0.2, 0.2, 0.08, 32); r->rotateZ(PI / 2); s->add(mesh(r, steel, {2.22, 1.22, -0.95})); s->add(box({0.02, 0.62, 0.62}, {2.245, 1.22, -0.95}, yellow, {.r = 0.01})); }
  // an open hatch: gold foil behind the hose
  s->add(box({0.86, 0.74, 0.02}, {1.72, 0.50, -1.585}, foil())); for (double y : {0.12, 0.88}) s->add(box({0.98, 0.07, 0.07}, {1.72, y, -1.565}, steel, {.r = 0.02})); for (double x : {1.26, 2.18}) s->add(box({0.07, 0.82, 0.07}, {x, 0.50, -1.565}, steel, {.r = 0.02})); s->add(bar({1.3, 0.62, -1.54}, {2.15, 0.62, -1.54}, 0.035, neon("#8fdcff", 2.2), true));
  // paper, plant, towel
  { Geo r = cylinderGeo(0.075, 0.075, 0.13, 24); r->rotateZ(PI / 2); s->add(mesh(r, gloss("#f7f5ef", 0.6), {1.42, 1.32, -1.5})); s->add(box({0.13, 0.16, 0.008}, {1.42, 1.22, -1.43}, gloss("#f7f5ef", 0.6))); } s->add(mesh(cylinderGeo(0.07, 0.05, 0.12, 18), gloss("#f4f5f7", 0.3), {1.75, 1.075, -1.5})); for (int i = 0; i < 9; i++) { double a = i * 0.7; s->add(bar({1.75, 1.12, -1.5}, {1.75 + 0.11 * std::cos(a), 1.27 + 0.03 * (i % 3), -1.5 + 0.08 * std::sin(a)}, 0.028, gloss("#3fbf4a", 0.4))); } s->add(box({0.34, 0.5, 0.05}, {-1.9, 0.68, -1.38}, gloss("#ff8a12", 0.7), {.r = 0.02})); s->add(box({0.345, 0.06, 0.055}, {-1.9, 0.56, -1.38}, gloss("#fff3df", 0.7), {.r = 0.02}));
  s->add(box({0.44, 0.40, 0.12}, {0.02, 1.32, -1.54}, dark, {.r = 0.04})); s->add(box({0.48, 0.44, 0.08}, {0.02, 1.32, -1.56}, yellow, {.r = 0.04})); s->add(decal(tex(200, 80, [](Canvas& c) { c.fillStyle("#0d111c"); c.fillRect(0, 0, 200, 80); c.fillStyle("#fff6e8"); c.textAlign("center"); c.font(TALL, 62); c.fillText("FLUSH", 100, 64); }), 0.30, 0.12, {0.02, 1.445, -1.478}, {.emit = 0.7}));
  s->add(box({1.02, 0.42, 0.06}, {0.35, 2.2, -1.57}, dark, {.r = 0.02})); s->add(decal(tex(500, 200, [](Canvas& c) { c.fillStyle("#c8061c"); c.fillRect(0, 0, 500, 200); c.strokeStyle("#fff6e8"); c.lineWidth(8); c.strokeRect(12, 12, 476, 176); c.fillStyle("#ffffff"); c.textAlign("center"); c.font(TALL, 100); c.fillText("NO FLUSHING", 250, 136); }), 0.96, 0.37, {0.35, 2.2, -1.535}, {.emit = 0.45}));
  s->add(bar({-2.4, 2.56, -1.5}, {2.2, 2.56, -1.5}, 0.04, yellow, true)); return bake(s);
}
W toilet(bool dim) {
  static N set = toiletSet(); auto w = std::make_shared<World>("ship"); breathe(*w, {.place = "space"}); airy(*w, 0.34); w->add(set); w->look.sun.k = dim ? 1.25 : 1.6; w->lamps = {{{0.2, 2.6, -0.5}, hex("#ffe4c0"), dim ? 1.1 : 0.9, 4.5}, {{0.35, 2.1, -1.2}, hex("#ff3a20"), 0.22, 2}, {{-1.9, 2.4, 0.2}, hex("#5f8cff"), 0.7, 4}}; spot(*w, {0.35, 2.84, -0.45}, {0.15, 0.2, -0.95}, dim ? 9.5 : 8, 52, dim ? 0.46 : 0.62, dim ? 0.55 : 1, 0.0035); N e = earth(9, dim ? "#ffffff" : "#cfd8e6"); e->pos = {-6.5, -7.3, -17}; e->rot = euler(0.3, 1.9, 0); w->add(e); return w;
}
/** The red button; pressed at second t. */
void knob(World& w, double at) { N n = group(); Geo c = cylinderGeo(0.085, 0.095, 0.08, 24); c->rotateX(PI / 2); n->add(mesh(c, paint("#d00818", 0.35))); n->dynamic = true; w.add(n); w.tick([=](double t, World&) { n->pos = KNOB + vec3{0, -0.06, -0.06 - 0.035 * smoothstep(at - 0.03, at + 0.03, t) * (1 - smoothstep(at + 0.3, at + 0.4, t))}; }); }

/** Mission control on Earth. */
N controlSet() {
  N s = group(); Mat wallM = panel("#434e80", 1.1, 0.8, 0.42), dark = gloss("#0d111c", 0.3), top = gloss("#e6e9f1", 0.35), body = panel("#5a5d76", 0.75, 0.7, 0.38), steel = brushed("#98a0b0"), cyan = neon("#5fd4ff", 3.4), floor = surf("#4d5890", {.pattern = Pat::Flecks, .w = 0.026, .rough = 0.8});
  s->add(box({12, 6.4, 0.2}, {0, 3.2, -2.6}, wallM)); s->add(box({12, 0.1, 8}, {0, 5.2, 0}, panel("#18224a", 1.0, 1.0), {.cast = false})); s->add(box({12, 0.1, 8}, {0, -0.05, 0}, floor)); s->add(box({12, 0.05, 0.06}, {0, 4.62, -2.44}, cyan)); s->add(box({12, 0.16, 0.12}, {0, 4.62, -2.5}, dark)); s->add(box({12, 0.03, 0.04}, {0, 1.30, -2.46}, cyan));
  s->add(box({5.4, 0.34, 0.12}, {0, 4.30, -2.44}, dark, {.r = 0.03})); s->add(decal(tex(1500, 90, [](Canvas& c) { c.fillStyle("#0a0c12"); c.fillRect(0, 0, 1500, 90); c.fillStyle("#ffae1c"); c.font(COND, 82); c.textAlign("left"); c.fillText("214:12:00    0 12:04 1757    HOPE 7    16:42:21    11:40", 30, 74); }), 5.2, 0.30, {0, 4.30, -2.375}, {.emit = 1.2}));
  s->add(box({3.6, 2.2, 0.12}, {0.0, 2.95, -2.45}, dark, {.r = 0.05}));
  s->add(decal(tex(1024, 610, [](Canvas& c) { c.fillStyle("#0a1024"); c.fillRect(0, 0, 1024, 610); c.strokeStyle("rgba(80,130,255,.18)"); c.lineWidth(2); for (int i = 0; i < 22; i++) { c.beginPath(); c.moveTo(i * 50, 0); c.lineTo(i * 50, 610); c.stroke(); c.beginPath(); c.moveTo(0, i * 50); c.lineTo(1024, i * 50); c.stroke(); } c.textAlign("center"); c.fillStyle("#8fc4ff"); c.font(COND, 104); c.fillText("FLUSH SCHEDULE", 512, 116); const char* a[] = {"MONDAY   09:00", "TUESDAY   14:30", "TONIGHT"}; const char* b[] = {"OK", "OK", "NO"}; c.font(COND, 92); for (int i = 0; i < 3; i++) { double y = 250 + i * 145; c.fillStyle(i == 2 ? "#c8061c" : "#16265c"); c.beginPath(); c.roundRect(36, y - 92, 952, 122, 16); c.fill(); c.fillStyle("#ffffff"); c.textAlign("left"); c.fillText(a[i], 70, y); c.textAlign("right"); c.fillStyle(i == 2 ? "#ffffff" : "#3dff8a"); c.fillText(b[i], 950, y); } }), 3.4, 2.03, {0, 2.95, -2.385}, {.emit = 0.6}));
  for (int k : {-1, 1}) { s->add(box({1.5, 1.0, 0.1}, {k * 2.95, 2.6, -2.45}, dark, {.r = 0.04})); s->add(box({1.36, 0.86, 0.02}, {k * 2.95, 2.6, -2.39}, gloss(k < 0 ? "#0c3a48" : "#101f5c", 0.3, 0.5))); for (int i = 0; i < 7; i++) s->add(box({0.1, 0.12 + 0.55 * hash(i, k + 5), 0.02}, {k * 2.95 - 0.5 + i * 0.165, 2.3 + 0.27 * hash(i, k + 5), -2.375}, neon(k < 0 ? "#3dffc8" : "#ffae1c", 1.6))); }
  s->add(box({4.6, 0.09, 0.95}, {0, 0.84, 0.35}, top, {.r = 0.02})); s->add(box({4.4, 0.8, 0.08}, {0, 0.4, 0.62}, body)); s->add(box({4.4, 0.03, 0.02}, {0, 0.74, 0.67}, cyan)); s->add(decal(tex(620, 90, [](Canvas& c) { c.clear(); c.fillStyle("#f4f6ff"); c.textAlign("center"); c.font(COND, 78); c.fillText("FLIGHT DIRECTOR", 310, 70); }), 1.17, 0.17, {0, 0.5, 0.665}));
  for (double x : {-1.15, 1.2}) { s->add(box({0.72, 0.48, 0.07}, {x, 1.2, 0.35}, dark, {.r = 0.03, .rot = {0, x < 0 ? 0.3 : -0.3, 0}})); s->add(box({0.1, 0.2, 0.08}, {x, 0.95, 0.33}, steel)); s->add(box({0.4, 0.02, 0.24}, {x, 0.895, 0.36}, steel, {.r = 0.01})); }
  int i = 0; for (const char* col : {"#e8261c", "#ffc21c", "#2f7dff", "#f2f4f8", "#25c26a"}) { s->add(box({0.05, 0.27, 0.2}, {1.72 + 0.062 * i, 1.02, 0.25}, gloss(col, 0.4), {.r = 0.008})); i++; } for (auto [x, col] : {std::pair{-0.72, "#22ff9a"}, {-0.86, "#ffc21c"}}) { s->add(mesh(cylinderGeo(0.05, 0.055, 0.05, 20), dark, {x, 0.905, 0.62})); s->add(mesh(sphereGeo(0.042, 16, 10), neon(col, 1.8), {x, 0.925, 0.62})); }
  s->add(mesh(cylinderGeo(0.09, 0.11, 0.04, 24), dark, {0.42, 0.905, 0.5})); s->add(bar({0.42, 0.9, 0.5}, {0.34, 1.12, 0.42}, 0.022, dark, true)); s->add(mesh(sphereGeo(0.045, 14, 10), steel, {0.33, 1.15, 0.41}));
  s->add(mesh(cylinderGeo(0.055, 0.05, 0.12, 24), gloss("#ff3a22", 0.25), {-0.5, 0.95, 0.5})); return bake(s);
}
W control() { static N set = controlSet(); auto w = std::make_shared<World>("ship"); breathe(*w, {.place = "space"}); airy(*w, 0); w->add(set); w->look.sun.k = 1.5; w->look.amb = {"#93a3d8", 0.24}; w->look.face.cast = "#9a94c4"; w->nearShadow = {{0, 1, 0}, 9}; w->lamps = {{{-2.2, 4.2, -1.2}, hex("#58b8ff"), 1.6, 6}, {{2.2, 4.2, -1.2}, hex("#58b8ff"), 1.6, 6}, {{0.0, 2.4, -1.6}, hex("#ff5038"), 0.25, 3}, {{0, 1.6, 1.6}, hex("#ffe2bc"), 0.3, 4}}; spot(*w, {0.5, 4.7, 1.5}, {0, 1.0, -0.2}, 17, 21, 0.62, 1, 0.007); return w; }
// ================================================================== the shots
W hookShot() {
  auto w = space(); auto s = ship("content"); noShadow(s.node); w->add(s.node); N e = earth(8); e->pos = {-6.5, -9.5, -15}; w->add(e); constexpr double GO = 0.75; auto x = [=](double t) { return 0.3 - pushed(t, {GO}, 0.9); };
  w->tick([=, n = s.node](double t, World&) { n->pos = {x(t), 0.8, 0}; n->rot = quat::axis({0, 0, 1}, 0.05 + 0.10 * smoothstep(GO, GO + 2.5, t)); e->rot = euler(0.3, 1.2 + 0.03 * t, 0); });
  spray(*w, [=, n = s.nozzle](double t) { return vec3{x(t), 0.8, 0} + n; }, GO, 1.3, 520, 5.5, 0.062); Kick kick{.at = GO, .power = 0.10};
  w->camera = [=](double t, Camera& c) { c.pos = vec3{1.0, 0.6, 11.2 - 0.3 * t} + kick(t); c.lookAt({0.4, -0.5, 0}, 0.03 + kick.roll(t)); c.fov = 66; }; return w;
}
W controlShot() {
  auto w = control(); auto g = w->keep(std::make_shared<Actor>("gus", ActorOpt{.at = {0, 0.12, -0.35}, .cast = true})); w->add(g->node);
  g->key({.t = 0, .dur = 0, .face = "stern", .pose = "relaxed", .talk = "calm"}).key({.t = 0.7, .dur = 0.16, .ease = "back", .pose = "point", .yaw = 0.25, .tilt = -3}).key({.t = 1.9, .dur = 0.16, .pose = "hipsHands", .yaw = 0, .tilt = 4, .pop = 0.4}).key({.t = 2.7, .dur = 0.14, .browR = 12, .tilt = -4}).key({.t = 3.5, .dur = 0.1, .face = "deadpan", .talk = "off"}); g->blink({1.2, 2.6, 3.47}); g->live(*w);
  w->camera = cameraPath({{.t = 0, .p = {0.5, 1.75, 4.3}, .look = vec3{0, 1.72, -0.6}, .fov = 66, .creep = 0.2}}); return w;
}
W orderShot() {
  auto w = cabin(); screen(*w, orderTex()); auto i = floater(*w, "ivy", {-1.62, 0.04, 0.5}, 0.5), l = floater(*w, "leo", {-0.18, 0.04, 0.55}, 3.6);
  i.a->key({.t = 0, .dur = 0, .face = "stern", .pose = "relaxed", .gaze = vec2{0.1, -0.7}}); l.a->key({.t = 0, .dur = 0, .face = "deadpan", .pose = "relaxed", .gaze = vec2{-0.7, -0.6}, .yaw = -0.3}).key({.t = 1.5, .dur = 0.12, .face = "tired", .tilt = 5});
  for (auto& f : {i, l}) f.a->live(*w); w->camera = cameraPath({{.t = 0, .p = {-0.9, 2.35, 3.5}, .look = vec3{-0.9, 1.5, -0.6}, .fov = 68, .creep = 0.2}}); return w;
}
W rollShot() {
  auto w = cabin(); screen(*w, orderTex()); auto l = floater(*w, "leo", {0.3, 0.1, -0.3}, 3.6);
  l.a->key({.t = 0, .dur = 0, .face = "deadpan", .pose = "relaxed", .gaze = vec2{-0.7, 0}}).key({.t = 0.25, .dur = 0.12, .eyes = "calmOpen", .gaze = vec2{-0.6, -0.8}}).key({.t = 0.4, .dur = 0.2, .gaze = vec2{0.1, -1}, .pitch = -0.2, .tilt = -4}).key({.t = 0.65, .dur = 0.2, .gaze = vec2{0.8, -0.6}, .tilt = 5}).key({.t = 0.95, .dur = 0.16, .gaze = vec2{0.7, 0.2}, .pitch = 0}).key({.t = 1.15, .dur = 0.12, .face = "tired", .pose = "slump"}); l.a->blink({1.12}); l.a->live(*w);
  w->camera = cameraPath({{.t = 0, .p = {0.6, 1.72, 1.45}, .look = vec3{0.3, 1.52, -0.3}, .fov = 66, .creep = 0.12}}); return w;
}
W whatShot() {
  auto w = cabin(); screen(*w, orderTex()); auto l = floater(*w, "leo", {0.25, 0.1, -0.3}, 3.6), m = floater(*w, "max", {1.35, 0.2, -1.0}, 2); m.a->key({.t = 0, .dur = 0, .face = "suspicious", .pose = "pockets", .gaze = vec2{-0.8, 0}, .yaw = -0.4}).key({.t = 1.7, .dur = 0.1, .browL = 14}); m.a->live(*w);
  l.a->key({.t = 0, .dur = 0, .face = "talk", .pose = "relaxed", .talk = "calm"}).key({.t = 0.1, .dur = 0.16, .ease = "back", .pose = "handOnHip", .tilt = 5}).key({.t = 0.95, .dur = 0.1, .talk = "off"}).key({.t = 1.35, .dur = 0.12, .ease = "back", .pose = "shrug", .tilt = -6, .talk = "happy", .pop = 0.6}).key({.t = 2.3, .dur = 0.1, .face = "smug", .talk = "off"}); l.a->blink({0.9, 2.27}); l.a->live(*w);
  w->camera = cameraPath({{.t = 0, .p = {0.1, 1.65, 2.35}, .look = vec3{0.45, 1.35, -0.4}, .fov = 68, .creep = 0.18}}); return w;
}
W asleepShot() {
  auto w = cabin(true); const char* who[] = {"ivy", "max"}; const char* col[] = {"#d9793a", "#3f74c0"}; for (int k = 0; k < 2; k++) {
    double x = k ? -0.55 : -1.45; auto a = w->keep(std::make_shared<Actor>(who[k], ActorOpt{.at = {x, 0.35, BACK + 0.42}, .groundShadow = false, .cast = true})); w->add(a->node); a->key({.t = 0, .dur = 0, .face = "asleep", .pose = "stand", .tilt = k ? 7. : -7.}); a->live(*w);
    w->add(box({0.66, 1.2, 0.16}, {x, 0.75, BACK + 0.58}, surf(col[k], {.pattern = Pat::Siding, .h = 0.2, .local = true}), {.r = 0.07})); for (double y : {0.5, 1.0}) w->add(box({0.7, 0.05, 0.18}, {x, y, BACK + 0.58}, paint("#2a3148"))); }
  static Tex z = tex(128, 128, [](Canvas& c) { c.clear(); c.fillStyle("#eaf4ff"); c.textAlign("center"); c.font(FAT, 120); c.fillText("Z", 64, 106); }); for (int i = 0; i < 4; i++) { N n = decal(z, 1, 1, {}, {.emit = 0.6, .local = true}); n->dynamic = true; w->add(n); w->tick([=](double t, World&) { double u = std::fmod(t * 0.55 + i * 0.5, 1.0); double s = 0.09 + 0.12 * u; n->pos = {(i % 2 ? -0.3 : -1.2) + 0.16 * u, 1.95 + 0.6 * u, BACK + 0.75}; n->scl = {s, s, s}; }); }
  auto l = floater(*w, "leo", {0, 0.25, 0.15}, 0, 0, [](double t) { return -0.55 + 0.1 * std::sin(2.4 * t); }); N g = l.g; w->tick([=](double t, World&) { g->pos = g->pos + vec3{track({{-0.6, -1.7}, {2.4, 0.75}}, t), 0.05, 0}; });
  l.a->key({.t = 0, .dur = 0, .face = "suspicious", .pose = "wobbly", .gaze = vec2{-0.8, 0}}).key({.t = 0.8, .dur = 0.1, .face = "mean", .gaze = vec2{0.8, 0}}).key({.t = 1.4, .dur = 0.12, .face = "smug"}); l.a->blink({0.77}); l.a->live(*w);
  w->camera = cameraPath({{.t = 0, .p = {-0.5, 1.6, 3.5}, .look = vec3{-0.5, 1.45, -1.0}, .fov = 68, .creep = 0.15}}); return w;
}
W flushShot() {
  auto w = toilet(true); constexpr double GO = 0.98; knob(*w, GO); auto l = w->keep(std::make_shared<Actor>("leo", ActorOpt{.at = {-0.55, 0.16, -0.9}, .groundShadow = false, .cast = true})); w->add(l->node);
  l->key({.t = 0, .dur = 0, .face = "smug", .pose = "relaxed", .gaze = vec2{0.8, -0.1}, .yaw = 0.35}).key({.t = GO + 0.12, .dur = 0.06, .face = "notice", .pop = 1}).key({.t = GO + 0.45, .dur = 0.1, .face = "nervous", .gaze = vec2{0, -0.7}, .tilt = -6, .shake = 1}).key({.t = GO + 0.85, .dur = 0.1, .face = "grin", .shake = 0}); l->press(GO, KNOB, 0.25); l->live(*w);
  Kick kick{.at = GO + 0.08, .power = 0.10, .fade = 3}; w->tick([=](double t, World& q) { q.lamps[0].k = 9.5 * (t > GO + 0.08 && t < GO + 0.6 ? 0.55 + 0.45 * std::sin(60 * t) : 1); });
  w->camera = [=](double t, Camera& c) { c.pos = vec3{0.25, 1.5, 2.45 - 0.12 * t} + kick(t); c.lookAt({0.1, 1.28, -1.0}, kick.roll(t) * 1.5); c.fov = 66; }; return w;
}
W windowShot() {
  auto w = cabin(); screen(*w, starsTex(false)); glitter(*w, {1.6, 1.7, -5.5}, {3, 2.2, 2}, 260, 0.045); auto i = floater(*w, "ivy", {0.12, 0.16, -1.0}, 0.5);
  i.a->key({.t = 0, .dur = 0, .face = "tired", .pose = "relaxed", .yaw = -0.2}).key({.t = 0.4, .dur = 0.12, .face = "cheerful", .pose = "handOnHip"}).key({.t = 1.15, .dur = 0.08, .gaze = vec2{0.95, 0}}).key({.t = 1.22, .dur = 0.18, .ease = "back", .yaw = 0.6, .tilt = 4}).key({.t = 1.95, .dur = 0.06, .face = "notice", .gaze = vec2{0.9, -0.1}, .pop = 1}); i.a->blink({0.37, 1.92}); i.a->live(*w);
  w->camera = cameraPath({{.t = 0, .p = {0.35, 1.72, 1.55}, .look = vec3{0.5, 1.5, -1.3}, .fov = 68, .creep = 0.2}}); return w;
}
W newStarsShot() {
  auto w = space({0.7, 0.35, 0.6}); auto s = ship("notice", {0.9, 0}); s.node->pos = {-1.15, 0, 0}; w->add(s.node); glitter(*w, {2.2, 1.0, 0.2}, {2.6, 4.8, 2.0}, 620, 0.055); flashes(*w, {{0.9, 2.9, 0.9}, {1.7, 1.2, 1.2}, {0.7, -0.4, 1.4}, {2.4, 2.2, 0.0}, {1.4, 3.8, 0.4}, {2.1, 0.1, 0.8}}, 0.7);
  w->camera = cameraPath({{.t = 0, .p = {0.6, 1.5, 4.6}, .look = vec3{-0.45, 1.1, 0.6}, .fov = 66}, {.t = 2.6, .p = {1.7, 1.2, 7.6}, .look = vec3{0.4, 0.7, 0}, .fov = 66, .move = 2.4, .creep = -0.1, .ease = "soft"}}); return w;
}
W mapShot() {
  auto w = cabin(); screen(*w, starsTex(false)); glitter(*w, {1.6, 1.7, -5.5}, {3, 2.2, 2}, 260, 0.045); auto i = floater(*w, "ivy", {0.0, 0.16, -0.9}, 0.5); const vec3 at{0.02, 1.02, -0.62};
  static Tex map = tex(420, 300, [](Canvas& c) { c.fillStyle("#1c2f66"); c.fillRect(0, 0, 420, 300); c.strokeStyle("#8fb4ff"); c.lineWidth(4); c.strokeRect(10, 10, 400, 280); vec2 p[] = {{60, 80}, {130, 60}, {190, 120}, {270, 90}, {350, 150}, {300, 230}}; c.beginPath(); c.moveTo(p[0].x, p[0].y); for (auto q : p) c.lineTo(q.x, q.y); c.stroke(); for (auto q : p) { c.fillStyle("#ffe08a"); c.beginPath(); c.arc(q.x, q.y, 12, 0, 2 * PI); c.fill(); } });
  N m = group({box({0.74, 0.53, 0.012}, {}, paint("#1c2f66")), decal(map, 0.72, 0.51, {0, 0, 0.008}, {.emit = 0.2, .local = true})}); m->pos = at; m->rot = euler(-0.35, 0, 0.04); i.g->add(m);
  i.a->key({.t = 0, .dur = 0, .face = "suspicious", .pose = "relaxed", .gaze = vec2{0, 0.9}, .pitch = 0.2, .gripL = at + vec3{-0.36, 0, 0.02}, .gripR = at + vec3{0.36, 0, 0.02}}).key({.t = 0.45, .dur = 0.1, .gaze = vec2{0.95, -0.2}, .yaw = 0.5, .pitch = 0}).key({.t = 0.95, .dur = 0.1, .gaze = vec2{0, 0.9}, .yaw = 0, .pitch = 0.2}).key({.t = 1.35, .dur = 0.08, .face = "surprised", .gaze = vec2{0.9, -0.1}, .yaw = 0.4, .pitch = 0, .pop = 0.8}); i.a->blink({1.32}); i.a->live(*w);
  w->camera = cameraPath({{.t = 0, .p = {0.45, 1.65, 1.25}, .look = vec3{0.3, 1.36, -1.0}, .fov = 68, .creep = 0.12}}); return w;
}
/** The radio on the cabin wall: loudspeaker, red lamp, aerial. */
void radio(World& w, vec3 p, Fn on) {
  Mat body = paint("#4a5678"), dark = paint("#1b2033"), steel = paint("#aab2c4"); Mat lamp = uniqueMat("#ff4a36", {.pattern = Pat::None, .local = true}); N g = group(); g->dynamic = true; N s = group(); s->add(box({0.62, 0.46, 0.18}, {}, body, {.r = 0.04})); { Geo d = cylinderGeo(0.15, 0.15, 0.03, 32); d->rotateX(PI / 2); s->add(mesh(d, dark, {-0.11, -0.01, 0.09})); }
  for (int i = -3; i <= 3; i++) s->add(box({0.25 - 0.022 * i * i, 0.012, 0.02}, {-0.11, -0.01 + i * 0.036, 0.108}, steel)); for (int k = 0; k < 3; k++) { Geo d = cylinderGeo(0.032, 0.032, 0.05, 18); d->rotateX(PI / 2); s->add(mesh(d, k == 1 ? paint("#f0b323") : steel, {0.17, -0.12 + 0.1 * k, 0.1})); } s->add(bar({0.24, 0.2, 0}, {0.36, 0.72, -0.02}, 0.016, steel, true)); g->add(bake(s)); N l = mesh(sphereGeo(0.032, 16, 10), lamp, {0.2, 0.175, 0.1}); g->add(l); w.add(g);
  w.tick([=](double t, World& q) { double k = on(t); lamp->s.emit = 0.1 + 2.0 * k; g->pos = p + vec3{0.006 * std::sin(71 * t), 0.006 * std::sin(93 * t), 0} * k; (void)q; });
}
W radioShot() {
  auto w = cabin(); constexpr double GO = 0.85; Fn on = [](double t) { return t < GO ? 0 : 0.55 + 0.45 * std::sin(38 * t) * std::sin(13 * t); }; radio(*w, {-0.95, 1.5, -1.1}, on); auto i = floater(*w, "ivy", {-0.24, 0.12, -0.95}, 0.5), m = floater(*w, "max", {0.7, 0.2, -1.15}, 2);
  i.a->key({.t = 0, .dur = 0, .face = "suspicious", .pose = "think", .gaze = vec2{0.8, 0}, .yaw = 0.3}).key({.t = GO + 0.07, .dur = 0.08, .face = "spot", .gaze = vec2{-0.95, 0}}).key({.t = GO + 0.14, .dur = 0.16, .ease = "back", .yaw = -0.6, .pop = 0.8}); m.a->key({.t = 0, .dur = 0, .face = "content", .pose = "relaxed", .gaze = vec2{0.5, 0}}).key({.t = GO + 0.16, .dur = 0.08, .face = "notice", .gaze = vec2{-0.95, 0}, .yaw = -0.5, .pop = 0.7}); spot(*w, {-0.8, 2.9, 0.0}, {-0.85, 1.2, -1.2}, 7, 30, 0.45, 1, 0.012); i.a->live(*w); m.a->live(*w);
  static Tex arc = tex(128, 256, [](Canvas& c) { c.clear(); c.strokeStyle("#fff6e8"); c.lineWidth(16); c.beginPath(); c.arc(-40, 128, 130, -0.8, 0.8); c.stroke(); }); for (int k = 0; k < 3; k++) for (int side : {-1}) { N n = decal(arc, 0.14, 0.28, {}, {.emit = 0.7, .local = true}); n->dynamic = true; w->add(n); w->tick([=](double t, World&) { double u = std::fmod(t * 1.8 + k / 3., 1.); n->visible = t > GO; double s = 0.6 + 0.9 * u; n->scl = {side * s, s, s}; n->rot = quat{}; n->pos = {-0.95 - 0.36 - 0.24 * u, 1.5, -1.0}; }); }
  w->camera = cameraPath({{.t = 0, .p = {-0.5, 1.6, 1.3}, .look = vec3{-0.35, 1.36, -1.1}, .fov = 70, .creep = 0.12}, {.t = 1.55, .p = {-0.68, 1.6, 1.1}, .look = vec3{-0.6, 1.42, -1.1}, .fov = 70, .move = 0.7, .creep = 0.1, .ease = "soft"}}); return w;
}
W courseShot() {
  auto w = control(); auto g = w->keep(std::make_shared<Actor>("gus", ActorOpt{.at = {0, 0.12, -0.35}, .cast = true})); w->add(g->node);
  g->key({.t = 0, .dur = 0, .face = "nervous", .pose = "relaxed", .talk = "worried", .lean = 6}).key({.t = 0.5, .dur = 0.14, .ease = "back", .pose = "point", .tilt = -4}).key({.t = 1.25, .dur = 0.1, .face = "stern", .talk = "off", .lean = 0}).key({.t = 1.5, .dur = 0.1, .gaze = vec2{0, 0}, .pose = "hipsHands"}).key({.t = 1.86, .dur = 0.06, .face = "angry", .talk = "shout", .pop = 1.4}).key({.t = 1.9, .dur = 0.14, .ease = "back", .pose = "armsUp", .tilt = 5, .shake = 1}).key({.t = 2.6, .dur = 0.08, .talk = "off"}); g->blink({1.22, 1.83}); g->live(*w);
  w->camera = cameraPath({{.t = 0, .p = {0.45, 1.6, 2.35}, .look = vec3{0.02, 1.45, -0.4}, .fov = 66, .creep = 0.08}, {.t = 2.0, .p = {0.3, 1.6, 1.75}, .look = vec3{0, 1.48, -0.4}, .fov = 66, .move = 0.35, .creep = 0.12, .ease = "out"}}); return w;
}
W driftShot() {
  auto w = space(); auto s = ship("nervous"); s.node->scl = vec3{1, 1, 1} * 0.42; noShadow(s.node); w->add(s.node); N e = earth(5.2); e->pos = {-4.4, 6.2, -12}; w->add(e); const vec3 A{0.6, -6.2, 0}, home{-3.5, 4.6, -8}; auto at = [=](double t) { double u = clamp((t + 0.5) / 4.6); return A + vec3{0.3 + 1.5 * u * u, 8.0 * u, -3.5 * u}; };
  Mat good = paint("#5dff9a", 1.0), bad = paint("#ff5a3c", 1.0); for (int i = 0; i < 34; i++) { double u = i / 33.; w->add(mesh(sphereGeo(0.055, 10, 8), good, mix(A, home, u))); } for (int i = 0; i < 60; i++) { double q = -0.5 + 4.6 * i / 59.; N n = mesh(sphereGeo(0.055, 10, 8), bad, at(q)); n->dynamic = true; w->add(n); w->tick([=](double t, World&) { n->visible = q < t - 0.35; }); }
  w->tick([=, n = s.node](double t, World&) { n->pos = at(t); vec3 d = at(t + 0.05) - at(t - 0.05); n->rot = quat::axis({0, 0, 1}, -std::atan2(d.x, d.y) - 0.05 * std::sin(t * 1.3)) * quat::axis({0, 1, 0}, 0.4 * t); e->rot = euler(0.3, 2.4 + 0.05 * t, 0); });
  w->camera = cameraPath({{.t = 0, .p = {0.2, -0.6, 11.5}, .look = vec3{-0.4, -0.3, -2}, .fov = 66, .creep = -0.25}}); return w;
}
W howShot() {
  auto w = cabin(); screen(*w, starsTex(false)); glitter(*w, {1.6, 1.7, -5.5}, {3, 2.2, 2}, 260, 0.045); auto m = floater(*w, "max", {0.05, 0.1, -0.4}, 2);
  m.a->key({.t = 0, .dur = 0, .face = "talk", .pose = "think", .tilt = 5, .talk = "worried"}).key({.t = 0.7, .dur = 0.16, .ease = "back", .pose = "shrug", .tilt = -5, .pop = 0.5}).key({.t = 1.35, .dur = 0.14, .pose = "point", .yaw = 0.3, .tilt = 3}).key({.t = 1.85, .dur = 0.1, .face = "surprised", .talk = "off", .pose = "handOnHip", .yaw = 0}); m.a->blink({0.6, 1.82}); m.a->live(*w);
  w->camera = cameraPath({{.t = 0, .p = {0.45, 1.66, 1.85}, .look = vec3{0.12, 1.38, -0.5}, .fov = 68, .creep = 0.16}}); return w;
}
W pipesShot() {
  auto w = toilet(false); w->look.mirror = 0.10; knob(*w, 99); auto rings = std::make_shared<int>(0); (void)rings;
  w->camera = cameraPath({{.t = 0, .p = {0.55, 1.35, 1.35}, .look = vec3{0.62, 0.78, -1.0}, .fov = 66, .creep = 0.12}, {.t = 2.5, .p = {1.35, 1.1, 0.95}, .look = vec3{1.75, 0.72, -0.85}, .fov = 66, .move = 1.6, .creep = 0.12, .ease = "soft"}}); return w;
}
W hoseShot() {
  auto w = space({0.4, 0.6, 0.75}); auto s = ship("content"); s.node->pos = {-1.3, 0, 0}; w->add(s.node); constexpr double GO = 0.95; Kick kick{.at = GO, .power = 0.05}; spray(*w, [=, n = s.nozzle](double) { return vec3{-1.3, 0, 0} + n; }, GO, 2.2, 900, 4.6, 0.034, 0.30);
  w->camera = [=](double t, Camera& c) { double k = smoothstep(GO, GO + 1.6, t); c.pos = vec3{lerp(1.1, 1.7, k), -0.8, lerp(3.1, 4.1, k)} + kick(t); c.lookAt({lerp(-0.1, 0.55, k), -1.5, 0}, 0.02); c.fov = 66; }; return w;
}
W kickShot() {
  auto w = space(); auto s = ship("shock", {0.5, 0}); w->add(s.node); constexpr double A = 0.42, B = 1.75; auto x = [=](double t) { return 1.5 - pushed(t, {A, B}, 1.05); };
  w->tick([=, n = s.node](double t, World&) { n->pos = {x(t), 0.7, 0}; n->rot = quat::axis({0, 0, 1}, 0.10 * smoothstep(A, A + 0.8, t) + 0.12 * smoothstep(B, B + 0.8, t)); });
  auto from = [=, n = s.nozzle](double t) { return vec3{x(t), 0.7, 0} + quat::axis({0, 0, 1}, 0.10 * smoothstep(A, A + 0.8, t) + 0.12 * smoothstep(B, B + 0.8, t)) * n; }; spray(*w, from, A, 0.5, 300, 6.5, 0.06, 0.22); spray(*w, from, B, 0.6, 340, 6.5, 0.06, 0.22);
  Mat ghost = paint("#5dff9a", 0.9); for (int i = 0; i < 30; i++) w->add(box({0.045, 0.22, 0.045}, {1.5, -7 + i * 0.5, -1.4}, ghost));   // the course they should have kept
  Kick k1{.at = A, .power = 0.07}, k2{.at = B, .power = 0.07}; w->camera = [=](double t, Camera& c) { c.pos = vec3{0.9, 0.2, 10.6} + k1(t) + k2(t); c.lookAt({0.6, -0.4, 0}, 0.02); c.fov = 66; }; return w;
}
W iceShot() {
  auto w = space({0.5, 0.7, 0.6}); w->lamps = {{{0.6, 1.2, 1.6}, hex("#cfeaff"), 1.0, 6}}; constexpr int n = 90; auto px = [](int i, double t) { double u = std::fmod(t * 0.42 * (0.8 + 0.4 * hash(i, 20)) + hash(i, 21), 1.); return vec3{-2.4 + 5.0 * u, 0.25 + (2.6 * hash(i, 22) - 1.3) * (0.45 + 0.75 * u) + 0.03 * std::sin(5 * t + i), -1.3 + 2.0 * hash(i, 23)}; };
  auto turn = [](int i, double t) { return track({{0, 0.9}, {1.4, 0.5}, {3.2, -1.7}}, t) + 0.5 * (hash(i, 24) - 0.5); };   // the line where a drop freezes moves to the left: at the end everything is ice
  swarm(*w, sphereGeo(1, 20, 14), surf("#6fb4ee", {.pattern = Pat::None, .rough = 0.07, .sheen = "#d6f0ff", .local = true, .env = 0.55, .opacity = 0.13, .blend = Blend::Alpha, .depthWrite = false}), n, [=](int i, double t) { vec3 p = px(i, t); double d = turn(i, t) - p.x, boil = smoothstep(0.9, 0.0, d); return Bit{p + vec3{std::sin(51 * t + i), std::cos(47 * t + i * 2), 0} * (0.022 * boil), (0.07 + 0.08 * hash(i, 25)) * (1 + 0.22 * boil * std::sin(40 * t + i)) * smoothstep(-0.03, 0.05, d)}; });
  swarm(*w, crystalGeo(), iceMat(true), n, [=](int i, double t) { vec3 p = px(i, t); double d = turn(i, t) - p.x; return Bit{p, (0.13 + 0.12 * hash(i, 25)) * smoothstep(0.05, -0.12, d), spin(i, t)}; });
  swarm(*w, crystalGeo(), iceMat(), n * 6, [=](int i, double t) { int k = i % n; vec3 p = px(k, t); double d = turn(k, t) - p.x, u = clamp(-d / 1.2); vec3 v{hash(i, 30) - 0.5, hash(i, 31) - 0.5, hash(i, 32) - 0.5}; return Bit{p + v * (1.6 * std::sqrt(u)), 0.035 * smoothstep(0, 0.06, u) * twinkle(i, t), spin(i, t)}; });
  w->camera = cameraPath({{.t = 0, .p = {-0.35, 0.25, 3.0}, .look = vec3{-0.2, -0.1, -0.4}, .fov = 66, .creep = 0.12}}); return w;
}
W sunShot() {
  auto w = space({0.35, 0.42, -0.84}); w->look.amb = {"#c2c6de", 0.42}; w->look.side = {"#b4bad8", 0.36}; w->look.bounce = {"#7f9cd0", 0.22}; auto s = ship("notice", {0.8, 0}); s.node->pos = {-1.9, 0, 0}; s.node->rot = quat::axis({0, 0, 1}, 0.08); w->add(s.node); glitter(*w, {1.6, 0.9, 0.0}, {2.8, 5, 2.2}, 700, 0.05);
  auto sun = std::make_shared<Star>(8, false, "#fff0c4"); w->add(sun->node);
  static Tex soft = tex(512, 512, [](Canvas& c) { c.clear(); auto g = c.createRadialGradient(256, 256, 0, 256, 256, 254); for (int i = 0; i <= 24; i++) { double u = i / 24., a = 0.95 * std::pow(1 - u, 2.6); g.addColorStop(u, "rgba(255,226,170," + std::to_string(a) + ")"); } c.fillStyle(g); c.fillRect(0, 0, 512, 512); });
  N halo = mesh(planeGeo(30, 30), uniqueMat("#ffffff", {.pattern = Pat::None, .side = Side::Double, .map = soft, .opacity = 1, .blend = Blend::Alpha, .depthWrite = false, .unlit = true, .fog = false}), {9, 14, -30.5}); halo->cast = false; halo->order = 8; halo->dynamic = true; w->add(halo); w->lateTick([=](double, World& q) { halo->rot = q.cam.rot; }); w->lateTick([=](double t, World& q) { sun->show(0.75 + 0.2 * smoothstep(0.4, 1.0, t), {9, 14, -30}, 22 + 3 * std::sin(t), q, 0.06 * t); }); flashes(*w, {{0.4, 2.4, 1.0}, {1.6, 0.6, 1.4}, {0.2, -0.6, 1.6}, {2.3, 2.8, 0.2}, {1.1, 3.6, 0.8}, {2.0, 1.6, 1.0}, {0.9, 1.4, 1.8}}, 0.9);
  w->camera = cameraPath({{.t = 0, .p = {0.9, -0.2, 7.2}, .look = vec3{0.45, 1.0, 0}, .fov = 68, .creep = 0.25}}); return w;
}
W realShot() {
  auto w = cabin(); screen(*w, starsTex(false)); glitter(*w, {1.3, 1.6, -4.6}, {2.4, 1.8, 1.8}, 420, 0.05); auto i = floater(*w, "ivy", {0.12, 0.14, -0.95}, 0.5), m = floater(*w, "max", {1.72, 0.1, -0.85}, 2);
  i.a->key({.t = 0, .dur = 0, .face = "suspicious", .pose = "point", .gaze = vec2{0.9, -0.1}, .yaw = 0.5, .talk = "worried"}).key({.t = 0.9, .dur = 0.12, .gaze = vec2{0.6, -0.6}, .tilt = 5}).key({.t = 1.6, .dur = 0.12, .gaze = vec2{0.9, 0.3}, .tilt = -4, .talk = "off"}).key({.t = 2.4, .dur = 0.08, .face = "nervous", .pose = "seesIt", .pop = 0.7});
  m.a->key({.t = 0, .dur = 0, .face = "surprisedL", .pose = "think", .gaze = vec2{-0.8, -0.2}, .yaw = -0.4}).key({.t = 1.3, .dur = 0.14, .ease = "back", .pose = "shrug", .talk = "worried", .tilt = -5}).key({.t = 2.1, .dur = 0.1, .talk = "off", .face = "dazed", .tilt = 6}); i.a->blink({0.85, 2.37}); m.a->live(*w); i.a->live(*w);
  w->camera = cameraPath({{.t = 0, .p = {0.92, 1.68, 2.8}, .look = vec3{0.92, 1.45, -1.2}, .fov = 68, .creep = 0.2}}); return w;
}
W gpsShot() {
  auto w = cabin(); screen(*w, starsTex(true)); auto m = floater(*w, "max", {0.25, 0.16, -0.9}, 2);
  m.a->key({.t = 0, .dur = 0, .face = "stern", .pose = "handOnHip", .gaze = vec2{-0.95, -0.2}, .yaw = -0.5}).key({.t = 0.7, .dur = 0.1, .face = "sad", .pop = 0.4}).key({.t = 0.95, .dur = 0.2, .pose = "slump", .yaw = 0, .gaze = vec2{0, 0.4}}); spot(*w, {0.2, 2.9, 0.3}, {0.1, 0.9, -1.1}, 7, 30, 0.50, 1, 0.012); m.a->blink({0.67}); m.a->live(*w);
  w->camera = cameraPath({{.t = 0, .p = {-0.2, 1.7, 1.75}, .look = vec3{-0.42, 1.5, -1.3}, .fov = 68, .creep = 0.2}}); return w;
}
W alignShot() {
  auto w = space({0.5, 0.5, 0.7}); glitter(*w, {0, 0, -9}, {4.5, 7.5, 1.5}, 420, 0.055); const std::vector<vec3> P{{-2.1, -1.1, -9}, {-1.3, 0.9, -9}, {0.3, 0.5, -9}, {1.2, 2.0, -9}, {0.2, 3.3, -9}}; Mat gold = paint("#ffd35a", 1.5), line = paint("#5dff9a", 1.1);
  for (size_t i = 0; i < P.size(); i++) { double on = 0.25 + 0.42 * i; auto st = std::make_shared<Star>(4, true, "#ffe08a"); w->add(st->node); w->lateTick([=](double t, World& q) { st->show(0.35 + 0.65 * smoothstep(on - 0.1, on, t), P[i], 0.9 + 0.5 * std::exp(-6 * std::max(0., t - on)) * (t > on), q, 0.15); }); w->add(mesh(sphereGeo(0.075, 14, 10), gold, P[i]));
    if (i) { N b = box({0.05, 1, 0.05}, {}, line); N g = group({b}); g->dynamic = true; vec3 a = P[i - 1], d = P[i] - a; double len = length(d); g->rot = quat::axis({0, 0, 1}, -std::atan2(d.x, d.y)); w->add(g); w->tick([=](double t, World&) { double k = smoothstep(on - 0.35, on, t); g->visible = k > 0.01; g->scl = {1, std::max(0.001, len * k), 1}; g->pos = a + d * (k / 2); }); } }
  N e = earth(0.95); e->pos = {0.2, 3.3, -9.6}; w->add(e); w->tick([=](double t, World&) { double k = smoothstep(1.95, 2.25, t) * (1 + 0.18 * std::exp(-6 * std::max(0., t - 2.2)) * std::sin(20 * t)); e->visible = k > 0.01; e->scl = vec3{1, 1, 1} * std::max(0.01, k); e->rot = euler(0.3, 1.0 + 0.2 * t, 0); });
  Mat steel = paint("#aab2c4", 0.15); N r = group(); for (double q : {3.15, 3.32}) r->add(mesh(torusGeo(q, q > 3.2 ? 0.07 : 0.02, 10, 72), steel)); for (int i = 0; i < 24; i++) { double a = i * PI / 12, l = i % 6 ? 0.14 : 0.42; r->add(bar(vec3{std::cos(a), std::sin(a), 0} * 3.1, vec3{std::cos(a), std::sin(a), 0} * (3.1 - l), 0.03, steel)); } noShadow(r); r->pos = {0, 1.0, -8.2}; r->dynamic = true; w->add(r); w->tick([=](double t, World&) { r->rot = quat::axis({0, 0, 1}, 0.9 * (1 - smoothstep(0, 2.1, t))); });
  w->camera = cameraPath({{.t = 0, .p = {0, 0, 1.2}, .look = vec3{0, 0.05, -9}, .fov = 66, .creep = 0.15}}); return w;
}
W guiltyShot() {
  auto w = cabin(); static Tex who = sheet([](Canvas& c) { c.fillStyle("#ffc83c"); c.font(TALL, 138); c.fillText("WHO", 395, 150); c.fillText("FLUSHED?", 395, 305); }, "#401820"); screen(*w, who); auto l = floater(*w, "leo", {-0.9, 0.04, 0.6}, 3.6), i = floater(*w, "ivy", {-1.64, 0.04, 0.45}, 0.5), m = floater(*w, "max", {-0.16, 0.04, 0.45}, 2);
  i.a->key({.t = 0, .dur = 0, .face = "stern", .pose = "hipsHands", .gaze = vec2{0.9, 0}, .yaw = 0.5}).key({.t = 0.7, .dur = 0.1, .face = "angry", .pop = 0.5}); m.a->key({.t = 0, .dur = 0, .face = "stern", .pose = "hipsHands", .gaze = vec2{-0.9, 0}, .yaw = -0.5}).key({.t = 0.8, .dur = 0.1, .face = "angry", .pop = 0.5});
  l.a->key({.t = 0, .dur = 0, .face = "content", .pose = "relaxed"}).key({.t = 0.3, .dur = 0.08, .face = "deadpan", .gaze = vec2{-0.9, 0}}).key({.t = 0.6, .dur = 0.08, .gaze = vec2{0.9, 0}}).key({.t = 0.95, .dur = 0.08, .face = "nervousPeak", .gaze = vec2{0, 0}, .sweat = 1, .shake = 1.2, .pop = 0.8}).key({.t = 1.5, .dur = 0.14, .ease = "back", .face = "grin", .pose = "shrug", .shake = 0.5}); l.a->blink({0.92, 1.47}); spot(*w, {-0.9, 2.92, 0.9}, {-0.9, 0.0, 0.45}, 9, 24, 0.30, 0.42, 0.035); for (auto& f : {i, m, l}) f.a->live(*w);
  w->camera = cameraPath({{.t = 0, .p = {-0.9, 2.35, 3.5}, .look = vec3{-0.9, 1.5, -0.6}, .fov = 68, .creep = 0.3}}); return w;
}
}  // namespace

RK_SCENE(kosmik_tualet_v3) {
  Film f = joinShots({{"hook", 4.1, hookShot}, {"control", 4.3, controlShot}, {"order", 2.35, orderShot}, {"roll", 1.8, rollShot}, {"what", 2.85, whatShot}, {"asleep", 2.15, asleepShot}, {"flush", 2.05, flushShot}, {"window", 2.7, windowShot},
                      {"newstars", 3.2, newStarsShot}, {"map", 2.0, mapShot}, {"radio", 2.3, radioShot}, {"course", 3.0, courseShot}, {"drift", 3.9, driftShot}, {"how", 2.4, howShot}, {"pipes", 3.0, pipesShot}, {"hose", 2.9, hoseShot},
                      {"kick", 3.2, kickShot}, {"ice", 4.25, iceShot}, {"sun", 2.7, sunShot}, {"real", 3.75, realShot}, {"gps", 2.05, gpsShot}, {"align", 3.25, alignShot}, {"guilty", 2.2, guiltyShot}});
  f.captions = {
#include "captions.inc"
  };
  return f;
}
