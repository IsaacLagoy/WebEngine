import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import type { SceneFactory } from "./ThreeCanvas";
import { createColorQuantizePass } from "./colorQuantizePass";
import { createJohn, sitJohn } from "./john";
import { loadLuddy } from "./luddy";
import { createNightSky } from "./nightSky";
import { createRain, type RoundWindow } from "./rain";
import { HOUSE_MODEL_URL, INTERIOR_MODEL_URL, JOHN_MODEL_URL, MOUNTAIN_TEXTURE_URL } from "./sceneAssets";

// Camera exported from Blender and converted from its Z up axes to Three's Y up axes
const CAMERA_POSITION = new THREE.Vector3(8.2939, 3.7724, 3.7348);
const CAMERA_ROTATION_BLENDER = new THREE.Quaternion(0.559, 0.363, 0.398, 0.63).normalize();
const Z_UP_TO_Y_UP = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);
const FOCAL_LENGTH_MM = 43.91;
const SENSOR_WIDTH_MM = 36;

// Each rendered pixel covers this many device pixels once the browser scales the canvas up with hard edges
const PIXEL_SIZE = 4;

// Center of the round window on the back wall
const WINDOW_CENTER = new THREE.Vector3(-4.77, 3.5, 0);
// The moon is drawn in the upper part of the window as seen from the camera
const MOON_SKY_DIRECTION = new THREE.Vector3(-4.77, 4.6, -0.8).sub(CAMERA_POSITION).normalize();
// Moonlight comes in steeper than the drawn moon so the window patch lands on the floor
const MOONLIGHT_DIRECTION = new THREE.Vector3(-1, 0.75, -0.25).normalize();
const NIGHT_SKY_BRIGHTNESS = 0.506;

// Round hole in the back wall measured from house.glb with its center halfway through the wall
const WINDOW_HOLE: RoundWindow = {
  center: new THREE.Vector3(-4.89, 3.88, 0),
  radius: 2.6,
  outward: new THREE.Vector3(-1, 0, 0),
};

// Faintly tinted pane in the window that the room's lamps light like the inside face of real glass
const PANE_TINT = new THREE.Color(0.75, 0.9, 0.9);
const PANE_OPACITY = 0.07;
const PANE_ROUGHNESS = 0.1;
// Sits this far inside the rain drops so they land on its outer face
const PANE_INSET = 0.02;
// Reaches a little past the hole so its rim hides inside the wall
const PANE_MARGIN = 0.05;
// After the rain and its drops at one and two and before Luddy at ten so the drops show through it
const PANE_RENDER_ORDER = 3;

// Mountain picture standing far outside the window facing the camera
const MOUNTAIN_DISTANCE = 60;
const MOUNTAIN_WIDTH = 40;
// Fraction of the image width to slide it sideways where negative moves it left so more of its right side fills the window
const MOUNTAIN_HORIZONTAL_SHIFT = -0.2;
// Fraction of the image height to slide it up or down from the window center
const MOUNTAIN_VERTICAL_SHIFT = -0.05;
// Multiplies the grey picture so its snow turns blue instead of mid grey where inverted text would vanish
const MOUNTAIN_TINT = new THREE.Color(0.4, 0.7, 2);

const AMBIENT_INTENSITY = 0.3;
const MOON_COLOR = new THREE.Color(0.4, 0.5, 0.8);
const MOON_INTENSITY = 1.5;
const LAMP_COLOR = new THREE.Color(1, 0.62, 0.3);
const LAMP_INTENSITY = 15;
// Bulb sits just under the shade top
const LAMP_OFFSET = new THREE.Vector3(0, 2.2, 0);
// Shade vertices sit above this height and farther than this from the pole while the bulb and pole are thinner
const SHADE_MIN_HEIGHT = 1.7;
const SHADE_MIN_RADIUS = 0.2;
const SHADE_GLOW_COLOR = new THREE.Color(1, 0.45, 0.15);
const SHADE_GLOW_INTENSITY = 0.35;
// Dims the shade texture so its grey does not wash out the warm glow
const SHADE_BASE_DIMMING = 0.5;

// Bedside lamp on the cabinet beside the head of the bed just outside the frame
const BEDSIDE_LIGHT_POSITION = new THREE.Vector3(-2.4, 2.3, 4.3);
const BEDSIDE_LIGHT_COLOR = new THREE.Color(1, 0.55, 0.25);
const BEDSIDE_LIGHT_INTENSITY = 6;

