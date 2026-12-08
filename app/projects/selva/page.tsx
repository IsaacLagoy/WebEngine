"use client";

import ProjectPageLayout from "../../components/ProjectPageLayout";
import ProjectHero from "../../components/ProjectHero";
import AwardSection from "../../components/AwardSection";
import GlassyVideo from "@/app/components/GlassyVideo";

export default function SelvaPage() {
  return (
    <ProjectPageLayout>
      <ProjectHero
        title="Selva"
        image="/images/projects/selva.png"
        imageAlt="Selva"
        description="Remember who you are and open portals to your memories using picture frames. Solve puzzles in each memory to reach the end of the game!"
        secondaryDescription="Each memory has its own shader with puzzles requiring you to weave in and out of each visual effect."
        links={[
          { href: "https://github.com/BasiliskGroup/Selva", label: "View on GitHub" },
          { href: "https://isaaclagoy.itch.io/selva", label: "Download on itch.io" },
        ]}
      />

      <AwardSection
        title="Spring 2025 Best in Programming"
        description={
          <>
            Selva won the Spring 2025 TAGD Best in Programming Award, recognizing its technical excellence and innovative use of shaders. By far, it features the most mechanics and shaders present in any Basilisk Engine game to date.
          </>
        }
        awardImage="/images/projects/spring_best_programming_2025.png"
        awardImageAlt="Spring 2025 Best in Programming Award"
      />

      <GlassyVideo
        embedLink="https://www.youtube.com/embed/_MLTY643q-g"
        title="Oldnology"
      />
    </ProjectPageLayout>
  );
}

