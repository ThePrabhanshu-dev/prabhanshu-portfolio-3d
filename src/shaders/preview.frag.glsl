// Project preview plate. One shader, eight compositions (uVariant 0..7).
// Restrained palette: graphite, bone, sand, vermilion, a little moss.
precision highp float;

uniform float uTime;
uniform float uVariant;
uniform float uHover;
uniform vec2 uPointer;
uniform vec2 uResolution;

varying vec2 vUv;

const vec3 GRAPH = vec3(0.071, 0.071, 0.063);
const vec3 BONE = vec3(0.918, 0.902, 0.874);
const vec3 SAND = vec3(0.745, 0.667, 0.545);
const vec3 VERM = vec3(0.878, 0.290, 0.165);
const vec3 MOSS = vec3(0.427, 0.478, 0.290);

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p *= 2.03;
    a *= 0.5;
  }
  return v;
}

// Fine paper grain that keeps the previews from looking like flat vector art.
vec3 finish(vec3 col) {
  vec2 px = vUv * uResolution;
  float g = (hash(px + fract(uTime) * 17.0) - 0.5) * 0.055;
  col += g;
  vec2 c = vUv - 0.5;
  col *= 1.0 - dot(c, c) * 0.55;
  return col;
}

vec3 plateContours(vec2 uv, float t) {
  // 0 - Raebareli 1:1 : topographic isolines drifting over a survey map.
  vec2 p = uv * vec2(2.6, 2.2) + vec2(t * 0.03, 0.0);
  float f = fbm(p + fbm(p * 1.7) * 0.6);
  float band = f * 9.0;
  float minor = abs(fract(band) - 0.5);
  float major = abs(fract(band / 4.0) - 0.5);
  float lMinor = 1.0 - smoothstep(0.035, 0.075, minor);
  float lMajor = 1.0 - smoothstep(0.012, 0.03, major);
  vec3 bg = mix(vec3(0.16, 0.145, 0.12), vec3(0.27, 0.24, 0.19), f);
  vec3 col = mix(bg, SAND, lMinor * 0.55);
  col = mix(col, BONE, lMajor * 0.85);
  // survey crosshair that follows the cursor
  vec2 m = uPointer * vec2(uResolution.x / uResolution.y, 1.0);
  vec2 d = abs(uv * vec2(uResolution.x / uResolution.y, 1.0) - m);
  float hair = (1.0 - smoothstep(0.0, 0.0025, min(d.x, d.y))) * 0.35;
  float ring = (1.0 - smoothstep(0.0, 0.006, abs(length(d) - 0.075)));
  col = mix(col, VERM, clamp(ring + hair * 0.5, 0.0, 1.0));
  return col;
}

vec3 plateGrid(vec2 uv, float t) {
  // 1 - TRENDVERSE : feed cells that light up and re-rank every beat.
  vec2 g = vec2(7.0, 5.0);
  vec2 cell = floor(uv * g);
  vec2 f = fract(uv * g);
  float beat = floor(t * 1.4);
  float h = hash(cell + beat * 13.7);
  float live = step(0.62, h);
  float rank = step(0.86, h);
  float pad = step(0.08, f.x) * step(f.x, 0.92) * step(0.14, f.y) * step(f.y, 0.86);
  vec3 col = GRAPH * 1.15;
  vec3 fill = mix(vec3(0.19, 0.185, 0.17), BONE, 0.15 + 0.6 * step(0.5, f.y));
  col = mix(col, fill, live * pad * 0.9);
  col = mix(col, VERM, rank * pad);
  // thin blueprint rules
  vec2 gl = abs(fract(uv * g * 2.0) - 0.5);
  float hair = (1.0 - smoothstep(0.0, 0.02, gl.x)) + (1.0 - smoothstep(0.0, 0.02, gl.y));
  col += hair * 0.035;
  return col;
}

