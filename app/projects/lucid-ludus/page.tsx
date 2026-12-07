"use client";

import ProjectPageLayout from "../../components/ProjectPageLayout";
import ProjectHero from "../../components/ProjectHero";
import GlassyVideo from "../../components/GlassyVideo";

export default function LucidLudusPage() {
  return (
    <ProjectPageLayout>
      <ProjectHero
        title="Lucid Ludus"
        image="/images/projects/lucid_ludus.jpg"
        imageAlt="Lucid Ludus"
        description="Escape the Nightmare"
        secondaryDescription="A goddess has trapped you in a nightmare for a crime you do not remember. Defeat the goddess at her own game to escape back to reality."
        links={[
          { href: "https://isaaclagoy.itch.io/lucid-ludus", label: "Download on itch.io" },
        ]}
      />

      <GlassyVideo
        embedLink="https://www.youtube.com/embed/9vi3PdFKD7g"
        title="Lucid Ludus"
      />
    </ProjectPageLayout>
  );
}
