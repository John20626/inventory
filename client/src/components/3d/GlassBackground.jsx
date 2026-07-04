import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { MeshPhysicalMaterial } from 'three';

function FloatingShape({ shape, color, position, scale, speed, mouse }) {
  const meshRef = useRef();
  const [initialY] = useState(position[1]);
  const [initialX] = useState(position[0]);
  
  useFrame((state) => {
    if (!meshRef.current) return;
    
    // Rotate shape
    meshRef.current.rotation.x += speed[0] * 0.05;
    meshRef.current.rotation.y += speed[1] * 0.05;
    
    // Float shape up/down
    const elapsed = state.clock.getElapsedTime();
    meshRef.current.position.y = initialY + Math.sin(elapsed * 0.5 + initialY) * 0.4;
    
    // Follow mouse slightly
    const targetX = initialX + (mouse.x * 1.5);
    const targetY = initialY + (mouse.y * 1.5);
    meshRef.current.position.x += (targetX - meshRef.current.position.x) * 0.02;
    meshRef.current.position.y += (targetY - meshRef.current.position.y) * 0.02;
  });

  const getGeometry = () => {
    switch (shape) {
      case 'torus':
        return <torusGeometry args={[0.8, 0.25, 16, 100]} />;
      case 'sphere':
        return <sphereGeometry args={[0.7, 32, 32]} />;
      case 'cone':
        return <coneGeometry args={[0.6, 1.2, 32]} />;
      case 'octahedron':
        return <octahedronGeometry args={[0.7]} />;
      default:
        return <boxGeometry args={[1, 1, 1]} />;
    }
  };

  return (
    <mesh ref={meshRef} position={position} scale={scale}>
      {getGeometry()}
      <meshPhysicalMaterial
        color={color}
        transmission={0.85}
        roughness={0.15}
        metalness={0.1}
        thickness={1.5}
        ior={1.45}
        clearcoat={0.3}
        clearcoatRoughness={0.1}
        envMapIntensity={1}
      />
    </mesh>
  );
}

function Scene({ mouse }) {
  const { viewport } = useThree();
  
  // Custom glass shapes positioned in the background fields
  const shapesData = [
    { shape: 'torus', color: '#818cf8', position: [-3, 2, -2], scale: 1.5, speed: [0.1, 0.15] },
    { shape: 'sphere', color: '#2dd4bf', position: [3.5, -1.5, -3], scale: 1.8, speed: [0.05, 0.08] },
    { shape: 'octahedron', color: '#c084fc', position: [-2.5, -2, -1], scale: 1.3, speed: [0.15, 0.1] },
    { shape: 'sphere', color: '#ec4899', position: [2.5, 2.2, -4], scale: 1.2, speed: [0.08, 0.12] },
    { shape: 'torus', color: '#3b82f6', position: [0, -3, -5], scale: 2.2, speed: [0.04, 0.06] },
  ];

  return (
    <>
      <ambientLight intensity={1.5} />
      <pointLight position={[10, 10, 10]} intensity={1.5} />
      <directionalLight position={[-10, 15, -5]} intensity={2.0} color="#818cf8" />
      <directionalLight position={[10, -10, 5]} intensity={1.5} color="#2dd4bf" />
      
      {shapesData.map((data, index) => (
        <FloatingShape
          key={index}
          shape={data.shape}
          color={data.color}
          position={data.position}
          scale={data.scale}
          speed={data.speed}
          mouse={mouse}
        />
      ))}
    </>
  );
}

export default function GlassBackground() {
  const [mouse, setMouse] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (event) => {
      // Normalize mouse between -1 and 1
      const x = (event.clientX / window.innerWidth) * 2 - 1;
      const y = -(event.clientY / window.innerHeight) * 2 + 1;
      setMouse({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', zIndex: -1, pointerEvents: 'none' }}>
      <Canvas camera={{ position: [0, 0, 5], fov: 60 }}>
        <Scene mouse={mouse} />
      </Canvas>
    </div>
  );
}
