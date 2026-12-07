import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";

// Tone maps into the screen color space then rounds each channel to a few levels with Bayer dithering
// It must be the last pass since three only adds tone mapping and the sRGB conversion when drawing to the screen
const ColorQuantizeShader = {
  name: "ColorQuantizeShader",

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

    const float LEVELS = 6.0;
    // Fraction of one level step the dither spreads over so flat areas stay solid
    const float DITHER_STRENGTH = 0.4;

    // 8x8 Bayer threshold from 0 to 1 built by interleaving the bits of x xor y with y
    float bayer8(ivec2 p) {
      int x = p.x & 7;
      int y = p.y & 7;
      int xy = x ^ y;
      int v = ((xy & 1) << 5) | ((y & 1) << 4) | ((xy & 2) << 2) | ((y & 2) << 1) | ((xy & 4) >> 1) | ((y & 4) >> 2);
      return float(v) / 64.0;
    }

    void main() {
      gl_FragColor = vec4(texture(tDiffuse, vUv).rgb, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>

      // Dither only shifts values near a level boundary so the bands break into patterns there
      float steps = LEVELS - 1.0;
      float dither = DITHER_STRENGTH * (bayer8(ivec2(gl_FragCoord.xy)) + 0.5 / 64.0 - 0.5);
      vec3 quantized = floor(gl_FragColor.rgb * steps + 0.5 + dither) / steps;
      gl_FragColor = vec4(clamp(quantized, 0.0, 1.0), 1.0);
    }
  `,
};

export function createColorQuantizePass(): ShaderPass {
  return new ShaderPass(ColorQuantizeShader);
}
