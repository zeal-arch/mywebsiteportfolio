import * as THREE from "three";

export interface CatRig {
  spine: THREE.Bone[];
  tail: THREE.Bone[];
  neck?: THREE.Bone;
  head?: THREE.Bone;
  jaw?: THREE.Bone;
  eyes: THREE.Bone[];
  lids: THREE.Bone[];
  ears: THREE.Bone[];
}

const cache = new WeakMap<THREE.Object3D, CatRig>();

export function discoverCatRig(root: THREE.Object3D): CatRig {
  const cached = cache.get(root);
  if (cached) return cached;

  const bones: THREE.Bone[] = [];
  root.traverse((node) => {
    if ((node as THREE.Bone).isBone) bones.push(node as THREE.Bone);
  });

  // GLB uses standard UE/FBX bone naming conventions (e.g. head, Spine_1, ear_01_l_JNT)
  const named = (part: string) => bones.find((b) => b.name === part || b.name.includes(part));
  const series = (re: RegExp) =>
    bones.filter((b) => re.test(b.name)).sort((a, b) => {
      const numA = parseInt(a.name.match(/\d+/)?.[0] || "0", 10);
      const numB = parseInt(b.name.match(/\d+/)?.[0] || "0", 10);
      return numA - numB;
    });

  const rig: CatRig = {
    spine: series(/^Spine_\d/),
    tail:  series(/^Tail_\d/).slice(0, 6),
    neck:  named("neck_01"),
    head:  named("head"),
    jaw:   named("jaw_JNT"),
    eyes:  [named("eyeBall_l_JNT"), named("eyeBall_r_JNT")].filter(Boolean) as THREE.Bone[],
    lids:  [named("eyelid_up_01_l_JNT"), named("eyelid_up_01_r_JNT")].filter(Boolean) as THREE.Bone[],
    ears:  [named("ear_01_l_JNT"), named("ear_01_r_JNT")].filter(Boolean) as THREE.Bone[],
  };
  cache.set(root, rig);
  return rig;
}
