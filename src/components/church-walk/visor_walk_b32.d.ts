import type { Object3D, PerspectiveCamera, Vector3, WebGLRenderer } from 'three';

export function installWalkUI(options: {
  sceneRoot: Object3D;
  camera: PerspectiveCamera;
  renderer: WebGLRenderer;
  controls: { enabled: boolean; target: Vector3; update(): void };
  requestRender: () => void;
  uiRoot: HTMLElement;
  inline?: boolean;
}): () => void;
