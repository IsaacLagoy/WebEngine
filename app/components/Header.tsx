"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import AuthButton from "./auth/AuthButton";

function HeaderLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  return (
    <Link
      href={href}
      className={`px-1 min-[375px]:px-1.5 sm:px-3 md:px-4 py-2 rounded-lg text-white decoration-2 underline-offset-8 min-[375px]:text-lg sm:text-xl md:text-2xl ${
        pathname === href
          ? "font-bold underline"
          : "font-semibold hover:underline"
      }`}
    >
      {children}
    </Link>
  );
}

export default function Header() {
  // The header's z-index isolates its children, so it has to do the blending itself instead of using InvertedText
  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-0 sm:px-4 py-4 mix-blend-difference">
        <nav
          className="
            flex items-center gap-0 min-[375px]:gap-0.5 sm:gap-3 md:gap-6
            justify-center
          "
        >
          <HeaderLink href="/">Home</HeaderLink>
          <HeaderLink href="/projects">Projects</HeaderLink>
          <HeaderLink href="/experience">Experience</HeaderLink>
          <HeaderLink href="/dnd">D&amp;D</HeaderLink>
          <AuthButton />
        </nav>
    </header>
  );
}