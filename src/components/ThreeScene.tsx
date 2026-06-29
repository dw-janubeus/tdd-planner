import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Box, Sphere, Cylinder, Text } from '@react-three/drei';
import * as THREE from 'three';

const WeaponVisualization = () => {
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.5;
    }
  });

  return (
    <group ref={groupRef}>
      <Box args={[0.5, 0.5, 2]} position={[0, 0, 0]}>
        <meshStandardMaterial color="#4f46e5" />
      </Box>
      <Cylinder args={[0.2, 0.2, 1]} position={[0, 0, 1.5]} rotation={[Math.PI / 2, 0, 0]}>
        <meshStandardMaterial color="#10b981" />
      </Cylinder>
      <Sphere args={[0.1, 16, 16]} position={[0, 0, 2.2]}>
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={2} />
      </Sphere>
    </group>
  );
};

const EnemyVisualization = () => {
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 2) * 0.2;
    }
  });

  return (
    <group ref={groupRef}>
      <Cylinder args={[0.5, 0.5, 1.5]} position={[0, 0.75, 0]}>
        <meshStandardMaterial color="#ef4444" />
      </Cylinder>
      <Sphere args={[0.4, 16, 16]} position={[0, 1.7, 0]}>
        <meshStandardMaterial color="#1f2937" />
      </Sphere>
      <Box args={[0.8, 0.2, 0.4]} position={[0, 1.7, 0.3]}>
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1} />
      </Box>
    </group>
  );
};

export const ThreeScene = ({ type }: { type: 'weapons' | 'enemies' | 'default' }) => {
  return (
    <div className="w-full h-64 bg-slate-900 rounded-xl overflow-hidden shadow-inner border border-slate-800">
      <Canvas camera={{ position: [3, 2, 4], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <spotLight position={[-5, 5, -5]} angle={0.3} penumbra={1} intensity={1} castShadow />
        
        {type === 'weapons' && <WeaponVisualization />}
        {type === 'enemies' && <EnemyVisualization />}
        {type === 'default' && (
          <Box args={[1, 1, 1]}>
            <meshStandardMaterial color="#8b5cf6" />
          </Box>
        )}
        
        <OrbitControls enableZoom={false} autoRotate={type === 'default'} />
      </Canvas>
    </div>
  );
};
