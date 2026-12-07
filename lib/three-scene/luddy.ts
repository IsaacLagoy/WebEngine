import * as THREE from "three";

// Rebuilds Luddy from Ludus as flat unlit sprites in her resting pose with the left eye open and the right eye under her hair
// Offsets, sizes and layers copy her Kerf nodes so one game unit is one unit of the root's scale
// Kerf quads span -1 to 1 so every sprite size here is a half extent just like in the game
// The root sits where the game puts her head node and faces +Z

export type LuddyHand = "left" | "right";

export interface Luddy {
  root: THREE.Object3D;
  // Moves a hand so the bottom of its sprite sits on a world point and must run after the root is placed
  restHandOn: (hand: LuddyHand, point: THREE.Vector3) => void;
  // Turns the left iris slowly like the game does and bobs her head while her hands stay put
  update: (elapsed: number) => void;
}

const SPRITE_FOLDER = "/images/luddy/";
const SPRITES = [
  "head",
  "hair-back",
  "hair-left",
  "hair-right",
  "nose",
  "mouth-neutral",
  "eye-normal-left",
  "iris-left",
  "pupil-left",
  "eye-brow-left",
  "hand-rest",
] as const;
type SpriteName = (typeof SPRITES)[number];

// Draw order relative to the head taken from RenderLayer.h and the Luddy node files
const LAYER = {
  hairBack: -2,
  head: -0.5,
  mouth: 0,
  hairFront: 0.5,
  iris: 1,
  pupil: 1.5,
  lashes: 2,
  nose: 2,
  brow: 2.5,
  // Resting hands draw on the lamp hand layer far in front of every head part
  hands: 20,
};
// Every layer stays above the mountain backdrop's zero so the window picture never draws over her
const RENDER_ORDER_BASE = 10;

// Eye placement from LuddyNode and EyeNode
const EYE_OFFSET = new THREE.Vector2(-0.475, 0.16);
const EYE_SCALE = 0.9 * 0.35;
const EYE_PIXELS_X = 263;
const IRIS_OFFSET = new THREE.Vector2(0.1, -0.1);
// Radians per second
const IRIS_SPIN_SPEED = 0.125;
// Pupil drawn larger than the game's
const PUPIL_SCALE = 1.5;

// Slow breathing bob of the head alone in game units with the same easing as John's
const HEAD_BOB_HEIGHT = 0.1;
// Seconds per bob, slower than John's so the two drift in and out of step
const HEAD_BOB_PERIOD = 4;

// Mouth and head placement from LuddyNode and MouthNode
const MOUTH_OFFSET = new THREE.Vector2(0, 0.275);
const MOUTH_SCALE = 0.9;
const HEAD_PIXELS_X = 715;
// The game's mouth is thinner than one render pixel at the scene's size so it is drawn as thick as her eyebrows
const MOUTH_THICKNESS_SCALE = 2.4;

// Hair placement from HairNode on its regular frame
const HAIR_SCALE = 0.975;
const HAIR_PIXELS_X = 784;
const HAIR_SEPARATION = 0.1;
const HAIR_HEIGHT_OFFSET = 0.6;

// Hand placement from Luddy and HandNode where the art is the right hand and the left hand is mirrored
const HAND_REST_SPACING = new THREE.Vector2(1.25, -2.3);
const HAND_SCALE = 0.45;
const HAND_PIXELS_X = 416;
const HAND_REST_PIXELS = new THREE.Vector2(571, 418);

const textureLoader = new THREE.TextureLoader();

async function loadTexture(name: SpriteName): Promise<THREE.Texture> {
  const texture = await textureLoader.loadAsync(`${SPRITE_FOLDER}${name}.png`);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Empty transform like a Kerf Node2d whose scale also scales its children's offsets
function node(x: number, y: number, scaleX: number, scaleY = scaleX): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, y, 0);
  group.scale.set(scaleX, scaleY, 1);
  return group;
}

