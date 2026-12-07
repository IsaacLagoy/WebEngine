import * as THREE from "three";

export interface ForestConfig {
  treeCount: number;
  placementSeed: number;
  sizeSeed: number;
  fireCenter: THREE.Vector3;
  fireClearance: number;
  cameraClearance: number;
  spawnDistance: number;
  trunkBaseScale: number;
  trunkHeightVariation: number;
  groundHeight: (x: number, z: number) => number;
}

// Spawn area is this many times the visible frustum width and height so the edges stay filled
const SPREAD = 1.8;

// Leaf odds per distinct tree vertex next to the camera, fading to zero at the fade distance
const LEAF_CHANCE_NEAR_CAMERA = 0.4;
const LEAF_FADE_DISTANCE = 50;

// Small LCG so the forest layout is identical on every load
function createSeededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 9301 + 49297) % 233280;
    return state / 233280;
  };
}

// Scatters trunks through the camera view, keeping clear of the fire and the camera
export function placeTrees(camera: THREE.PerspectiveCamera, config: ForestConfig): THREE.Matrix4[] {
  const random = createSeededRandom(config.placementSeed);
  const sizeRandom = createSeededRandom(config.sizeSeed);

  const forward = camera.getWorldDirection(new THREE.Vector3());
  const right = new THREE.Vector3().crossVectors(forward, camera.up).normalize();
  const up = new THREE.Vector3().crossVectors(right, forward).normalize();

  const near = camera.near;
  const far = Math.min(camera.far, config.spawnDistance);
  const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);

  const trunks: THREE.Matrix4[] = [];
  const maxAttempts = config.treeCount * 20;

  for (let attempt = 0; attempt < maxAttempts && trunks.length < config.treeCount; attempt++) {
    const distance = near + random() * (far - near);
    const viewHeight = 2 * distance * tanHalfFov;
    const viewWidth = viewHeight * camera.aspect;
    const point = camera.position
      .clone()
      .addScaledVector(forward, distance)
      .addScaledVector(right, (random() - 0.5) * viewWidth * SPREAD)
      .addScaledVector(up, (random() - 0.5) * viewHeight * SPREAD);

    const fireDistance = Math.hypot(point.x - config.fireCenter.x, point.z - config.fireCenter.z);
    const cameraDistance = Math.hypot(point.x - camera.position.x, point.z - camera.position.z);
    if (fireDistance < config.fireClearance || cameraDistance < config.cameraClearance) continue;

    const sizeMultiplier = 0.25 + sizeRandom() * 0.6;
    const height = (config.trunkBaseScale + random() * config.trunkHeightVariation) * sizeMultiplier;
    const width = config.trunkBaseScale * 2 * sizeMultiplier;
    const yaw = random() * Math.PI * 2;

    trunks.push(
      new THREE.Matrix4().compose(
        new THREE.Vector3(point.x, config.groundHeight(point.x, point.z) + width, point.z),
        new THREE.Quaternion().setFromAxisAngle(THREE.Object3D.DEFAULT_UP, yaw),
        new THREE.Vector3(width, height, width),
      ),
    );
  }

  return trunks;
}

// Distinct vertex positions of a geometry so shared corners only count once
export function uniquePositions(geometry: THREE.BufferGeometry): THREE.Vector3[] {
  const position = geometry.getAttribute("position");
  const seen = new Map<string, THREE.Vector3>();
  for (let i = 0; i < position.count; i++) {
    const vertex = new THREE.Vector3().fromBufferAttribute(position, i);
    const key = `${vertex.x},${vertex.y},${vertex.z}`;
    if (!seen.has(key)) seen.set(key, vertex);
  }
  return [...seen.values()];
}

// Hangs randomly tilted leaves on tree vertices, denser close to the camera
export function placeLeaves(
  trunks: THREE.Matrix4[],
  treeVertices: THREE.Vector3[],
  cameraPosition: THREE.Vector3,
): THREE.Matrix4[] {
  const leaves: THREE.Matrix4[] = [];
  const world = new THREE.Vector3();
  const rotation = new THREE.Euler(0, 0, 0, "ZYX");

  for (const trunk of trunks) {
    for (const vertex of treeVertices) {
      world.copy(vertex).applyMatrix4(trunk);
      const distance = Math.hypot(world.x - cameraPosition.x, world.z - cameraPosition.z);
      const chance = LEAF_CHANCE_NEAR_CAMERA * Math.max(0, 1 - distance / LEAF_FADE_DISTANCE);
      if (Math.random() >= chance) continue;

      const size = 0.6 + Math.random() * 0.4;
      rotation.set(
        (Math.random() - 0.5) * Math.PI * 0.4,
        Math.random() * Math.PI * 2,
        (Math.random() - 0.5) * Math.PI * 0.3,
      );
      leaves.push(
        new THREE.Matrix4().compose(
          world.clone(),
          new THREE.Quaternion().setFromEuler(rotation),
          new THREE.Vector3(size, size, 1),
        ),
      );
    }
  }

  return leaves;
}
