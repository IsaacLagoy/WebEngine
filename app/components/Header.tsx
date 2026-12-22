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
      className={`px-1 min-[375px]:px-1.5 sm:px-3 md:px-4 py-2 rounded-lg transition-all min-[375px]:text-lg sm:text-xl md:text-2xl ${
        pathname === href
          ? "text-white font-bold"
          : "text-white/70 font-semibold hover:text-white"
      }`}
    >
      {children}
    </Link>
  );
}

export default function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-0 sm:px-4 py-4">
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