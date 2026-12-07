// Asset paths for the cottage scene kept free of three so the shell can preload them without pulling it into the main bundle

export const HOUSE_MODEL_URL = "/models/house.glb";
export const INTERIOR_MODEL_URL = "/models/interior.glb";
export const JOHN_MODEL_URL = "/models/john.glb";
export const MODEL_URLS = [HOUSE_MODEL_URL, INTERIOR_MODEL_URL, JOHN_MODEL_URL];

// Served through the Next image optimizer so the original PNG stays in the repo while browsers get AVIF or WebP
export const MOUNTAIN_TEXTURE_URL = `/_next/image?url=${encodeURIComponent("/images/scene/mountain.png")}&w=1200&q=75`;

export const LUDDY_SPRITE_FOLDER = "/images/luddy/";
export const LUDDY_SPRITES = [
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
export const LUDDY_SPRITE_URLS = LUDDY_SPRITES.map((name) => `${LUDDY_SPRITE_FOLDER}${name}.png`);
