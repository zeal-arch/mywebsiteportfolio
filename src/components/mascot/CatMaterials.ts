import * as THREE from "three";

/**
 * CatMaterials.ts — Material tuning for the Stray high-fidelity cat model.
 *
 * The Stray model exposes these named materials:
 *  - M_FurMesh               : fur alpha-card layers (needs alphaTest, opaque)
 *  - M_eye_transp_Inst       : clear glass cornea (needs transparent + low opacity)
 *  - MI_CAT_Body_2sidedshading : diffuse body skin (clearcoat, sheen)
 *  - M_Cat_Head_2sidedshading  : diffuse head skin (clearcoat, sheen)
 *  - MI_eye                  : iris / pupil texture (high gloss)
 *  - M_Moustache_Inst        : whiskers (alpha-clipped thin geo)
 *  - Material_105            : small eye surface in old/fallback model
 *
 * We also keep a generic upgrader (physicalFrom) for any other standard
 * materials we encounter, so the cat looks premium on all model variants.
 */

function physicalFrom(
  source: THREE.MeshStandardMaterial,
  options: {
    eyeLike?: boolean;
    glassLike?: boolean;
    furLike?: boolean;
    whiskerLike?: boolean;
  } = {},
): THREE.MeshPhysicalMaterial {
  const { eyeLike, glassLike, furLike, whiskerLike } = options;

  return new THREE.MeshPhysicalMaterial({
    name:               source.name,
    map:                source.map,
    normalMap:          source.normalMap,
    normalScale:        source.normalScale,
    aoMap:              source.aoMap,
    aoMapIntensity:     source.aoMapIntensity,
    roughnessMap:       source.roughnessMap,
    metalnessMap:       source.metalnessMap,
    alphaMap:           source.alphaMap,
    side:               source.side,

    // ── Transparency ─────────────────────────────────────────────────────
    // Glass cornea: transparent + low opacity + no depth write (renders behind iris)
    transparent:  glassLike ? true  : false,
    opacity:      glassLike ? 0.15  : 1.0,
    depthWrite:   glassLike ? false : true,
    depthTest:    true,

    // Alpha-clip for fur cards / whiskers (avoids depth-sort artefacts)
    alphaTest:    (furLike || whiskerLike) ? 0.1 : (source.alphaTest ?? 0),

    // ── Optical properties ────────────────────────────────────────────────
    roughness:        eyeLike  ? 0.08
                    : glassLike ? 0.05
                    : furLike   ? 0.80
                    : whiskerLike ? 0.70
                    : Math.max(0.62, source.roughness),

    metalness:        source.metalness,

    clearcoat:        eyeLike   ? 0.95
                    : glassLike ? 0.60
                    : 0.05,

    clearcoatRoughness: eyeLike  ? 0.05
                      : glassLike ? 0.08
                      : 0.55,

    // Sheen simulates micro-fibre light scatter on fur
    sheen:       (furLike || (!eyeLike && !glassLike && !whiskerLike)) ? 0.22 : 0,
    sheenColor:  new THREE.Color("#fff1dc"),
    sheenRoughness: 0.86,

    // Transmission for glass-like materials (subsurface environment sampling)
    transmission: glassLike ? 0.85 : 0,
    ior:          glassLike ? 1.45 : 1.5,
    thickness:    glassLike ? 0.02 : 0,
  });
}

/** Classify a material by name to apply the right rendering profile. */
function classify(name: string): Parameters<typeof physicalFrom>[1] {
  const n = name.toLowerCase();
  if (n.includes("eye_transp") || n.includes("eye_glass") || n.includes("cornea")) {
    return { glassLike: true };
  }
  if (n.includes("mi_eye") || n.includes("material_105")) {
    return { eyeLike: true };
  }
  if (n.includes("fur") || n.includes("m_furmesh")) {
    return { furLike: true };
  }
  if (n.includes("moustache") || n.includes("whisker")) {
    return { whiskerLike: true };
  }
  return {}; // default: skin / body material
}

/** Preserve the authored UV atlas. Only tune light response. */
export function prepareCatMaterials(root: THREE.Object3D) {
  root.traverse((node) => {
    const mesh = node as THREE.SkinnedMesh;
    if (!mesh.isMesh) return;

    const originals = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const prepared  = originals.map((original) => {
      if (!(original instanceof THREE.MeshStandardMaterial)) return original.clone();
      const opts = classify(original.name);
      return physicalFrom(original, opts);
    });

    mesh.material    = Array.isArray(mesh.material) ? prepared : prepared[0];
    mesh.castShadow  = true;
    mesh.receiveShadow = true;
    // Disable frustum culling: prevents jarring 'block-blink' at canvas edge
    // when the bounding sphere partially exits the frustum at high speed.
    mesh.frustumCulled = false;
  });
}
