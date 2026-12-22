"use client";

import { useEffect, useId, useState } from "react";
import Image from "next/image";
import { ChevronDown } from "lucide-react";
import Glass from "../components/Glass";
import InvertedText from "../components/InvertedText";

interface GameAward {
  name: string;
  href: string;
  image: string;
}

interface Classwork {
  name: string;
  subject: string;
  course: number;
  description: string;
}

function ClassworkCard({ item }: { item: Classwork }) {
  const [isOpen, setIsOpen] = useState(false);
  const descriptionId = useId();

  return (
    <Glass
      onClick={() => setIsOpen((open) => !open)}
      className="p-4 md:p-5 cursor-pointer hover:bg-white/15 transition-colors duration-300"
    >
      <h3 className="text-white font-bold text-lg md:text-xl leading-tight mb-2">
        {item.name}
      </h3>
      <p className="text-white/80 text-xs font-medium">
        {item.subject} {item.course}
      </p>
      <p id={descriptionId} hidden={!isOpen} className="mt-2 text-white/95 text-xs leading-relaxed">
        {item.description}
      </p>
      {/* No handler of its own: clicks and key presses bubble up to the card */}
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={descriptionId}
        aria-label={`Description of ${item.name}`}
        className="mt-2 flex w-full cursor-pointer justify-center text-white/80"
      >
        <ChevronDown
          aria-hidden
          className={`h-5 w-5 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>
    </Glass>
  );
}

export default function ExperiencePage() {
  const [gameAwards, setGameAwards] = useState<GameAward[]>([]);
  const [classwork, setClasswork] = useState<Classwork[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [awardsResponse, classworkResponse] = await Promise.all([
          fetch("/json/game_awards.json"),
          fetch("/json/classwork.json"),
        ]);

        const awardsData = await awardsResponse.json();
        const classworkData = await classworkResponse.json();

        setGameAwards(awardsData as GameAward[]);
        setClasswork(classworkData as Classwork[]);
      } catch (error) {
        console.error("Error loading data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const sortedClasswork = [...classwork].sort((a, b) => b.course - a.course);

  return (
    <div className="min-h-screen px-4 md:px-8 pt-44 md:pt-48 pb-8 md:pb-12">
      <div className="max-w-7xl mx-auto space-y-16">
        {/* Hero Section */}
        <section className="text-center">
          <h1 className="text-5xl md:text-6xl font-bold">
            <InvertedText>Experience</InvertedText>
          </h1>
        </section>

        {/* Windhover Labs Section */}
        <section>
          <h2 className="text-3xl md:text-4xl font-bold mb-8">
            <InvertedText>Windhover Labs - Summer 2026 Internship</InvertedText>
          </h2>
          
          <a href="https://windhoverlabs.com" target="_blank" rel="noopener noreferrer" className="block">
            <Glass className="p-6 md:p-8 hover:bg-white/15 transition-all duration-300">
              <div className="flex flex-col md:flex-row gap-6 md:gap-8 mb-6">
                <div className="w-32 h-32 md:w-40 md:h-40 shrink-0 flex items-center justify-center">
                  <img
                    src="/graphics/experience/windhover_logo.svg"
                    alt="Windhover Labs"
                    className="max-w-full max-h-full object-contain opacity-90"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      if (target.parentElement) {
                        target.parentElement.innerHTML = `<span class="text-white/95 text-2xl font-semibold">TAGD</span>`;
                      }
                    }}
                  />
                </div>
                <div className="flex-1">
                  <p className="text-white/95 text-base md:text-lg leading-relaxed">
                    I worked at Windhover Labs during Summer 2026 for a software engineering internship. My major projects included a safety-critical multiplicative extended kalman filter and a terrain visualization program called Visage. I also worked on tasks like fixing things in the cFE apps, investigating drone swarm AI behaviors, and computer vision for drones. I had lots of fun working for them and believe they have lots of promise for building a great company.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                <Image
                  src="/images/projects/mekf.jpg"
                  width={800}
                  height={600}
                  sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
                  alt="MEKF"
                  className="w-full h-48 object-cover rounded-lg"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                  }}
                />
                <Image
                  src="/images/work/windhover_desk.png"
                  width={800}
                  height={600}
                  sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
                  alt="Windhover Desk"
                  className="w-full h-48 object-cover rounded-lg"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                  }}
                />
                <Image
                  src="/images/projects/visage.jpg"
                  width={800}
                  height={600}
                  sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
                  alt="Visage"
                  className="w-full h-48 object-cover rounded-lg"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                  }}
                />
              </div>
            </Glass>
          </a>
        </section>

        {/* iSTAR Section */}
        <section>
          <h2 className="text-3xl md:text-4xl font-bold mb-8">
            <InvertedText>iSTAR - Research and Development</InvertedText>
          </h2>
          
          <a href="https://www.istar.dev" target="_blank" rel="noopener noreferrer" className="block">
            <Glass className="p-6 md:p-8 hover:bg-white/15 transition-all duration-300">
              <div className="flex flex-col md:flex-row gap-6 md:gap-8 mb-6">
                <div className="w-32 h-32 md:w-40 md:h-40 shrink-0 flex items-center justify-center">
                  <Image
                    src="/images/work/iSTAR_logo.png"
                    width={160}
                    height={160}
                    alt="iSTAR"
                    className="max-w-full max-h-full object-contain opacity-90"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      if (target.parentElement) {
                        target.parentElement.innerHTML = `<span class="text-white/95 text-2xl font-semibold">iSTAR</span>`;
                      }
                    }}
                  />
                </div>
                <div className="flex-1">
                  <p className="text-white/95 text-base md:text-lg leading-relaxed">
                    I started working with iSTAR, under Dr. Eman Hammad, during the spring 2024 semester doing a combination of IT and web development. I worked on the Cyber Expert Project Team where we designed a website to host virtual labs for students and monitor their engagement. I'm currently researching the viability of implementing trust based network architecture with DAG based blockchains in a project called Trust DAG.
                  </p>
                </div>
              </div>
              <div className="bg-white/10 rounded-lg p-5 md:p-6">
                <h4 className="text-white font-semibold mb-3 text-lg md:text-xl">Publications</h4>
                <p className="text-white/95 text-sm md:text-base mb-3">
                  <span className="font-medium">Second Author, TPEC (Texas Power and Energy Conference) 2026:</span> "Evaluating Interpretable Kolmogorov–Arnold Network Controllers for Smart Grid Resilience"
                </p>
                <p className="text-white/95 text-sm md:text-base">
                  <span className="font-medium">Second Author, SmartGridComm 2026:</span> "Causal-Structural Dynamic Graph Learning for Online Transient Stability Trajectory Prediction in Power Systems"
                </p>
              </div>
            </Glass>
          </a>
        </section>

        {/* TAGD Section */}
        <section>
          <h2 className="text-3xl md:text-4xl font-bold mb-8">
            <InvertedText>Texas Aggie Game Developers - President</InvertedText>
          </h2>
          
          <a href="https://tagd.club" target="_blank" rel="noopener noreferrer" className="block">
            <Glass className="p-6 md:p-8 hover:bg-white/15 transition-all duration-300">
              <div className="flex flex-col md:flex-row gap-6 md:gap-8 mb-6">
                <div className="w-32 h-32 md:w-40 md:h-40 shrink-0 flex items-center justify-center">
                  <Image
                    src="/images/school/tagd_logo.png"
                    width={160}
                    height={160}
                    alt="TAGD"
                    className="max-w-full max-h-full object-contain opacity-90"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      if (target.parentElement) {
                        target.parentElement.innerHTML = `<span class="text-white/95 text-2xl font-semibold">TAGD</span>`;
                      }
                    }}
                  />
                </div>
                <div className="flex-1">
                  <p className="text-white/95 text-base md:text-lg leading-relaxed">
                    I am the president of the Texas Aggie Game Developers club at Texas A&M University. We host game jams, workshops, and industry speaker nights for students interested in game development. I present during club meetings, help with outreach to get new members, and coordinate with other officers to plan events.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                <Image
                  src="/images/school/tagd_lots_of_members.jpg"
                  width={800}
                  height={600}
                  sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
                  alt="TAGD Members"
                  className="w-full h-48 object-cover rounded-lg"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                  }}
                />
                <Image
                  src="/images/school/tagd_presenting.jpg"
                  width={800}
                  height={600}
                  sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
                  alt="TAGD Presentation"
                  className="w-full h-48 object-cover rounded-lg"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                  }}
                />
                <Image
                  src="/images/school/tagd_tabling.jpg"
                  width={800}
                  height={600}
                  sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
                  alt="TAGD Tabling"
                  className="w-full h-48 object-cover rounded-lg"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                  }}
                />
              </div>
            </Glass>
          </a>
        </section>

        {/* Structurology Section */}
        <section>
          <h2 className="text-3xl md:text-4xl font-bold mb-8">
            <InvertedText>Structurology - Summer 2024 Internship</InvertedText>
          </h2>
          
          <a href="https://www.structurology.com" target="_blank" rel="noopener noreferrer" className="block">
            <Glass className="p-6 md:p-8 hover:bg-white/15 transition-all duration-300">
              <div className="flex flex-col md:flex-row gap-6 md:gap-8">
                <div className="w-32 h-32 md:w-40 md:h-40 shrink-0 flex items-center justify-center">
                  <Image
                    src="/images/work/structurology_logo.png"
                    width={160}
                    height={160}
                    alt="Structurology"
                    className="max-w-full max-h-full object-contain opacity-90"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      if (target.parentElement) {
                        target.parentElement.innerHTML = `<span class="text-white/95 text-2xl font-semibold">Structurology</span>`;
                      }
                    }}
                  />
                </div>
                <div className="flex-1">
                  <p className="text-white/95 text-base md:text-lg leading-relaxed">
                    I worked at Structurology during Summer 2024. I primarily made Microsoft Flows to automate processes for the engineers working at Structurology but I also worked on some tools to make accessing online data faster.
                  </p>
                </div>
              </div>
            </Glass>
          </a>
        </section>

        {/* Game Awards Section */}
        {gameAwards.length > 0 && (
          <section>
            <h2 className="text-3xl md:text-4xl font-bold mb-8">
              <InvertedText>Game Awards</InvertedText>
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              {gameAwards.map((award, index) => {
                const isLarge = index === 0 || index === 1;
                const spanClass = isLarge ? "md:col-span-2" : "";
                
                return (
                  <a
                    key={index}
                    href={`/projects/${award.href}`}
                    className={`group ${spanClass}`}
                  >
                    <Glass className="p-0 overflow-hidden hover:bg-white/15 transition-all duration-300 h-full flex flex-col">
                      <div className="aspect-video relative bg-white/5 overflow-hidden">
                        <Image
                          src={`/images/projects/${award.image}`}
                          alt={award.name}
                          fill
                          sizes={isLarge ? "(max-width: 768px) 100vw, 50vw" : "(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"}
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            if (target.parentElement) {
                              target.parentElement.innerHTML = `<div class="w-full h-full flex items-center justify-center text-white/95 text-xs">${award.name}</div>`;
                            }
                          }}
                        />
                        <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      </div>
                      <div className="p-4 md:p-5 flex-1 flex flex-col">
                        <h3 className="text-white font-semibold text-lg md:text-xl group-hover:text-white transition-colors">
                          {award.name}
                        </h3>
                      </div>
                    </Glass>
                  </a>
                );
              })}
            </div>
          </section>
        )}

        {/* Notable Classwork Section */}
        {sortedClasswork.length > 0 && (
          <section>
            <h2 className="text-3xl md:text-4xl font-bold mb-8">
              <InvertedText>Notable Classwork - 4.0 GPA</InvertedText>
            </h2>
            
            {/* A grid rather than columns, so opening a card doesn't move others between columns */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 items-start gap-4 md:gap-6">
              {sortedClasswork.map((item) => (
                <ClassworkCard key={`${item.subject}-${item.course}`} item={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}