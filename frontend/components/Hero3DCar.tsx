'use client';

import { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF, Environment, ContactShadows, OrbitControls, Float, Center, Html } from '@react-three/drei';
import { Group } from 'three';

function GLTFCarModel() {
    // Load the .glb file from the public folder
    const { scene } = useGLTF('/car.glb');
    const groupRef = useRef<Group>(null);

    useFrame((state, delta) => {
        if (groupRef.current) {
            groupRef.current.rotation.y += delta * 0.3; // Showroom turntable rotation
        }
    });

    return (
        <group ref={groupRef}>
            <Center>
                <primitive 
                    object={scene} 
                    scale={0.022} 
                />
            </Center>
        </group>
    );
}

// Preload the model for faster rendering
useGLTF.preload('/car.glb');

function Loader() {
    return (
        <Html center>
            <div className="d-flex flex-column align-items-center text-white">
                <div className="spinner-border text-light mb-2" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <small className="fw-bold">Loading 3D Model...</small>
            </div>
        </Html>
    );
}

export default function Hero3DCar() {
    return (
        <div style={{ width: '100%', height: '100%', minHeight: '500px', position: 'relative' }}>
            <Canvas camera={{ position: [-12, 8, 15], fov: 45 }}>
                <ambientLight intensity={0.7} />
                <spotLight position={[10, 15, 10]} angle={0.3} penumbra={1} intensity={1.5} castShadow />
                <directionalLight position={[-10, 10, -10]} intensity={0.5} />
                
                <Suspense fallback={<Loader />}>
                    <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
                        <GLTFCarModel />
                    </Float>
                    <ContactShadows position={[0, -1.0, 0]} opacity={0.7} scale={15} blur={2.5} far={4} />
                    <Environment preset="city" />
                </Suspense>

                <OrbitControls enableZoom={true} enablePan={false} maxPolarAngle={Math.PI / 2} minPolarAngle={Math.PI / 6} />
            </Canvas>
        </div>
    );
}
