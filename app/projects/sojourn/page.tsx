"use client";

import ProjectPageLayout from "../../components/ProjectPageLayout";
import ProjectHero from "../../components/ProjectHero";
import AwardSection from "../../components/AwardSection";
import GlassyVideo from "@/app/components/GlassyVideo";

export default function SelvaPage() {
  return (
    <ProjectPageLayout>
      <ProjectHero
        title="Sojourn"
        image="/images/projects/capstone-sojourn.png"
        imageAlt="Selva"
        description="An educational game for teaching software reverse engineering. Sponsored by Lockheed Martin."
      />

      <GlassyVideo
        embedLink="https://www.youtube.com/embed/Phc-246JXGY"
        title="Oldnology"
      />
    </ProjectPageLayout>
  );
}

