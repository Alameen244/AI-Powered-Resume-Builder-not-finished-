export function NetworkLighting({ mode = "dark" }) {
  const isLight = mode === "light";

  return (
    <>
      <hemisphereLight
        args={[
          isLight ? "#fff7e6" : "#f4efe6",
          isLight ? "#9da696" : "#121510",
          isLight ? 0.85 : 0.48,
        ]}
      />
      <directionalLight
        position={[4, 6, 5]}
        intensity={isLight ? 1.4 : 2.15}
        color="#ffe7b8"
      />
      <directionalLight
        position={[-5, 3, -3]}
        intensity={isLight ? 0.5 : 0.9}
        color="#95b486"
      />
      <pointLight
        position={[-4, 1.2, 2.2]}
        intensity={isLight ? 2.8 : 4.6}
        color="#7f9b72"
        distance={10}
      />
      <pointLight
        position={[3.5, -1.8, 1.6]}
        intensity={isLight ? 1.6 : 2.6}
        color="#c8a45d"
        distance={9}
      />
    </>
  );
}
