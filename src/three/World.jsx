import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { story } from '../store.js';
import Car from './Car.jsx';
import { Gantry, Torii, Pit, Finish, Pedestal, Scenery } from './Props.jsx';
import { makeRoadTexture, makeBlotTexture, makeShadowTexture } from './textures.js';

/* ------------------------------------------------------------------
   Récit (story.current ∈ [0, 7]) :
   0 grille + feux · 1 accélération · 2 les S (drift) · 3 torii
   4 arrêt au stand · 5 ligne d'arrivée · 6 vitrine
   La voiture reste à l'origine ; le monde défile de `d` unités vers +Z.
------------------------------------------------------------------- */

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
const bump = (a, b, c, x) => smooth(a, b, x) - smooth(b, c, x);
const wrap = (v, range) => ((v % range) + range) % range;

// distance parcourue en fonction du récit
const D_KEYS = [
  [0, 0], [0.85, 0], [1.0, 2], [1.9, 40], [2.9, 72], [3.5, 85], [4.0, 97],
  [4.3, 105], [4.75, 105], [5.0, 112], [5.5, 140], [5.9, 150], [6.2, 152], [8, 152],
];
function sampleD(t) {
  if (t <= D_KEYS[0][0]) return D_KEYS[0][1];
  for (let i = 0; i < D_KEYS.length - 1; i++) {
    const [t0, d0] = D_KEYS[i];
    const [t1, d1] = D_KEYS[i + 1];
    if (t <= t1) return d0 + ((t - t0) / (t1 - t0)) * (d1 - d0);
  }
  return D_KEYS[D_KEYS.length - 1][1];
}
function slopeD(t) {
  for (let i = 0; i < D_KEYS.length - 1; i++) {
    const [t0, d0] = D_KEYS[i];
    const [t1, d1] = D_KEYS[i + 1];
    if (t <= t1) return (d1 - d0) / (t1 - t0);
  }
  return 0;
}

// caméras : [px, py, pz, lx, ly, lz, fov]
const C0 = [-4.6, 1.5, 9.5, -3.4, 1.9, -3, 42];
const C1 = [-0.6, 1.25, 6.4, -3.6, 0.6, -4, 62];
const C2 = [-5.2, 17, 6, -5.2, 0, -2, 50];
const C3 = [9, 1.3, 4.6, 0, 2.3, 4.6, 50];
const C4 = [6, 3.2, -6, 1.5, 0.4, 1.5, 45];
const C5 = [3.5, 0.6, -9.5, 2.2, 0.9, 0, 50];
const C6 = [-2.2, 3.4, 12.5, -3.6, 0.9, 0, 40];
const CAM_KEYS = [
  [0, C0], [0.8, C0], [1.2, C1], [1.8, C1], [2.15, C2], [2.8, C2], [3.15, C3],
  [3.85, C3], [4.15, C4], [4.85, C4], [5.15, C5], [5.75, C5], [6.15, C6], [8, C6],
];
const camOut = new Array(7).fill(0);
function sampleCam(t) {
  let i = 0;
  while (i < CAM_KEYS.length - 2 && t > CAM_KEYS[i + 1][0]) i++;
  const [t0, a] = CAM_KEYS[i];
  const [t1, b] = CAM_KEYS[i + 1];
  const k = smooth(t0, t1, t);
  for (let j = 0; j < 7; j++) camOut[j] = a[j] + (b[j] - a[j]) * k;
  return camOut;
}

// Lignes de concentration façon manga / pinceau, collées à la caméra.
const focusVert = /* glsl */ `
  varying vec2 vUv;
  void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const focusFrag = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime; uniform float uStrength; uniform float uAspect;
  float hash(float n){ return fract(sin(n) * 43758.5453123); }
  void main(){
    vec2 p = vUv - 0.5; p.x *= uAspect;
    float r = length(p) / (0.5 * max(uAspect, 1.0));
    float a = atan(p.y, p.x) / 6.2831853 + 0.5;
    float N = 150.0;
    float id = floor(a * N);
    float f = fract(a * N);
    float frame = floor(uTime * 12.0);
    float on = step(0.42, hash(id * 1.71 + frame * 3.13));
    float inner = 0.42 + 0.3 * hash(id * 7.3 + frame);
    float t = smoothstep(inner, inner + 0.45, r);
    float width = 0.48 * t;
    float line = 1.0 - smoothstep(width * 0.55, width, abs(f - 0.5));
    gl_FragColor = vec4(0.0, 0.0, 0.0, on * line * t * uStrength * 0.85);
  }
`;

const PUFFS = 26;
const PETALS = 140;
const POSTS = 40;
const STREAKS = 48;

