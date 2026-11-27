import { Component, Suspense, useEffect, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Center, ContactShadows, Float, useGLTF } from "@react-three/drei";
import * as THREE from "three";

/** Your Blender export: MODEL1.glb */
const MODEL_URL = "/product/jaggs.glb?v=model1";

class Boundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {}
  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

function JaggsGLB() {
  const group = useRef(null);
  const { scene } = useGLTF(MODEL_URL);

  useEffect(() => {
    scene.traverse((obj) => {
      if (!obj.isMesh) return;
      obj.castShadow = true;
      obj.receiveShadow = true;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        if (!m) return;
        m.side = THREE.FrontSide;
        if (m.map) {
          m.map.colorSpace = THREE.SRGBColorSpace;
          m.map.anisotropy = 8;
          m.map.needsUpdate = true;
        }
        if (m.emissiveMap) {
          m.emissiveMap.colorSpace = THREE.SRGBColorSpace;
          m.emissiveMap.needsUpdate = true;
        }
        // Keep LED glow readable on dark page
        if (m.emissiveIntensity != null && m.emissiveIntensity > 0) {
          m.emissiveIntensity = Math.max(m.emissiveIntensity, 1.5);
        }
        m.needsUpdate = true;
      });
    });
  }, [scene]);

  useFrame((_, delta) => {
    if (!group.current) return;
    group.current.rotation.y += delta * 0.28;
  });

  return (
    <Float speed={1.05} rotationIntensity={0.05} floatIntensity={0.14}>
      <group ref={group} rotation={[0.18, -0.5, 0]} scale={1.15}>
        <Center>
          <primitive object={scene} />
        </Center>
      </group>
    </Float>
  );
}

export default function ClockScene3D() {
  return (
    <Boundary>
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.35, 4.2], fov: 34 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "default",
          failIfMajorPerformanceCaveat: false,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor("#0a0a0a", 0);
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.1;
        }}
        style={{ position: "absolute", inset: 0 }}
      >
        <color attach="background" args={["#0a0a0a"]} />
        <ambientLight intensity={0.5} />
        <directionalLight position={[3, 4.5, 2.5]} intensity={1.3} color="#fff4e8" />
        <directionalLight position={[-2.5, 1.2, -1.2]} intensity={0.45} color="#9ecfff" />
        <spotLight position={[0, 5, 2]} intensity={0.7} angle={0.5} penumbra={0.7} />
        <Suspense fallback={null}>
          <JaggsGLB />
          <ContactShadows position={[0, -0.85, 0]} opacity={0.4} scale={8} blur={2.5} far={3} />
        </Suspense>
      </Canvas>
    </Boundary>
  );
}

useGLTF.preload(MODEL_URL);
