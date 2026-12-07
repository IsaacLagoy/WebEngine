import * as THREE from "three";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";
import { mergeGeometries, mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import type { SceneFactory } from "./ThreeCanvas";
import { createPaletteDitherPass } from "./paletteDitherPass";
import { createNightSky } from "./nightSky";
import { createTerrainGeometry, terrainHeightAt, type TerrainParams } from "./terrain";
import { placeLeaves, placeTrees, uniquePositions } from "./forest";

const FIRE_CENTER = new THREE.Vector3(0, -0.25, 0);

const TERRAIN_POSITION = new THREE.Vector3(0, -1, -40);
const TERRAIN: TerrainParams = {
  width: 150,
  depth: 150,
  segments: 128,
  noiseScale: 0.02,
  noiseAmplitude: 45,
  noiseOctaves: 3,
  flatCenterX: FIRE_CENTER.x - TERRAIN_POSITION.x,
  flatCenterZ: FIRE_CENTER.z - TERRAIN_POSITION.z,
  flatRadius: 2,
  amplitudePower: 2.5,
};

const CAMERA_TARGET = new THREE.Vector3(0.31, 2.62, 1.8);
const CAMERA_YAW = THREE.MathUtils.degToRad(-172.75);
const CAMERA_PITCH = THREE.MathUtils.degToRad(2.07);
const CAMERA_DISTANCE = 10;

// Where the old day night cycle put the moon at its fixed evening time
const MOON_DIRECTION = new THREE.Vector3(0.2055, 0.336, -0.9192);
const NIGHT_SKY_BRIGHTNESS = 0.506;

// Old engine light levels scaled to make up for color textures now being decoded from sRGB
// Each scale was tuned against screenshots of the old engine so the palette bands land in similar places
const AMBIENT_SCALE = 3.5;
const MOON_SCALE = 1;
const FIRE_SCALE = 4.5;
// Softer than inverse square so the fire reaches the benches like the old constant linear quadratic falloff did
const FIRE_DECAY = 1.5;

const AMBIENT_INTENSITY = 0.03 * Math.PI * AMBIENT_SCALE;
const MOON_COLOR = new THREE.Color(0.4, 0.5, 0.8);
const MOON_INTENSITY = MOON_SCALE;
const FIRE_BASE_INTENSITY = 25 * FIRE_SCALE;
const FIRE_MIN_INTENSITY = 18 * FIRE_SCALE;

const FOG_COLOR = new THREE.Color(0.02, 0.02, 0.08);
const FOG_NEAR = 30;
// Far enough that distant trees are only about 40 percent fogged at the camera far plane
const FOG_FAR = 455;

const textureLoader = new THREE.TextureLoader();
const objLoader = new OBJLoader();

interface SurfacePaths {
  color: string;
  normal: string;
  roughness: string;
}

async function loadSurface(paths: SurfacePaths, repeat = 1): Promise<THREE.MeshStandardMaterial> {
  const [map, normalMap, roughnessMap] = await Promise.all([
    textureLoader.loadAsync(paths.color),
    textureLoader.loadAsync(paths.normal),
    textureLoader.loadAsync(paths.roughness),
  ]);
  map.colorSpace = THREE.SRGBColorSpace;
  for (const texture of [map, normalMap, roughnessMap]) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeat, repeat);
  }
  return new THREE.MeshStandardMaterial({ map, normalMap, roughnessMap });
}

async function loadLeafMaterial(): Promise<THREE.MeshStandardMaterial> {
  const [map, normalMap] = await Promise.all([
    textureLoader.loadAsync("/images/scene/leaf/leaf.png"),
    textureLoader.loadAsync("/images/scene/leaf/leaf_normal.png"),
  ]);
  map.colorSpace = THREE.SRGBColorSpace;
  // Mipmaps would blend the transparent white border into the leaf edges
  for (const texture of [map, normalMap]) {
    texture.generateMipmaps = false;
    texture.minFilter = THREE.LinearFilter;
  }
  return new THREE.MeshStandardMaterial({
    map,
    normalMap,
    roughness: 0.9,
    alphaTest: 0.5,
    side: THREE.DoubleSide,
  });
}

// Loads an OBJ as one indexed geometry no matter how many groups it contains
async function loadObjGeometry(url: string): Promise<THREE.BufferGeometry> {
  const group = await objLoader.loadAsync(url);
  const parts: THREE.BufferGeometry[] = [];
  group.traverse((child) => {
    if (child instanceof THREE.Mesh) parts.push(child.geometry);
  });

  const merged = parts.length === 1 ? parts[0] : mergeGeometries(parts);
  if (!merged) throw new Error(`Could not merge the groups in ${url}`);
  const geometry = mergeVertices(merged);
  for (const part of parts) part.dispose();
  merged.dispose();
  return geometry;
}

