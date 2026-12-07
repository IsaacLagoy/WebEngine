"use client";

import Link from "next/link";
import ProjectPageLayout from "../../components/ProjectPageLayout";
import ProjectHero from "../../components/ProjectHero";
import AwardSection from "../../components/AwardSection";
import GlassyVideo from "../../components/GlassyVideo";

export default function EmulsionPage() {
  return (
    <ProjectPageLayout>
      <ProjectHero
        title="Emulsion"
        image="/images/projects/emulsion.png"
        imageAlt="Emulsion"
        description="You are trapped between two dimensions: The Plain, a completely barren world void of color, and The Sight, a brighter dimension that is also filled with demons."
        secondaryDescription="With your trusty gun, you must vanquish the monsters to escape this interdimensional peril."
        links={[
          { href: "https://github.com/BasiliskGroup/Emulsion", label: "View on GitHub" },
          { href: "https://gizmo-0918.itch.io/emulsion", label: "Download on itch.io" },
        ]}
      />

      <AwardSection
        title="2nd Place at Chillennium 2025"
        description={
          <>
            Emulsion won 2nd place at Chillennium 2025, a competition with over 50 teams. Furthermore, Emulsion was made using{" "}
            <Link href="/projects/basilisk" className="text-white underline hover:text-white/80">
              Basilisk Engine
            </Link>
            , outperforming teams using Godot, Unreal, and Unity. This was the first Basilisk project showing its viability as an engine.
          </>
        }
        awardImage="/images/projects/chillennium_2nd_2025.png"
        awardImageAlt="Chillennium 2025 2nd Place Award"
      />

      <GlassyVideo
        embedLink="https://www.youtube.com/embed/7F3wWIYcwN8"
        title="Emulsion"
      />
    </ProjectPageLayout>
  );
}

