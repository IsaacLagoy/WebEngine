import Image from "next/image";
import Link from "next/link";
import Glass from "./Glass";
import InvertedText from "./InvertedText";

// Most recent first
const recentProjects = [
  {
    title: "Lucid Ludus",
    description: "Escape the Nightmare",
    image: "/images/projects/lucid_ludus.jpg",
    href: "/projects/lucid-ludus",
  },
  {
    title: "Capstone - Sojourn",
    description: "Sponsored by Lockheed Martin.",
    image: "/images/projects/capstone-sojourn.png",
    href: "/projects/sojourn",
  },
  {
    title: "MEKF",
    description: "A multiplicative extended Kalman filter for Windhover Labs, running in Gazebo SITL.",
    image: "/images/projects/mekf.jpg",
    href: "/projects/mekf",
  },
];

export default function RecentProjects() {
  return (
    <div className="min-w-0 space-y-6 text-white">
      <h2 className="text-2xl lg:text-4xl font-bold">
        <InvertedText>Recent Projects</InvertedText>
      </h2>
      <div className="space-y-8">
        {recentProjects.map(({ title, description, image, href }) => (
          <Link key={href} href={href} className="group block">
            <Glass className="p-5 transition-colors hover:bg-white/10">
              <div className="relative aspect-video overflow-hidden">
                <Image
                  src={image}
                  alt=""
                  fill
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </div>
              <h3 className="mt-4 text-2xl font-semibold">{title}</h3>
              <p className="mt-1 text-white/90">{description}</p>
            </Glass>
          </Link>
        ))}
      </div>
    </div>
  );
}
