"use client";

import { ReactNode } from "react";
import { preload } from "react-dom";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import IdleWrapper from "./IdleWrapper";
import Header from "./Header";
import { LUDDY_SPRITE_URLS, MODEL_URLS, MOUNTAIN_TEXTURE_URL } from "@/lib/three-scene/sceneAssets";

const CottageScene = dynamic(() => import("./CottageScene"), { ssr: false });

const DISABLE_BACKGROUND_AND_IDLE: string[] = [
  "/games/matrix-stack",
];

// Pages whose text blends with the scene behind them through InvertedText
const INVERTED_TEXT_PAGES = ["/", "/projects", "/experience", "/dnd"];

export default function RootShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  const disableExtras = DISABLE_BACKGROUND_AND_IDLE.some((p) =>
    pathname.startsWith(p),
  );

  if (disableExtras) {
    return <div className="relative z-10">{children}</div>;
  }

  // Starts the scene downloads with the page instead of after three loads and the scene mounts
  // Cross origin modes match the anonymous requests three's loaders make so the browser reuses these responses
  for (const url of MODEL_URLS) preload(url, { as: "fetch", crossOrigin: "anonymous" });
  preload(MOUNTAIN_TEXTURE_URL, { as: "image", crossOrigin: "anonymous" });
  for (const url of LUDDY_SPRITE_URLS) preload(url, { as: "image", crossOrigin: "anonymous" });

  return (
    <>
      <div className="fixed inset-0 z-0 w-screen h-screen bg-black">
        <CottageScene />
      </div>
      <IdleWrapper idleTimeoutSeconds={300}>
        <Header />
        {/* A z-index here would isolate these pages and stop their inverted text from blending with the scene */}
        <div className={INVERTED_TEXT_PAGES.includes(pathname) ? "relative" : "relative z-10"}>{children}</div>
      </IdleWrapper>
    </>
  );
}

