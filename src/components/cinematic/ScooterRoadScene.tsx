"use client";

import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface ScooterRoadSceneProps {
  /** 0..3 journey step */
  step: number;
}

function ScooterMesh({ step }: { step: number }) {
  const ref = useRef<THREE.Group>(null);
  const targetX = -2.8 + (step / 3) * 5.6;

  useFrame((state) => {
    if (!ref.current) return;
    ref.current.position.x = THREE.MathUtils.lerp(
      ref.current.position.x,
      targetX,
      0.08
    );
    ref.current.position.y = 0.05 + Math.sin(state.clock.elapsedTime * 6) * 0.03;
  });

  return (
    <group ref={ref} position={[-2.8, 0.05, 0]}>
      {/* Wheels */}
      <mesh position={[-0.45, 0.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.16, 20]} />
        <meshStandardMaterial color="#1A0E24" roughness={0.6} />
      </mesh>
      <mesh position={[0.45, 0.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.16, 20]} />
        <meshStandardMaterial color="#1A0E24" roughness={0.6} />
      </mesh>
      {/* Scooter Body */}
      <mesh position={[0, 0.42, 0]}>
        <boxGeometry args={[1.05, 0.34, 0.42]} />
        <meshStandardMaterial color="#FF9F1C" metalness={0.55} roughness={0.25} />
      </mesh>
      {/* Handlebar stem */}
      <mesh position={[0.38, 0.72, 0]} rotation={[0, 0, -0.25]}>
        <boxGeometry args={[0.14, 0.48, 0.36]} />
        <meshStandardMaterial color="#FFF6E9" roughness={0.35} />
      </mesh>
      {/* Insulated Genie delivery box */}
      <mesh position={[-0.36, 0.82, 0]}>
        <boxGeometry args={[0.52, 0.48, 0.46]} />
        <meshStandardMaterial
          color="#5A2B78"
          emissive="#3B1650"
          emissiveIntensity={0.45}
          roughness={0.3}
        />
      </mesh>
      {/* Rider helmet */}
      <mesh position={[0.08, 1.05, 0]}>
        <sphereGeometry args={[0.2, 20, 20]} />
        <meshStandardMaterial color="#FFF6E9" roughness={0.25} />
      </mesh>
      {/* Headlight cone glow */}
      <mesh position={[0.62, 0.56, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.18, 0.55, 16]} />
        <meshStandardMaterial
          color="#FFE19C"
          emissive="#FF9F1C"
          emissiveIntensity={1.4}
          transparent
          opacity={0.45}
        />
      </mesh>
    </group>
  );
}

export default function ScooterRoadScene({ step }: ScooterRoadSceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 1.85, 5.4], fov: 40 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true }}
      aria-label="3D electric delivery scooter moving along the order route"
    >
      <ambientLight intensity={0.75} color="#FFF6E9" />
      <directionalLight position={[4, 6, 4]} intensity={2.0} color="#FFD28A" />
      <pointLight position={[-3, 2, 2]} intensity={2.0} color="#9C3BD0" />

      {/* Road deck */}
      <mesh position={[0, -0.05, 0]}>
        <boxGeometry args={[7.8, 0.16, 1.65]} />
        <meshStandardMaterial color="#21122E" roughness={0.65} />
      </mesh>

      {/* Road lane dashes */}
      {[-2.8, -1.6, -0.4, 0.8, 2.0, 3.0].map((x) => (
        <mesh key={x} position={[x, 0.04, 0]}>
          <boxGeometry args={[0.55, 0.02, 0.08]} />
          <meshStandardMaterial color="#FF9F1C" emissive="#FF9F1C" emissiveIntensity={0.6} />
        </mesh>
      ))}

      {/* Kitchen pin (start) */}
      <mesh position={[-3.2, 0.48, -0.5]}>
        <cylinderGeometry args={[0.14, 0.14, 0.9, 16]} />
        <meshStandardMaterial color="#7A2D9C" emissive="#7A2D9C" emissiveIntensity={0.5} />
      </mesh>

      {/* Home pin (end) */}
      <mesh position={[3.2, 0.48, -0.5]}>
        <cylinderGeometry args={[0.14, 0.14, 0.9, 16]} />
        <meshStandardMaterial
          color={step >= 3 ? "#1B9C63" : "#FF9F1C"}
          emissive={step >= 3 ? "#1B9C63" : "#FF9F1C"}
          emissiveIntensity={0.75}
        />
      </mesh>

      <ScooterMesh step={step} />
    </Canvas>
  );
}