// Both lamp bulbs wander up to this far from their resting spot along each axis
const LIGHT_DRIFT_DISTANCE = 0.04;
// Seconds per sway along x, y and z kept unrelated so the path never visibly repeats
const LIGHT_DRIFT_PERIODS = new THREE.Vector3(7.3, 11.9, 9.1);
// Head start in seconds for the bedside light so the two lamps never sway in step
const BEDSIDE_DRIFT_OFFSET = 4.2;

// John sits on the flat part of the mattress between the footboard and the pillow
const JOHN_SEAT = new THREE.Vector3(-3.75, 0.63, 2.1);
// Child sized at about 1.1 tall when standing
const JOHN_SCALE = 0.2;

// Luddy floats in the armchair at the back of the room
// Front end of the right armrest top in the armchair's own space and the left armrest mirrors it across x
const ARMREST_FRONT = new THREE.Vector3(0.65, 0.75, 0.75);
// Her head sits between the armrests a little behind her hands so she looks like she leans forward in the chair
const LUDDY_HEAD_IN_CHAIR = new THREE.Vector3(0, 1.9, 0.25);
// World units per Ludus game unit which makes her head about half the armchair's width
const LUDDY_SCALE = 0.5;

const FLOOR_COLOR = new THREE.Color(0x5a3a24);
const WALL_COLOR = new THREE.Color(0x7a5a40);
const CEILING_COLOR = new THREE.Color(0x6b4a30);
// Upward faces below this height count as floor and higher ones like the roof top get the wall color
const FLOOR_MAX_HEIGHT = 1;

interface SurfacePreset {
  roughness: number;
  metalness: number;
  clearcoat?: number;
  clearcoatRoughness?: number;
}

const FABRIC: SurfacePreset = { roughness: 0.95, metalness: 0 };
const WOOD: SurfacePreset = { roughness: 0.6, metalness: 0 };
const CERAMIC: SurfacePreset = { roughness: 0.2, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.1 };
const METAL: SurfacePreset = { roughness: 0.35, metalness: 1 };
const PAPER: SurfacePreset = { roughness: 0.85, metalness: 0 };
const MATTE_PLASTIC: SurfacePreset = { roughness: 0.75, metalness: 0 };

// Matched against the start of each interior object name since the loader strips the dots from names like mug.001
const SURFACES_BY_NAME_PREFIX: [string, SurfacePreset][] = [
  ["armchair_", FABRIC],
  ["couch_", FABRIC],
  ["bed_", FABRIC],
  ["rug_", FABRIC],
  ["picnic_blanket", FABRIC],
  ["table_", WOOD],
  ["chair_", WOOD],
  ["cabinet_", WOOD],
  ["shelf_", WOOD],
  ["pictureframe_", WOOD],
  ["serving_tray", WOOD],
  ["teapot", CERAMIC],
  ["mug", CERAMIC],
  ["lamp_standing", MATTE_PLASTIC],
  ["radio", METAL],
  ["book_", PAPER],
];

const loader = new GLTFLoader();
const textureLoader = new THREE.TextureLoader();

function applySurface(material: THREE.Material, preset: SurfacePreset) {
  if (!(material instanceof THREE.MeshStandardMaterial)) return;
  material.roughness = preset.roughness;
  material.metalness = preset.metalness;
  // Only the glTF materials that use the specular extension load as physical materials with a clearcoat layer
  if (material instanceof THREE.MeshPhysicalMaterial) {
    material.clearcoat = preset.clearcoat ?? 0;
    material.clearcoatRoughness = preset.clearcoatRoughness ?? 0;
  }
}

// Replaces the exported default roughness and metalness with values that suit what each object is made of
function applySurfaces(root: THREE.Object3D) {
  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const preset = SURFACES_BY_NAME_PREFIX.find(([prefix]) => object.name.startsWith(prefix))?.[1];
    if (!preset) return;
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of materials) applySurface(material, preset);
  });
}

