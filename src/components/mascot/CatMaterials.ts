import * as THREE from "three";

function physicalFrom(source: THREE.MeshStandardMaterial, eyeLike: boolean) {
  const material = new THREE.MeshPhysicalMaterial({
    name: source.name,
    map: source.map,
    normalMap: source.normalMap,
    normalScale: source.normalScale,
    aoMap: source.aoMap,
    aoMapIntensity: source.aoMapIntensity,
    roughnessMap: source.roughnessMap,
    metalnessMap: source.metalnessMap,
    alphaMap: source.alphaMap,
    // Force opaque rendering so Three.js uses depth-buffer ordering (Z-test) instead of
    // painter's-algorithm sorting. When transparent=true, render order is distance-based
    // and flips as the head rotates, causing front legs to appear on top of the body.
    transparent: false,
    alphaTest: source.alphaTest,
    depthWrite: true,
    depthTest: true,
    side: source.side,
    roughness: eyeLike ? 0.18 : Math.max(0.62, source.roughness),
    metalness: source.metalness,
    clearcoat: eyeLike ? 0.9 : 0.05,
    clearcoatRoughness: eyeLike ? 0.08 : 0.55,
    sheen: eyeLike ? 0 : 0.22,
    sheenColor: new THREE.Color("#fff1dc"),
    sheenRoughness: 0.86,
  });
  return material;
}

/** Preserve the authored UV atlas. Only tune its light response. */
export function prepareCatMaterials(root: THREE.Object3D) {
  root.traverse((node) => {
    const mesh = node as THREE.SkinnedMesh;
    if (!mesh.isMesh) return;
    const originals = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const prepared = originals.map((original) => {
      if (!(original instanceof THREE.MeshStandardMaterial)) return original.clone();
      // Material_105 is the small eye surface in this asset. Crucially, its
      // atlas is retained; clearcoat adds catch-light without repainting UVs.
      return physicalFrom(original, original.name === "Material_105");
    });
    mesh.material = Array.isArray(mesh.material) ? prepared : prepared[0];
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    // Disable frustum culling: during fast runs near the canvas edge, Three.js
    // culls the entire mesh when the bounding sphere partially exits the frustum,
    // producing a jarring 'block drag' visual artifact.
    mesh.frustumCulled = false;
  });
}
