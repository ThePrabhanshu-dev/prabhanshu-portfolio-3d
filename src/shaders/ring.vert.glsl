// Dial ring: an open cylinder whose side wall carries engraved tick marks.
varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vViewDir;
varying vec3 vLocal;

void main() {
  vUv = uv;
  vLocal = position;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vViewDir = normalize(cameraPosition - world.xyz);
  gl_Position = projectionMatrix * viewMatrix * world;
}
