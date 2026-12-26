"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

interface HeroSceneProps {
  scrollProgress: number;
}

function GoldenParticles() {
  const ref = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const count = 90;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 2.6 + Math.random() * 4.5;
      const theta = Math.random() * Math.PI * 2;
      arr[i * 3] = Math.cos(theta) * r;
      arr[i * 3 + 1] = (Math.random() - 0.35) * 5.2;
      arr[i * 3 + 2] = Math.sin(theta) * r * 0.7;
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += delta * 0.05;
    ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.4) * 0.14;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#FFCF70"
        size={0.075}
        transparent
        opacity={0.78}
        sizeAttenuation
      />
    </points>
  );
}

function MagicLamp() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.rotation.y = Math.sin(t * 0.45) * 0.18 - 0.15;
    groupRef.current.position.y = -1.25 + Math.sin(t * 0.9) * 0.06;
  });

  return (
    <group ref={groupRef} position={[0, -1.25, 0]}>
      {/* Pedestal base */}
      <mesh position={[0, -0.58, 0]} castShadow>
        <cylinderGeometry args={[0.42, 0.72, 0.32, 32]} />
        <meshStandardMaterial color="#D9820B" metalness={0.85} roughness={0.22} />
      </mesh>
      <mesh position={[0, -0.36, 0]}>
        <torusGeometry args={[0.36, 0.07, 16, 32]} />
        <meshStandardMaterial color="#FFBA42" metalness={0.9} roughness={0.18} />
      </mesh>

      {/* Main rounded golden lamp body */}
      <mesh scale={[1.45, 0.72, 0.95]} castShadow>
        <sphereGeometry args={[0.85, 36, 28]} />
        <meshStandardMaterial
          color="#FF9F1C"
          metalness={0.88}
          roughness={0.2}
          emissive="#5A2B00"
          emissiveIntensity={0.25}
        />
      </mesh>

      {/* Decorative plum band around middle */}
      <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1.46, 0.96, 1]}>
        <torusGeometry args={[0.84, 0.045, 16, 48]} />
        <meshStandardMaterial color="#3B1650" metalness={0.5} roughness={0.35} />
      </mesh>

      {/* Lamp lid + glowing plum jewel */}
      <mesh position={[0, 0.56, 0]}>
        <cylinderGeometry args={[0.36, 0.52, 0.18, 28]} />
        <meshStandardMaterial color="#E08B12" metalness={0.88} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.78, 0]}>
        <octahedronGeometry args={[0.16, 1]} />
        <meshStandardMaterial
          color="#7A2D9C"
          emissive="#9C3BD0"
          emissiveIntensity={0.9}
          metalness={0.4}
          roughness={0.15}
        />
      </mesh>

      {/* Spout (right side where genie emerges) */}
      <mesh position={[1.38, 0.25, 0]} rotation={[0, 0, -0.95]}>
        <cylinderGeometry args={[0.11, 0.3, 1.05, 24]} />
        <meshStandardMaterial color="#FFAA2B" metalness={0.88} roughness={0.2} />
      </mesh>
      <mesh position={[1.76, 0.56, 0]}>
        <sphereGeometry args={[0.14, 16, 16]} />
        <meshStandardMaterial
          color="#FFF6E9"
          emissive="#FF9F1C"
          emissiveIntensity={1.6}
        />
      </mesh>

      {/* Curved Handle (left side) */}
      <mesh position={[-1.18, 0.12, 0]} rotation={[0, 0, 0.35]}>
        <torusGeometry args={[0.42, 0.085, 16, 32, Math.PI * 1.45]} />
        <meshStandardMaterial color="#E89316" metalness={0.88} roughness={0.2} />
      </mesh>
    </group>
  );
}

function FloatingGenie({ scrollProgress }: { scrollProgress: number }) {
  const ref = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    const rise = 0.4 + Math.min(1, scrollProgress * 1.4) * 0.95;
    ref.current.position.y = rise + Math.sin(t * 1.8) * 0.14;
    ref.current.position.x = 0.55 + Math.cos(t * 0.9) * 0.08;
    ref.current.rotation.y = Math.sin(t * 0.65) * 0.24 - 0.12;
  });

  return (
    <group ref={ref} position={[0.55, 0.55, 0.25]} scale={0.95}>
      {/* Magic glowing tail */}
      <mesh position={[0, -0.92, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.42, 0.95, 24]} />
        <meshStandardMaterial
          color="#FF9F1C"
          emissive="#FF9F1C"
          emissiveIntensity={0.65}
          transparent
          opacity={0.78}
        />
      </mesh>

      {/* Plum torso */}
      <mesh position={[0, -0.22, 0]} scale={[1, 1.05, 0.88]}>
        <sphereGeometry args={[0.54, 28, 24]} />
        <meshStandardMaterial color="#5A2B78" roughness={0.35} metalness={0.2} />
      </mesh>

      {/* Saffron sash */}
      <mesh position={[0, -0.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.46, 0.09, 14, 32]} />
        <meshStandardMaterial color="#FF9F1C" roughness={0.25} metalness={0.55} />
      </mesh>

      {/* Arms */}
      <mesh position={[-0.64, -0.1, 0.12]} rotation={[0, 0, 0.65]}>
        <capsuleGeometry args={[0.11, 0.44, 10, 16]} />
        <meshStandardMaterial color="#5A2B78" roughness={0.35} />
      </mesh>
      <mesh position={[0.64, -0.02, 0.15]} rotation={[0, 0, -0.95]}>
        <capsuleGeometry args={[0.11, 0.44, 10, 16]} />
        <meshStandardMaterial color="#5A2B78" roughness={0.35} />
      </mesh>

      {/* Friendly cream head */}
      <mesh position={[0, 0.56, 0]}>
        <sphereGeometry args={[0.44, 28, 24]} />
        <meshStandardMaterial color="#FFF6E9" roughness={0.4} />
      </mesh>

      {/* Expressive eyes */}
      <mesh position={[-0.14, 0.6, 0.39]}>
        <sphereGeometry args={[0.055, 16, 16]} />
        <meshStandardMaterial color="#240C33" roughness={0.2} />
      </mesh>
      <mesh position={[0.14, 0.6, 0.39]}>
        <sphereGeometry args={[0.055, 16, 16]} />
        <meshStandardMaterial color="#240C33" roughness={0.2} />
      </mesh>

      {/* Saffron Turban */}
      <mesh position={[0, 0.92, -0.03]} scale={[1.18, 0.72, 1.12]}>
        <sphereGeometry args={[0.42, 24, 20]} />
        <meshStandardMaterial
          color="#FF9F1C"
          metalness={0.45}
          roughness={0.28}
        />
      </mesh>

      {/* Turban Gem */}
      <mesh position={[0, 0.92, 0.44]}>
        <octahedronGeometry args={[0.11, 0]} />
        <meshStandardMaterial
          color="#3B1650"
          emissive="#FF9F1C"
          emissiveIntensity={0.85}
          metalness={0.7}
          roughness={0.12}
        />
      </mesh>
    </group>
  );
}

