"use client";

import { useMemo, useRef, useEffect, type MutableRefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Text, useTexture } from "@react-three/drei";
import * as THREE from "three";

interface SceneProps {
  progressRef: MutableRefObject<number>;
  mouseRef: MutableRefObject<{ x: number; y: number }>;
  fontUrl?: string;
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/** Generate a soft radial fog/glow canvas texture in memory (no extra network request). */
function createSoftGlowTexture(innerColor: string, midColor: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.45, midColor);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/** Sculpted expressive dark human silhouette using smooth Bezier THREE.Shape curves. */
function HumanSilhouette({ progressRef }: { progressRef: MutableRefObject<number> }) {
  const groupRef = useRef<THREE.Group>(null);
  const haloMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const { geometry, haloTex } = useMemo(() => {
    const shape = new THREE.Shape();
    // Standing poised figure facing into the forest clearing, wearing a flowing long coat
    shape.moveTo(-0.56, -2.55);
    shape.lineTo(-0.48, -1.6);
    shape.bezierCurveTo(-0.46, -1.0, -0.52, -0.45, -0.56, 0.08);
    // Left arm & outer coat contour
    shape.bezierCurveTo(-0.59, 0.56, -0.52, 0.94, -0.34, 1.07);
    // Left shoulder to neck
    shape.bezierCurveTo(-0.24, 1.13, -0.14, 1.15, -0.11, 1.24);
    shape.lineTo(-0.1, 1.38);
    // Hair & head left side
    shape.bezierCurveTo(-0.22, 1.41, -0.26, 1.56, -0.24, 1.72);
    shape.bezierCurveTo(-0.22, 1.9, -0.1, 1.99, 0.01, 1.99);
    // Head top & right side
    shape.bezierCurveTo(0.14, 1.99, 0.25, 1.88, 0.26, 1.7);
    shape.bezierCurveTo(0.28, 1.52, 0.21, 1.39, 0.11, 1.36);
    shape.lineTo(0.12, 1.23);
    // Right neck to shoulder
    shape.bezierCurveTo(0.16, 1.14, 0.28, 1.12, 0.37, 1.05);
    // Right sleeve & subtle waist curve
    shape.bezierCurveTo(0.54, 0.91, 0.58, 0.54, 0.55, 0.06);
    // Right coat hem flowing down
    shape.bezierCurveTo(0.51, -0.52, 0.49, -1.1, 0.58, -2.55);
    shape.lineTo(0.22, -2.55);
    shape.lineTo(0.18, -1.85);
    shape.bezierCurveTo(0.12, -1.65, 0.06, -1.62, 0.01, -1.82);
    shape.lineTo(-0.04, -2.55);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.028,
      bevelSegments: 4,
      curveSegments: 24,
    });
    geo.center();

    const tex = createSoftGlowTexture(
      "rgba(96, 165, 250, 0.34)",
      "rgba(56, 120, 170, 0.14)"
    );
    return { geometry: geo, haloTex: tex };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      haloTex.dispose();
    };
  }, [geometry, haloTex]);

  useFrame((state) => {
    const p = progressRef.current;
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      // Subtle breathing motion while staying firmly anchored in foreground
      groupRef.current.position.y = -0.35 + Math.sin(t * 1.1) * 0.025 - p * 0.25;
      groupRef.current.position.z = 0.8 + p * 0.55;
      const scale = 1.0 + p * 0.08;
      groupRef.current.scale.setScalar(scale);
    }
    if (haloMatRef.current) {
      const reveal = smoothstep(0.12, 0.55, p);
      haloMatRef.current.opacity = 0.34 + reveal * 0.42 - smoothstep(0.82, 1, p) * 0.35;
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.35, 0.8]} renderOrder={5}>
      {/* Atmospheric warm backlight halo directly behind silhouette */}
      <mesh position={[0, 0.35, -0.55]} renderOrder={3}>
        <planeGeometry args={[8.5, 7.2]} />
        <meshBasicMaterial
          ref={haloMatRef}
          map={haloTex}
          transparent
          opacity={0.4}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Main dark human silhouette */}
      <mesh geometry={geometry} castShadow renderOrder={6}>
        <meshStandardMaterial
          color="#030504"
          roughness={0.92}
          metalness={0.12}
          envMapIntensity={0.2}
        />
      </mesh>
    </group>
  );
}

