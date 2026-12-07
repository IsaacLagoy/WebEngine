import * as THREE from "three";

// Finds the named parts of john.glb, which has the base of his body at the origin, faces +Z and has his left side toward +X

export type JohnEyes = "open" | "happy" | "blink";

export interface John {
  root: THREE.Object3D;
  // Bottom and middle sections grouped so they stretch up from the ground during the bob
  lowerBody: THREE.Object3D;
  // Top section, head and arms grouped so they rise together on top of the stretch
  upperBody: THREE.Object3D;
  // Bottom, middle and top body sections that each spin on their own about the vertical axis
  sections: THREE.Object3D[];
  // Shoulder pivots ordered left then right
  arms: THREE.Object3D[];
  // Hip pivots ordered left then right
  legs: THREE.Object3D[];
  setEyes: (eyes: JohnEyes) => void;
  // Raises the upper body and stretches the lower body to meet it so his base never leaves the ground
  bob: (elapsed: number) => void;
}

const EYE_STATES: JohnEyes[] = ["open", "happy", "blink"];

// Sitting pose with the legs flat in a splayed V and the arms hanging just off the sides
const SIT_HIP_HEIGHT = 0.36;
const SIT_HIP_FORWARD = 0.75;
const SIT_LEG_SPLAY = THREE.MathUtils.degToRad(28);
const SIT_ARM_FAN = THREE.MathUtils.degToRad(12);

// Slow breathing bob that lifts the upper body this far once per period in seconds
const BOB_HEIGHT = 0.15;
const BOB_PERIOD = 2.5;

function part(model: THREE.Object3D, name: string): THREE.Object3D {
  const object = model.getObjectByName(name);
  if (!object) throw new Error(`john.glb has no part named ${name}`);
  return object;
}

export function createJohn(model: THREE.Object3D): John {
  const root = part(model, "john");
  const sections = ["section_bottom", "section_middle", "section_top"].map((name) => part(model, name));
  const arms = ["shoulder_left", "shoulder_right"].map((name) => part(model, name));
  const legs = ["hip_left", "hip_right"].map((name) => part(model, name));
  const eyes = EYE_STATES.map((state) => part(model, `eyes_${state}`));

  // Both groups sit at the root origin so the parts keep their positions when moved into them
  const lowerBody = new THREE.Group();
  lowerBody.name = "lower_body";
  const upperBody = new THREE.Group();
  upperBody.name = "upper_body";
  root.add(lowerBody, upperBody);
  lowerBody.add(sections[0], sections[1]);
  upperBody.add(sections[2], part(model, "head"), ...arms);
  // Measured before John is placed so it is the height of the waist above his base
  const waistHeight = new THREE.Box3().setFromObject(lowerBody).max.y;

  // All three eye sets are visible in the file so only the chosen one is shown here
  const setEyes = (state: JohnEyes) => {
    eyes.forEach((pair, i) => {
      pair.visible = EYE_STATES[i] === state;
    });
  };
  setEyes("open");

  const bob = (elapsed: number) => {
    const phase = (elapsed / BOB_PERIOD) * Math.PI * 2;
    const lift = (BOB_HEIGHT * (1 - Math.cos(phase))) / 2;
    upperBody.position.y = lift;
    lowerBody.scale.y = 1 + lift / waistHeight;
  };

  return { root, lowerBody, upperBody, sections, arms, legs, setEyes, bob };
}

// Sits John like a baby with the base of his body on the ground and his legs flat out in front in a V
export function sitJohn(john: John) {
  for (const hip of john.legs) {
    const side = Math.sign(hip.position.x);
    // Raised by half a leg so the pitched leg lies on the ground and pulled forward so most of it shows
    hip.position.set(hip.position.x, SIT_HIP_HEIGHT, SIT_HIP_FORWARD);
    hip.rotation.set(-Math.PI / 2, side * SIT_LEG_SPLAY, 0, "YXZ");
  }
  for (const shoulder of john.arms) {
    shoulder.rotation.z = Math.sign(shoulder.position.x) * SIT_ARM_FAN;
  }
}
