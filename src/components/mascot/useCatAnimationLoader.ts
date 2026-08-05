"use client";
/**
 * useCatAnimationLoader.ts
 *
 * Manages on-demand loading of animation GLBs from /cat/animations/<name>.glb.
 * The Stray model ships with NO embedded animations — each clip is a separate
 * file that we fetch lazily, then register directly into the AnimationMixer.
 *
 * The caller passes a MutableRefObject<Map<string, THREE.AnimationAction>> which
 * this hook populates as each clip resolves. The frame loop uses that map for
 * blend-weight management (avoids expensive mixer internal lookups).
 *
 * Contract:
 *  - Call `preload(mixer)` once on mount to kick off the 16-clip locomotion set.
 *  - Call `ensureClip(name, mixer)` any time the state machine wants a clip
 *    that may not be loaded yet. Returns the clip if available, null if still
 *    in-flight (caller falls back to idle that frame).
 *  - Call `getClip(name)` to read from cache synchronously (no fetch).
 */

import { useRef, useCallback } from "react";
import { GLTFLoader } from "three-stdlib";
import type * as THREE from "three";
import { PRELOAD_CLIPS, registerClip } from "./CatClips";

const BASE_PATH = "/cat/animations/";

const ROOT_POSITION_TRACK = "root.position";

function isClipWithAuthoredTravel(name: string) {
  return name.includes("Cine") || name.includes("StandTurnToTrot180");
}

function prepareClipForMascot(clip: THREE.AnimationClip, name: string) {
  clip.name = name;

  if (isClipWithAuthoredTravel(name)) {
    return clip;
  }

  // Locomotion files include baked root translation from the source game.
  // The mascot already moves through CatFollow, so keeping that translation
  // makes the body drift and snap at loop boundaries. Freeze only the root
  // position; leg, hip, spine, and root rotation tracks are left untouched.
  const rootTrack = clip.tracks.find((track) => track.name === ROOT_POSITION_TRACK);
  if (!rootTrack) return clip;

  const values = rootTrack.values as Float32Array;
  if (values.length < 3) return clip;

  const x = values[0];
  const y = values[1];
  const z = values[2];
  for (let i = 0; i < values.length; i += 3) {
    values[i] = x;
    values[i + 1] = y;
    values[i + 2] = z;
  }

  return clip;
}

export interface CatAnimationLoader {
  preload: (mixer: THREE.AnimationMixer) => void;
  ensureClip: (name: string, mixer: THREE.AnimationMixer) => THREE.AnimationClip | null;
  getClip: (name: string) => THREE.AnimationClip | null;
  ready: boolean;
}

export function useCatAnimationLoader(
  actionMapRef: React.MutableRefObject<Map<string, THREE.AnimationAction>>,
): CatAnimationLoader {
  const cache    = useRef<Map<string, THREE.AnimationClip>>(new Map());
  const loading  = useRef<Set<string>>(new Set());
  const loadCallbacks = useRef<Map<string, Array<() => void>>>(new Map());
  const readyRef = useRef(false);
  const preloadPendingRef = useRef(0);
  const activeMixerRef = useRef<THREE.AnimationMixer | null>(null);
  const loader   = useRef(new GLTFLoader());

  const registerAction = useCallback(
    (name: string, clip: THREE.AnimationClip, mixer: THREE.AnimationMixer) => {
      const action = mixer.clipAction(clip);
      if (actionMapRef.current.get(name) === action) return;

      action.enabled = true;
      action.paused = false;
      action.play();
      action.setEffectiveWeight(0);
      actionMapRef.current.set(name, action);
    },
    [actionMapRef],
  );

  const flushCallbacks = useCallback((name: string) => {
    const callbacks = loadCallbacks.current.get(name);
    if (!callbacks) return;
    loadCallbacks.current.delete(name);
    callbacks.forEach((callback) => callback());
  }, []);

  const fetchClip = useCallback(
    (name: string, mixer: THREE.AnimationMixer, onDone?: () => void) => {
      activeMixerRef.current = mixer;

      const cachedClip = cache.current.get(name);
      if (cachedClip) {
        registerAction(name, cachedClip, mixer);
        onDone?.();
        return;
      }

      if (loading.current.has(name)) {
        if (onDone) {
          const callbacks = loadCallbacks.current.get(name) ?? [];
          callbacks.push(onDone);
          loadCallbacks.current.set(name, callbacks);
        }
        return;
      }
      loading.current.add(name);
      if (onDone) loadCallbacks.current.set(name, [onDone]);

      loader.current.load(
        `${BASE_PATH}${name}.glb`,
        (gltf) => {
          const clip = gltf.animations[0];
          if (clip) {
            const preparedClip = prepareClipForMascot(clip, name);
            cache.current.set(name, preparedClip);
            registerClip(name);

            const activeMixer = activeMixerRef.current;
            if (activeMixer) registerAction(name, preparedClip, activeMixer);
          }
          loading.current.delete(name);
          flushCallbacks(name);
        },
        undefined,
        (err) => {
          console.warn(`[CatLoader] Could not load ${name}.glb:`, err);
          loading.current.delete(name);
          flushCallbacks(name);
        },
      );
    },
    [flushCallbacks, registerAction],
  );

  const preload = useCallback(
    (mixer: THREE.AnimationMixer) => {
      activeMixerRef.current = mixer;
      if (readyRef.current) return;
      preloadPendingRef.current = PRELOAD_CLIPS.length;

      const onOne = () => {
        preloadPendingRef.current -= 1;
        if (preloadPendingRef.current <= 0) readyRef.current = true;
      };

      for (const name of PRELOAD_CLIPS) {
        fetchClip(name, mixer, onOne);
      }
    },
    [fetchClip],
  );

  const ensureClip = useCallback(
    (name: string, mixer: THREE.AnimationMixer): THREE.AnimationClip | null => {
      activeMixerRef.current = mixer;
      const cached = cache.current.get(name);
      if (cached) {
        registerAction(name, cached, mixer);
        return cached;
      }
      fetchClip(name, mixer);
      return null;
    },
    [fetchClip, registerAction],
  );

  const getClip = useCallback(
    (name: string): THREE.AnimationClip | null => cache.current.get(name) ?? null,
    [],
  );

  return {
    preload,
    ensureClip,
    getClip,
    get ready() { return readyRef.current; },
  };
}