/** Procedural pine/cedar tree constructed from tapered bark trunk + irregular canopy tiers. */
interface TreeSpec {
  id: number;
  side: -1 | 1;
  baseX: number;
  baseY: number;
  baseZ: number;
  height: number;
  radius: number;
  swayOffset: number;
  tint: string;
}

function PineTree({
  spec,
  progressRef,
}: {
  spec: TreeSpec;
  progressRef: MutableRefObject<number>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const trunkMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const foliageRefs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);

  const tiers = useMemo(() => {
    const count = 6;
    return Array.from({ length: count }, (_, i) => {
      const ratio = i / (count - 1);
      return {
        y: spec.height * (0.28 + ratio * 0.62),
        radius: spec.radius * (1.12 - ratio * 0.72),
        tierH: spec.height * (0.27 - ratio * 0.08),
        rotY: (spec.id * 1.7 + i * 2.1) % (Math.PI * 2),
      };
    });
  }, [spec.height, spec.radius, spec.id]);

  useFrame((state) => {
    const p = progressRef.current;
    const t = state.clock.getElapsedTime();

    // Trees on left & right part outward and fade smoothly as user scrolls into About
    const depthFactor = 1 + (spec.baseZ + 12) * 0.045;
    const part = smoothstep(0.32, 0.94, p);
    const fade = 1 - smoothstep(0.45, 0.96, p);

    if (groupRef.current) {
      groupRef.current.position.x = spec.baseX + spec.side * part * 5.2 * depthFactor;
      groupRef.current.position.z = spec.baseZ + p * 2.2;
      groupRef.current.position.y = spec.baseY - part * 0.35;
      groupRef.current.rotation.z =
        Math.sin(t * 0.45 + spec.swayOffset) * 0.012 + spec.side * part * 0.06;
      groupRef.current.visible = fade > 0.02;
    }

    if (trunkMatRef.current) {
      trunkMatRef.current.opacity = fade;
    }
    for (const mat of foliageRefs.current) {
      if (mat) mat.opacity = fade;
    }
  });

  return (
    <group
      ref={groupRef}
      position={[spec.baseX, spec.baseY, spec.baseZ]}
      renderOrder={spec.baseZ > 0 ? 7 : 2}
    >
      {/* Tapered cedar trunk */}
      <mesh position={[0, spec.height * 0.44, 0]} castShadow>
        <cylinderGeometry args={[spec.radius * 0.065, spec.radius * 0.16, spec.height * 0.88, 7]} />
        <meshStandardMaterial
          ref={trunkMatRef}
          color="#0a0e0c"
          roughness={0.96}
          metalness={0.02}
          transparent
          opacity={1}
        />
      </mesh>

      {/* Layered evergreen boughs */}
      {tiers.map((tier, idx) => (
        <mesh
          key={idx}
          position={[0, tier.y, 0]}
          rotation={[0, tier.rotY, 0]}
          castShadow
        >
          <coneGeometry args={[tier.radius, tier.tierH, 7, 1]} />
          <meshStandardMaterial
            ref={(el) => {
              foliageRefs.current[idx] = el;
            }}
            color={spec.tint}
            roughness={0.92}
            metalness={0.05}
            transparent
            opacity={1}
          />
        </mesh>
      ))}
    </group>
  );
}