vec3 plateHorizon(vec2 uv, float t) {
  // 2 - COASTLINE : sea horizon, low sun, a road along the shore.
  float horizon = 0.52;
  vec3 skyTop = vec3(0.13, 0.13, 0.12);
  vec3 skyLow = mix(SAND, VERM, 0.55);
  vec3 sky = mix(skyTop, skyLow, pow(1.0 - abs(uv.y - horizon) * 2.0, 3.0));
  vec3 col = mix(GRAPH, sky, step(horizon, uv.y));
  // sun
  vec2 sun = vec2(0.68, horizon + 0.06);
  float sd = length((uv - sun) * vec2(uResolution.x / uResolution.y, 1.0));
  col = mix(col, VERM * 1.05, 1.0 - smoothstep(0.145, 0.155, sd));
  col = mix(col, BONE, (1.0 - smoothstep(0.105, 0.115, sd)) * 0.9);
  // water: horizontal strokes that widen as they approach
  if (uv.y < horizon) {
    float depth = (horizon - uv.y) / horizon;
    float rows = 34.0;
    float row = floor(uv.y * rows);
    float ry = fract(uv.y * rows);
    float wob = noise(vec2(uv.x * 6.0 + t * 0.35, row * 3.1));
    float dash = step(0.55, noise(vec2(uv.x * 22.0 + row, t * 0.2)));
    float stroke = (1.0 - smoothstep(0.1, 0.22, abs(ry - 0.5))) * dash * wob;
    float centreGlow = 1.0 - smoothstep(0.0, 0.5, abs(uv.x - sun.x + sin(t * 0.6 + row) * 0.01 * (1.0 + depth * 6.0)));
    col = mix(col, mix(SAND, VERM, centreGlow * 0.8), stroke * (0.35 + 0.5 * centreGlow) * (1.0 - depth * 0.5));
  }
  // shore road
  float road = 1.0 - smoothstep(0.0, 0.014, abs(uv.y - 0.12));
  col = mix(col, GRAPH * 0.8, road);
  float lane = step(0.5, fract(uv.x * 18.0 - t * 0.9)) * (1.0 - smoothstep(0.0, 0.006, abs(uv.y - 0.12)));
  col = mix(col, BONE, lane * 0.8);
  return col;
}

vec3 plateRails(vec2 uv, float t) {
  // 3 - EMBERLINE : sky rails converging on a vanishing point, embers on the line.
  vec2 p = uv - vec2(0.5, 0.36);
  float a = atan(p.y, p.x);
  float r = length(p);
  float lanes = 18.0;
  float lane = (a / 3.14159 + 0.5) * lanes;
  float fl = abs(fract(lane) - 0.5);
  float rail = 1.0 - smoothstep(0.03, 0.075, fl);
  vec3 col = mix(GRAPH, vec3(0.13, 0.10, 0.09), smoothstep(0.75, 0.0, r));
  // sky glow on the horizon
  col += VERM * 0.5 * smoothstep(0.55, 0.0, abs(uv.y - 0.36)) * smoothstep(0.75, 0.0, r) * 0.6;
  float fade = smoothstep(0.08, 0.42, r);
  col = mix(col, mix(SAND, BONE, 0.4), rail * fade * 0.55);
  // moving embers along each lane
  float cellIdx = floor(lane);
  float speed = 0.7 + hash(vec2(cellIdx, 3.0)) * 1.2;
  float run = fract(r * 2.6 - t * speed);
  float ember = (1.0 - smoothstep(0.0, 0.06, abs(fl - 0.5))) * (1.0 - smoothstep(0.0, 0.16, run));
  col = mix(col, VERM * 1.2, ember * fade);
  // frame ticks on the bottom edge
  float tickRow = step(0.93, uv.y) * step(0.5, fract(uv.x * 36.0));
  col = mix(col, BONE, tickRow * 0.35);
  return col;
}

