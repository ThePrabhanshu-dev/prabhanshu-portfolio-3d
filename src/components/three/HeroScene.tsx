import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { DialArtifact, type DialLayout } from './DialArtifact';

type HeroSceneProps = {
  layout: DialLayout;
  lowPower: boolean;
  /** False pauses the render loop (off-screen or preloader still up). */
  active: boolean;
  onReady: () => void;
  onHoverChange?: (hovering: boolean) => void;
};

/**
 * Hero canvas: transparent, so the page ground and grain show through.
 * Render loop is gated by the parent with IntersectionObserver.
 */
export function HeroScene({ layout, lowPower, active, onReady, onHoverChange }: HeroSceneProps) {
  return (
    <Canvas
      className="hero-canvas"
      dpr={lowPower ? [1, 1.5] : [1, 2]}
      frameloop={active ? 'always' : 'never'}
      camera={{ fov: 30, near: 0.1, far: 70, position: [0, 0.35, 11.6] }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ touchAction: 'pan-y' }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.16;
        gl.setClearColor(0x000000, 0);
      }}
    >
      <Suspense fallback={null}>
        <DialArtifact layout={layout} lowPower={lowPower} onReady={onReady} onHoverChange={onHoverChange} />
      </Suspense>
    </Canvas>
  );
}
