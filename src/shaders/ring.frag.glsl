// Precision-machined dial ring. Ticks, quadrant marks and an anodised sheen
// are all computed here, so there are no textures to load or dispose.
precision highp float;

uniform float uTime;
uniform float uProgress;
uniform float uHover;
uniform float uTicks;
uniform float uSeed;
uniform float uAccentSpan;
uniform vec3 uBase;
uniform vec3 uEngrave;
uniform vec3 uAccent;

varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vViewDir;
varying vec3 vLocal;

void main() {
  float x = vUv.x * uTicks;
  float idx = floor(x);
  float fx = fract(x);

  // every 5th tick is long, every 15th is a vermilion quadrant mark
  float major = step(0.5, fract((idx + uSeed) / 5.0));
  float quad = step(0.5, fract((idx + uSeed) / 15.0));

  float halfW = mix(0.075, 0.15, major);
  halfW = mix(halfW, 0.26, quad);
  float inX = 1.0 - smoothstep(halfW, halfW + 0.07, abs(fx - 0.5));

  float yBot = mix(0.40, 0.14, major);
  float yTop = mix(0.62, 0.86, major);
  yBot = mix(yBot, 0.04, quad);
  yTop = mix(yTop, 0.96, quad);
  float inY = smoothstep(yBot - 0.015, yBot + 0.015, vUv.y) * (1.0 - smoothstep(yTop - 0.015, yTop + 0.015, vUv.y));

  float tick = inX * inY;

  // index notch: one short accent mark per ring, at the reference angle
  float bandY = smoothstep(0.915, 0.94, vUv.y) * (1.0 - smoothstep(0.955, 0.98, vUv.y));
  float band = bandY * (1.0 - step(uAccentSpan, fract(vUv.x)));

  vec3 N = normalize(vNormalW);
  vec3 V = normalize(vViewDir);
  vec3 L = normalize(vec3(-0.45, 0.85, 0.55));
  float diff = 0.3 + 0.7 * max(dot(N, L), 0.0);
  float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);

  // fine circumferential brushing, stretched along the ring
  float brush = 0.93 + 0.07 * sin(vUv.y * 260.0 + sin(vUv.x * 90.0) * 1.5);
  float sheen = pow(max(dot(N, normalize(L + V)), 0.0), 22.0) * 0.35;

  vec3 col = uBase * diff * brush;
  col += vec3(0.62, 0.66, 0.72) * fres * 0.32;
  col += vec3(0.95, 0.93, 0.88) * sheen;

  // engraved tick: darken the groove; major ticks get a bone-white inlay
  vec3 inlay = mix(uEngrave, vec3(0.82, 0.8, 0.75), 0.62 + 0.2 * uHover);
  col = mix(col, uEngrave, tick * (1.0 - major) * 0.82);
  col = mix(col, inlay, tick * major * 0.9);

  // index notch: bone normally, accent when the pointer is on the dial
  vec3 bandCol = mix(uAccent, uAccent * 1.15, uHover);
  col = mix(col, bandCol, band * (0.75 + 0.25 * uHover));

  // calm the bottom edge so the ring reads as a solid machined part
  col *= 0.72 + 0.28 * smoothstep(0.0, 0.18, vUv.y);

  gl_FragColor = vec4(col, 1.0);
}
