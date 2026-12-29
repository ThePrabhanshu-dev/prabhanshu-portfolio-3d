// Fullscreen clip-space quad. The plane geometry is 2 x 2 so position.xy is already NDC.
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
