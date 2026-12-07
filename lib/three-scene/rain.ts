import * as THREE from "three";

// Rain falling outside the round back window and drops beating on its glass
// Streaks are one pixel lines spread only through the cone the camera sees through the window
// The glass is a clear disc in the window hole that draws nothing but its drops

export interface RoundWindow {
  // Middle of the hole halfway through the wall
  center: THREE.Vector3;
  radius: number;
  // Horizontal direction out of the house through the window
  outward: THREE.Vector3;
}

export interface Rain {
  root: THREE.Object3D;
  update: (elapsed: number) => void;
  // Takes the canvas size in render pixels so the rain covers the same share of the window on every screen
  resize: (width: number, height: number) => void;
}

const UP = new THREE.Vector3(0, 1, 0);

// Streaks are always one render pixel wide and the window grows with the canvas's longer side
// So the count drawn follows that side and was tuned at 450 streaks on a canvas 720 render pixels across
const STREAKS_PER_RENDER_PIXEL = 450 / 720;
// Enough for a canvas 2400 render pixels across
const MAX_STREAKS = 1500;
// World units per second with each streak up to this fraction faster or slower than the rest
const FALL_SPEED = 9;
const FALL_SPEED_VARIATION = 0.15;
// About how far a drop falls in one frame at the canvas's 20 fps so each streak reads as motion blur
const STREAK_LENGTH = 0.5;
// Sideways travel per unit fallen where positive blows toward the right of the window as seen from inside
const WIND = 0.15;
// Streaks fill the space from just past the glass out to this far beyond it
const NEAR_DEPTH = 0.3;
const FAR_DEPTH = 25;
// Brightness of the nearest and farthest streaks so the distant rain sinks into the dark
const NEAR_BRIGHTNESS = 1;
const FAR_BRIGHTNESS = 0.15;
const STREAK_COLOR = new THREE.Color(0.5, 0.55, 0.65);
const STREAK_OPACITY = 0.5;

// The glass disc reaches a little past the hole so its rim hides inside the wall
const GLASS_MARGIN = 0.05;
const GLASS_SEGMENTS = 48;

// Above the mountain's zero and below Luddy's ten so the glass drops draw over the rain and she draws over both
const STREAK_RENDER_ORDER = 1;
const GLASS_RENDER_ORDER = 2;

