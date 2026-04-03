import { useRef, useState, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { MeshDistortMaterial, Float, PerspectiveCamera, MeshWobbleMaterial, Environment, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';

const Ring = ({ isSOSActive }: { isSOSActive: boolean }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const gemRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const { mouse } = useThree();

  useFrame((state) => {
    if (meshRef.current) {
      // Base rotation
      meshRef.current.rotation.y += 0.005;
      
      // Cursor-based rotation
      const targetRotationX = mouse.y * 0.5;
      const targetRotationY = mouse.x * 0.5;
      
      meshRef.current.rotation.x = THREE.MathUtils.lerp(meshRef.current.rotation.x, targetRotationX, 0.1);
      meshRef.current.rotation.y = THREE.MathUtils.lerp(meshRef.current.rotation.y, targetRotationY, 0.1);

      // SOS Pulse scale and vibration
      if (isSOSActive) {
        const pulse = 1 + Math.sin(state.clock.getElapsedTime() * 10) * 0.05;
        meshRef.current.scale.set(pulse, pulse, pulse);
        
        // Vibration effect
        meshRef.current.position.x = (Math.random() - 0.5) * 0.05;
        meshRef.current.position.y = (Math.random() - 0.5) * 0.05;
      } else {
        const targetScale = hovered ? 1.1 : 1;
        meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
        meshRef.current.position.set(0, 0, 0);
      }
    }

    if (gemRef.current && isSOSActive) {
      const gemPulse = 1 + Math.sin(state.clock.getElapsedTime() * 15) * 0.2;
      gemRef.current.scale.set(gemPulse * 0.3, gemPulse * 0.3, gemPulse * 0.3);
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
      <mesh
        ref={meshRef}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <torusGeometry args={[1, 0.2, 32, 100]} />
        <MeshDistortMaterial
          color={isSOSActive ? "#ff0000" : (hovered ? "#bc13fe" : "#d4af37")}
          roughness={0.1}
          metalness={1}
          distort={isSOSActive ? 0.5 : 0.2}
          speed={isSOSActive ? 5 : 2}
          emissive={isSOSActive ? "#ff0000" : (hovered ? "#bc13fe" : "#000000")}
          emissiveIntensity={isSOSActive ? 5 : (hovered ? 1 : 0)}
        />
      </mesh>
      {/* Gemstone */}
      <mesh ref={gemRef} position={[0, 1, 0]} scale={0.3}>
        <octahedronGeometry args={[1, 0]} />
        <MeshWobbleMaterial
          color={isSOSActive ? "#ff0000" : "#00f2ff"}
          factor={isSOSActive ? 1 : 0.4}
          speed={isSOSActive ? 10 : 5}
          emissive={isSOSActive ? "#ff0000" : "#00f2ff"}
          emissiveIntensity={isSOSActive ? 10 : 2}
        />
      </mesh>
    </Float>
  );
};

export const Ring3D = ({ isSOSActive = false }: { isSOSActive?: boolean }) => {
  return (
    <div className="w-full h-full min-h-[400px] relative canvas-container">
      <Canvas dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[0, 0, 5]} />
        <ambientLight intensity={0.5} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={2} />
        <pointLight position={[-10, -10, -10]} intensity={1} />
        <Ring isSOSActive={isSOSActive} />
        <Environment preset="city" />
        <ContactShadows position={[0, -2, 0]} opacity={0.4} scale={10} blur={2.5} far={4} />
      </Canvas>
    </div>
  );
};
