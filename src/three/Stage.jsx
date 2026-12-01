import { Component, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { EffectComposer, Bloom, Noise, Vignette } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import World from './World.jsx';

class GLBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) return <div className="stage__fallback" aria-hidden="true">速</div>;
    return this.props.children;
  }
}

// Canvas fixe, derrière tout le contenu, présent sur toutes les routes.
export default function Stage({ reduced, mobile }) {
  const fx = !reduced && !mobile;
  return (
    <div className="stage" aria-hidden="true">
      <GLBoundary>
        <Canvas
          flat
          dpr={mobile ? [1, 1.5] : [1, 2]}
          camera={{ fov: 45, near: 0.1, far: 700, position: [-3.2, 1.4, 6.8] }}
          gl={{ antialias: !fx, powerPreference: 'high-performance' }}
        >
          <color attach="background" args={['#ffffff']} />
          <fog attach="fog" args={['#ffffff', 22, 110]} />
          <Suspense fallback={null}>
            <World reduced={reduced} mobile={mobile} />
          </Suspense>
          {fx && (
            <EffectComposer multisampling={4}>
              <Bloom mipmapBlur luminanceThreshold={1} intensity={1.1} radius={0.6} />
              <Noise opacity={0.07} blendFunction={BlendFunction.MULTIPLY} />
              <Vignette offset={0.32} darkness={0.32} />
            </EffectComposer>
          )}
        </Canvas>
      </GLBoundary>
    </div>
  );
}
