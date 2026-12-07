"use client";

import ProjectPageLayout from "../../components/ProjectPageLayout";
import ProjectHero from "../../components/ProjectHero";
import GlassyVideo from "../../components/GlassyVideo";

export default function OnTheHousePage() {
  return (
    <ProjectPageLayout>
      <ProjectHero
        title="On The House"
        image="/images/projects/on_the_house.png"
        imageAlt="On The House"
        description="A beat'em up 2d platformer where you can gamble your screen for more health."
        links={[
          { href: "https://hannaharmon.itch.io/on-the-house", label: "Download on itch.io" },
        ]}
      />

      <GlassyVideo
        embedLink="https://www.youtube.com/embed/WfgLqZxNDi8"
        title="On The House"
      />
    </ProjectPageLayout>
  );
}
