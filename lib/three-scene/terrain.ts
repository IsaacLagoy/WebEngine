import * as THREE from "three";

export interface TerrainParams {
  width: number;
  depth: number;
  segments: number;
  noiseScale: number;
  noiseAmplitude: number;
  noiseOctaves: number;
  flatCenterX: number;
  flatCenterZ: number;
  flatRadius: number;
  amplitudePower: number;
}

const NOISE_PERSISTENCE = 0.6;

// Hash based value noise from -1 to 1
function hashNoise(x: number, z: number): number {
  const n = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  return (n - Math.floor(n)) * 2 - 1;
}

// Value noise smoothly interpolated between integer lattice points
function smoothNoise(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const sx = fx * fx * (3 - 2 * fx);
  const sz = fz * fz * (3 - 2 * fz);

  const n00 = hashNoise(ix, iz);
  const n10 = hashNoise(ix + 1, iz);
  const n01 = hashNoise(ix, iz + 1);
  const n11 = hashNoise(ix + 1, iz + 1);

  const top = n00 + sx * (n10 - n00);
  const bottom = n01 + sx * (n11 - n01);
  return top + sz * (bottom - top);
}

function fractalNoise(x: number, z: number, octaves: number): number {
  let value = 0;
  let amplitude = 1;
  let frequency = 1;
  let total = 0;
  for (let i = 0; i < octaves; i++) {
    value += smoothNoise(x * frequency, z * frequency) * amplitude;
    total += amplitude;
    amplitude *= NOISE_PERSISTENCE;
    frequency *= 2;
  }
  return value / total;
}

// Height in terrain local space, flat around the clearing and hillier toward the corners
export function terrainHeightAt(x: number, z: number, params: TerrainParams): number {
  const maxDistance = Math.sqrt((params.width / 2) ** 2 + (params.depth / 2) ** 2);
  const distance = Math.sqrt((x - params.flatCenterX) ** 2 + (z - params.flatCenterZ) ** 2);
  if (distance <= params.flatRadius) return 0;

  const ramp = Math.min((distance - params.flatRadius) / (maxDistance - params.flatRadius), 1);
  const noise = fractalNoise(x * params.noiseScale, z * params.noiseScale, params.noiseOctaves);
  return noise * params.noiseAmplitude * Math.pow(ramp, params.amplitudePower);
}

export function createTerrainGeometry(params: TerrainParams): THREE.BufferGeometry {
  const { segments, width, depth } = params;
  const row = segments + 1;
  const positions = new Float32Array(row * row * 3);
  const uvs = new Float32Array(row * row * 2);
  const indices: number[] = [];

  for (let z = 0; z <= segments; z++) {
    for (let x = 0; x <= segments; x++) {
      const i = z * row + x;
      const px = (x / segments) * width - width / 2;
      const pz = (z / segments) * depth - depth / 2;
      positions.set([px, terrainHeightAt(px, pz, params), pz], i * 3);
      uvs.set([x / segments, z / segments], i * 2);
    }
  }

  for (let z = 0; z < segments; z++) {
    for (let x = 0; x < segments; x++) {
      const a = z * row + x;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geometry.computeVertexNormals();
  return geometry;
}
