import { Text } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

function createBeamHaloTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 64);
    grad.addColorStop(0, "rgba(200, 164, 93, 0)");
    grad.addColorStop(0.5, "rgba(200, 164, 93, 0.55)");
    grad.addColorStop(1, "rgba(200, 164, 93, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function BuilderCore({
  active,
  mode = "dark",
  setActive,
  pointerRef,
  reducedMotion = false,
}) {
  const groupRef = useRef(null);
  const beamRef = useRef(null);
  const beamGlowRef = useRef(null);
  const ringOuterRef = useRef(null);
  const ringInnerRef = useRef(null);
  const atsRingRef = useRef(null);
  const elapsedRef = useRef(0);
  const isLight = mode === "light";
  const haloTex = useMemo(() => createBeamHaloTexture(), []);

  useFrame((_, delta) => {
    elapsedRef.current += delta;
    const t = elapsedRef.current;
    const px = reducedMotion ? 0 : pointerRef?.current?.x || 0;
    const py = reducedMotion ? 0 : pointerRef?.current?.y || 0;
    const damp = 1 - Math.exp(-delta * 5);

    if (groupRef.current) {
      const targetRotY =
        px * 0.16 + (reducedMotion ? 0 : Math.sin(t * 0.35) * 0.05) + 0.14;
      const targetRotX =
        py * -0.09 + (reducedMotion ? 0 : Math.cos(t * 0.28) * 0.025);
      const targetPosY =
        -0.35 + (reducedMotion ? 0 : Math.sin(t * 0.72) * 0.09);
      const targetScale = active ? 1.045 : 1;

      groupRef.current.rotation.y +=
        (targetRotY - groupRef.current.rotation.y) * damp;
      groupRef.current.rotation.x +=
        (targetRotX - groupRef.current.rotation.x) * damp;
      groupRef.current.position.y +=
        (targetPosY - groupRef.current.position.y) * damp;
      groupRef.current.scale.x +=
        (targetScale - groupRef.current.scale.x) * damp;
      groupRef.current.scale.y +=
        (targetScale - groupRef.current.scale.y) * damp;
      groupRef.current.scale.z +=
        (targetScale - groupRef.current.scale.z) * damp;
    }

    if (beamRef.current && !reducedMotion) {
      beamRef.current.position.y = Math.sin(t * 1.15) * 0.92;
    }
    if (beamGlowRef.current && !reducedMotion) {
      beamGlowRef.current.opacity = active
        ? 0.75
        : 0.42 + Math.sin(t * 3.2) * 0.1;
    }

    if (ringOuterRef.current && !reducedMotion) {
      ringOuterRef.current.rotation.z = t * 0.18;
      ringOuterRef.current.rotation.x = 0.42 + py * 0.12;
    }

    if (ringInnerRef.current && !reducedMotion) {
      ringInnerRef.current.rotation.z = -t * 0.26;
      ringInnerRef.current.rotation.y = -0.35 + px * 0.15;
    }

    if (atsRingRef.current && !reducedMotion) {
      atsRingRef.current.rotation.z = t * 0.45;
    }
  });

  const frameColor = isLight ? "#f4efe6" : "#26231c";
  const paperColor = isLight ? "#fff9ec" : "#f2eadb";
  const lineDark = isLight ? "#171b14" : "#23271e";
  const lineMuted = isLight ? "#5f6b5a" : "#6f7565";

  const rimSegments = useMemo(() => {
    const geo = new THREE.BoxGeometry(2.26, 2.98, 0.045);
    const edges = new THREE.EdgesGeometry(geo);
    geo.dispose();
    const mat = new THREE.LineBasicMaterial({
      color: isLight ? "#b68b32" : "#c8a45d",
      transparent: true,
      opacity: isLight ? 0.68 : 0.62,
    });
    return new THREE.LineSegments(edges, mat);
  }, [isLight]);

  useEffect(() => {
    return () => {
      rimSegments.geometry.dispose();
      rimSegments.material.dispose();
    };
  }, [rimSegments]);

  return (
    <group
      ref={groupRef}
      position={[0, -0.35, -1.45]}
      onPointerEnter={() => setActive("builder-core")}
      onPointerLeave={() => setActive(null)}
    >
      {/* Orbital precision rings around the AI Resume Core */}
      <mesh ref={ringOuterRef} position={[0, 0, -0.18]}>
        <torusGeometry args={[2.15, 0.013, 12, 84]} />
        <meshStandardMaterial
          color="#c8a45d"
          emissive="#c8a45d"
          emissiveIntensity={active ? 0.85 : 0.35}
          transparent
          opacity={0.55}
          metalness={0.75}
          roughness={0.25}
        />
      </mesh>
      <mesh ref={ringInnerRef} position={[0, 0, -0.12]}>
        <torusGeometry args={[1.76, 0.01, 10, 72]} />
        <meshStandardMaterial
          color="#7f9b72"
          emissive="#7f9b72"
          emissiveIntensity={active ? 0.75 : 0.3}
          transparent
          opacity={0.48}
          metalness={0.7}
          roughness={0.3}
        />
      </mesh>

      {/* Warm translucent glass backing plate + champagne-brass hairline rim */}
      <mesh position={[0, 0, -0.045]}>
        <boxGeometry args={[2.26, 2.98, 0.045]} />
        <meshStandardMaterial
          color={frameColor}
          metalness={0.28}
          roughness={0.26}
          transparent
          opacity={isLight ? 0.44 : 0.34}
        />
      </mesh>
      <primitive object={rimSegments} position={[0, 0, -0.045]} />

      {/* Metallic brass top crown */}
      <mesh position={[0, 1.48, 0]}>
        <boxGeometry args={[2.12, 0.016, 0.07]} />
        <meshStandardMaterial
          color="#c8a45d"
          metalness={0.85}
          roughness={0.22}
          emissive="#c8a45d"
          emissiveIntensity={0.32}
        />
      </mesh>

      {/* Crisp A4 Cream Resume Sheet */}
      <mesh position={[0, 0, 0.025]}>
        <boxGeometry args={[2.06, 2.78, 0.055]} />
        <meshStandardMaterial
          color={paperColor}
          roughness={0.44}
          metalness={0.03}
        />
      </mesh>

      {/* Top Resume Header Accent Bar */}
      <mesh position={[-0.22, 1.12, 0.065]}>
        <boxGeometry args={[1.28, 0.11, 0.02]} />
        <meshStandardMaterial
          color="#7f9b72"
          emissive="#7f9b72"
          emissiveIntensity={active ? 0.5 : 0.15}
          roughness={0.35}
        />
      </mesh>

      {/* ATS Score Ring Badge (top-right of sheet) */}
      <group position={[0.68, 1.07, 0.07]}>
        <mesh ref={atsRingRef}>
          <torusGeometry args={[0.16, 0.022, 10, 36, Math.PI * 1.65]} />
          <meshStandardMaterial
            color="#c8a45d"
            emissive="#c8a45d"
            emissiveIntensity={active ? 0.9 : 0.4}
            metalness={0.6}
            roughness={0.25}
          />
        </mesh>
        <Text
          position={[0, 0, 0.01]}
          fontSize={0.075}
          anchorX="center"
          anchorY="middle"
          color={lineDark}
        >
          98
        </Text>
      </group>

      {/* Candidate Name & Subtitle Lines */}
      <mesh position={[-0.26, 0.9, 0.062]}>
        <boxGeometry args={[1.18, 0.055, 0.015]} />
        <meshBasicMaterial color={lineDark} transparent opacity={0.82} />
      </mesh>
      <mesh position={[-0.38, 0.78, 0.062]}>
        <boxGeometry args={[0.94, 0.026, 0.012]} />
        <meshBasicMaterial color={lineMuted} transparent opacity={0.68} />
      </mesh>

      {/* Section 1: Experience / Impact Bars */}
      <mesh position={[-0.56, 0.56, 0.062]}>
        <boxGeometry args={[0.58, 0.03, 0.012]} />
        <meshStandardMaterial
          color="#c8a45d"
          emissive="#c8a45d"
          emissiveIntensity={0.25}
        />
      </mesh>
      {[0.43, 0.31, 0.19, 0.03, -0.09, -0.21].map((y, index) => (
        <mesh key={y} position={[index % 3 === 2 ? -0.14 : -0.02, y, 0.062]}>
          <boxGeometry
            args={[
              index % 3 === 0 ? 1.56 : index % 3 === 1 ? 1.42 : 1.18,
              0.03,
              0.012,
            ]}
          />
          <meshBasicMaterial
            color={lineDark}
            transparent
            opacity={index % 3 === 0 ? 0.65 : 0.38}
          />
        </mesh>
      ))}

      {/* Section 2: Skill Tag Pills */}
      <mesh position={[-0.56, -0.4, 0.062]}>
        <boxGeometry args={[0.58, 0.03, 0.012]} />
        <meshStandardMaterial
          color="#7f9b72"
          emissive="#7f9b72"
          emissiveIntensity={0.25}
        />
      </mesh>
      {[-0.6, -0.18, 0.24, 0.64].map((x, idx) => (
        <mesh key={x} position={[x, -0.56, 0.064]}>
          <boxGeometry args={[0.34, 0.11, 0.018]} />
          <meshStandardMaterial
            color={idx % 2 === 0 ? "#d8e3da" : "#e6d8b9"}
            roughness={0.45}
          />
        </mesh>
      ))}

      {/* Bottom Rule & Label */}
      {[-0.76, -0.88].map((y, idx) => (
        <mesh key={y} position={[-0.1, y, 0.062]}>
          <boxGeometry args={[idx === 0 ? 1.48 : 1.05, 0.026, 0.012]} />
          <meshBasicMaterial color={lineDark} transparent opacity={0.42} />
        </mesh>
      ))}

      {/* Glowing AI Laser Scan Beam with Soft Radial Halo */}
      <group ref={beamRef} position={[0, 0.2, 0.11]}>
        <mesh>
          <boxGeometry args={[2.12, 0.024, 0.02]} />
          <meshStandardMaterial
            color="#c8a45d"
            emissive="#c8a45d"
            emissiveIntensity={active ? 1.8 : 1.1}
            transparent
            opacity={0.95}
          />
        </mesh>
        <mesh position={[0, 0, -0.01]}>
          <planeGeometry args={[2.12, 0.42]} />
          <meshBasicMaterial
            ref={beamGlowRef}
            map={haloTex}
            transparent
            opacity={0.45}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>

      <Text
        position={[-0.82, -1.16, 0.075]}
        fontSize={0.095}
        anchorX="left"
        color={lineDark}
      >
        AI Resume Engine
      </Text>
      <Text
        position={[0.82, -1.16, 0.075]}
        fontSize={0.07}
        anchorX="right"
        color="#7f9b72"
      >
        ATS READY
      </Text>
    </group>
  );
}