// Paints each house face a solid color picked from which way it faces in world space
function paintHouse(root: THREE.Object3D) {
  root.updateMatrixWorld(true);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const normal = new THREE.Vector3();

  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const geometry = object.geometry.index ? object.geometry.toNonIndexed() : object.geometry;
    const position = geometry.getAttribute("position");
    const colors = new Float32Array(position.count * 3);

    for (let i = 0; i < position.count; i += 3) {
      a.fromBufferAttribute(position, i).applyMatrix4(object.matrixWorld);
      b.fromBufferAttribute(position, i + 1).applyMatrix4(object.matrixWorld);
      c.fromBufferAttribute(position, i + 2).applyMatrix4(object.matrixWorld);
      normal.subVectors(c, b).cross(a.clone().sub(b)).normalize();
      const height = (a.y + b.y + c.y) / 3;
      let color = WALL_COLOR;
      if (normal.y > 0.7 && height < FLOOR_MAX_HEIGHT) color = FLOOR_COLOR;
      else if (normal.y < -0.3) color = CEILING_COLOR;
      for (let v = 0; v < 3; v++) color.toArray(colors, (i + v) * 3);
    }

    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    if (geometry !== object.geometry) object.geometry.dispose();
    object.geometry = geometry;
    (object.material as THREE.Material).dispose();
    object.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
  });
}

// Moves the shade triangles into their own group so only the shade gets the glowing material
function makeShadeGlow(lamp: THREE.Mesh) {
  const geometry = lamp.geometry;
  const index = geometry.index;
  if (!index) return;
  const position = geometry.getAttribute("position");
  const isShadeVertex = (i: number) =>
    position.getY(i) > SHADE_MIN_HEIGHT && Math.hypot(position.getX(i), position.getZ(i)) > SHADE_MIN_RADIUS;

  const rest: number[] = [];
  const shade: number[] = [];
  for (let i = 0; i < index.count; i += 3) {
    const triangle = [index.getX(i), index.getX(i + 1), index.getX(i + 2)];
    (triangle.every(isShadeVertex) ? shade : rest).push(...triangle);
  }
  geometry.setIndex([...rest, ...shade]);
  geometry.clearGroups();
  geometry.addGroup(0, rest.length, 0);
  geometry.addGroup(rest.length, shade.length, 1);

  const material = lamp.material as THREE.MeshStandardMaterial;
  const glow = material.clone();
  // The shade is cloth even though the rest of the lamp is plastic
  applySurface(glow, FABRIC);
  glow.color.multiplyScalar(SHADE_BASE_DIMMING);
  glow.emissive.copy(SHADE_GLOW_COLOR);
  glow.emissiveIntensity = SHADE_GLOW_INTENSITY;
  lamp.material = [material, glow];
}

// Upright picture behind the window that turns to face the camera and keeps the image aspect
function createMountain(texture: THREE.Texture, camera: THREE.Camera): THREE.Mesh {
  texture.colorSpace = THREE.SRGBColorSpace;
  const image = texture.image as { width: number; height: number };
  const height = MOUNTAIN_WIDTH * (image.height / image.width);
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    color: MOUNTAIN_TINT,
    transparent: true,
    depthWrite: false,
  });
  const mountain = new THREE.Mesh(new THREE.PlaneGeometry(MOUNTAIN_WIDTH, height), material);

  const toWindow = WINDOW_CENTER.clone().sub(camera.position).normalize();
  mountain.position.copy(camera.position).addScaledVector(toWindow, MOUNTAIN_DISTANCE);
  mountain.lookAt(camera.position.x, mountain.position.y, camera.position.z);
  mountain.translateX(MOUNTAIN_HORIZONTAL_SHIFT * MOUNTAIN_WIDTH);
  mountain.translateY(MOUNTAIN_VERTICAL_SHIFT * height);
  return mountain;
}

function createWindowPane(hole: RoundWindow): THREE.Mesh {
  const material = new THREE.MeshStandardMaterial({
    color: PANE_TINT,
    roughness: PANE_ROUGHNESS,
    metalness: 0,
    transparent: true,
    opacity: PANE_OPACITY,
    depthWrite: false,
  });
  const pane = new THREE.Mesh(new THREE.CircleGeometry(hole.radius + PANE_MARGIN, 48), material);
  pane.name = "window_pane";
  const inward = hole.outward.clone().negate();
  pane.position.copy(hole.center).addScaledVector(inward, PANE_INSET);
  // Circle geometry faces +Z which lookAt turns into the house toward the camera
  pane.lookAt(pane.position.clone().add(inward));
  pane.renderOrder = PANE_RENDER_ORDER;
  return pane;
}

