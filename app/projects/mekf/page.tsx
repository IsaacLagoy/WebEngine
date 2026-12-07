"use client";

import ProjectPageLayout from "../../components/ProjectPageLayout";
import ProjectHero from "../../components/ProjectHero";
import FeaturesGrid from "../../components/FeaturesGrid";
import ContentSection from "../../components/ContentSection";
import GlassyVideo from "../../components/GlassyVideo";

export default function MEKFPage() {
  return (
    <ProjectPageLayout>
      <ProjectHero
        title="MEKF"
        image="/images/projects/mekf.jpg"
        imageAlt="MEKF SITL debug view"
        description="A multiplicative extended Kalman filter written for Windhover Labs. Running in their software-in-the-loop simulation with Gazebo."
        secondaryDescription="Designed to be modular and MISRA-friendly with a thin filter core, sensor-owned updates, and compile-time types with Jinja/Python codegen."
      />

      <GlassyVideo
        embedLink="https://www.youtube.com/embed/znVG9sWjJWA?start=7"
        title="MEKF SITL Stability Test"
      />
    </ProjectPageLayout>
  );
}
