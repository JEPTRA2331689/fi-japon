import { useMemo } from 'react';
import * as THREE from 'three';
import { Outlines } from '@react-three/drei';
import { makeHankoTexture } from './textures.js';

// Monoplace low-poly construite en primitives. Le nez pointe vers -Z.
// `parts` (ref) reçoit root, body et les roues pour être animées par World.

const OL = 0.022;

function Part({ mat, children, outline = true, ...props }) {
  return (
    <mesh material={mat} {...props}>
      {children}
      {outline && <Outlines thickness={OL} color="#000000" />}
    </mesh>
  );
}

function Wheel({ parts, index, pos, r, w, side, front, mats }) {
  const reg = (key) => (el) => {
    if (!el) return;
    const wheels = (parts.current.wheels ||= []);
    wheels[index] = wheels[index] || { side, front, baseX: pos[0] };
    wheels[index][key] = el;
  };
  return (
    <group position={pos} ref={reg('pop')}>
      <group ref={reg('steer')}>
        <group ref={reg('spin')}>
          <Part mat={mats.tire} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[r, r, w, 22]} />
          </Part>
          <mesh material={mats.white} position={[side * (w / 2 + 0.004), 0, 0]} rotation={[0, side * Math.PI / 2, 0]}>
            <ringGeometry args={[r * 0.6, r * 0.72, 22]} />
          </mesh>
          {[0, Math.PI / 2].map((a) => (
            <mesh
              key={a}
              material={mats.red}
              position={[side * (w / 2 + 0.006), 0, 0]}
              rotation={[a, side * Math.PI / 2, 0]}
            >
              <planeGeometry args={[r * 1.05, 0.05]} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}

export default function Car({ parts }) {
  const mats = useMemo(
    () => ({
      black: new THREE.MeshToonMaterial({ color: '#1c1c1c' }),
      red: new THREE.MeshToonMaterial({ color: '#FF0000', side: THREE.DoubleSide }),
      white: new THREE.MeshToonMaterial({ color: '#ffffff', side: THREE.DoubleSide }),
      grey: new THREE.MeshToonMaterial({ color: '#4B5563' }),
      tire: new THREE.MeshToonMaterial({ color: '#0e0e0e' }),
      hanko: new THREE.MeshBasicMaterial({ map: makeHankoTexture('速'), transparent: true, side: THREE.DoubleSide }),
    }),
    []
  );

  return (
    <group ref={(el) => el && (parts.current.root = el)}>
      <group ref={(el) => el && (parts.current.body = el)}>
        {/* fond plat */}
        <Part mat={mats.grey} position={[0, 0.12, 0.2]}>
          <boxGeometry args={[1.45, 0.06, 4.0]} />
        </Part>
        {/* coque */}
        <Part mat={mats.black} position={[0, 0.38, 0.1]}>
          <boxGeometry args={[0.74, 0.44, 2.0]} />
        </Part>
        {/* nez effilé */}
        <Part mat={mats.black} position={[0, 0.32, -1.85]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.3, 1, 0.6]}>
          <cylinderGeometry args={[0.09, 0.32, 1.9, 8]} />
        </Part>
        {/* liseré blanc du nez */}
        <Part mat={mats.white} position={[0, 0.47, -1.5]} rotation={[0.1, 0, 0]} outline={false}>
          <boxGeometry args={[0.1, 0.02, 1.2]} />
        </Part>
        {/* aileron avant */}
        <Part mat={mats.red} position={[0, 0.1, -2.62]}>
          <boxGeometry args={[2.0, 0.04, 0.48]} />
        </Part>
        <Part mat={mats.black} position={[0, 0.19, -2.48]} rotation={[0.28, 0, 0]}>
          <boxGeometry args={[1.9, 0.04, 0.24]} />
        </Part>
        {[-1, 1].map((s) => (
          <Part key={`ep${s}`} mat={mats.black} position={[s * 1.0, 0.2, -2.58]}>
            <boxGeometry args={[0.04, 0.26, 0.6]} />
          </Part>
        ))}
        {/* pontons + sceaux */}
        {[-1, 1].map((s) => (
          <group key={`sp${s}`}>
            <Part mat={mats.black} position={[s * 0.62, 0.36, 0.45]}>
              <boxGeometry args={[0.55, 0.4, 1.5]} />
            </Part>
            <Part mat={mats.red} position={[s * 0.62, 0.4, -0.32]} outline={false}>
              <boxGeometry args={[0.5, 0.28, 0.04]} />
            </Part>
            <mesh material={mats.hanko} position={[s * 0.902, 0.38, 0.55]} rotation={[0, s * Math.PI / 2, 0]}>
              <planeGeometry args={[0.32, 0.32]} />
            </mesh>
            {/* bras de suspension */}
            <Part mat={mats.black} position={[s * 0.55, 0.36, -1.45]} outline={false}>
              <boxGeometry args={[0.66, 0.03, 0.05]} />
            </Part>
            <Part mat={mats.black} position={[s * 0.55, 0.38, 1.5]} outline={false}>
              <boxGeometry args={[0.6, 0.03, 0.05]} />
            </Part>
          </group>
        ))}
        {/* pilote + halo */}
        <Part mat={mats.red} position={[0, 0.72, -0.2]}>
          <sphereGeometry args={[0.16, 16, 12]} />
        </Part>
        <Part mat={mats.black} position={[0, 0.74, -0.33]} outline={false}>
          <boxGeometry args={[0.26, 0.06, 0.06]} />
        </Part>
        <Part mat={mats.black} position={[0, 0.86, -0.2]} rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.32, 0.035, 6, 20, Math.PI]} />
        </Part>
        <Part mat={mats.black} position={[0, 0.7, -0.52]}>
          <boxGeometry args={[0.05, 0.3, 0.05]} />
        </Part>
        {/* prise d'air + capot moteur */}
        <Part mat={mats.black} position={[0, 0.8, 0.35]}>
          <boxGeometry args={[0.34, 0.34, 0.5]} />
        </Part>
        <Part mat={mats.red} position={[0, 0.84, 0.095]} outline={false}>
          <boxGeometry args={[0.22, 0.18, 0.02]} />
        </Part>
        <Part mat={mats.black} position={[0, 0.58, 1.1]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.06, 0.3, 1.5, 8]} />
        </Part>
        {/* aileron de requin blanc */}
        <Part mat={mats.white} position={[0, 0.84, 1.15]}>
          <boxGeometry args={[0.03, 0.32, 1.1]} />
        </Part>
        {/* aileron arrière */}
        <Part mat={mats.red} position={[0, 1.0, 2.15]}>
          <boxGeometry args={[1.15, 0.05, 0.38]} />
        </Part>
        <Part mat={mats.black} position={[0, 1.11, 2.27]} rotation={[-0.3, 0, 0]}>
          <boxGeometry args={[1.15, 0.04, 0.2]} />
        </Part>
        {[-1, 1].map((s) => (
          <Part key={`rw${s}`} mat={mats.black} position={[s * 0.6, 0.86, 2.15]}>
            <boxGeometry args={[0.04, 0.6, 0.6]} />
          </Part>
        ))}
        <Part mat={mats.black} position={[0, 0.72, 2.1]} outline={false}>
          <boxGeometry args={[0.06, 0.5, 0.06]} />
        </Part>
        {/* diffuseur + feu arrière */}
        <Part mat={mats.grey} position={[0, 0.16, 2.15]}>
          <boxGeometry args={[1.0, 0.15, 0.3]} />
        </Part>
        <mesh position={[0, 0.3, 2.31]}>
          <boxGeometry args={[0.12, 0.08, 0.02]} />
          <meshBasicMaterial color={[3, 0, 0]} toneMapped={false} />
        </mesh>
      </group>

      <Wheel parts={parts} index={0} pos={[-0.88, 0.34, -1.45]} r={0.34} w={0.34} side={-1} front mats={mats} />
      <Wheel parts={parts} index={1} pos={[0.88, 0.34, -1.45]} r={0.34} w={0.34} side={1} front mats={mats} />
      <Wheel parts={parts} index={2} pos={[-0.86, 0.37, 1.5]} r={0.37} w={0.44} side={-1} mats={mats} />
      <Wheel parts={parts} index={3} pos={[0.86, 0.37, 1.5]} r={0.37} w={0.44} side={1} mats={mats} />
    </group>
  );
}