// Sways a light around its resting spot where the time offset keeps lights out of step with each other
function driftLight(light: THREE.Light, rest: THREE.Vector3, elapsed: number, timeOffset: number) {
  const turns = (elapsed + timeOffset) * Math.PI * 2;
  light.position.set(
    rest.x + LIGHT_DRIFT_DISTANCE * Math.sin(turns / LIGHT_DRIFT_PERIODS.x),
    rest.y + LIGHT_DRIFT_DISTANCE * Math.sin(turns / LIGHT_DRIFT_PERIODS.y),
    rest.z + LIGHT_DRIFT_DISTANCE * Math.sin(turns / LIGHT_DRIFT_PERIODS.z),
  );
}

function disposeScene(scene: THREE.Scene) {
  scene.traverse((object) => {
    if (object instanceof THREE.Light) object.dispose();
    if (!(object instanceof THREE.Mesh || object instanceof THREE.LineSegments)) return;
    object.geometry.dispose();
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of materials) {
      if (material instanceof THREE.MeshStandardMaterial || material instanceof THREE.MeshBasicMaterial) {
        material.map?.dispose();
      }
      material.dispose();
    }
  });
}

export const createCottageScene: SceneFactory = async (canvas, signal) => {
  const [house, interior, johnModel, mountainTexture, luddy] = await Promise.all([
    loader.loadAsync(HOUSE_MODEL_URL),
    loader.loadAsync(INTERIOR_MODEL_URL),
    loader.loadAsync(JOHN_MODEL_URL),
    textureLoader.loadAsync(MOUNTAIN_TEXTURE_URL),
    loadLuddy(),
  ]);
  if (signal.aborted) return null;

  const camera = new THREE.PerspectiveCamera(45, canvas.clientWidth / canvas.clientHeight || 1, 0.1, 200);
  // Film gauge fits the wider side of the frame like Blender's auto sensor fit
  camera.filmGauge = SENSOR_WIDTH_MM;
  camera.setFocalLength(FOCAL_LENGTH_MM);
  camera.position.copy(CAMERA_POSITION);
  camera.quaternion.copy(Z_UP_TO_Y_UP).multiply(CAMERA_ROTATION_BLENDER);

  const scene = new THREE.Scene();

  const sky = createNightSky(MOON_SKY_DIRECTION, NIGHT_SKY_BRIGHTNESS);
  sky.position.copy(camera.position);
  scene.add(sky);

  const mountain = createMountain(mountainTexture, camera);
  scene.add(mountain);

  const rain = createRain(camera.position, WINDOW_HOLE);
  scene.add(rain.root);

  const pane = createWindowPane(WINDOW_HOLE);
  scene.add(pane);

  paintHouse(house.scene);
  scene.add(house.scene);
  scene.add(interior.scene);
  applySurfaces(interior.scene);
  const lamp = interior.scene.getObjectByName("lamp_standing");
  if (lamp instanceof THREE.Mesh) makeShadeGlow(lamp);

  const john = createJohn(johnModel.scene);
  sitJohn(john);
  john.root.scale.setScalar(JOHN_SCALE);
  john.root.position.copy(JOHN_SEAT);
  // Turned toward the wooden chair so he looks across the room instead of into the camera
  const chair = interior.scene.getObjectByName("chair_B_wood");
  if (chair) john.root.lookAt(chair.position.x, JOHN_SEAT.y, chair.position.z);
  scene.add(john.root);

  luddy.root.scale.setScalar(LUDDY_SCALE);
  const armchair = interior.scene.getObjectByName("armchair_pillows");
  const teapot = interior.scene.getObjectByName("teapot");
  if (armchair) {
    armchair.updateWorldMatrix(true, false);
    luddy.root.position.copy(armchair.localToWorld(LUDDY_HEAD_IN_CHAIR.clone()));
    // She turns toward the teapot on the long table without tilting down to it
    if (teapot) luddy.root.lookAt(teapot.position.x, luddy.root.position.y, teapot.position.z);
    // The game's right hand takes the armrest on the chair's +x side which is on her right as seen from the camera
    luddy.restHandOn("right", armchair.localToWorld(ARMREST_FRONT.clone()));
    luddy.restHandOn("left", armchair.localToWorld(ARMREST_FRONT.clone().setX(-ARMREST_FRONT.x)));
  }
  scene.add(luddy.root);

  scene.traverse((object) => {
    object.castShadow = true;
    object.receiveShadow = true;
  });
  // The shade would block the bulb inside it
  lamp?.traverse((object) => {
    object.castShadow = false;
  });
  for (const backdrop of [sky, mountain]) {
    backdrop.castShadow = false;
    backdrop.receiveShadow = false;
  }
  // Unlit sprites like in Ludus so she neither casts nor catches shadows
  luddy.root.traverse((object) => {
    object.castShadow = false;
    object.receiveShadow = false;
  });
  // The pane and the rain drops on it would block the moonlight patch on the floor
  rain.root.traverse((object) => {
    object.castShadow = false;
    object.receiveShadow = false;
  });
  pane.castShadow = false;
  pane.receiveShadow = false;

  scene.add(new THREE.AmbientLight(0xffffff, AMBIENT_INTENSITY));

  const moonLight = new THREE.DirectionalLight(MOON_COLOR, MOON_INTENSITY);
  moonLight.position.copy(WINDOW_CENTER).addScaledVector(MOONLIGHT_DIRECTION, 10);
  moonLight.target.position.copy(WINDOW_CENTER);
  moonLight.castShadow = true;
  moonLight.shadow.mapSize.set(512, 512);
  moonLight.shadow.camera.left = -8;
  moonLight.shadow.camera.right = 8;
  moonLight.shadow.camera.top = 8;
  moonLight.shadow.camera.bottom = -8;
  moonLight.shadow.camera.far = 30;
  moonLight.shadow.normalBias = 0.02;
  scene.add(moonLight, moonLight.target);

  const lampLight = new THREE.PointLight(LAMP_COLOR, LAMP_INTENSITY, 0, 2);
  lampLight.castShadow = true;
  lampLight.shadow.mapSize.set(128, 128);
  lampLight.shadow.normalBias = 0.02;
  const lampRest = new THREE.Vector3();
  if (lamp) lampRest.copy(lamp.position).add(LAMP_OFFSET);
  lampLight.position.copy(lampRest);
  scene.add(lampLight);

  const bedsideLight = new THREE.PointLight(BEDSIDE_LIGHT_COLOR, BEDSIDE_LIGHT_INTENSITY, 0, 2);
  bedsideLight.position.copy(BEDSIDE_LIGHT_POSITION);
  bedsideLight.castShadow = true;
  bedsideLight.shadow.mapSize.set(128, 128);
  bedsideLight.shadow.normalBias = 0.02;
  scene.add(bedsideLight);

  // A background does not need the discrete GPU so stay on the integrated one to save battery
  const renderer = new THREE.WebGLRenderer({ canvas, powerPreference: "low-power" });
  canvas.style.imageRendering = "pixelated";
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  // John's bob and the lamp drift stay within about a shadow map texel so the shadow maps are drawn once
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const quantizePass = createColorQuantizePass();
  composer.addPass(quantizePass);

  const resize = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width === 0 || height === 0) return;
    const pixelRatio = window.devicePixelRatio / PIXEL_SIZE;
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    composer.setPixelRatio(pixelRatio);
    composer.setSize(width, height);
    rain.resize(width * pixelRatio, height * pixelRatio);
    camera.aspect = width / height;
    camera.setFocalLength(FOCAL_LENGTH_MM);
  };
  resize();

  let elapsed = 0;
  const render = (dt: number) => {
    elapsed += dt;
    driftLight(lampLight, lampRest, elapsed, 0);
    driftLight(bedsideLight, BEDSIDE_LIGHT_POSITION, elapsed, BEDSIDE_DRIFT_OFFSET);
    john.bob(elapsed);
    luddy.update(elapsed);
    rain.update(elapsed);
    composer.render(dt);
  };

  // Shader variants depend on the render target so the scene compiles against the composer's buffer it is drawn into
  renderer.setRenderTarget(composer.readBuffer);
  const sceneCompiled = renderer.compileAsync(scene, camera);
  renderer.setRenderTarget(null);
  // The quantize pass draws to the screen outside the scene so a stand in quad compiles its shader
  const quantizeQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), quantizePass.material);
  const quantizeCompiled = renderer.compileAsync(quantizeQuad, camera);
  await Promise.all([sceneCompiled, quantizeCompiled]);
  quantizeQuad.geometry.dispose();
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