export default function World({ reduced, mobile }) {
  const { camera } = useThree();
  const parts = useRef({});
  const gantry = useRef();
  const torii = useRef();
  const pit = useRef();
  const crew = useRef();
  const finish = useRef();
  const pedestal = useRef();
  const posts = useRef();
  const streaks = useRef();
  const petals = useRef();
  const focus = useRef();
  const shadow = useRef();
  const road = useRef();

  const assets = useMemo(() => {
    const roadTex = makeRoadTexture();
    roadTex.repeat.set(1, 400 / 12);
    const blot = makeBlotTexture();
    const lightMats = Array.from({ length: 5 }, () => new THREE.MeshBasicMaterial({ color: '#262626', toneMapped: false }));
    const focusMat = new THREE.ShaderMaterial({
      vertexShader: focusVert,
      fragmentShader: focusFrag,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: { uTime: { value: 0 }, uStrength: { value: 0 }, uAspect: { value: 1 } },
    });
    const puffs = Array.from({ length: PUFFS }, () => ({
      mat: new THREE.SpriteMaterial({ map: blot, transparent: true, depthWrite: false, opacity: 0 }),
      life: 99,
      obj: null,
    }));
    const streakMat = new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0 });
    const petalData = Array.from({ length: PETALS }, () => ({
      x: (Math.random() - 0.5) * 22,
      y: Math.random() * 7,
      z: -30 + Math.random() * 42,
      ph: Math.random() * 6.28,
      fall: 0.4 + Math.random() * 0.6,
      s: 0.7 + Math.random() * 0.8,
    }));
    const postBase = Array.from({ length: POSTS }, (_, i) => ({ side: i % 2 ? 1 : -1, z: Math.floor(i / 2) * 6 }));
    const streakBase = Array.from({ length: STREAKS }, () => ({
      x: (Math.random() < 0.5 ? -1 : 1) * (4.8 + Math.random() * 8),
      z: Math.random() * 100,
      w: 0.03 + Math.random() * 0.08,
    }));
    return { roadTex, lightMats, focusMat, puffs, streakMat, petalData, postBase, streakBase, shadowTex: makeShadowTexture() };
  }, []);

  const tmp = useMemo(
    () => ({ pos: new THREE.Vector3(), look: new THREE.Vector3(), v: new THREE.Vector3(), dummy: new THREE.Object3D(), car: new THREE.Vector3() }),
    []
  );
  const st = useRef({ prevD: 0, prevT: 0, spawn: 0, showAngle: 0 });

  // couleurs des pétales (rouge vermillon / rose cerisier)
  const onPetals = (mesh) => {
    if (!mesh || mesh.userData.colored) return;
    const c = new THREE.Color();
    for (let i = 0; i < PETALS; i++) {
      c.set(i % 3 === 0 ? '#FF0000' : '#FF9AAE');
      mesh.setColorAt(i, c);
    }
    mesh.instanceColor.needsUpdate = true;
    mesh.userData.colored = true;
    petals.current = mesh;
  };

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.1);
    const time = state.clock.elapsedTime;
    const s = st.current;
    const P = parts.current;
    if (!P.root || !P.body) return;

    story.current = reduced ? story.target : THREE.MathUtils.damp(story.current, story.target, 3.2, dt);
    const t = story.current;
    const moving = Math.abs(t - s.prevT) > 0.0004;
    const d = sampleD(t);
    const dD = d - s.prevD;
    const speed = clamp(slopeD(t) / 45);

    /* ---------- voiture ---------- */
    const drift = smooth(1.95, 2.25, t) * (1 - smooth(2.75, 3.0, t));
    const ph = (t - 2) * Math.PI * 3;
    const lat = Math.cos(ph) * drift;
    const pitIn = smooth(4.0, 4.3, t) * (1 - smooth(4.72, 5.0, t));
    const carX = Math.sin(ph) * 2.1 * drift - 2.6 * pitIn;
    const lift = smooth(4.33, 4.4, t) * (1 - smooth(4.7, 4.78, t));
    const show = smooth(5.85, 6.3, t);

    let yaw = -lat * 0.75 + bump(4.0, 4.15, 4.3, t) * 0.28 - bump(4.72, 4.86, 5.0, t) * 0.28;
    if (reduced) s.showAngle = (t - 6) * 1.5;
    else s.showAngle += dt * 0.35 * show;
    const a = wrap(s.showAngle + Math.PI, Math.PI * 2) - Math.PI;
    yaw = THREE.MathUtils.lerp(yaw, 0.55 + a, show);

    P.root.position.set(carX, show * 0.32, 0);
    P.root.rotation.y = yaw;
    const idle = !reduced && t < 0.9 ? Math.sin(time * 70) * 0.006 : 0;
    P.body.position.y = lift * 0.13 + idle;
    P.body.rotation.z = lat * 0.06;
    P.body.rotation.x = bump(0.85, 1.0, 1.35, t) * 0.045 - bump(4.15, 4.28, 4.36, t) * 0.03;

    const pop = Math.sin(Math.PI * clamp((t - 4.4) / 0.3)) * 0.75;
    (P.wheels || []).forEach((w) => {
      if (!w?.spin) return;
      w.spin.rotation.x -= dD / (w.front ? 0.34 : 0.37);
      if (w.front) w.steer.rotation.y = lat * 0.45;
      w.pop.position.x = w.baseX + w.side * pop;
    });
    P.root.updateMatrixWorld();

    /* ---------- monde ---------- */
    assets.roadTex.offset.y = d / 12;
    if (gantry.current) {
      gantry.current.position.z = -4 + d;
      gantry.current.visible = d < 6;
    }
    const lightsOn = t < 0.1 || t >= 0.85 ? 0 : Math.min(5, Math.floor((t - 0.1) / 0.13) + 1);
    assets.lightMats.forEach((m, i) => (i < lightsOn ? m.color.setRGB(4, 0, 0) : m.color.set('#262626')));
    // les décors n'apparaissent qu'à l'approche (évite d'encombrer les titres)
    const place = (obj, z) => {
      if (!obj) return;
      obj.position.z = z;
      obj.visible = z > -70 && z < 40;
    };
    place(torii.current, -85 + d);
    place(pit.current, -105 + d);
    if (crew.current) {
      const c = smooth(4.22, 4.36, t) * (1 - smooth(4.78, 4.92, t));
      crew.current.scale.setScalar(Math.max(c, 0.001));
      crew.current.visible = c > 0.01;
    }
    place(finish.current, -140 + d);
    if (finish.current && show > 0.5) finish.current.visible = false;
    if (pedestal.current) {
      pedestal.current.scale.setScalar(Math.max(show, 0.001));
      pedestal.current.visible = show > 0.01;
      pedestal.current.position.x = carX;
      pedestal.current.rotation.y = -s.showAngle * 0.3;
    }
    if (shadow.current) {
      shadow.current.position.set(carX, 0.02 + show * 0.33, 0.1);
      shadow.current.rotation.z = -yaw;
    }

    const dm = tmp.dummy;
    if (posts.current) {
      assets.postBase.forEach((p, i) => {
        dm.position.set(p.side * 4.3, 0.35, wrap(p.z + d, 120) - 108);
        dm.rotation.set(0, 0, 0);
        dm.scale.set(1, 1, 1);
        dm.updateMatrix();
        posts.current.setMatrixAt(i, dm.matrix);
      });
      posts.current.instanceMatrix.needsUpdate = true;
    }
    if (streaks.current) {
      const len = 1 + speed * 12;
      assets.streakBase.forEach((p, i) => {
        dm.position.set(p.x, 0.02, wrap(p.z + d * 1.4, 100) - 85);
        dm.rotation.set(0, 0, 0);
        dm.scale.set(p.w, 1, len);
        dm.updateMatrix();
        streaks.current.setMatrixAt(i, dm.matrix);
      });
      streaks.current.instanceMatrix.needsUpdate = true;
      assets.streakMat.opacity = reduced ? 0 : speed * 0.85;
    }

    /* ---------- fumée d'encre (drift) ---------- */
    if (!reduced && drift > 0.3 && moving && Math.abs(lat) > 0.3) {
      s.spawn -= dt;
      if (s.spawn <= 0) {
        s.spawn = 0.03;
        for (const side of [-1, 1]) {
          const p = assets.puffs.find((q) => q.life > 1);
          if (!p || !p.obj) break;
          p.life = 0;
          tmp.v.set(side * 0.86, 0.25, 1.6);
          P.root.localToWorld(tmp.v);
          p.obj.position.copy(tmp.v);
        }
      }
    }
    assets.puffs.forEach((p) => {
      if (!p.obj) return;
      if (p.life > 1) {
        p.obj.visible = false;
        return;
      }
      p.life += dt / 1.2;
      p.obj.visible = true;
      p.obj.position.z += dD + dt * 0.5;
      p.obj.position.y += dt * 0.35;
      p.obj.scale.setScalar(0.6 + p.life * 2.8);
      p.mat.opacity = 0.55 * (1 - p.life);
    });

    /* ---------- pétales ---------- */
    const pe = clamp(bump(2.95, 3.25, 4.1, t) + show);
    if (petals.current) {
      const m = petals.current;
      m.visible = !reduced && pe > 0.01;
      if (m.visible) {
        assets.petalData.forEach((p, i) => {
          p.y -= dt * p.fall;
          if (p.y < 0) p.y = 7;
          p.x += Math.sin(time * 0.8 + p.ph) * dt * 0.6;
          p.z = wrap(p.z + dD * 0.7 + 30, 42) - 30;
          dm.position.set(p.x, p.y, p.z);
          dm.rotation.set(time * 1.3 + p.ph, time * 0.7 + p.ph, p.ph);
          dm.scale.setScalar(pe * p.s);
          dm.updateMatrix();
          m.setMatrixAt(i, dm.matrix);
        });
        m.instanceMatrix.needsUpdate = true;
      }
    }

    /* ---------- caméra ---------- */
    const ck = sampleCam(t);
    const follow = 1 - 0.35 * drift;
    tmp.pos.set(ck[0] + carX * follow, ck[1], ck[2]);
    tmp.look.set(ck[3] + carX * follow, ck[4], ck[5]);
    if (mobile) {
      tmp.car.set(carX, 0.5 + show * 0.3, 0);
      tmp.v.copy(tmp.look).lerp(tmp.car, 0.85).sub(tmp.look);
      tmp.look.add(tmp.v);
      tmp.pos.add(tmp.v);
      tmp.pos.sub(tmp.look).multiplyScalar(1.45).add(tmp.look);
      // la voiture remonte dans le tiers haut de l'écran, le texte occupe le bas
      tmp.look.y -= 1.6;
    }
    if (!reduced) {
      const amp = speed * 0.035;
      tmp.pos.x += Math.sin(time * 37) * amp;
      tmp.pos.y += Math.sin(time * 53 + 1) * amp;
    }
    camera.position.copy(tmp.pos);
    camera.lookAt(tmp.look);
    const fov = ck[6] + (mobile ? 10 : 0);
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }

    /* ---------- lignes de vitesse au pinceau ---------- */
    if (focus.current) {
      const strength = reduced ? 0 : smooth(0.3, 0.75, speed) * (1 - smooth(5.75, 5.95, t)) * (1 - 0.75 * drift);
      const f = focus.current;
      f.visible = strength > 0.01;
      if (f.visible) {
        f.position.copy(camera.position);
        f.quaternion.copy(camera.quaternion);
        f.translateZ(-1);
        const h = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        f.scale.set(h * camera.aspect, h, 1);
        assets.focusMat.uniforms.uTime.value = time;
        assets.focusMat.uniforms.uStrength.value = strength;
        assets.focusMat.uniforms.uAspect.value = camera.aspect;
      }
    }

    s.prevD = d;
    s.prevT = t;
  });

  return (
    <>
      <ambientLight intensity={1.4} />
      <directionalLight position={[6, 10, 4]} intensity={2.2} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -150]}>
        <planeGeometry args={[1200, 1200]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh ref={road} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -150]}>
        <planeGeometry args={[7, 400]} />
        <meshBasicMaterial map={assets.roadTex} />
      </mesh>

      <mesh ref={shadow} rotation={[-Math.PI / 2, 0, 0]} scale={[2.4, 5.4, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={assets.shadowTex} transparent opacity={0.4} depthWrite={false} />
      </mesh>

      <Car parts={parts} />
      <Gantry innerRef={gantry} lightMats={assets.lightMats} />
      <Torii innerRef={torii} />
      <Pit innerRef={pit} crewRef={crew} />
      <Finish innerRef={finish} />
      <Pedestal innerRef={pedestal} />
      <Scenery />

      <instancedMesh ref={posts} args={[null, null, POSTS]} frustumCulled={false}>
        <boxGeometry args={[0.12, 0.7, 0.12]} />
        <meshBasicMaterial color="#000000" />
      </instancedMesh>
      <instancedMesh ref={streaks} args={[null, assets.streakMat, STREAKS]} frustumCulled={false}>
        <boxGeometry args={[1, 0.01, 1]} />
      </instancedMesh>
      <instancedMesh ref={onPetals} args={[null, null, PETALS]} frustumCulled={false}>
        <planeGeometry args={[0.16, 0.1]} />
        <meshBasicMaterial side={THREE.DoubleSide} />
      </instancedMesh>

      <group>
        {assets.puffs.map((p, i) => (
          <sprite key={i} material={p.mat} ref={(el) => (p.obj = el)} visible={false} />
        ))}
      </group>

      <mesh ref={focus} material={assets.focusMat} renderOrder={999} frustumCulled={false}>
        <planeGeometry args={[1, 1]} />
      </mesh>
    </>
  );
}
