import { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { LAYOUTS, intro as introLayout } from './layouts.js';
import { CARD_DEPTH } from './cardTextures.js';
import { scene, sceneT, KEYFRAMES } from '../lib/sceneState.js';

const { damp, clamp } = THREE.MathUtils;
const smoother = (x) => x * x * x * (x * (x * 6 - 15) + 10);
const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);
const LAST = KEYFRAMES - 1;

// Scratch objects (no per-frame allocation)
const poseA = {}, poseB = {}, poseI = {};
const qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), qI = new THREE.Quaternion();
const qFlip = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI);
const euler = new THREE.Euler();
const ndc = new THREE.Vector2();
const raycaster = new THREE.Raycaster();

function toQuat(o, q) {
  euler.set(o.rx, o.ry, o.rz);
  q.setFromEuler(euler);
  if (o.flip) q.multiply(qFlip);
  return q;
}

export default function Deck({ quality, shadows, textures, geometries }) {
  const n = quality.cards;
  const root = useRef();
  const cards = useRef([]);
  const hitMeshes = useRef([]);
  const hover = useMemo(() => new Float32Array(n), [n]);
  const st = useRef({ t: sceneT(), time: 0, hovered: -1, frame: 0 });
  const size = useThree((s) => s.size);
  const viewport = useThree((s) => s.viewport);
  const hoverEnabled = !quality.coarse && !quality.reduced;

  const materials = useMemo(() => {
    const faces = textures.faces.map(
      // shadowSide: DoubleSide — a single-sided card plane only casts a shadow if both sides render into the shadow map.
      (map) => new THREE.MeshStandardMaterial({ map, roughness: 0.36, metalness: 0.04, envMapIntensity: 0.75, shadowSide: THREE.DoubleSide })
    );
    const back = new THREE.MeshStandardMaterial({ map: textures.back, roughness: 0.34, metalness: 0.04, envMapIntensity: 0.85, shadowSide: THREE.DoubleSide });
    const edge = new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.6 });
    return { faces, back, edge };
  }, [textures]);

  useEffect(() => () => {
    materials.faces.forEach((m) => m.dispose());
    materials.back.dispose();
    materials.edge.dispose();
  }, [materials]);

  useFrame((state, delta) => {
    const s = st.current;
    const dt = Math.min(delta, 1 / 20);
    s.time += dt;
    s.frame++;

    // Smoothly chase the scroll position.
    const targetT = sceneT();
    s.t = damp(s.t, targetT, quality.reduced ? 14 : 6, dt);
    const t = clamp(s.t, 0, LAST);
    let a = Math.floor(t);
    if (a >= LAST) a = LAST - 1;
    const f = t - a;

    const ctx = {
      vw: viewport.width,
      vh: viewport.height,
      portrait: size.width / size.height < 1, // matches Tailwind portrait/landscape
      time: s.time,
      exp: scene.exp,
      reduced: quality.reduced,
    };

    const mx = scene.mouse.x, my = scene.mouse.y;
    const motion = quality.reduced ? 0 : 1;

    // Hover detection (desktop only, skipped while actively scrolling).
    const scrolling = Math.abs(s.t - targetT) > 0.02;
    if (hoverEnabled && scene.mouse.moved && !scrolling && s.frame % 3 === 0) {
      ndc.set(mx, my);
      raycaster.setFromCamera(ndc, state.camera);
      const hit = raycaster.intersectObjects(hitMeshes.current, false)[0];
      s.hovered = hit ? hit.object.userData.index : -1;
    } else if (scrolling) {
      s.hovered = -1;
    }

    const layoutA = LAYOUTS[a], layoutB = LAYOUTS[a + 1];
    const introP = scene.intro;

    for (let i = 0; i < n; i++) {
      const g = cards.current[i];
      if (!g) continue;

      // Staggered blend between the two neighbouring layouts.
      const fi = smoother(clamp((f - (i / n) * 0.22) / 0.78, 0, 1));
      layoutA(i, n, ctx, poseA);
      layoutB(i, n, ctx, poseB);
      toQuat(poseA, qA);
      toQuat(poseB, qB);
      qA.slerp(qB, fi);

      let px = poseA.px + (poseB.px - poseA.px) * fi;
      let py = poseA.py + (poseB.py - poseA.py) * fi;
      let pz = poseA.pz + (poseB.pz - poseA.pz) * fi;
      let sc = poseA.s + (poseB.s - poseA.s) * fi;
      const fl = (poseA.fl + (poseB.fl - poseA.fl) * fi) * motion;

      // Cinematic intro: cards rise from a single stack.
      if (introP < 1) {
        const pi = easeOutCubic(clamp((introP * 1.4 - (i / n) * 0.4) / 1, 0, 1));
        introLayout(i, n, ctx, poseI);
        toQuat(poseI, qI);
        qA.copy(qI.slerp(qA, pi));
        px = poseI.px + (px - poseI.px) * pi;
        py = poseI.py + (py - poseI.py) * pi;
        pz = poseI.pz + (pz - poseI.pz) * pi;
        sc = poseI.s + (sc - poseI.s) * pi;
      }

      // Idle float + depth-weighted mouse parallax.
      py += Math.sin(s.time * 0.9 + i * 1.7) * 0.07 * fl;
      px += Math.cos(s.time * 0.6 + i * 2.3) * 0.03 * fl;
      const depth = clamp((pz + 10) / 11, 0.1, 1.2);
      px += mx * 0.22 * depth * motion;
      py += my * 0.14 * depth * motion;

      // Hover lift.
      hover[i] = damp(hover[i], s.hovered === i ? 1 : 0, 10, dt);
      const h = hover[i];
      pz += h * 0.5;
      py += h * 0.12;
      sc *= 1 + h * 0.08;

      g.position.set(px, py, pz);
      g.quaternion.copy(qA);
      g.scale.setScalar(sc);
    }

    // Whole-scene tilt and camera drift follow the pointer.
    if (root.current) {
      root.current.rotation.y = damp(root.current.rotation.y, mx * 0.09 * motion, 3, dt);
      root.current.rotation.x = damp(root.current.rotation.x, -my * 0.05 * motion, 3, dt);
    }
    const cam = state.camera;
    cam.position.x = damp(cam.position.x, mx * 0.35 * motion, 2.5, dt);
    cam.position.y = damp(cam.position.y, my * 0.22 * motion, 2.5, dt);
    cam.position.z = 12 + Math.sin(t * 0.8) * 0.45 * motion;
    cam.lookAt(0, 0, 0);
  });

  const zOff = CARD_DEPTH / 2 + 0.0006;
  hitMeshes.current = [];

  return (
    <group ref={root}>
      {Array.from({ length: n }, (_, i) => (
        <group key={i} ref={(el) => { cards.current[i] = el; }}>
          {quality.edges && <mesh geometry={geometries.edge} material={materials.edge} />}
          <mesh
            geometry={geometries.face}
            material={materials.faces[i % materials.faces.length]}
            position-z={zOff}
            castShadow={shadows}
            userData={{ index: i }}
            ref={(el) => { if (el) hitMeshes.current.push(el); }}
          />
          <mesh
            geometry={geometries.face}
            material={materials.back}
            position-z={-zOff}
            rotation-y={Math.PI}
            userData={{ index: i }}
            ref={(el) => { if (el) hitMeshes.current.push(el); }}
          />
        </group>
      ))}
    </group>
  );
}
