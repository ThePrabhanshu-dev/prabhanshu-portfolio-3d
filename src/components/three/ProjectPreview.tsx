import { useEffect, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import previewVert from '../../shaders/preview.vert.glsl?raw';
import previewFrag from '../../shaders/preview.frag.glsl?raw';
import { previewPointer } from '../../lib/scroll';

type PreviewProps = {
  variant: number;
  active: boolean;
};

function PreviewQuad({ variant, active }: PreviewProps) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: previewVert,
        fragmentShader: previewFrag,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uVariant: { value: variant },
          uHover: { value: 0 },
          uPointer: { value: new THREE.Vector2(0.5, 0.5) },
          uResolution: { value: new THREE.Vector2(352, 236) },
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => () => material.dispose(), [material]);
  useEffect(() => {
    material.uniforms.uVariant.value = variant;
  }, [material, variant]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uHover.value = THREE.MathUtils.damp(
      material.uniforms.uHover.value as number,
      active ? 1 : 0,
      6,
      delta,
    );
    const ptr = material.uniforms.uPointer.value as THREE.Vector2;
    ptr.x = THREE.MathUtils.damp(ptr.x, previewPointer.u, 10, delta);
    ptr.y = THREE.MathUtils.damp(ptr.y, previewPointer.v, 10, delta);
  });

  return (
    <mesh frustumCulled={false} material={material}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
}

/**
 * The floating shader plate that follows the cursor over the works index.
 * Mounted only on fine-pointer desktops; paused whenever no row is hovered.
 */
export function ProjectPreviewCanvas({ variant, active }: PreviewProps) {
  return (
    <Canvas
      className="preview-canvas"
      dpr={[1, 1.75]}
      frameloop={active ? 'always' : 'never'}
      gl={{ antialias: false, alpha: false, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0, 1], near: 0, far: 2 }}
      style={{ pointerEvents: 'none' }}
    >
      <PreviewQuad variant={variant} active={active} />
    </Canvas>
  );
}
