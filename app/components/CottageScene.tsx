"use client";

import ThreeCanvas from "@/lib/three-scene/ThreeCanvas";
import { createCottageScene } from "@/lib/three-scene/cottageScene";

export default function CottageScene() {
  return <ThreeCanvas sceneFactory={createCottageScene} />;
}