function ForestAisle({ progressRef }: { progressRef: MutableRefObject<number> }) {
  const trees = useMemo<TreeSpec[]>(() => {
    const specs: TreeSpec[] = [];
    const palette = ["#081410", "#0b1a14", "#0d1f18", "#07110d", "#10241c"];

    // Balanced left & right forest corridor with natural depth staggering
    const leftCoords: Array<[number, number, number, number]> = [
      [-5.1, 2.2, 8.2, 1.8],
      [-3.8, -0.6, 7.6, 1.55],
      [-6.5, -1.8, 9.2, 2.0],
      [-3.3, -3.6, 7.2, 1.38],
      [-5.2, -5.2, 8.8, 1.8],
      [-7.4, -7.2, 10.2, 2.1],
      [-4.1, -8.5, 8.4, 1.5],
      [-6.2, -10.8, 9.6, 1.9],
      [-3.1, -12.0, 7.9, 1.45],
    ];

    const rightCoords: Array<[number, number, number, number]> = [
      [5.0, 2.0, 8.4, 1.85],
      [3.9, -0.9, 7.4, 1.52],
      [6.4, -2.2, 9.4, 2.05],
      [3.4, -3.9, 7.1, 1.35],
      [5.4, -5.6, 8.7, 1.75],
      [7.2, -7.5, 10.4, 2.15],
      [4.2, -8.8, 8.2, 1.55],
      [6.0, -11.2, 9.8, 1.95],
      [3.3, -12.4, 8.0, 1.42],
    ];

    leftCoords.forEach(([x, z, h, r], i) => {
      specs.push({
        id: i + 1,
        side: -1,
        baseX: x,
        baseY: -3.2,
        baseZ: z,
        height: h,
        radius: r,
        swayOffset: i * 0.9,
        tint: palette[i % palette.length],
      });
    });

    rightCoords.forEach(([x, z, h, r], i) => {
      specs.push({
        id: i + 20,
        side: 1,
        baseX: x,
        baseY: -3.2,
        baseZ: z,
        height: h,
        radius: r,
        swayOffset: i * 1.15 + 0.5,
        tint: palette[(i + 2) % palette.length],
      });
    });

    return specs;
  }, []);

  return (
    <group>
      {trees.map((spec) => (
        <PineTree key={spec.id} spec={spec} progressRef={progressRef} />
      ))}
    </group>
  );
}

