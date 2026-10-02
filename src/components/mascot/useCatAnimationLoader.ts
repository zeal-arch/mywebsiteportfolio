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
 *  - Call `preload(mixer)` once on mount to kick off the locomotion set.
 *  - Call `ensureClip(name, mixer)` any time the state machine wants a clip
 *    that may not be loaded yet. Returns the clip if available, null if still
 *    in-flight (caller falls back to idle that frame).
 *  - Call `getClip(name)` to read from cache synchronously (no fetch).
 */

import { useRef, useCallback } from "react";
import { GLTFLoader, MeshoptDecoder } from "three-stdlib";
import type * as THREE from "three";
import { PRELOAD_CLIPS } from "./CatClips";

const BASE_PATH = "/cat/animations/";
const RETRY_DELAY_MS = 15_000;

function isLocomotionLoopClip(name: string) {
  const upper = name.toUpperCase();
  const isLoco = upper.includes("WALK") || upper.includes("TROT") || upper.includes("RUN");
  const isTurn = upper.includes("TURN") || upper.includes("UTURN");
  const isCine = upper.includes("CINE");
  return isLoco && !isTurn && !isCine;
}

/** Clips whose authored sideways travel must not be played: the world position is driven by
 *  CatFollow, and a clip that also drifts the root leaves the model offset when it ends, so it
 *  visibly slides back as the clip blends out. CAT_JumpScared drifts the root ~0.87 units. */
function isInPlaceClip(name: string) {
  return name === "CAT_JumpScared";
}

function prepareClipForMascot(clip: THREE.AnimationClip, name: string) {
  clip.name = name;

  // Freeze horizontal travel on locomotion loops and the jump scare to play them in-place.
  // Idles, turns, stretches, sits, and other reactions MUST retain their authored root positions.
  if (!isLocomotionLoopClip(name) && !isInPlaceClip(name)) {
    return clip;
  }

  const rootTrack = clip.tracks.find((track) => track.name.toLowerCase().endsWith("root.position"));
  if (!rootTrack) return clip;

  const values = rootTrack.values as Float32Array;
  if (values.length < 3) return clip;

  const x = values[0];
  const z = values[2];
  for (let i = 0; i < values.length; i += 3) {
    values[i] = x;
    // values[i + 1] is Y (vertical bobbing) - preserve natural walking gait!
    values[i + 2] = z;
  }

  return clip;
}

interface CatAnimationLoader {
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
  // Clip name -> time (ms) before which a failed download is not retried. The frame loop asks for
  // its clip on every frame, so without this a missing or unreachable file is requested ~60x/s.
  const retryAfter = useRef<Map<string, number>>(new Map());
  const readyRef = useRef(false);
  const preloadPendingRef = useRef(0);
  const activeMixerRef = useRef<THREE.AnimationMixer | null>(null);
  // The clips are stored with EXT_meshopt_compression (scripts/compress-models.mjs), so the
  // loader needs the Meshopt decoder. It still loads uncompressed clips.
  const loader   = useRef<GLTFLoader | null>(null);
  if (loader.current === null) {
    loader.current = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder());
  }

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
      if (performance.now() < (retryAfter.current.get(name) ?? 0)) {
        onDone?.();
        return;
      }
      loading.current.add(name);
      if (onDone) loadCallbacks.current.set(name, [onDone]);

      loader.current!.load(
        `${BASE_PATH}${name}.glb`,
        (gltf) => {
          const clip = gltf.animations[0];
          if (clip) {
            const preparedClip = prepareClipForMascot(clip, name);
            cache.current.set(name, preparedClip);

            const activeMixer = activeMixerRef.current;
            if (activeMixer) registerAction(name, preparedClip, activeMixer);
          }
          loading.current.delete(name);
          flushCallbacks(name);
        },
        undefined,
        (err) => {
          console.warn(`[CatLoader] Could not load ${name}.glb:`, err);
          retryAfter.current.set(name, performance.now() + RETRY_DELAY_MS);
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

      // Load essential clips with controlled concurrency (2 streams at a time)
      // so we don't saturate network sockets on slow connections
      let index = 0;
      const concurrency = 2;
      const next = () => {
        if (index >= PRELOAD_CLIPS.length) return;
        const name = PRELOAD_CLIPS[index++];
        fetchClip(name, mixer, () => {
          onOne();
          next();
        });
      };

      for (let i = 0; i < Math.min(concurrency, PRELOAD_CLIPS.length); i++) {
        next();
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