vec3 plateDunes(vec2 uv, float t) {
  // 4 - DUNESKIMMER : layered dune ridges under a hard sun.
  vec3 col = mix(vec3(0.78, 0.74, 0.67), vec3(0.93, 0.90, 0.85), uv.y);
  vec2 sun = vec2(0.3, 0.72);
  float sd = length(uv - sun);
  col = mix(col, VERM, 1.0 - smoothstep(0.115, 0.125, sd));
  col = mix(col, BONE, (1.0 - smoothstep(0.06, 0.07, sd)) * 0.0);
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float y0 = 0.58 - fi * 0.13;
    float ridge = y0 + sin(uv.x * (3.2 + fi * 1.4) + fi * 2.1 + t * (0.12 + fi * 0.05)) * (0.07 - fi * 0.008)
                  + sin(uv.x * 11.0 + fi * 5.0 + t * 0.2) * 0.012;
    float below = 1.0 - smoothstep(ridge - 0.004, ridge + 0.004, uv.y);
    float lit = smoothstep(ridge - 0.06, ridge + 0.01, uv.y);
    vec3 dune = mix(vec3(0.24, 0.20, 0.16), vec3(0.55, 0.47, 0.36), lit);
    dune = mix(dune, vec3(0.16, 0.13, 0.11), fi * 0.16 * (1.0 - lit));
    col = mix(col, dune, below);
  }
  // skimmer wake: two short vermilion strokes crossing the front ridge
  vec2 w = uv - vec2(fract(t * 0.16) * 1.2 - 0.1, 0.15);
  float wake = (1.0 - smoothstep(0.0, 0.012, abs(w.y + w.x * 0.28))) * step(0.0, w.x) * step(w.x, 0.16);
  col = mix(col, VERM, wake * 0.85);
  return col;
}

vec3 plateRings(vec2 uv, float t) {
  // 5 - DOOMSDAY : an arena seen from above, rings closing in.
  vec2 p = (uv - 0.5) * vec2(uResolution.x / uResolution.y, 1.0);
  float r = length(p);
  float ang = atan(p.y, p.x);
  vec3 col = mix(vec3(0.10, 0.09, 0.085), GRAPH, smoothstep(0.0, 0.6, r));
  // ember glow from below
  col += VERM * 0.35 * smoothstep(0.5, 0.12, r) * (0.6 + 0.4 * noise(vec2(ang * 3.0, t * 0.4)));
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float ring = 0.16 + fi * 0.09 + sin(t * 0.5 + fi) * 0.004;
    float seg = step(0.35, fract(ang / 6.28318 * (10.0 + fi * 6.0) + t * (0.03 + fi * 0.02) + fi * 0.3));
    float l = 1.0 - smoothstep(0.0, 0.0055, abs(r - ring));
    col = mix(col, mix(BONE, VERM, fi * 0.3), l * seg * (0.85 - fi * 0.12));
  }
  // centre sigil
  col = mix(col, VERM, 1.0 - smoothstep(0.028, 0.034, r));
  // falling sky: diagonal meteors
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float seed = hash(vec2(fi, 7.0));
    float px = fract(seed + uv.x * 0.9 - (uv.y) * 0.6 + t * (0.05 + seed * 0.06));
    float trail = (1.0 - smoothstep(0.0, 0.035, abs(px - 0.5))) * smoothstep(0.2, 0.9, uv.y);
    col += BONE * trail * 0.35;
  }
  return col;
}