/** 3D Typography "MY PORTFOLIO" positioned behind the dark human silhouette. */
function HeroTypography3D({
  progressRef,
  fontUrl,
}: {
  progressRef: MutableRefObject<number>;
  fontUrl?: string;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const { size } = useThree();
  const aspect = size.width / Math.max(size.height, 1);
  const responsiveScale = Math.min(1, Math.max(0.54, aspect / 1.45));

  const mainMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const subMatRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(() => {
    const p = progressRef.current;
    // Emerges cleanly behind silhouette as scroll starts, holds through mid-hero, dissolves into About
    const fadeIn = smoothstep(0.08, 0.36, p);
    const fadeOut = 1 - smoothstep(0.76, 0.98, p);
    const opacity = fadeIn * fadeOut;

    if (groupRef.current) {
      groupRef.current.position.z = -3.8 + smoothstep(0.04, 0.55, p) * 2.15;
      groupRef.current.position.y = 0.28 + smoothstep(0.05, 0.5, p) * 0.48 - smoothstep(0.75, 1, p) * 0.25;
      const scale = responsiveScale * (0.9 + smoothstep(0.08, 0.55, p) * 0.14);
      groupRef.current.scale.setScalar(scale);
    }

    if (mainMatRef.current) {
      mainMatRef.current.opacity = Math.max(0.02, opacity);
    }
    if (subMatRef.current) {
      subMatRef.current.opacity = opacity * 0.85;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.35, -3.5]} renderOrder={4}>
      {/* Extruded depth shadow copy for authentic 3D thickness */}
      <Text
        position={[0, 0.46, -0.18]}
        fontSize={0.44}
        letterSpacing={0.55}
        color="#1a1f1c"
        anchorX="center"
        anchorY="middle"
        font={fontUrl}
        renderOrder={3}
      >
        MY
        <meshBasicMaterial color="#0b120e" transparent opacity={0.45} depthWrite={false} />
      </Text>

      <Text
        position={[0, 0.46, 0]}
        fontSize={0.44}
        letterSpacing={0.55}
        anchorX="center"
        anchorY="middle"
        font={fontUrl}
        renderOrder={4}
      >
        MY
        <meshStandardMaterial
          ref={subMatRef}
          color="#93c5fd"
          emissive="#3b82f6"
          emissiveIntensity={0.35}
          roughness={0.32}
          metalness={0.3}
          transparent
          opacity={0}
          depthWrite={false}
        />
      </Text>

      {/* Main extruded shadow layer */}
      <Text
        position={[0.04, -0.34, -0.22]}
        fontSize={1.3}
        letterSpacing={0.08}
        anchorX="center"
        anchorY="middle"
        font={fontUrl}
        renderOrder={3}
      >
        PORTFOLIO
        <meshBasicMaterial color="#05080f" transparent opacity={0.62} depthWrite={false} />
      </Text>

      {/* Main glowing 3D bold geometric text */}
      <Text
        position={[0, -0.3, 0]}
        fontSize={1.3}
        letterSpacing={0.08}
        anchorX="center"
        anchorY="middle"
        font={fontUrl}
        renderOrder={4}
      >
        PORTFOLIO
        <meshStandardMaterial
          ref={mainMatRef}
          color="#ffffff"
          emissive="#93c5fd"
          emissiveIntensity={0.2}
          roughness={0.25}
          metalness={0.18}
          transparent
          opacity={0}
          depthWrite={false}
        />
      </Text>
    </group>
  );
}

/** Atmospheric drifting ground mist layers + distant photographed forest backdrop. */
function ForestAtmosphere({ progressRef }: { progressRef: MutableRefObject<number> }) {
  const backdropTex = useTexture("/images/hero-backdrop.jpg");
  const mist1Ref = useRef<THREE.Mesh>(null);
  const mist2Ref = useRef<THREE.Mesh>(null);
  const backdropMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const mistTex = useMemo(
    () =>
      createSoftGlowTexture(
        "rgba(186, 214, 235, 0.22)",
        "rgba(58, 92, 120, 0.08)"
      ),
    []
  );

  useEffect(() => {
    backdropTex.colorSpace = THREE.SRGBColorSpace;
    return () => {
      mistTex.dispose();
    };
  }, [backdropTex, mistTex]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const p = progressRef.current;

    if (mist1Ref.current) {
      mist1Ref.current.position.x = Math.sin(t * 0.14) * 1.8;
      mist1Ref.current.position.y = -1.6 + Math.cos(t * 0.18) * 0.15;
    }
    if (mist2Ref.current) {
      mist2Ref.current.position.x = Math.cos(t * 0.11) * 2.2;
      mist2Ref.current.position.y = -1.0 + Math.sin(t * 0.16) * 0.18;
    }
    if (backdropMatRef.current) {
      // Softly fade backdrop into deep obsidian as scroll exits the hero
      backdropMatRef.current.opacity = 1 - smoothstep(0.68, 0.99, p) * 0.92;
    }
  });

  return (
    <group>
      {/* Far atmospheric forest horizon photograph seamlessly integrated into 3D fog */}
      <mesh position={[0, 0.8, -16.5]} renderOrder={0}>
        <planeGeometry args={[36, 20.5]} />
        <meshBasicMaterial
          ref={backdropMatRef}
          map={backdropTex}
          transparent
          opacity={1}
          fog={false}
          color="#d8e4ec"
        />
      </mesh>

      {/* Dark mossy forest floor */}
      <mesh position={[0, -3.15, -4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[48, 38]} />
        <meshStandardMaterial color="#05090e" roughness={0.98} metalness={0.02} />
      </mesh>

      {/* Drifting mist layer 1 */}
      <mesh ref={mist1Ref} position={[0, -1.6, -4.5]} renderOrder={2}>
        <planeGeometry args={[18, 6]} />
        <meshBasicMaterial
          map={mistTex}
          transparent
          opacity={0.45}
          depthWrite={false}
          blending={THREE.NormalBlending}
        />
      </mesh>

      {/* Drifting mist layer 2 */}
      <mesh ref={mist2Ref} position={[0.4, -1.0, -8.5]} renderOrder={1}>
        <planeGeometry args={[24, 9]} />
        <meshBasicMaterial
          map={mistTex}
          transparent
          opacity={0.38}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

/** Floating golden forest spores / dust motes drifting upward slowly. */
function ForestParticles({ progressRef }: { progressRef: MutableRefObject<number> }) {
  const count = 90;
  const pointsRef = useRef<THREE.Points>(null);

  const { geometry, speeds } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = Math.random() * 7.5 - 2.6;
      positions[i * 3 + 2] = Math.random() * 14 - 9;
      spd[i] = 0.08 + Math.random() * 0.14;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return { geometry: geo, speeds: spd };
  }, []);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  useFrame((state, delta) => {
    const pts = pointsRef.current;
    if (!pts) return;
    const arr = pts.geometry.attributes.position.array as Float32Array;
    const t = state.clock.getElapsedTime();
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] += speeds[i] * delta;
      arr[i * 3] += Math.sin(t * 0.4 + i) * 0.0025;
      if (arr[i * 3 + 1] > 5) arr[i * 3 + 1] = -2.6;
    }
    pts.geometry.attributes.position.needsUpdate = true;

    const mat = pts.material as THREE.PointsMaterial;
    mat.opacity = 0.55 * (1 - smoothstep(0.7, 0.98, progressRef.current));
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        color="#bfdbfe"
        size={0.052}
        transparent
        opacity={0.55}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/** Smooth scroll-driven GSAP camera rig with gentle mouse parallax. */
function CameraRig({
  progressRef,
  mouseRef,
}: {
  progressRef: MutableRefObject<number>;
  mouseRef: MutableRefObject<{ x: number; y: number }>;
}) {
  const { camera } = useThree();
  const targetPos = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const p = progressRef.current;
    const mx = mouseRef.current.x;
    const my = mouseRef.current.y;

    // Camera glides smoothly forward through the forest aisle into the clearing
    const desiredZ = 8.9 - smoothstep(0, 0.95, p) * 4.55;
    const desiredY = 0.28 + smoothstep(0, 0.85, p) * 0.12 - my * 0.24;
    const desiredX = mx * 0.48;

    targetPos.set(desiredX, desiredY, desiredZ);
    camera.position.lerp(targetPos, Math.min(1, delta * 3.8));
    camera.lookAt(mx * 0.14, 0.18 + p * 0.18, -2.2);
  });

  return null;
}