function createInstances(
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  matrices: THREE.Matrix4[],
): THREE.InstancedMesh {
  const mesh = new THREE.InstancedMesh(geometry, material, matrices.length);
  matrices.forEach((matrix, i) => mesh.setMatrixAt(i, matrix));
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
  return mesh;
}

function compose(position: THREE.Vector3, rotation: THREE.Euler, scale: THREE.Vector3): THREE.Matrix4 {
  return new THREE.Matrix4().compose(position, new THREE.Quaternion().setFromEuler(rotation), scale);
}

// World space ground height under a point
function groundHeight(x: number, z: number): number {
  return terrainHeightAt(x - TERRAIN_POSITION.x, z - TERRAIN_POSITION.z, TERRAIN) + TERRAIN_POSITION.y;
}

// Three logs leaning together over the fire
function fireLogMatrices(): THREE.Matrix4[] {
  const scale = 0.005;
  const baseRadius = 0.6;
  const top = FIRE_CENTER.clone().add(new THREE.Vector3(0, 1.6, 0));

  return [0, 120, 240].map((degrees) => {
    const angle = THREE.MathUtils.degToRad(degrees);
    const bottom = new THREE.Vector3(
      Math.cos(angle) * baseRadius,
      FIRE_CENTER.y + scale,
      Math.sin(angle) * baseRadius,
    );
    const toTop = top.clone().sub(bottom);
    const yaw = Math.atan2(toTop.x, toTop.z);
    const pitch = Math.atan2(toTop.y, Math.hypot(toTop.x, toTop.z));
    return compose(bottom, new THREE.Euler(pitch, yaw, 0, "ZYX"), new THREE.Vector3(scale, scale * 2, scale));
  });
}

// Three logs lying on their sides around the fire as benches
function benchLogMatrices(): THREE.Matrix4[] {
  const scale = 0.01;
  const radius = 7.5;

  return [0, 1, 2].map((i) => {
    const angle = (i / 3) * Math.PI * 2 + THREE.MathUtils.degToRad(80);
    const x = FIRE_CENTER.x + Math.cos(angle) * radius;
    const z = FIRE_CENTER.z + Math.sin(angle) * radius;
    const position = new THREE.Vector3(x, groundHeight(x, z) + 0.5 + scale / 2, z);
    return compose(position, new THREE.Euler(Math.PI / 2, -angle, 0, "ZYX"), new THREE.Vector3(scale, scale * 2, scale));
  });
}

// Ring of randomly sized and turned stones around the fire
function rockMatrices(): THREE.Matrix4[] {
  const count = 18;
  const radius = 2.5;
  const baseScale = 0.35;

  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
    const distance = radius + (Math.random() - 0.5) * 0.8;
    const scale = baseScale + Math.random() * 0.25;
    return compose(
      new THREE.Vector3(Math.cos(angle) * distance, -1.25 + baseScale, Math.sin(angle) * distance),
      new THREE.Euler(Math.random() * Math.PI * 2, Math.random() * Math.PI * 2, Math.random() * Math.PI * 2, "ZYX"),
      new THREE.Vector3(scale, scale, scale),
    );
  });
}

function updateFireLight(light: THREE.PointLight, seconds: number) {
  const flicker = Math.sin(seconds * 8) * 0.5 + Math.sin(seconds * 13) * 0.3 + Math.sin(seconds * 5) * 0.2;
  light.intensity = Math.max(FIRE_MIN_INTENSITY, FIRE_BASE_INTENSITY + flicker * 6 * FIRE_SCALE);

  const green = 0.4 + Math.sin(seconds * 2) * 0.06 + Math.sin(seconds * 3.5) * 0.04;
  light.color.setRGB(1, THREE.MathUtils.clamp(green, 0.3, 0.5), 0);

  light.position.set(
    Math.sin(seconds * 1.5) * 0.15 + Math.sin(seconds * 2.7) * 0.08,
    Math.sin(seconds * 1.2) * 0.1 + Math.sin(seconds * 3.1) * 0.05,
    Math.sin(seconds * 1.8) * 0.12 + Math.sin(seconds * 2.3) * 0.06,
  );
}

function disposeScene(scene: THREE.Scene) {
  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    object.geometry.dispose();
    const material = object.material as THREE.Material;
    if (material instanceof THREE.MeshStandardMaterial) {
      material.map?.dispose();
      material.normalMap?.dispose();
      material.roughnessMap?.dispose();
    }
    material.dispose();
    if (object instanceof THREE.InstancedMesh) object.dispose();
  });
}

