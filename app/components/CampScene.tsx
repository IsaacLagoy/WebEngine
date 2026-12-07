"use client";

import ThreeCanvas from "@/lib/three-scene/ThreeCanvas";
import { createCampfireScene } from "@/lib/three-scene/campfireScene";

export default function CampScene() {
  return <ThreeCanvas sceneFactory={createCampfireScene} />;
}