function SceneContents({ progressRef, mouseRef, fontUrl }: SceneProps) {
  return (
    <>
      <color attach="background" args={["#05080f"]} />
      <fogExp2 attach="fog" args={["#061019", 0.052]} />

      {/* Atmospheric twilight forest lighting */}
      <ambientLight intensity={0.48} color="#93b4c8" />
      <directionalLight
        position={[0, 7, -10]}
        intensity={1.7}
        color="#e2eff8"
        castShadow
      />
      <directionalLight position={[-6, 4, 3]} intensity={0.48} color="#5e87a4" />
      <directionalLight position={[6, 3, 2]} intensity={0.42} color="#3b82f6" />
      <pointLight position={[0, 1.5, -2.8]} intensity={11} distance={14} color="#93c5fd" />

      <CameraRig progressRef={progressRef} mouseRef={mouseRef} />
      <ForestAtmosphere progressRef={progressRef} />
      <ForestAisle progressRef={progressRef} />
      <HeroTypography3D progressRef={progressRef} fontUrl={fontUrl} />
      <HumanSilhouette progressRef={progressRef} />
      <ForestParticles progressRef={progressRef} />
    </>
  );
}

export default function HeroForestScene({
  progressRef,
  mouseRef,
  fontUrl,
  onContextLost,
}: SceneProps & { onContextLost?: () => void }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.28, 8.9], fov: 44, near: 0.1, far: 60 }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.06,
      }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          onContextLost?.();
        });
      }}
      className="h-full w-full"
    >
      <SceneContents progressRef={progressRef} mouseRef={mouseRef} fontUrl={fontUrl} />
    </Canvas>
  );
}
