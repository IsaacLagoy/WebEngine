"use client";

import ProjectPageLayout from "../../components/ProjectPageLayout";
import ProjectHero from "../../components/ProjectHero";
import FeaturesGrid from "../../components/FeaturesGrid";
import ContentSection from "../../components/ContentSection";
import GlassyVideo from "../../components/GlassyVideo";

export default function VisagePage() {
  return (
    <ProjectPageLayout>
      <ProjectHero
        title="Visage"
        image="/images/projects/visage.jpg"
        imageAlt="Visage terrain visualization"
        description="A visualization platform for remote drone pilots, built at Windhover Labs during my summer internship."
        secondaryDescription="Shows terrain around the vehicle from telemetry instead of streaming a full video feed."
      />

      <GlassyVideo
        embedLink="https://www.youtube.com/embed/90W_elMEy9I?si=Csm9lSQdNYDDtBWI"
        title="Visage Demo"
      />
    </ProjectPageLayout>
  );
}