function FloatingFoods() {
  const bowlRef = useRef<THREE.Group>(null);
  const dosaRef = useRef<THREE.Group>(null);
  const spiceRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (bowlRef.current) {
      bowlRef.current.position.y = 0.6 + Math.sin(t * 1.1) * 0.22;
      bowlRef.current.rotation.y = t * 0.35;
      bowlRef.current.rotation.z = Math.sin(t * 0.7) * 0.12;
    }
    if (dosaRef.current) {
      dosaRef.current.position.y = -0.3 + Math.cos(t * 1.3) * 0.2;
      dosaRef.current.rotation.z = 0.55 + Math.sin(t * 0.8) * 0.14;
      dosaRef.current.rotation.y = t * 0.28;
    }
    if (spiceRef.current) {
      spiceRef.current.rotation.y = -t * 0.24;
    }
  });

  return (
    <>
      {/* Floating Saffron Curry Bowl */}
      <group ref={bowlRef} position={[-2.05, 0.6, 0.4]}>
        <mesh>
          <cylinderGeometry args={[0.48, 0.28, 0.32, 28]} />
          <meshStandardMaterial color="#3B1650" metalness={0.35} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.15, 0]}>
          <cylinderGeometry args={[0.44, 0.44, 0.05, 28]} />
          <meshStandardMaterial
            color="#FF9F1C"
            emissive="#C96F00"
            emissiveIntensity={0.45}
            roughness={0.3}
          />
        </mesh>
      </group>

      {/* Floating Crispy Golden Dosa Cone */}
      <group ref={dosaRef} position={[2.25, -0.3, -0.2]} rotation={[0.2, 0.4, 0.55]}>
        <mesh>
          <coneGeometry args={[0.38, 1.35, 28, 1, false]} />
          <meshStandardMaterial color="#E69B32" roughness={0.55} metalness={0.1} />
        </mesh>
      </group>

      {/* Orbiting Spices (star anise / saffron / cardamom glow orbs) */}
      <group ref={spiceRef}>
        <mesh position={[-1.4, -0.85, 1.15]}>
          <octahedronGeometry args={[0.16, 0]} />
          <meshStandardMaterial color="#FF9F1C" emissive="#FF9F1C" emissiveIntensity={0.7} />
        </mesh>
        <mesh position={[1.55, 1.35, -0.8]}>
          <dodecahedronGeometry args={[0.15, 0]} />
          <meshStandardMaterial color="#E4C8FA" emissive="#8B48B5" emissiveIntensity={0.55} />
        </mesh>
        <mesh position={[-1.8, 1.55, -0.7]}>
          <sphereGeometry args={[0.11, 16, 16]} />
          <meshStandardMaterial color="#FFE19C" emissive="#FF9F1C" emissiveIntensity={0.9} />
        </mesh>
        <mesh position={[2.0, 0.85, 0.8]}>
          <octahedronGeometry args={[0.13, 0]} />
          <meshStandardMaterial color="#1B9C63" emissive="#1B9C63" emissiveIntensity={0.55} />
        </mesh>
      </group>
    </>
  );
}

function CameraRig({ scrollProgress }: { scrollProgress: number }) {
  const { camera, pointer } = useThree();
  const target = useRef(new THREE.Vector3(0, 0.25, 6.2));

  useFrame(() => {
    target.current.set(
      pointer.x * 0.55,
      0.15 + pointer.y * 0.3 + scrollProgress * 0.65,
      6.4 - scrollProgress * 1.1
    );
    camera.position.lerp(target.current, 0.06);
    camera.lookAt(0.15, -0.1, 0);
  });

  return null;
}

export default function HeroLampScene({ scrollProgress }: HeroSceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0.25, 6.4], fov: 42 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      aria-label="Interactive 3D golden genie lamp with floating bowls, dosas, spices, and rising genie"
    >
      <ambientLight intensity={0.7} color="#FFF6E9" />
      <directionalLight position={[4, 6, 5]} intensity={2.2} color="#FFD28A" />
      <pointLight position={[-4, 2, -2]} intensity={3.2} color="#9C3BD0" />
      <pointLight position={[2, -1, 3]} intensity={2.0} color="#FF9F1C" />

      <GoldenParticles />
      <MagicLamp />
      <FloatingGenie scrollProgress={scrollProgress} />
      <FloatingFoods />
      <CameraRig scrollProgress={scrollProgress} />
    </Canvas>
  );
}
