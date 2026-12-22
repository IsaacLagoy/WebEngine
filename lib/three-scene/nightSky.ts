import * as THREE from "three";

// Must stay inside the camera far plane
const SKY_RADIUS = 100;

// Sky dome with a horizon gradient, hashed stars and a soft moon disk
export function createNightSky(moonDirection: THREE.Vector3, brightness: number): THREE.Mesh {
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uMoonDirection: { value: moonDirection.clone().normalize() },
      uBrightness: { value: brightness },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDirection;

      void main() {
        vDirection = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uMoonDirection;
      uniform float uBrightness;
      varying vec3 vDirection;

      const vec3 ZENITH_COLOR = vec3(0.01, 0.02, 0.08);
      const vec3 HORIZON_COLOR = vec3(0.05, 0.05, 0.10);
      const vec3 STAR_COLOR = vec3(0.5, 0.5, 0.6);
      // Bright enough that inverted text over it turns dark
      const vec3 MOON_COLOR = vec3(0.33, 0.48, 0.92);

      void main() {
        vec3 dir = normalize(vDirection);

        float t = pow(smoothstep(-0.2, 0.1, dir.y), 0.15);
        vec3 color = mix(HORIZON_COLOR, ZENITH_COLOR, t);

        float star = fract(sin(dot(dir.xz * 100.0, vec2(12.9898, 78.233))) * 43758.5453);
        color += STAR_COLOR * max(star - 0.998, 0.0) * 500.0;
        color *= uBrightness;

        float moonAngle = acos(clamp(dot(dir, uMoonDirection), -1.0, 1.0));
        color += MOON_COLOR * smoothstep(0.032, 0.028, moonAngle);

        gl_FragColor = vec4(color, 1.0);
      }
    `,
    side: THREE.BackSide,
    depthTest: false,
    depthWrite: false,
  });

  const sky = new THREE.Mesh(new THREE.SphereGeometry(SKY_RADIUS, 32, 16), material);
  sky.renderOrder = -1;
  sky.frustumCulled = false;
  return sky;
}
