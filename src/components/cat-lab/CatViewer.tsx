"use client";

import { useRef, useEffect, useMemo, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  useGLTF,
  useAnimations,
  OrbitControls,
  Environment,
  Grid,
  Bounds,
  useBounds,
} from "@react-three/drei";
import * as THREE from "three";
import { SkeletonUtils } from "three-stdlib";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface CatAsset {
  id: string;
  label: string;
  path: string;
  fileSizeKB: number;
  animationNames: string[];
  meshCount: number;
  material: string;
  recommended?: boolean;
}

// ─── Asset Registry ───────────────────────────────────────────────────────────

export const CAT_ASSETS: CatAsset[] = [
  {
    id: "animated",
    label: "Multi-Animation Cat",
    path: "/cat/mascot.glb",
    fileSizeKB: 2760,
    animationNames: ["Cat_Ilde01", "Cat_WalkSlow", "Cat_Sit", "Cat_Idle03", "Cat_Dash", "Cat_Run"],
    meshCount: 1,
    material: "MI_Cat",
  },
];

// Preload both assets at module-load time
CAT_ASSETS.forEach((a) => useGLTF.preload(a.path));

// ─── CatModel (inside Bounds, auto-fits to camera) ───────────────────────────

interface CatModelProps {
  path: string;
  playing: boolean;
  wireframe: boolean;
  rotating: boolean;
}

function CatModel({ path, playing, wireframe, rotating }: CatModelProps) {
  const group  = useRef<THREE.Group>(null!);
  const bounds = useBounds();
  const { scene, animations } = useGLTF(path);
  const { actions, names }    = useAnimations(animations, group);

  // Clone so each card has its own scene graph
  const cloned = useMemo(() => SkeletonUtils.clone(scene), [scene]);

  // Re-fit camera whenever the model path changes
  useEffect(() => {
    bounds.refresh().fit();
  }, [cloned, bounds]);

  // Wireframe toggle
  useEffect(() => {
    cloned.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        [mesh.material].flat().forEach((m) => {
          (m as THREE.MeshStandardMaterial).wireframe = wireframe;
        });
      }
    });
  }, [cloned, wireframe]);

  // Animation
  useEffect(() => {
    if (!names.length) return;
    const action = actions[names[0]];
    if (!action) return;

    if (playing) {
      action.reset().fadeIn(0.2).play();
      action.setLoop(THREE.LoopRepeat, Infinity);
    } else {
      action.fadeOut(0.2);
      action.stop();
    }
    return () => { action.stop(); };
  }, [actions, names, playing]);

  // Auto-rotate
  useFrame((_, delta) => {
    if (rotating && group.current) {
      group.current.rotation.y += delta * 0.6;
    }
  });

  return (
    <group ref={group}>
      <primitive object={cloned} />
    </group>
  );
}

// ─── Viewer Canvas ────────────────────────────────────────────────────────────

interface CatViewerProps {
  asset: CatAsset;
  playing: boolean;
  wireframe: boolean;
  rotating: boolean;
}

function CatViewer({ asset, playing, wireframe, rotating }: CatViewerProps) {
  return (
    <Canvas
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      camera={{ position: [0, 0, 5], fov: 45, near: 0.01, far: 1000 }}
      style={{ background: "transparent", width: "100%", height: "100%" }}
    >
      <ambientLight intensity={1.2} color="#fff8f0" />
      <directionalLight position={[4, 6, 3]}   intensity={1.6} />
      <directionalLight position={[-3, 3, -2]} intensity={0.4} color="#d6deeb" />

      <Suspense fallback={null}>
        {/* Bounds auto-fits the camera to whatever model is inside */}
        <Bounds fit clip observe margin={1.6}>
          <CatModel
            path={asset.path}
            playing={playing}
            wireframe={wireframe}
            rotating={rotating}
          />
        </Bounds>
        <Environment preset="city" />
      </Suspense>

      <Grid
        position={[0, -0.01, 0]}
        args={[20, 20]}
        cellSize={0.3}
        cellThickness={0.5}
        cellColor="#3e739b"
        sectionSize={1.5}
        sectionThickness={1}
        sectionColor="#3e739b"
        fadeDistance={8}
        fadeStrength={1.5}
        infiniteGrid
      />

      <OrbitControls
        enablePan={false}
        minDistance={0.5}
        maxDistance={20}
        minPolarAngle={0.1}
        maxPolarAngle={Math.PI / 1.8}
        makeDefault
      />
    </Canvas>
  );
}

export { CatViewer };