export async function loadLuddy(): Promise<Luddy> {
  const textures = await Promise.all(SPRITES.map(loadTexture));
  const quad = new THREE.PlaneGeometry(2, 2);

  // Sized from the image's pixels over its part's normalizer the same way the game sizes its quads
  const sprite = (name: SpriteName, x: number, y: number, pixelsX: number, pixelsY: number, normalizer: number, layer: number) => {
    const material = new THREE.MeshBasicMaterial({
      map: textures[SPRITES.indexOf(name)],
      transparent: true,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(quad, material);
    mesh.name = `luddy_${name}`;
    mesh.position.set(x, y, 0);
    mesh.scale.set(pixelsX / normalizer, pixelsY / normalizer, 1);
    mesh.renderOrder = RENDER_ORDER_BASE + layer;
    return mesh;
  };

  const root = new THREE.Group();
  root.name = "luddy";

  const leftEye = node(EYE_OFFSET.x, EYE_OFFSET.y, EYE_SCALE);
  const iris = sprite("iris-left", IRIS_OFFSET.x, IRIS_OFFSET.y, 115, 115, EYE_PIXELS_X, LAYER.iris);
  leftEye.add(
    sprite("eye-normal-left", 0, 0, 263, 210, EYE_PIXELS_X, LAYER.lashes),
    iris,
    sprite("pupil-left", IRIS_OFFSET.x, IRIS_OFFSET.y, 20 * PUPIL_SCALE, 43 * PUPIL_SCALE, EYE_PIXELS_X, LAYER.pupil),
    sprite("eye-brow-left", 0.3, 1.3, 188, 25, EYE_PIXELS_X, LAYER.brow),
  );

  const mouth = node(MOUTH_OFFSET.x, MOUTH_OFFSET.y, MOUTH_SCALE);
  mouth.add(
    sprite("mouth-neutral", 0, -0.9, 87, 10 * MOUTH_THICKNESS_SCALE, HEAD_PIXELS_X, LAYER.mouth),
    sprite("head", 0, -0.05, 715, 996, HEAD_PIXELS_X, LAYER.head),
  );

  const hair = node(0, 0, HAIR_SCALE);
  hair.add(
    sprite("hair-left", -HAIR_SEPARATION, HAIR_HEIGHT_OFFSET + 0.3, 708, 494, HAIR_PIXELS_X, LAYER.hairFront),
    sprite("hair-right", HAIR_SEPARATION, HAIR_HEIGHT_OFFSET, 722, 733, HAIR_PIXELS_X, LAYER.hairFront),
    sprite("hair-back", 0, -0.5, 784, 760, HAIR_PIXELS_X, LAYER.hairBack),
  );

  const nose = sprite("nose", -0.04, -0.2, 34 * 0.00125, 137 * 0.00125, 1, LAYER.nose);

  const rightHand = node(HAND_REST_SPACING.x, HAND_REST_SPACING.y, HAND_SCALE);
  rightHand.add(sprite("hand-rest", 0, 0, HAND_REST_PIXELS.x, HAND_REST_PIXELS.y, HAND_PIXELS_X, LAYER.hands));
  const leftHand = node(-HAND_REST_SPACING.x, HAND_REST_SPACING.y, -HAND_SCALE, HAND_SCALE);
  leftHand.add(sprite("hand-rest", 0, 0, HAND_REST_PIXELS.x, HAND_REST_PIXELS.y, HAND_PIXELS_X, LAYER.hands));

  // Face parts share a group so the head can bob without moving the hands
  const head = new THREE.Group();
  head.name = "luddy_head";
  head.add(leftEye, mouth, hair, nose);
  root.add(head, leftHand, rightHand);

  const handHalfHeight = HAND_SCALE * (HAND_REST_PIXELS.y / HAND_PIXELS_X);
  const restHandOn = (hand: LuddyHand, point: THREE.Vector3) => {
    root.updateMatrixWorld();
    const handNode = hand === "left" ? leftHand : rightHand;
    handNode.position.copy(root.worldToLocal(point.clone()));
    handNode.position.y += handHalfHeight;
  };

  const update = (elapsed: number) => {
    iris.rotation.z = IRIS_SPIN_SPEED * elapsed;
    const phase = (elapsed / HEAD_BOB_PERIOD) * Math.PI * 2;
    head.position.y = (HEAD_BOB_HEIGHT * (1 - Math.cos(phase))) / 2;
  };

  return { root, restHandOn, update };
}
