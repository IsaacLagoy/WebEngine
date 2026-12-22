"use client";

import BlogSection from "./components/BlogSection";
import Glass from "./components/Glass";
import InvertedText from "./components/InvertedText";
import RecentProjects from "./components/RecentProjects";
import Link from "next/link";
import { useEffect, useRef, useLayoutEffect } from "react";
import Image from "next/image";


const education = [
  {
    degree: "MS, Computer Science",
    details: "Expected Graduation: December 2027",
  },
  {
    degree: "BS, Computer Science",
    details: "4.0 GPA • Math Minor",
  },
];

export default function Home() {
  const skills = [
    "cpp",
    "python",
    "java",
    "typescript",
    "javascript",
    "html",
    "css",
    "haskell",
    "cmake",
    "postgresql",
    "sveltekit",
    "react",
    "git",
    "github",
    "docker",
    "tailwind",
  ];

  const scrollContainerRef = useRef<HTMLDivElement>(null);

useLayoutEffect(() => {
  const track = scrollContainerRef.current;
  if (!track) return;

  let rafId: number;
  let offset = 0;
  const speed = 0.3;

  // Measure ONCE, after layout has settled
  const measure = () => {
    const firstChild = track.firstElementChild as HTMLElement;
    if (!firstChild) {
      rafId = requestAnimationFrame(measure);
      return;
    }

    // Calculate the width of one set of skills (half of total since we duplicate)
    const skillCount = track.children.length / 2;
    const childWidth = firstChild.offsetWidth;
    const gap = 32; // gap-8 = 32px
    const loopWidth = (childWidth + gap) * skillCount;

    const animate = () => {
      offset += speed;
      if (offset >= loopWidth) {
        offset = 0;
      }
      track.style.transform = `translate3d(${-offset}px, 0, 0)`;
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
  };

  rafId = requestAnimationFrame(measure);
  return () => cancelAnimationFrame(rafId);
}, []);

  return (
    <div className="min-h-screen">
      {/* Welcome Section - Full Viewport */}
      <section className="min-h-screen flex flex-col items-center justify-center">
        <h1 className="text-4xl md:text-5xl font-bold mb-8">
          <InvertedText>Welcome &lt;3</InvertedText>
        </h1>
        <div className="flex flex-col items-center gap-2 animate-bounce mix-blend-difference">
          <svg 
            className="w-6 h-6 text-white" 
            fill="none" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeWidth="2" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            <path d="M19 14l-7 7m0 0l-7-7m7 7V3"></path>
          </svg>
        </div>
      </section>

      {/* About Section */}
      <section className="px-4 md:px-10 pt-20 pb-14">
        {/* Sized from the section instead of the window so it never runs past the content. Blends here because a container can isolate its children */}
        <h2 className="@container relative z-10 text-white mix-blend-difference">
          <span className="block -ml-[0.04em] text-[min(17cqw,34svh)] font-bold leading-none tracking-tight whitespace-nowrap">
            Isaac Lagoy
          </span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 md:grid-rows-[auto_1fr] gap-10 md:gap-x-16 mt-6 md:mt-8 items-start">
          {/* Left - Intro and Education */}
          <div className="space-y-10">

            <div className="space-y-4">
              <h2 className="text-2xl lg:text-4xl font-bold leading-snug">
                <InvertedText>Education</InvertedText>
              </h2>
              {education.map(({ degree, details }) => (
                <Glass key={degree} className="p-4 lg:p-5 flex items-center gap-4 lg:gap-5">
                  <Image
                    src="/images/school/tamu_logo.png"
                    width={72}
                    height={72}
                    alt=""
                    className="w-14 h-14 lg:w-18 lg:h-18 p-1.5 object-contain bg-white rounded-lg shrink-0"
                  />
                  <div className="space-y-1">
                    <h3 className="font-semibold text-white text-base lg:text-lg">
                      {degree}
                    </h3>
                    <p className="text-white/90 text-sm lg:text-base">
                      Texas A&amp;M University
                    </p>
                    <p className="text-white/70 text-sm lg:text-base">{details}</p>
                  </div>
                </Glass>
              ))}
            </div>
          </div>

          {/* Right - Selfie, directly under the name on phones. Stretches over both rows so the skills always pass behind it */}
          <div className="relative z-10 order-first md:order-none md:col-start-2 md:row-start-1 md:row-span-2 md:self-stretch w-full aspect-square md:aspect-3/2">
            <Image
              src="/images/isaac/selfie.webp"
              alt="Isaac Lagoy smiling in front of a bridge"
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>

          {/* Skills - Full width carousel */}
          <div className="min-w-0 -mx-4 md:-mx-10 md:col-span-2 md:col-start-1 md:row-start-2">
            <h2 className="px-4 md:px-10 text-2xl lg:text-4xl font-bold">
              <InvertedText>Skills</InvertedText>
            </h2>
            <div className="overflow-hidden py-6">
              <div
                ref={scrollContainerRef}
                className="flex gap-8 will-change-transform"
              >
                {[...skills, ...skills].map((skill, index) => (
                  <div
                    key={`skill-${index}`}
                    className="shrink-0 w-20 h-20 md:w-24 md:h-24 flex items-center justify-center"
                  >
                    <img
                      src={`/graphics/skills/${skill}_logo.svg`}
                      alt={skill}
                      className="w-full h-full object-contain"
                      draggable={false}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Projects and Blog */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-14 md:gap-16 px-4 md:px-10 pb-20 items-start">
        <RecentProjects />
        <BlogSection />
      </section>
    </div>
  ); 
}