vec3 plateSteps(vec2 uv, float t) {
  // 6 - Stickman Vector : platform steps scrolling past a runner.
  float beat = 0.9;
  float phase = fract(t * beat);
  float jump = sin(phase * 3.14159);
  vec3 col = GRAPH;
  // horizon rule
  float ground = 0.3;
  col = mix(col, vec3(0.11, 0.108, 0.10), step(uv.y, ground));
  // scrolling step blocks
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float x = fract(fi / 6.0 - t * 0.18) * 1.3 - 0.15;
    float w = 0.11 + hash(vec2(fi, 2.0)) * 0.08;
    float y = ground + 0.02 + step(0.5, hash(vec2(fi, 9.0))) * 0.07;
    float inX = step(x, uv.x) * step(uv.x, x + w);
    float top = step(y, uv.y) * step(uv.y, y + 0.018);
    float body = step(x, uv.x) * step(uv.x, x + w) * step(y - 0.05, uv.y) * step(uv.y, y);
    col = mix(col, BONE, top * 0.95);
    col = mix(col, vec3(0.2, 0.19, 0.18), body * 0.9);
  }
  // runner: a square block with a vermilion core, in the air this half-beat
  vec2 rp = vec2(0.34, ground + 0.05 + jump * 0.18);
  vec2 rq = abs((uv - rp) * vec2(uResolution.x / uResolution.y, 1.0));
  float runner = 1.0 - smoothstep(0.028, 0.032, max(rq.x, rq.y));
  float core = 1.0 - smoothstep(0.011, 0.015, max(rq.x, rq.y));
  col = mix(col, BONE, runner);
  col = mix(col, VERM, core);
  // motion ticks behind the runner
  float ticks = step(0.5, fract(uv.x * 46.0 - t * 4.0)) * (1.0 - smoothstep(0.0, 0.004, abs(uv.y - rp.y))) * step(uv.x, rp.x - 0.04);
  col = mix(col, SAND, ticks * 0.5 * jump);
  // speed lines
  float line = step(0.985, fract(uv.y * 13.0 + t * 2.3)) * 0.08;
  col += line;
  return col;
}

vec3 plateColumns(vec2 uv, float t) {
  // 7 - Paper Portfolio : a printed page, bone stock, graphite rules.
  vec3 paper = vec3(0.945, 0.929, 0.902);
  vec3 ink = vec3(0.086, 0.086, 0.078);
  vec3 col = paper;
  // left margin rule
  col = mix(col, ink, (1.0 - smoothstep(0.0, 0.002, abs(uv.x - 0.12))) * 0.7);
  // masthead block
  float mast = step(0.2, uv.x) * step(uv.x, 0.62) * step(0.8, uv.y) * step(uv.y, 0.88);
  col = mix(col, ink, mast);
  // column of body "text"
  for (int i = 0; i < 14; i++) {
    float fi = float(i);
    float y = 0.7 - fi * 0.045;
    float w = 0.72 - hash(vec2(fi, 1.0)) * 0.22 - step(0.7, fract(fi * 0.37 + 0.2)) * 0.2;
    float line = step(0.2, uv.x) * step(uv.x, 0.2 + w * 0.62) * step(y, uv.y) * step(uv.y, y + 0.014);
    col = mix(col, ink, line * 0.82);
  }
  // italic serif swash: a vermilion underline that draws itself
  float draw = smoothstep(0.0, 0.6, fract(t * 0.12 + 0.35) * 2.0);
  float sw = abs(uv.y - (0.17 + sin(uv.x * 9.0) * 0.012));
  float swash = (1.0 - smoothstep(0.0, 0.012, sw)) * step(0.2, uv.x) * step(uv.x, 0.2 + 0.62 * draw);
  col = mix(col, VERM, swash);
  // page number
  float block = step(0.76, uv.x) * step(uv.x, 0.8) * step(0.08, uv.y) * step(uv.y, 0.11);
  col = mix(col, ink, block);
  return col;
}

void main() {
  float t = uTime;
  float v = floor(uVariant + 0.5);
  vec3 col;
  if (v < 0.5) col = plateContours(vUv, t);
  else if (v < 1.5) col = plateGrid(vUv, t);
  else if (v < 2.5) col = plateHorizon(vUv, t);
  else if (v < 3.5) col = plateRails(vUv, t);
  else if (v < 4.5) col = plateDunes(vUv, t);
  else if (v < 5.5) col = plateRings(vUv, t);
  else if (v < 6.5) col = plateSteps(vUv, t);
  else col = plateColumns(vUv, t);

  col = finish(col);
  gl_FragColor = vec4(col, 1.0);
}
