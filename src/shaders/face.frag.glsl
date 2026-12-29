// Engraved face plate for a dial ring. Radial ticks, a brushed sheen and one
// vermilion zero notch at the +X axis. Visible from the front and in plan view.
precision highp float;

uniform float uTicks;
uniform float uSeed;
uniform float uRIn;
uniform float uROut;
uniform float uHover;
uniform vec3 uBase;
uniform vec3 uEngrave;
uniform vec3 uInlay;
uniform vec3 uAccent;

varying vec2 vPos;

void main() {
  float r = length(vPos);
  float rn = clamp((r - uRIn) / (uROut - uRIn), 0.0, 1.0);

  // angle normalised to -1..1 (=-pi..pi)
  float a = atan(vPos.y, vPos.x) / 3.14159265;
  float t = (a * 0.5 + 0.5) * uTicks + uSeed;
  float idx = floor(t);
  float f = fract(t);

  float major = step(0.5, fract((idx + uSeed) / 5.0));
  float quad = step(0.5, fract((idx + uSeed) / 15.0));

  float w = mix(0.1, 0.19, major);
  w = mix(w, 0.3, quad);
  float lo = mix(0.42, 0.16, major);
  lo = mix(lo, 0.05, quad);
  float hi = mix(0.62, 0.88, major);
  hi = mix(hi, 0.97, quad);

  float ang = 1.0 - smoothstep(w, w + 0.09, abs(f - 0.5));
  float radial = smoothstep(lo - 0.015, lo + 0.015, rn) * (1.0 - smoothstep(hi - 0.015, hi + 0.015, rn));
  float tick = ang * radial;

  // zero notch at angle 0; abs(sin(a * pi/2)) avoids the +-pi seam atan() creates
  float notchA = 1.0 - smoothstep(0.012, 0.03, abs(sin(a * 1.5707963)));
  float notchR = smoothstep(0.02, 0.04, rn) * (1.0 - smoothstep(0.93, 0.965, rn));
  float notch = notchA * notchR;

  // concentric brushing + soft key light from the upper left
  float brush = 0.9 + 0.1 * sin(r * 190.0 + sin(a * 40.0) * 1.2);
  float sweep = 0.5 + 0.5 * cos(a * 4.712 - 0.9);
  vec3 col = uBase * (0.5 + 0.6 * sweep) * brush;

  // chamfer highlight on the inner and outer edges
  float edge = smoothstep(0.92, 1.0, rn) + (1.0 - smoothstep(0.0, 0.07, rn));
  col += vec3(0.82, 0.8, 0.74) * edge * 0.16;

  col = mix(col, uEngrave, tick * (1.0 - major) * 0.86);
  col = mix(col, uInlay, tick * major * 0.9);
  col = mix(col, uAccent, notch * (0.82 + 0.18 * uHover));

  gl_FragColor = vec4(col, 1.0);
}
