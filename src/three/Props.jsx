import { useMemo } from 'react';
import * as THREE from 'three';
import { Outlines } from '@react-three/drei';
import { makeCheckerTexture } from './textures.js';

const ink = new THREE.MeshToonMaterial({ color: '#1c1c1c' });
const vermilion = new THREE.MeshToonMaterial({ color: '#FF0000' });
const paperGrey = new THREE.MeshBasicMaterial({ color: '#E5E7EB' });
const blackBasic = new THREE.MeshBasicMaterial({ color: '#000000' });

function Box({ args, mat = ink, outline = true, ...p }) {
  return (
    <mesh material={mat} {...p}>
      <boxGeometry args={args} />
      {outline && <Outlines thickness={0.03} color="#000" />}
    </mesh>
  );
}

// Portique des feux de départ (5 colonnes × 2 feux).
export function Gantry({ innerRef, lightMats }) {
  return (
    <group ref={innerRef}>
      {[-1, 1].map((s) => (
        <Box key={s} args={[0.25, 3.6, 0.25]} position={[s * 3.9, 1.8, 0]} />
      ))}
      <Box args={[8.1, 0.28, 0.3]} position={[0, 3.55, 0]} />
      {lightMats.map((m, i) => (
        <group key={i} position={[-1.4 + i * 0.7, 2.95, 0.12]}>
          <Box args={[0.42, 0.95, 0.2]} />
          {[0.2, -0.2].map((y) => (
            <mesh key={y} material={m} position={[0, y, 0.11]}>
              <sphereGeometry args={[0.13, 14, 10]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

// Torii vermillon enjambant la piste.
export function Torii({ innerRef }) {
  return (
    <group ref={innerRef}>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 3.7, 0, 0]}>
          <mesh material={vermilion} position={[0, 2.7, 0]}>
            <cylinderGeometry args={[0.26, 0.3, 5.4, 14]} />
            <Outlines thickness={0.04} color="#000" />
          </mesh>
          <mesh material={ink} position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.36, 0.36, 0.5, 14]} />
          </mesh>
        </group>
      ))}
      <Box args={[8.6, 0.3, 0.3]} mat={vermilion} position={[0, 4.0, 0]} />
      <Box args={[9.0, 0.32, 0.45]} mat={vermilion} position={[0, 4.95, 0]} />
      <Box args={[5.2, 0.36, 0.62]} position={[0, 5.28, 0]} />
      {[-1, 1].map((s) => (
        <Box key={`k${s}`} args={[3.0, 0.36, 0.62]} position={[s * 3.8, 5.45, 0]} rotation={[0, 0, s * 0.13]} />
      ))}
      <Box args={[0.6, 0.75, 0.2]} position={[0, 4.48, 0.05]} />
    </group>
  );
}

// Stand : garage, marquage au sol, équipe (apparaît à l'arrêt).
export function Pit({ innerRef, crewRef }) {
  return (
    <group ref={innerRef}>
      <mesh material={paperGrey} rotation={[-Math.PI / 2, 0, 0]} position={[-2.6, 0.004, 0]}>
        <planeGeometry args={[3.4, 60]} />
      </mesh>
      {[
        [-2.6, 2.9, 2.8, 0.08],
        [-2.6, -2.9, 2.8, 0.08],
        [-3.95, 0, 0.08, 5.8],
        [-1.25, 0, 0.08, 5.8],
      ].map(([x, z, w, l], i) => (
        <mesh key={i} material={blackBasic} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.008, z]}>
          <planeGeometry args={[w, l]} />
        </mesh>
      ))}
      <Box args={[0.3, 3.2, 7]} position={[-8.3, 1.6, 0]} />
      <Box args={[3.4, 0.22, 7]} position={[-6.7, 3.2, 0]} />
      <Box args={[0.12, 0.45, 7]} mat={vermilion} position={[-5.0, 3.0, 0]} outline={false} />
      <group ref={crewRef}>
        {[
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ].map(([sx, sz], i) => (
          <group key={i} position={[-2.6 + sx * 1.55, 0, sz * 1.48]}>
            <mesh material={ink} position={[0, 0.55, 0]}>
              <capsuleGeometry args={[0.22, 0.6, 4, 10]} />
              <Outlines thickness={0.03} color="#000" />
            </mesh>
            <mesh material={vermilion} position={[0, 1.2, 0]}>
              <sphereGeometry args={[0.17, 12, 10]} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

// Ligne d'arrivée : damier au sol + arche.
export function Finish({ innerRef }) {
  const checker = useMemo(() => makeCheckerTexture(14, 2), []);
  return (
    <group ref={innerRef}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <planeGeometry args={[7, 1]} />
        <meshBasicMaterial map={checker} />
      </mesh>
      {[-1, 1].map((s) => (
        <Box key={s} args={[0.3, 4.6, 0.3]} position={[s * 4.0, 2.3, 0]} />
      ))}
      <Box args={[8.3, 0.9, 0.2]} mat={vermilion} position={[0, 4.4, 0]} />
      <mesh position={[0, 3.8, 0.11]}>
        <planeGeometry args={[8.3, 0.3]} />
        <meshBasicMaterial map={checker} />
      </mesh>
      <mesh position={[0, 4.4, 0.11]}>
        <circleGeometry args={[0.32, 32]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    </group>
  );
}

// Socle de vitrine.
export function Pedestal({ innerRef }) {
  return (
    <group ref={innerRef}>
      <mesh material={ink} position={[0, 0.16, 0]}>
        <cylinderGeometry args={[3.3, 3.4, 0.32, 48]} />
        <Outlines thickness={0.04} color="#000" />
      </mesh>
      <mesh position={[0, 0.33, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.0, 3.15, 64]} />
        <meshBasicMaterial color={[2.2, 0, 0]} toneMapped={false} />
      </mesh>
    </group>
  );
}

// Décor lointain immobile : soleil levant, mont enneigé, bandes de nuages à l'encre.
export function Scenery() {
  return (
    <group>
      <mesh position={[70, 75, -360]}>
        <circleGeometry args={[34, 64]} />
        <meshBasicMaterial color="#FF0000" fog={false} />
      </mesh>
      <group position={[-90, -2, -380]}>
        <mesh>
          <coneGeometry args={[120, 90, 7]} />
          <meshBasicMaterial color="#4B5563" fog={false} />
        </mesh>
        <mesh position={[0, 31, 0.5]}>
          <coneGeometry args={[39, 29, 7]} />
          <meshBasicMaterial color="#ffffff" fog={false} />
        </mesh>
      </group>
      {[
        [40, 62, -340, 110],
        [-20, 48, -330, 160],
        [100, 88, -350, 80],
      ].map(([x, y, z, w], i) => (
        <mesh key={i} position={[x, y, z]}>
          <planeGeometry args={[w, 2.2]} />
          <meshBasicMaterial color="#000000" fog={false} />
        </mesh>
      ))}
    </group>
  );
}
