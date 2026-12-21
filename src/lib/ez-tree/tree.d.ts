import * as THREE from "three";

export declare class TreeOptions {
  seed: number;
  type: string;
  bark: {
    type: string;
    maps: {
      color: THREE.Texture | null;
      ao: THREE.Texture | null;
      normal: THREE.Texture | null;
      roughness: THREE.Texture | null;
    };
    tint: number;
    flatShading: boolean;
    textured: boolean;
    textureScale: { x: number; y: number };
  };
  branch: {
    levels: number;
    angle: Record<number, number>;
    children: Record<number, number>;
    force: { direction: { x: number; y: number; z: number }; strength: number };
    gnarliness: Record<number, number>;
    length: Record<number, number>;
    radius: Record<number, number>;
    sections: Record<number, number>;
    segments: Record<number, number>;
    start: Record<number, number>;
    taper: Record<number, number>;
    twist: Record<number, number>;
  };
  leaves: {
    type: string;
    map: THREE.Texture | null;
    billboard: string;
    angle: number;
    count: number;
    start: number;
    size: number;
    sizeVariance: number;
    tint: number;
    alphaTest: number;
    roundedNormals: boolean;
  };
  trellis: {
    enabled: boolean;
    position: { x: number; y: number; z: number };
    width: number;
    height: number;
    spacing: number;
    force: { strength: number; maxDistance: number; falloff: number };
    cylinderRadius: number;
    visible: boolean;
    color: number;
  };
  copy(source: Record<string, unknown>, target?: unknown): void;
}

export declare class Tree extends THREE.Group {
  options: TreeOptions;
  branchesMesh: THREE.Mesh;
  leavesMesh: THREE.Mesh;
  constructor(options?: TreeOptions);
  update(elapsedTime: number): void;
  loadFromJson(json: Record<string, unknown>): void;
  generate(): void;
}
