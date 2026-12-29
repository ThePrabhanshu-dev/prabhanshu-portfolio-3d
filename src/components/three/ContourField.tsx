import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import contourVert from '../../shaders/contour.vert.glsl?raw';
import contourFrag from '../../shaders/contour.frag.glsl?raw';
import { pointerState } from '../../lib/scroll';

function ContourQuad() {
  const strength = useRef(0);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: contourVert,
        fragmentShader: contourFrag,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uPointer: { value: new THREE.Vector2(0.5, 0.5) },
          uAspect: { value: 2 },
          uStrength: { value: 0 },
        },
      }),
    [],
  );

  useEffect(() => () => material.dispose(), [material]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    material.uniforms.uTime.value = state.clock.elapsedTime;
    const rect = state.gl.domElement.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const u = (pointerState.x - rect.left) / rect.width;
    const v = 1 - (pointerState.y - rect.top) / rect.height;
    const inside = u > 0 && u < 1 && v > 0 && v < 1;
    const ptr = material.uniforms.uPointer.value as THREE.Vector2;
    ptr.x = THREE.MathUtils.damp(ptr.x, THREE.MathUtils.clamp(u, 0, 1), 7, delta);
    ptr.y = THREE.MathUtils.damp(ptr.y, THREE.MathUtils.clamp(v, 0, 1), 7, delta);
    strength.current = THREE.MathUtils.damp(strength.current, inside ? 1 : 0, 3, delta);
    material.uniforms.uStrength.value = strength.current;
    material.uniforms.uAspect.value = rect.width / rect.height;
  });

  return (
    <mesh frustumCulled={false} material={material}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
}

/** Low, wide topographic field at the very bottom of the page. */
export function ContourField({ active }: { active: boolean }) {
  return (
    <Canvas
      className="footer-canvas"
      dpr={[1, 1.5]}
      frameloop={active ? 'always' : 'never'}
      gl={{ antialias: false, alpha: false, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0, 1], near: 0, far: 2 }}
      style={{ pointerEvents: 'none' }}
      aria-hidden="true"
    >
      <ContourQuad />
    </Canvas>
  );
}
