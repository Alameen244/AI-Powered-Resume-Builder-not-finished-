import { Line, Text } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import {
  networkEdges,
  networkPoints,
  resumeNodes,
} from "../../data/networkNodes.js";
import { BuilderCore } from "./BuilderCore.jsx";
import { ResumePreview } from "./ResumePreview.jsx";

function createArcPoints(from, to, lift = 0.45, segments = 16) {
  const mid = from.clone().add(to).multiplyScalar(0.5);
  mid.y += lift;
  const curve = new THREE.QuadraticBezierCurve3(from, mid, to);
  return { curve, points: curve.getPoints(segments) };
}

export function NetworkNodes({
  activeNode,
  setActiveNode,
  focusNode,
  reducedMotion,
  mode = "dark",
  pointerRef,
}) {
  const groupRef = useRef(null);
  const packetRefs = useRef([]);
  const nodeSphereRefs = useRef([]);
  const nodeHaloRefs = useRef([]);
  const proximitiesRef = useRef([0, 0, 0]);
  const elapsedRef = useRef(0);
  const { camera } = useThree();
  const isLight = mode === "light";

  const pointVectors = useMemo(
    () => networkPoints.map((point) => new THREE.Vector3(...point)),
    [],
  );
  const coreVec = useMemo(() => new THREE.Vector3(0, -0.35, -1.45), []);

  const curvedEdges = useMemo(() => {
    const outerArcs = networkEdges.map(([fromIdx, toIdx], i) => {
      const lift = (i % 2 === 0 ? 1 : -1) * 0.35;
      return createArcPoints(
        pointVectors[fromIdx],
        pointVectors[toIdx],
        lift,
        14,
      );
    });
    const coreArcs = resumeNodes.map((node, i) =>
      createArcPoints(
        new THREE.Vector3(...node.position),
        coreVec,
        i === 1 ? -0.45 : 0.45,
        16,
      ),
    );
    return {
      outerArcs,
      coreArcs,
      allCurves: [...coreArcs, ...outerArcs.slice(0, 4)],
    };
  }, [pointVectors, coreVec]);

  const projVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    elapsedRef.current += delta;
    const elapsed = elapsedRef.current;
    const px = pointerRef?.current?.x || 0;
    const py = pointerRef?.current?.y || 0;

    if (groupRef.current && !reducedMotion) {
      const k = 1 - Math.exp(-delta * 4);
      const targetY = Math.sin(elapsed * 0.18) * 0.055 + px * 0.065;
      const targetX = py * -0.032;
      groupRef.current.rotation.y +=
        (targetY - groupRef.current.rotation.y) * k;
      groupRef.current.rotation.x +=
        (targetX - groupRef.current.rotation.x) * k;
    }

    if (!reducedMotion) {
      curvedEdges.allCurves.forEach((edge, idx) => {
        const mesh = packetRefs.current[idx];
        if (!mesh) return;
        const speed = idx < 3 ? 0.24 : 0.16;
        const t = (elapsed * speed + idx * 0.27) % 1;
        edge.curve.getPoint(t, mesh.position);
        const pulse = 0.78 + Math.sin(elapsed * 4 + idx) * 0.22;
        mesh.scale.setScalar(pulse);
      });
    }

    // Zero-re-render pointer proximity update directly via refs
    const isTouch =
      typeof window !== "undefined" &&
      window.matchMedia("(pointer: coarse)").matches;
    resumeNodes.forEach((node, idx) => {
      let prox = 0;
      if (!reducedMotion) {
        if (isTouch) {
          const wavePos = Math.sin(elapsed * 0.65) * 0.85;
          const nodeX = idx === 0 ? -0.65 : idx === 1 ? 0 : 0.65;
          prox = Math.max(0, 1 - Math.abs(wavePos - nodeX) * 1.45);
        } else {
          projVec.set(...node.position).project(camera);
          const dist = Math.hypot(projVec.x - px, (projVec.y - py) * 1.25);
          prox = Math.max(0, Math.min(1, 1 - dist / 0.78));
        }
      }
      proximitiesRef.current[idx] = prox;

      const sphere = nodeSphereRefs.current[idx];
      if (sphere) {
        const targetS = activeNode === node.id ? 1.45 : 1 + prox * 0.35;
        sphere.scale.setScalar(targetS);
      }
      const halo = nodeHaloRefs.current[idx];
      if (halo) {
        halo.scale.setScalar(1 + prox * 0.22);
        halo.rotation.z = elapsed * 0.4 + idx;
      }
    });
  });

  return (
    <group ref={groupRef}>
      <BuilderCore
        active={activeNode === "builder-core"}
        mode={mode}
        setActive={setActiveNode}
        pointerRef={pointerRef}
        reducedMotion={reducedMotion}
      />

      {curvedEdges.outerArcs.map((edge, index) => (
        <Line
          key={`outer-${index}`}
          points={edge.points}
          color={isLight ? "#3d4635" : "#6f775d"}
          lineWidth={isLight ? 1.25 : 0.95}
          transparent
          opacity={isLight ? 0.5 : 0.42}
        />
      ))}

      {curvedEdges.coreArcs.map((edge, index) => (
        <Line
          key={`core-${index}`}
          points={edge.points}
          color={resumeNodes[index].template.accent}
          lineWidth={1.35}
          transparent
          opacity={0.55}
        />
      ))}

      {!reducedMotion &&
        curvedEdges.allCurves.map((edge, idx) => (
          <mesh
            key={`packet-${idx}`}
            ref={(el) => {
              packetRefs.current[idx] = el;
            }}
          >
            <sphereGeometry args={[idx < 3 ? 0.048 : 0.034, 12, 12]} />
            <meshStandardMaterial
              color={idx < 3 ? resumeNodes[idx].template.accent : "#c8a45d"}
              emissive={idx < 3 ? resumeNodes[idx].template.accent : "#c8a45d"}
              emissiveIntensity={1.35}
            />
          </mesh>
        ))}

      {networkPoints.map((point, index) => (
        <mesh key={point.join("-")} position={point}>
          <sphereGeometry args={[index % 3 === 0 ? 0.075 : 0.048, 16, 16]} />
          <meshStandardMaterial
            color={isLight ? "#5c643f" : "#d7c184"}
            emissive={isLight ? "#c8a45d" : "#8d6f32"}
            emissiveIntensity={isLight ? 0.16 : 0.35}
          />
        </mesh>
      ))}

      {resumeNodes.map((node, index) => {
        const active = activeNode === node.id;
        return (
          <group key={node.id} position={node.position}>
            <mesh
              ref={(el) => {
                nodeSphereRefs.current[index] = el;
              }}
              onPointerEnter={(event) => {
                event.stopPropagation();
                setActiveNode(node.id);
              }}
              onPointerLeave={() => setActiveNode(null)}
              onClick={(event) => {
                event.stopPropagation();
                focusNode(node.id);
              }}
            >
              <sphereGeometry args={[0.145, 24, 24]} />
              <meshStandardMaterial
                color={node.template.accent}
                emissive={node.template.accent}
                emissiveIntensity={active ? 1.15 : 0.48}
                roughness={0.32}
                metalness={0.28}
              />
            </mesh>
            <mesh
              ref={(el) => {
                nodeHaloRefs.current[index] = el;
              }}
              rotation={[0.4, 0.3, 0]}
            >
              <torusGeometry args={[0.25, 0.01, 8, 32]} />
              <meshStandardMaterial
                color={node.template.accent}
                emissive={node.template.accent}
                emissiveIntensity={0.6}
                transparent
                opacity={0.5}
              />
            </mesh>
            <Text
              position={[0.28, 0.22, 0]}
              fontSize={0.11}
              anchorX="left"
              color={isLight ? "#1b2119" : "#f4efe6"}
            >
              {node.category}
            </Text>
            <ResumePreview
              node={node}
              nodeIndex={index}
              active={active}
              proximitiesRef={proximitiesRef}
              mode={mode}
              reducedMotion={reducedMotion}
            />
          </group>
        );
      })}
    </group>
  );
}
