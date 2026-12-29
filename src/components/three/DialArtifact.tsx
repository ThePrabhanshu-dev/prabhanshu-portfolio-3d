import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Environment, Lightformer, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import ringVert from '../../shaders/ring.vert.glsl?raw';
import ringFrag from '../../shaders/ring.frag.glsl?raw';
import faceVert from '../../shaders/face.vert.glsl?raw';
import faceFrag from '../../shaders/face.frag.glsl?raw';
import { pointerState, scrollState } from '../../lib/scroll';

export type DialLayout = 'wide' | 'narrow';

type DialArtifactProps = {
  layout: DialLayout;
  lowPower: boolean;
  onReady: () => void;
  onHoverChange?: (hovering: boolean) => void;
};

const ACCENT = '#e04a2a';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const damp = THREE.MathUtils.damp;

/** Procedural brushed-aluminium roughness map. No image files. */
function makeBrushedTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const g = canvas.getContext('2d');
  if (g) {
    g.fillStyle = '#7c7c7c';
    g.fillRect(0, 0, size, size);
    const cx = size / 2;
    const cy = size / 2;
    for (let i = 0; i < 2400; i++) {
      const r = 8 + Math.random() * size * 0.7;
      const a0 = Math.random() * Math.PI * 2;
      const len = 0.004 + Math.random() * 0.03;
      const shade = 88 + Math.floor(Math.random() * 80);
      g.strokeStyle = `rgba(${shade},${shade},${shade},${0.10 + Math.random() * 0.25})`;
      g.lineWidth = 0.5 + Math.random() * 1.3;
      g.beginPath();
      g.arc(cx, cy, r, a0, a0 + len);
      g.stroke();
    }
    for (let i = 0; i < 9000; i++) {
      const shade = Math.random() > 0.5 ? 200 : 40;
      g.fillStyle = `rgba(${shade},${shade},${shade},${Math.random() * 0.06})`;
      g.fillRect(Math.random() * size, Math.random() * size, 1, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

/** Soft contact shadow blob that sits under the sculpture. */
function makeShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const g = canvas.getContext('2d');
  if (g) {
    const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(0,0,0,0.62)');
    grad.addColorStop(0.45, 'rgba(0,0,0,0.34)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
  }
  return new THREE.CanvasTexture(canvas);
}

function ReadySignal({ onReady }: { onReady: () => void }) {
  const fired = useRef(false);
  useFrame(() => {
    if (fired.current) return;
    fired.current = true;
    onReady();
  });
  return null;
}

/** Raised, tick-marked ring baked into an open cylinder. */
function DialRing({
  radius,
  height,
  z,
  ticks,
  seed,
  base,
  engrave,
  material,
}: {
  radius: number;
  height: number;
  z: number;
  ticks: number;
  seed: number;
  base: string;
  engrave: string;
  material: THREE.ShaderMaterial;
}) {
  const uniforms = useMemo(
    () => ({
      uTicks: { value: ticks },
      uSeed: { value: seed },
      uBase: { value: new THREE.Color(base) },
      uEngrave: { value: new THREE.Color(engrave) },
      uAccentSpan: { value: 0.012 },
    }),
    [ticks, seed, base, engrave],
  );

  useEffect(() => {
    for (const [key, value] of Object.entries(uniforms)) {
      material.uniforms[key] = value;
    }
  }, [material, uniforms]);

  return (
    <mesh position={[0, 0, z]} rotation={[Math.PI / 2, 0, 0]} material={material}>
      <cylinderGeometry args={[radius, radius, height, 180, 1, true]} />
    </mesh>
  );
}

export function DialArtifact({ layout, lowPower, onReady, onHoverChange }: DialArtifactProps) {
  const camera = useThree((s) => s.camera);
  const rig = useRef<THREE.Group>(null);
  const spinA = useRef<THREE.Group>(null);
  const spinB = useRef<THREE.Group>(null);
  const prisms = useRef<THREE.Group>(null);
  const blade = useRef<THREE.Mesh>(null);
  const keyLight = useRef<THREE.DirectionalLight>(null);
  const hover = useRef({ value: 0, target: 0 });
  const lookAt = useMemo(() => new THREE.Vector3(), []);
  const wide = layout === 'wide';

  const brushed = useMemo(() => makeBrushedTexture(), []);
  const shadowTex = useMemo(() => makeShadowTexture(), []);

  const ringA = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: ringVert,
        fragmentShader: ringFrag,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: 0 },
          uProgress: { value: 0 },
          uHover: { value: 0 },
          uTicks: { value: 90 },
          uSeed: { value: 0 },
          uAccentSpan: { value: 0.012 },
          uBase: { value: new THREE.Color('#26261f') },
          uEngrave: { value: new THREE.Color('#0b0b0a') },
          uAccent: { value: new THREE.Color(ACCENT) },
        },
      }),
    [],
  );

  const ringB = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: ringVert,
        fragmentShader: ringFrag,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: 0 },
          uProgress: { value: 0 },
          uHover: { value: 0 },
          uTicks: { value: 60 },
          uSeed: { value: 7 },
          uAccentSpan: { value: 0.024 },
          uBase: { value: new THREE.Color('#8e8779') },
          uEngrave: { value: new THREE.Color('#2a2723') },
          uAccent: { value: new THREE.Color(ACCENT) },
        },
      }),
    [],
  );

  // Face plates: the tick scales that stay readable when the camera turns to plan view.
  const faceA = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: faceVert,
        fragmentShader: faceFrag,
        uniforms: {
          uTicks: { value: 90 },
          uSeed: { value: 0 },
          uRIn: { value: 1.74 },
          uROut: { value: 2.1 },
          uHover: { value: 0 },
          uBase: { value: new THREE.Color('#3a3832') },
          uEngrave: { value: new THREE.Color('#0c0c0a') },
          uInlay: { value: new THREE.Color('#ddd7cb') },
          uAccent: { value: new THREE.Color(ACCENT) },
        },
      }),
    [],
  );

  const faceB = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: faceVert,
        fragmentShader: faceFrag,
        uniforms: {
          uTicks: { value: 60 },
          uSeed: { value: 7 },
          uRIn: { value: 1.22 },
          uROut: { value: 1.56 },
          uHover: { value: 0 },
          uBase: { value: new THREE.Color('#8f8879') },
          uEngrave: { value: new THREE.Color('#2a2723') },
          uInlay: { value: new THREE.Color('#f1ece2') },
          uAccent: { value: new THREE.Color(ACCENT) },
        },
      }),
    [],
  );

  const ceramic = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#e6ddcb',
        roughness: 0.74,
        metalness: 0,
        clearcoat: 0.22,
        clearcoatRoughness: 0.55,
        sheen: 0.45,
        sheenRoughness: 0.8,
        sheenColor: new THREE.Color('#fff1df'),
        emissive: new THREE.Color(ACCENT),
        emissiveIntensity: 0,
      }),
    [],
  );

  const glass = useMemo(() => {
    if (lowPower) {
      return new THREE.MeshPhysicalMaterial({
        color: '#dcd5c6',
        roughness: 0.08,
        metalness: 0,
        transparent: true,
        opacity: 0.46,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
      });
    }
    return new THREE.MeshPhysicalMaterial({
      color: '#efe8db',
      roughness: 0.055,
      metalness: 0,
      transmission: 1,
      thickness: 1.15,
      ior: 1.48,
      attenuationColor: new THREE.Color('#d9b48c'),
      attenuationDistance: 1.4,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.25,
    });
  }, [lowPower]);

  useEffect(() => {
    return () => {
      brushed.dispose();
      shadowTex.dispose();
      ringA.dispose();
      ringB.dispose();
      faceA.dispose();
      faceB.dispose();
      ceramic.dispose();
      glass.dispose();
    };
  }, [brushed, shadowTex, ringA, ringB, faceA, faceB, ceramic, glass]);

  const handleOver = (e: ThreeEvent<PointerEvent>) => {
    if (e.pointerType !== 'mouse') return;
    e.stopPropagation();
    hover.current.target = 1;
    onHoverChange?.(true);
  };

  const handleOut = (e: ThreeEvent<PointerEvent>) => {
    if (e.pointerType !== 'mouse') return;
    e.stopPropagation();
    hover.current.target = 0;
    onHoverChange?.(false);
  };

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const p = clamp01(scrollState.hero);
    const ps = p * p * (3 - 2 * p);
    const h = hover.current;
    h.value = damp(h.value, h.target, 5, delta);

    const rigGroup = rig.current;
    if (rigGroup) {
      // Wide framing keeps the dial right of the headline; narrow framing sits it above the copy.
      const basePos: [number, number, number] = wide ? [2.36, 0.02, 0] : [0, 2.32, 0];
      const baseScale = wide ? 0.8 : 0.44;
      rigGroup.position.x = basePos[0] + ps * (wide ? 1.0 : 0);
      rigGroup.position.y = basePos[1] + ps * (wide ? 0.24 : 0.1) + h.value * 0.04;
      rigGroup.position.z = ps * 0.45;
      const s = baseScale * (1 + ps * 0.05 + h.value * 0.02);
      rigGroup.scale.setScalar(damp(rigGroup.scale.x, s, 4, delta));
      rigGroup.rotation.x = damp(rigGroup.rotation.x, -0.3 - ps * 0.42 - pointerState.ny * 0.11, 4.5, delta);
      rigGroup.rotation.y = damp(rigGroup.rotation.y, 0.3 - ps * 0.62 + pointerState.nx * 0.2, 4.5, delta);
      rigGroup.rotation.z = damp(rigGroup.rotation.z, 0.06 - ps * 0.13, 4.5, delta);
    }

    // Scroll-driven camera orbit: three-quarter hero view to a specimensheet plan view.
    const from = wide ? { x: 0, y: 0.35, z: 11.6 } : { x: 0, y: 0.2, z: 13.8 };
    const to = wide ? { x: -2.4, y: 4.8, z: 9.2 } : { x: -1.0, y: 5.8, z: 12.0 };
    const lookFrom = wide ? { x: 0.98, y: 0.0, z: 0 } : { x: 0, y: 0.2, z: 0 };
    const lookTo = wide ? { x: 2.3, y: 0.28, z: 0.2 } : { x: 0, y: 1.0, z: 0.2 };
    camera.position.x = damp(camera.position.x, lerp(from.x, to.x, ps), 3, delta);
    camera.position.y = damp(camera.position.y, lerp(from.y, to.y, ps), 3, delta);
    camera.position.z = damp(camera.position.z, lerp(from.z, to.z, ps), 3, delta);
    lookAt.set(lerp(lookFrom.x, lookTo.x, ps), lerp(lookFrom.y, lookTo.y, ps), lerp(lookFrom.z, lookTo.z, ps));
    camera.lookAt(lookAt);

    if (spinA.current) spinA.current.rotation.z = t * 0.07 + ps * 2.4;
    if (spinB.current) spinB.current.rotation.z = -t * 0.11 - ps * 3.6;
    if (prisms.current) prisms.current.rotation.z = t * 0.02 + ps * 0.7 + h.value * 0.22;

    if (blade.current) {
      blade.current.scale.z = 1 + h.value * 0.4;
      const mat = blade.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.45 + 0.25 * Math.sin(t * 2.2) + h.value * 0.5;
    }

    ceramic.emissiveIntensity = h.value * 0.08;

    if (keyLight.current) {
      keyLight.current.intensity = lerp(1.5, 2.3, ps);
      keyLight.current.color.setRGB(lerp(1.0, 1.0, ps), lerp(0.95, 0.78, ps), lerp(0.88, 0.6, ps));
    }

    for (const mat of [ringA, ringB]) {
      mat.uniforms.uTime.value = t;
      mat.uniforms.uProgress.value = ps;
      mat.uniforms.uHover.value = h.value;
    }
    faceA.uniforms.uHover.value = h.value;
    faceB.uniforms.uHover.value = h.value;
  });

  return (
    <>
      <ReadySignal onReady={onReady} />

      <ambientLight intensity={0.14} />
      <directionalLight ref={keyLight} position={[-3.5, 4.5, 7.5]} intensity={2.4} color="#fff4e6" />
      <directionalLight position={[5, 2.4, -3.5]} intensity={1.7} color="#ffd9b0" />
      <directionalLight position={[1.5, -1, 9]} intensity={0.9} color="#fff0e2" />

      <Environment resolution={lowPower ? 128 : 256} frames={1}>
        <Lightformer form="rect" intensity={3.2} color="#fff3e2" position={[0.5, 4, 3]} scale={[9, 4, 1]} />
        <Lightformer form="rect" intensity={3.2} color="#c6d5ea" position={[-5.5, 1.2, -1.5]} scale={[2.4, 9, 1]} />
        <Lightformer form="rect" intensity={1.3} color="#ffd1a4" position={[4.5, -3.2, 2.2]} scale={[6, 1.4, 1]} />
        <Lightformer form="circle" intensity={2.0} color="#ff6a3d" position={[5.2, 2.4, 3]} scale={1.5} />
        <Lightformer form="ring" intensity={1.6} color="#eae6df" position={[0, 0, 6]} scale={3.2} />
      </Environment>

      {/* soft contact shadow under the sculpture */}
      <mesh position={[wide ? 2.3 : 0.02, wide ? -2.35 : -1.35, -1.3]} rotation={[-Math.PI / 2, 0, 0]} scale={[5.6, 3.4, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} opacity={0.85} />
      </mesh>

      <group ref={rig} position={wide ? [2.36, 0.02, 0] : [0, 1.86, 0]} scale={wide ? 0.8 : 0.55}>
        {/* brushed aluminium base plate */}
        <mesh position={[0, 0, -0.08]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[2.55, 2.55, 0.16, 128]} />
          <meshStandardMaterial
            color="#393731"
            metalness={0.84}
            roughness={0.46}
            roughnessMap={brushed}
            bumpMap={brushed}
            bumpScale={0.6}
          />
        </mesh>

        {/* outer drum + engraved tick ring */}
        <mesh position={[0, 0, 0.17]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[2.15, 2.15, 0.34, 128]} />
          <meshStandardMaterial color="#1d1d19" metalness={0.82} roughness={0.5} />
        </mesh>
        <group ref={spinA}>
          <mesh position={[0, 0, 0.345]} material={faceA}>
            <ringGeometry args={[1.74, 2.1, 180, 1]} />
          </mesh>
          <DialRing radius={2.18} height={0.34} z={0.17} ticks={90} seed={0} base="#26261f" engrave="#0b0b0a" material={ringA} />
          {/* vermilion index blade riding the rim */}
          <mesh ref={blade} position={[0, 2.33, 0.3]}>
            <boxGeometry args={[0.075, 0.36, 0.12]} />
            <meshStandardMaterial color={ACCENT} emissive={ACCENT} emissiveIntensity={0.35} roughness={0.42} metalness={0.15} />
          </mesh>
        </group>

        {/* mid drum + lighter anodised tick ring */}
        <mesh position={[0, 0, 0.25]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.6, 1.6, 0.5, 96]} />
          <meshStandardMaterial
            color="#5f5a51"
            metalness={0.9}
            roughness={0.36}
            roughnessMap={brushed}
          />
        </mesh>
        <group ref={spinB}>
          <mesh position={[0, 0, 0.505]} material={faceB}>
            <ringGeometry args={[1.22, 1.56, 160, 1]} />
          </mesh>
          <DialRing radius={1.62} height={0.5} z={0.25} ticks={60} seed={7} base="#8e8779" engrave="#2a2723" material={ringB} />
        </group>

        {/* machined bezel */}
        <mesh position={[0, 0, 0.5]}>
          <torusGeometry args={[1.14, 0.075, 24, 128]} />
          <meshStandardMaterial color="#c8c1b3" metalness={1} roughness={0.22} envMapIntensity={1.1} />
        </mesh>

        {/* smoked glass lens */}
        <mesh position={[0, 0, 0.66]} rotation={[Math.PI / 2, 0, 0]} material={glass}>
          <cylinderGeometry args={[0.98, 0.98, 0.34, 96]} />
        </mesh>

        {/* stacked bone-ceramic prisms rising through the lens */}
        <group ref={prisms} onPointerOver={handleOver} onPointerOut={handleOut}>
          <RoundedBox args={[1.2, 1.2, 0.3]} radius={0.035} smoothness={4} position={[0, 0, 0.42]} rotation={[0, 0, 0.62]} material={ceramic} />
          <RoundedBox args={[0.84, 0.84, 0.3]} radius={0.03} smoothness={4} position={[0, 0, 0.86]} rotation={[0, 0, 0.26]} material={ceramic} />
          <RoundedBox args={[0.46, 0.46, 0.28]} radius={0.025} smoothness={4} position={[0, 0, 1.16]} rotation={[0, 0, -0.52]} material={ceramic} />
        </group>

        {/* titanium rim bolts */}
        {[0.6, 2.7, 4.8].map((angle) => (
          <mesh key={angle} position={[Math.cos(angle) * 2.44, Math.sin(angle) * 2.44, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.07, 6]} />
            <meshStandardMaterial color="#8d877b" metalness={1} roughness={0.32} />
          </mesh>
        ))}
      </group>
    </>
  );
}
