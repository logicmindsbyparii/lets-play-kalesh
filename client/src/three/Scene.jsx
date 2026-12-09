import { useCallback, useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useThree } from '@react-three/fiber';
import { Environment, Lightformer, Sparkles, PerformanceMonitor } from '@react-three/drei';
import Deck from './Deck.jsx';
import { createCardTextures, createCardGeometries } from './cardTextures.js';
import { BRAND } from '../config/site.js';

function Atmosphere({ quality }) {
  const viewport = useThree((s) => s.viewport);
  return (
    <Sparkles
      count={quality.sparkles}
      scale={[viewport.width * 1.3, viewport.height * 1.3, 10]}
      position={[0, 0, -3]}
      size={2.4}
      speed={quality.reduced ? 0 : 0.22}
      opacity={0.45}
      noise={1}
      color="#ffffff"
    />
  );
}

function Contents({ quality, shadows, onReady }) {
  const gl = useThree((s) => s.gl);
  const [assets, setAssets] = useState(null);
  const geometries = useMemo(() => createCardGeometries(), []);

  useEffect(() => {
    let alive = true;
    const anisotropy = Math.min(4, gl.capabilities.getMaxAnisotropy());
    createCardTextures({ colors: BRAND, anisotropy }).then((tex) => {
      if (!alive) return;
      setAssets(tex);
    });
    return () => {
      alive = false;
    };
  }, [gl]);

  useEffect(() => {
    if (assets) requestAnimationFrame(() => onReady?.());
  }, [assets, onReady]);

  useEffect(
    () => () => {
      geometries.face.dispose();
      geometries.edge.dispose();
      if (assets) [assets.back, ...assets.faces].forEach((t) => t.dispose());
    },
    [geometries, assets]
  );

  return (
    <>
      <ambientLight intensity={quality.env ? 0.45 : 1.1} />
      <directionalLight
        position={[-5, 7, 10]}
        intensity={2.3}
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-camera-near={1}
        shadow-camera-far={40}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />
      <pointLight position={[7, -4, 1]} intensity={40} color={BRAND.red} distance={30} decay={2} />
      <pointLight position={[-8, 5, -6]} intensity={25} color="#ffffff" distance={30} decay={2} />

      {quality.env && (
        <Environment resolution={64} frames={1}>
          <Lightformer form="rect" intensity={2.2} position={[0, 6, 4]} scale={[12, 3, 1]} rotation-x={Math.PI / 2} />
          <Lightformer form="rect" intensity={1.4} color={BRAND.red} position={[-8, 0, 2]} rotation-y={Math.PI / 2} scale={[10, 5, 1]} />
          <Lightformer form="rect" intensity={1.2} position={[8, 1, 3]} rotation-y={-Math.PI / 2} scale={[10, 3, 1]} />
          <Lightformer form="ring" intensity={2.5} position={[3, 3, 8]} scale={2.5} />
        </Environment>
      )}

      {shadows && (
        <mesh position={[0, 0, -5]} receiveShadow>
          <planeGeometry args={[90, 60]} />
          <shadowMaterial transparent opacity={0.45} depthWrite={false} />
        </mesh>
      )}

      {assets && <Deck quality={quality} shadows={shadows} textures={assets} geometries={geometries} />}
      {quality.sparkles > 0 && <Atmosphere quality={quality} />}
    </>
  );
}

export default function Scene({ quality, onReady }) {
  const [dpr, setDpr] = useState(quality.dpr[1]);
  // Shadows are decided once at startup and never toggled at runtime: switching them
  // forces every material's shader to recompile, which shows up as a long scroll hitch.
  const shadows = quality.shadows;
  // Only judge performance once loading + the intro are over: texture generation and
  // shader compilation cause a few slow frames at startup that are not representative.
  const [monitoring, setMonitoring] = useState(false);
  const handleReady = useCallback(() => {
    onReady?.();
    setTimeout(() => setMonitoring(true), 5000);
  }, [onReady]);
  return (
    <Canvas
      dpr={dpr}
      shadows={shadows}
      camera={{ position: [0, 0, 12], fov: 35, near: 0.1, far: 60 }}
      gl={{ antialias: quality.antialias, alpha: true, powerPreference: 'high-performance', stencil: false }}
      onCreated={({ gl }) => {
        // Neutral tone mapping keeps the brand red and white card stock true to colour.
        gl.toneMapping = THREE.NeutralToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
      style={{ pointerEvents: 'none' }}
      aria-hidden="true"
    >
      {monitoring && (
        <PerformanceMonitor
          // Relative to the display's refresh rate so a 60 Hz screen can still "recover":
          // drop quality below ~45 fps, restore above ~54 fps (60 Hz) / 55 fps (120 Hz+).
          bounds={(refresh) => [Math.min(45, refresh * 0.7), Math.min(55, refresh * 0.9)]}
          flipflops={6}
          // Only the render resolution adapts — cheap to change, no shader recompiles.
          onDecline={() => setDpr(1)}
          onIncline={() => setDpr(quality.dpr[1])}
          onFallback={() => setDpr(1)}
        />
      )}
      <Contents quality={quality} shadows={shadows} onReady={handleReady} />
    </Canvas>
  );
}
