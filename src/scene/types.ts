import type * as THREE from "three";
import type { Timeline } from "../engine/timeline";

export interface FrameCtx {
  time: number;
  dt: number;
  /** Damped pointer in normalised device coordinates, -1..1. */
  pointer: { x: number; y: number };
  /** Raw pointer in pixels, or null when the pointer has left / is touch. */
  pointerPx: { x: number; y: number } | null;
  reduced: boolean;
  aspect: number;
}

export interface Post {
  vignette: number;
  grain: number;
  aberration: number;
}

export interface SceneSet {
  name: string;
  scene: THREE.Scene;
  camera: THREE.Camera;
  clear: THREE.Color;
  post: Post;
  update(t: Timeline, ctx: FrameCtx): void;
  resize(w: number, h: number): void;
}