function createStreaks(cameraPosition: THREE.Vector3, hole: RoundWindow) {
  const side = new THREE.Vector3().crossVectors(hole.outward, UP).normalize();
  const wind = side.clone().multiplyScalar(WIND);
  const glassDistance = hole.center.clone().sub(cameraPosition).dot(hole.outward);
  // The view through the window widens with depth so streaks are picked by volume to keep the rain evenly dense
  const nearCube = ((glassDistance + NEAR_DEPTH) / glassDistance) ** 3;
  const farCube = ((glassDistance + FAR_DEPTH) / glassDistance) ** 3;

  const positions = new Float32Array(MAX_STREAKS * 2 * 3);
  const tails = new Float32Array(MAX_STREAKS * 2);
  const falls = new Float32Array(MAX_STREAKS * 2 * 4);
  const throughGlass = new THREE.Vector3();
  const base = new THREE.Vector3();

  // Every streak is placed at random so drawing only the first few still spreads them evenly
  for (let i = 0; i < MAX_STREAKS; i++) {
    // How many times wider the view through the window is at this streak's depth than at the glass
    const scale = Math.cbrt(THREE.MathUtils.lerp(nearCube, farCube, Math.random()));
    throughGlass.copy(hole.center).addScaledVector(side, THREE.MathUtils.randFloatSpread(2 * hole.radius));
    base.copy(cameraPosition).lerp(throughGlass, scale);

    // Falls from just above the top of the view to the bottom of it then wraps
    const top = THREE.MathUtils.lerp(cameraPosition.y, hole.center.y + hole.radius, scale) + STREAK_LENGTH;
    const bottom = THREE.MathUtils.lerp(cameraPosition.y, hole.center.y - hole.radius, scale);
    const range = top - bottom;
    // Starts upwind by half its drift so its slanted path stays centered on the view
    base.addScaledVector(wind, -range / 2);

    const depth = glassDistance * (scale - 1);
    const brightness = THREE.MathUtils.mapLinear(depth, NEAR_DEPTH, FAR_DEPTH, NEAR_BRIGHTNESS, FAR_BRIGHTNESS);
    const speed = FALL_SPEED * (1 + THREE.MathUtils.randFloatSpread(2 * FALL_SPEED_VARIATION));
    const phase = Math.random();

    for (let end = 0; end < 2; end++) {
      const vertex = i * 2 + end;
      positions.set([base.x, top, base.z], vertex * 3);
      tails[vertex] = end;
      falls.set([range, speed, phase, brightness], vertex * 4);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aTail", new THREE.BufferAttribute(tails, 1));
  geometry.setAttribute("aFall", new THREE.BufferAttribute(falls, 4));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uWind: { value: wind },
      uStreakLength: { value: STREAK_LENGTH },
      uColor: { value: STREAK_COLOR },
      uOpacity: { value: STREAK_OPACITY },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uWind;
      uniform float uStreakLength;
      // One for the tail vertex and zero for the head
      attribute float aTail;
      // Fall range, speed, starting phase and brightness
      attribute vec4 aFall;
      varying float vBrightness;

      const float TAIL_BRIGHTNESS = 0.3;

      void main() {
        float fallen = fract(aFall.z + uTime * aFall.y / aFall.x) * aFall.x;
        vec3 velocity = vec3(uWind.x, -1.0, uWind.z);
        vec3 head = position + velocity * fallen;
        // The tail trails back along the fall so the streak slants with the wind
        vec3 point = head - normalize(velocity) * uStreakLength * aTail;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(point, 1.0);
        vBrightness = aFall.w * mix(1.0, TAIL_BRIGHTNESS, aTail);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying float vBrightness;

      void main() {
        gl_FragColor = vec4(uColor, uOpacity * vBrightness);
      }
    `,
    transparent: true,
    depthWrite: false,
  });

  const streaks = new THREE.LineSegments(geometry, material);
  streaks.name = "rain_streaks";
  // The shader moves every streak away from where its bounds were measured
  streaks.frustumCulled = false;
  streaks.renderOrder = STREAK_RENDER_ORDER;
  return { streaks, material };
}

function createGlass(hole: RoundWindow) {
  const radius = hole.radius + GLASS_MARGIN;
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uRadius: { value: radius },
    },
    vertexShader: /* glsl */ `
      varying vec2 vLocal;

      void main() {
        vLocal = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uRadius;
      // World units across the glass with +y up
      varying vec2 vLocal;

      const vec3 DROP_COLOR = vec3(0.55, 0.62, 0.75);
      const float DROP_OPACITY = 0.6;

      // Drops land on two grids of cells so their spacing looks random
      const float BIG_CELL = 0.55;
      const float SMALL_CELL = 0.35;
      const float BIG_RADIUS = 0.05;
      const float SMALL_RADIUS = 0.025;
      // Seconds between drops landing in one cell
      const float IMPACT_MIN_PERIOD = 1.0;
      const float IMPACT_MAX_PERIOD = 4.0;
      // Fraction of its period a landed drop lasts before it has dried
      const float IMPACT_LIFE = 0.4;
      // A drop lands as a wide bright splat for this many seconds then settles into a dimmer bead
      const float SPLAT_TIME = 0.1;
      const float SPLAT_GROWTH = 0.8;
      const float BEAD_BRIGHTNESS = 0.5;

      // Heavy drops slide down in jerks inside narrow columns and leave a thin wet trail
      const float RUN_COLUMN_WIDTH = 0.3;
      // Fraction of columns with a drop running each cycle
      const float RUN_CHANCE = 0.3;
      const float RUN_MIN_PERIOD = 4.0;
      const float RUN_MAX_PERIOD = 9.0;
      // Fraction of its period a drop spends sliding before it stops and dries
      const float RUN_TIME = 0.6;
      const float RUN_STEPS = 4.0;
      const float RUN_RADIUS = 0.06;
      const float RUN_WOBBLE = 0.03;
      const float RUN_WOBBLE_FREQUENCY = 6.0;
      const float TRAIL_BRIGHTNESS = 0.35;

      // Cycle counts wrap at this so the hash input stays small after the page has been open for hours
      const float CYCLE_WRAP = 251.0;

      vec4 hash4(vec2 p) {
        return fract(sin(vec4(
          dot(p, vec2(127.1, 311.7)),
          dot(p, vec2(269.5, 183.3)),
          dot(p, vec2(419.2, 371.9)),
          dot(p, vec2(213.7, 97.1))
        )) * 43758.5453);
      }

      // Coverage of the latest drop to land in this point's cell
      float impact(vec2 p, float cellSize, float radius, float seed, float minRadius) {
        vec2 cell = floor(p / cellSize);
        float cellId = cell.x + cell.y * 131.0 + seed;
        vec4 timing = hash4(vec2(cellId, 0.0));
        float period = mix(IMPACT_MIN_PERIOD, IMPACT_MAX_PERIOD, timing.x);
        float cycle = uTime / period + timing.y;
        float age = fract(cycle) * period;
        float life = IMPACT_LIFE * period;
        if (age > life) return 0.0;

        // Each landing picks a new spot and size inside the cell
        vec4 hit = hash4(vec2(cellId, 1.0 + mod(floor(cycle), CYCLE_WRAP)));
        vec2 spot = (cell + 0.25 + 0.5 * hit.xy) * cellSize;
        float splat = 1.0 - step(SPLAT_TIME, age);
        float r = max(radius * mix(0.5, 1.0, hit.z), minRadius) * (1.0 + SPLAT_GROWTH * splat);
        float brightness = mix(BEAD_BRIGHTNESS, 1.0, splat) * (1.0 - smoothstep(0.6 * life, life, age));
        return step(length(p - spot), r) * brightness;
      }

      // Coverage of a heavy drop sliding down this point's column and the wet trail behind it
      float run(vec2 p, float minRadius, float trailHalfWidth) {
        float column = floor(p.x / RUN_COLUMN_WIDTH);
        vec4 timing = hash4(vec2(column, 500.0));
        float period = mix(RUN_MIN_PERIOD, RUN_MAX_PERIOD, timing.x);
        float cycle = uTime / period + timing.y;
        float t = fract(cycle);
        vec4 path = hash4(vec2(column, 501.0 + mod(floor(cycle), CYCLE_WRAP)));
        // Most columns stay still each cycle so only a few drops run at once
        if (path.w > RUN_CHANCE) return 0.0;

        float startY = mix(-0.3, 0.9, path.x) * uRadius;
        float travel = mix(0.3, 0.8, path.y) * uRadius;
        // Holds still then lurches down once per step
        float steps = RUN_STEPS * min(t / RUN_TIME, 1.0);
        float progress = (floor(steps) + smoothstep(0.6, 1.0, fract(steps))) / RUN_STEPS;
        float y = startY - progress * travel;

        float x = (column + 0.3 + 0.4 * path.z) * RUN_COLUMN_WIDTH;
        float phase = path.z * 6.2831853;
        float dropX = x + RUN_WOBBLE * sin(y * RUN_WOBBLE_FREQUENCY + phase);
        float trailX = x + RUN_WOBBLE * sin(p.y * RUN_WOBBLE_FREQUENCY + phase);
        float fade = 1.0 - smoothstep(RUN_TIME, 1.0, t);

        // Taller than wide like a drop pulled down by its weight
        float drop = step(length(vec2(p.x - dropX, (p.y - y) * 0.75)), max(RUN_RADIUS, minRadius));
        float trail = step(abs(p.x - trailX), trailHalfWidth) * step(y, p.y) * step(p.y, startY) * TRAIL_BRIGHTNESS;
        return max(drop, trail) * fade;
      }

      void main() {
        // One render pixel measured on the glass so the smallest drop and trail still cover a whole pixel
        vec2 pixel = fwidth(vLocal);
        float minRadius = 0.6 * length(pixel);
        float drops = max(
          impact(vLocal, BIG_CELL, BIG_RADIUS, 0.0, minRadius),
          impact(vLocal, SMALL_CELL, SMALL_RADIUS, 7000.0, minRadius)
        );
        float coverage = max(drops, run(vLocal, minRadius, 0.5 * pixel.x));
        if (coverage <= 0.0) discard;
        gl_FragColor = vec4(DROP_COLOR, coverage * DROP_OPACITY);
      }
    `,
    transparent: true,
    depthWrite: false,
  });

  const glass = new THREE.Mesh(new THREE.CircleGeometry(radius, GLASS_SEGMENTS), material);
  glass.name = "rain_glass";
  glass.position.copy(hole.center);
  // Circle geometry faces +Z which lookAt turns into the house toward the camera
  glass.lookAt(hole.center.clone().sub(hole.outward));
  glass.renderOrder = GLASS_RENDER_ORDER;
  return { glass, material };
}

export function createRain(cameraPosition: THREE.Vector3, hole: RoundWindow): Rain {
  const { streaks, material: streakMaterial } = createStreaks(cameraPosition, hole);
  const { glass, material: glassMaterial } = createGlass(hole);

  const root = new THREE.Group();
  root.name = "rain";
  root.add(streaks, glass);

  const resize = (width: number, height: number) => {
    const count = Math.min(Math.round(Math.max(width, height) * STREAKS_PER_RENDER_PIXEL), MAX_STREAKS);
    streaks.geometry.setDrawRange(0, count * 2);
  };

  const update = (elapsed: number) => {
    streakMaterial.uniforms.uTime.value = elapsed;
    glassMaterial.uniforms.uTime.value = elapsed;
  };

  return { root, update, resize };
}
