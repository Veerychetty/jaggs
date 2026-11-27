import { useEffect, useMemo, useRef } from "react";
import { Canvas, extend, useFrame, useThree } from "@react-three/fiber";
import { SparkRenderer, SplatMesh } from "@sparkjsdev/spark";

extend({ SparkRenderer, SplatMesh });

/**
 * Gaussian Splatting hero — photoreal product, no UV paint.
 * Drop a file at public/product/jaggs.spz (or .splat / .ply / .ksplat).
 */
export default function SplatHero({ url = "/product/jaggs.spz" }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.4, 3.8], fov: 36 }}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.setClearColor("#0a0a0a", 0);
      }}
      style={{ position: "absolute", inset: 0 }}
    >
      <color attach="background" args={["#0a0a0a"]} />
      <SplatScene url={url} />
    </Canvas>
  );
}

function SplatScene({ url }) {
  const { gl, camera } = useThree();
  const group = useRef(null);

  const sparkArgs = useMemo(() => [{ renderer: gl }], [gl]);
  const splatArgs = useMemo(() => [{ url }], [url]);

  useFrame((_, delta) => {
    if (!group.current) return;
    group.current.rotation.y += delta * 0.22;
  });

  useEffect(() => {
    camera.lookAt(0, 0, 0);
  }, [camera]);

  return (
    <>
      <sparkRenderer args={sparkArgs} />
      <group ref={group} position={[0, -0.15, 0]} rotation={[0.12, -0.4, 0]} scale={1.35}>
        <splatMesh args={splatArgs} />
      </group>
    </>
  );
}
