import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";

// Snaps the image into 4px cells and maps brightness onto an 8 color sunset palette with Bayer dithering
const PaletteDitherShader = {
  name: "PaletteDitherShader",

  uniforms: {
    tDiffuse: { value: null },
  },

  vertexShader: /* glsl */ `
    varying vec2 vUv;

    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,

  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    varying vec2 vUv;

    const float CELL_SIZE = 4.0;
    const float DITHER_STRENGTH = 0.05;
    const float BLACK_THRESHOLD = 0.01;
    const float HIGHLIGHT_THRESHOLD = 0.85;
    const vec3 HIGHLIGHT_COLOR = vec3(0.2, 0.2, 0.35);

    const vec3 PALETTE[8] = vec3[8](
      vec3(0.0, 0.0, 0.0),
      vec3(0.102, 0.102, 0.243),
      vec3(0.290, 0.173, 0.353),
      vec3(0.478, 0.239, 0.353),
      vec3(0.722, 0.290, 0.290),
      vec3(0.831, 0.416, 0.227),
      vec3(0.961, 0.541, 0.227),
      vec3(1.0, 0.722, 0.290)
    );

    // 8x8 Bayer threshold from 0 to 1 built by interleaving the bits of x xor y with y
    float bayer8(ivec2 p) {
      int x = p.x & 7;
      int y = p.y & 7;
      int xy = x ^ y;
      int v = ((xy & 1) << 5) | ((y & 1) << 4) | ((xy & 2) << 2) | ((y & 2) << 1) | ((xy & 4) >> 1) | ((y & 4) >> 2);
      return float(v) / 64.0;
    }

    void main() {
      vec2 size = vec2(textureSize(tDiffuse, 0));
      vec2 cell = floor(vUv * size / CELL_SIZE);
      vec3 color = texture(tDiffuse, (cell + 0.5) * CELL_SIZE / size).rgb;

      if (all(lessThan(color, vec3(BLACK_THRESHOLD)))) {
        gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
        return;
      }

      // Blown out highlights turn into the pale night sky color
      float gray = dot(color, vec3(0.299, 0.587, 0.114));
      if (gray >= HIGHLIGHT_THRESHOLD) {
        gl_FragColor = vec4(HIGHLIGHT_COLOR, 1.0);
        return;
      }

      gray = pow(gray / HIGHLIGHT_THRESHOLD, 0.6);
      gray = clamp(gray + DITHER_STRENGTH * (bayer8(ivec2(cell)) - 0.5), 0.0, 1.0);
      gl_FragColor = vec4(PALETTE[min(int(gray * 8.0), 7)], 1.0);
    }
  `,
};

export function createPaletteDitherPass(): ShaderPass {
  return new ShaderPass(PaletteDitherShader);
}
