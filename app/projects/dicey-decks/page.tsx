"use client";

import Link from "next/link";
import ProjectPageLayout from "../../components/ProjectPageLayout";
import ProjectHero from "../../components/ProjectHero";
import AwardSection from "../../components/AwardSection";
import GlassyVideo from "../../components/GlassyVideo";

export default function DiceyDecksPage() {
  return (
    <ProjectPageLayout>
      <ProjectHero
        title="Dicey Decks"
        image="/images/projects/dicey_decks.png"
        imageAlt="Dicey Decks"
        description="In Dicey Decks, you play as a dice traveling through dungeons in search of spell cards."
        secondaryDescription="Defeat your enemies and collect money to become more powerful and delve further into the dungeon."
        links={[
          { href: "https://github.com/JonahCoffelt/Real-Engine-Python", label: "View on GitHub" },
          { href: "https://gizmo-0918.itch.io/dicey-decks", label: "Download on itch.io" },
        ]}
      />

      <AwardSection
        title="Spring 2024 Best in Programming"
        description={
          <>
            Written completely in Python and GLSL without the assistance of another engine, Dicey Decks won the Spring 2024 TAGD Programming Award. Even though Dicey Decks was greatly flawed, it served as the proof of concept for our better{" "}
            <Link href="/projects/basilisk" className="text-white underline hover:text-white/80">
              Basilisk Engine
            </Link>
            .
          </>
        }
        awardImage="/images/projects/spring_best_programming_2024.jpeg"
        awardImageAlt="Spring 2024 Best in Programming Award"
      />

      <GlassyVideo
        embedLink="https://www.youtube.com/embed/cOjFGFZdYtQ?si=6JX5djutSFkwqjz5"
        title="Dicey Decks"
      />
    </ProjectPageLayout>
  );
}