export const createCampfireScene: SceneFactory = async (canvas, signal) => {
  const [logGeometry, treeGeometry, grass, rock, bark, logMaterial, leafMaterial] = await Promise.all([
    loadObjGeometry("/models/log.obj"),
    loadObjGeometry("/models/tree.obj"),
    loadSurface(
      {
        color: "/materials/grass/grass_Color.jpg",
        normal: "/materials/grass/grass_NormalGL.jpg",
        roughness: "/materials/grass/grass_Roughness.jpg",
      },
      8,
    ),
    loadSurface(
      {
        color: "/materials/rocks/rocks_Color.jpg",
        normal: "/materials/rocks/rocks_NormalGL.jpg",
        roughness: "/materials/rocks/rocks_Roughness.jpg",
      },
      8,
    ),
    loadSurface({
      color: "/materials/bark/bark_Color.jpg",
      normal: "/materials/bark/bark_NormalGL.jpg",
      roughness: "/materials/bark/bark_Roughness.jpg",
    }),
    loadSurface({
      color: "/materials/log/log_albedo.jpg",
      normal: "/materials/log/log_normal.png",
      roughness: "/materials/log/log_roughness.jpg",
    }),
    loadLeafMaterial(),
  ]);
  if (signal.aborted) return null;

  const camera = new THREE.PerspectiveCamera(45, canvas.clientWidth / canvas.clientHeight || 1, 0.5, 200);
  const cameraForward = new THREE.Vector3().setFromSphericalCoords(1, Math.PI / 2 - CAMERA_PITCH, CAMERA_YAW);
  camera.position.copy(CAMERA_TARGET).addScaledVector(cameraForward, -CAMERA_DISTANCE);
  camera.lookAt(CAMERA_TARGET);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(FOG_COLOR, FOG_NEAR, FOG_FAR);

  const sky = createNightSky(MOON_DIRECTION, NIGHT_SKY_BRIGHTNESS);
  sky.position.copy(camera.position);
  scene.add(sky);

  scene.add(new THREE.AmbientLight(0xffffff, AMBIENT_INTENSITY));

  const moonLight = new THREE.DirectionalLight(MOON_COLOR, MOON_INTENSITY);
  moonLight.position.copy(MOON_DIRECTION);
  scene.add(moonLight);

  const fireLight = new THREE.PointLight(0xffffff, 0, 0, FIRE_DECAY);
  scene.add(fireLight);

  const terrain = new THREE.Mesh(createTerrainGeometry(TERRAIN), grass);
  terrain.position.copy(TERRAIN_POSITION);
  scene.add(terrain);

  scene.add(createInstances(logGeometry, logMaterial, [...fireLogMatrices(), ...benchLogMatrices()]));
  scene.add(createInstances(new THREE.SphereGeometry(1, 32, 16), rock, rockMatrices()));

  const trunks = placeTrees(camera, {
    treeCount: 150,
    placementSeed: 150,
    sizeSeed: 200,
    fireCenter: FIRE_CENTER,
    fireClearance: 7,
    cameraClearance: 6,
    spawnDistance: 100,
    trunkBaseScale: 0.072,
    trunkHeightVariation: 0.048,
    groundHeight,
  });
  scene.add(createInstances(treeGeometry, bark, trunks));

  // Leaf quad is anchored at its corner so it hangs from the branch vertex
  const leafGeometry = new THREE.PlaneGeometry(1, 1).translate(0.5, 0.5, 0);
  const leaves = placeLeaves(trunks, uniquePositions(treeGeometry), camera.position);
  scene.add(createInstances(leafGeometry, leafMaterial, leaves));

  const renderer = new THREE.WebGLRenderer({ canvas });
  renderer.toneMapping = THREE.ReinhardToneMapping;

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new OutputPass());
  composer.addPass(createPaletteDitherPass());

  const resize = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width === 0 || height === 0) return;
    const pixelRatio = window.devicePixelRatio;
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    composer.setPixelRatio(pixelRatio);
    composer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  resize();

  const startTime = performance.now();
  const render = (dt: number) => {
    updateFireLight(fireLight, (performance.now() - startTime) / 1000);
    composer.render(dt);
  };

  await renderer.compileAsync(scene, camera);
  render(0);

  return {
    render,
    resize,
    dispose: () => {
      composer.dispose();
      disposeScene(scene);
      renderer.dispose();
    },
  };
};
