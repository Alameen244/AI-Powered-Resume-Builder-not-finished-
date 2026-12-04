import { AdaptiveDpr, OrbitControls } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { NetworkFallback } from "./NetworkFallback.jsx";
import { NetworkCameraRig } from "./NetworkCameraRig.jsx";
import { NetworkLighting } from "./NetworkLighting.jsx";
import { NetworkModel } from "./NetworkModel.jsx";
import { NetworkParticles } from "./NetworkParticles.jsx";

function WebGlRecovery() {
  const { gl } = useThree();

  useEffect(() => {
    const canvas = gl.domElement;
    const handleContextLost = (event) => {
      event.preventDefault();
    };

    canvas.addEventListener("webglcontextlost", handleContextLost, false);
    return () =>
      canvas.removeEventListener("webglcontextlost", handleContextLost, false);
  }, [gl]);

  return null;
}

export function NetworkCanvas({ mode = "dark", reducedMotion }) {
  const [activeNode, setActiveNode] = useState(null);
  const [focusedNode, setFocusedNode] = useState(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const isLight = mode === "light";

  useEffect(() => {
    if (reducedMotion || window.matchMedia("(pointer: coarse)").matches) {
      pointerRef.current = { x: 0, y: 0 };
      return undefined;
    }

    const handlePointerMove = (event) => {
      pointerRef.current.x =
        (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointerRef.current.y = -(
        (event.clientY / Math.max(1, window.innerHeight)) * 2 -
        1
      );
    };

    const handlePointerLeave = () => {
      pointerRef.current = { x: 0, y: 0 };
    };

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    window.addEventListener("blur", handlePointerLeave);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("blur", handlePointerLeave);
    };
  }, [reducedMotion]);

  return (
    <Canvas
      className="network-canvas"
      fallback={<NetworkFallback />}
      camera={{ position: [0.35, 0.85, 8.8], fov: 42, near: 0.1, far: 80 }}
      dpr={[1, reducedMotion ? 1 : 1.25]}
      performance={{ min: 0.5 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: isLight ? 1.02 : 1.14,
        failIfMajorPerformanceCaveat: false,
        powerPreference: "high-performance",
      }}
    >
      <WebGlRecovery />
      <color attach="background" args={[isLight ? "#c8cac2" : "#070806"]} />
      <fog
        attach="fog"
        args={[
          isLight ? "#c8cac2" : "#070806",
          isLight ? 11 : 7.5,
          isLight ? 26 : 20,
        ]}
      />
      <NetworkLighting mode={mode} />
      <NetworkParticles
        mode={mode}
        reducedMotion={reducedMotion}
        pointerRef={pointerRef}
      />
      <NetworkModel
        mode={mode}
        activeNode={activeNode}
        setActiveNode={setActiveNode}
        focusNode={setFocusedNode}
        reducedMotion={reducedMotion}
        pointerRef={pointerRef}
      />
      <NetworkCameraRig
        focusedNode={focusedNode}
        reducedMotion={reducedMotion}
        pointerRef={pointerRef}
      />
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.32}
        maxPolarAngle={Math.PI * 0.64}
        minPolarAngle={Math.PI * 0.32}
      />
      <AdaptiveDpr pixelated />
    </Canvas>
  );
}
