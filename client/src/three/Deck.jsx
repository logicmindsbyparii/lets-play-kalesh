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
const vPos = new THREE.Vector3();
const vScale = new THREE.Vector3();
const mCard = new THREE.Matrix4();
const mPart = new THREE.Matrix4();

function toQuat(o, q) {
  euler.set(o.rx, o.ry, o.rz);
  q.setFromEuler(euler);
  if (o.flip) q.multiply(qFlip);
  return q;
}

export default function Deck({ quality, shadows, textures, geometries }) {
  const n = quality.cards;
  const root = useRef();
  const faceMeshes = useRef([]); // one InstancedMesh per face design
  const backMesh = useRef();
  const edgeMesh = useRef();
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

  const FACES = materials.faces.length;
  // Card i uses face design (i % FACES) and is instance floor(i / FACES) of that mesh.
  const faceCounts = useMemo(
    () => Array.from({ length: FACES }, (_, k) => Math.ceil((n - k) / FACES)),
    [n, FACES]
  );
  const zOff = CARD_DEPTH / 2 + 0.0006;
  const offsets = useMemo(() => ({
    front: new THREE.Matrix4().makeTranslation(0, 0, zOff),
    back: new THREE.Matrix4().makeTranslation(0, 0, -zOff).multiply(new THREE.Matrix4().makeRotationY(Math.PI)),
  }), [zOff]);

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
      const targets = backMesh.current ? [...faceMeshes.current, backMesh.current] : faceMeshes.current;
      // InstancedMesh caches its bounding sphere on first raycast; the cards move every
      // frame, so a stale sphere makes every later ray miss. Recompute (cheap: n matrices).
      for (const m of targets) m.computeBoundingSphere();
      const hit = raycaster.intersectObjects(targets, false)[0];
      if (!hit || hit.instanceId === undefined) s.hovered = -1;
      else {
        const face = hit.object.userData.face;
        s.hovered = face === undefined ? hit.instanceId : hit.instanceId * FACES + face;
      }
    } else if (scrolling) {
      s.hovered = -1;
    }

    const layoutA = LAYOUTS[a], layoutB = LAYOUTS[a + 1];
    const introP = scene.intro;

    const faceList = faceMeshes.current;
    const back = backMesh.current;
    if (!back || faceList.length < FACES) return;
    const edge = edgeMesh.current;

    for (let i = 0; i < n; i++) {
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

      // One matrix per card, then the front/back planes are offset from it.
      mCard.compose(vPos.set(px, py, pz), qA, vScale.setScalar(sc));
      if (edge) edge.setMatrixAt(i, mCard);
      back.setMatrixAt(i, mPart.multiplyMatrices(mCard, offsets.back));
      faceList[i % FACES].setMatrixAt(Math.floor(i / FACES), mPart.multiplyMatrices(mCard, offsets.front));
    }
    if (edge) edge.instanceMatrix.needsUpdate = true;
    back.instanceMatrix.needsUpdate = true;
    for (let k = 0; k < FACES; k++) faceList[k].instanceMatrix.needsUpdate = true;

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

  // Instanced rendering: all cards share a handful of draw calls (instead of 3 per card).
  return (
    <group ref={root}>
      {quality.edges && (
        <instancedMesh ref={edgeMesh} args={[geometries.edge, materials.edge, n]} frustumCulled={false} />
      )}
      <instancedMesh
        ref={backMesh}
        args={[geometries.face, materials.back, n]}
        frustumCulled={false}
      />
      {materials.faces.map((mat, k) => (
        <instancedMesh
          key={k}
          ref={(el) => { faceMeshes.current[k] = el; }}
          args={[geometries.face, mat, faceCounts[k]]}
          frustumCulled={false}
          castShadow={shadows}
          userData={{ face: k }}
        />
      ))}
    </group>
  );
}
