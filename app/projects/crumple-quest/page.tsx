"use client";

import Link from "next/link";
import ProjectPageLayout from "../../components/ProjectPageLayout";
import ProjectHero from "../../components/ProjectHero";
import AwardSection from "../../components/AwardSection";
import GlassyVideo from "../../components/GlassyVideo";

export default function CrumpleQuestPage() {
  return (
    <ProjectPageLayout>
      <ProjectHero
        title="Crumple Quest"
        image="/images/projects/crumple_quest.png"
        imageAlt="Crumple Quest"
        description="Fold your way through the epic world of Crumple Quest."
        secondaryDescription="Master the art of folding reality itself to navigate treacherous dungeons, outsmart intelligent enemies, and conquer an epic boss battle."
        links={[
          { href: "https://edenk818.itch.io/crumplequest", label: "Download from Itch.io" },
        ]}
      />

      <AwardSection
        title="Fall 2025 TAGD Best in Programming"
        description={
          <>
            Crumple Quest won the Fall 2025 TAGD Best in Programming Award, recognizing the technical achievement of implementing dynamic paper folding mechanics with real-time navigation mesh updates. Built with{" "}
            <Link href="/projects/basilisk" className="text-white underline hover:text-white/80">
              Basilisk Engine 2D
            </Link>
            , the game showcases advanced AI pathfinding and innovative gameplay mechanics.
          </>
        }
        awardImage="/images/projects/fall_best_programming_2025.png"
        awardImageAlt="Fall 2025 TAGD Best in Programming Award"
      />

      <GlassyVideo 
        embedLink="https://www.youtube.com/embed/jV88AL2RO2w?si=HWfuFBX-j3EMBHFI" 
        title="Crumple Quest Gameplay" 
      />
    </ProjectPageLayout>
  );
}