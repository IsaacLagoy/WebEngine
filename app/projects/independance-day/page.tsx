"use client";

import Link from "next/link";
import ProjectPageLayout from "../../components/ProjectPageLayout";
import ProjectHero from "../../components/ProjectHero";
import AwardSection from "../../components/AwardSection";
import GlassyVideo from "../../components/GlassyVideo";

export default function IndepenDanceDayPage() {
  return (
    <ProjectPageLayout>
      <ProjectHero
        title="IndepenDance Day"
        image="/images/projects/independance_day.png"
        imageAlt="IndepenDance Day"
        description="John Bitcock, a robot who dreams of becoming a professional dancer, lives in his worst nightmare, an alternate version of America where it's illegal for robots to dance."
        secondaryDescription="Determined to make his dream a reality, John sets out on a daring mission to rewrite history. Help John infiltrate the White House, solve physics-based puzzles using his precision cutting laser, and rewrite the Declaration of Independence so robots can dance."
        links={[
          { href: "https://github.com/BasiliskGroup/BasiliskEngine/tree/IndepenDance-Day", label: "View on GitHub" },
          { href: "https://isaaclagoy.itch.io/independance-day", label: "Download on itch.io" },
        ]}
      />

      <AwardSection
        title="Fall 2024 Best in Game Design"
        description={
          <>
            IndepenDance Day was the first game created using the engine-focused paradigm for designing a game with{" "}
            <Link href="/projects/basilisk" className="text-white underline hover:text-white/80">
              Basilisk Engine
            </Link>
            . We made sure to keep our game's code 100% separate from Basilisk's so that we could package Basilisk after the semester.
          </>
        }
        awardImage="/images/projects/design_award_fall_2024.png"
        awardImageAlt="Fall 2024 Best in Game Design Award"
      />

      <GlassyVideo
        embedLink="https://www.youtube.com/embed/ueXrhgk17CE?start=50"
        title="IndepenDance Day"
      />
    </ProjectPageLayout>
  );
}

