// Footer flourish: a slow topographic contour field in vermilion on obsidian.
// The pointer pushes a soft ripple through the field.
precision highp float;

uniform float uTime;
uniform vec2 uPointer; // 0..1 in plane space
uniform float uAspect;
uniform float uStrength;

varying vec2 vUv;

float hash(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.02 + 11.3;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = vUv;
  float aspect = uAspect;

  // pointer ripple: a damped ring that spreads from the cursor
  vec2 m = uPointer * vec2(aspect, 1.0);
  vec2 p = uv * vec2(aspect, 1.0);
  float d = length(p - m);
  float ripple = sin(d * 26.0 - uTime * 2.2) * exp(-d * 4.5) * 0.35 * uStrength;

  vec2 q = vec2(uv.x * aspect, uv.y) * 2.4;
  float field = fbm(q + vec2(uTime * 0.018, 0.0) + fbm(q * 1.6 - uTime * 0.01) * 0.7) + ripple;

  float band = field * 11.0;
  float minor = 1.0 - smoothstep(0.03, 0.07, abs(fract(band) - 0.5));
  float major = 1.0 - smoothstep(0.010, 0.028, abs(fract(band / 4.0) - 0.5));

  vec3 col = vec3(0.071, 0.071, 0.063);
  float fade = smoothstep(0.0, 0.35, uv.y) * smoothstep(1.0, 0.7, uv.y);
  col = mix(col, vec3(0.44, 0.42, 0.38), minor * 0.42 * fade);
  col = mix(col, vec3(0.878, 0.290, 0.165), major * 0.72 * fade);

  // a hot spot at the cursor gives the field a physical centre
  float glow = exp(-d * 5.5) * (0.25 + 0.35 * uStrength);
  col += vec3(0.878, 0.290, 0.165) * glow * 0.35;

  gl_FragColor = vec4(col, 1.0);
}
