"use client";

import { useEffect, useRef, useState } from "react";

// What a scene factory hands back to the canvas
export interface SceneHandle {
  render: (dt: number) => void;
  resize: () => void;
  dispose: () => void;
}

// Builds a scene on the canvas or returns null when aborted before the renderer exists
export type SceneFactory = (
  canvas: HTMLCanvasElement,
  signal: AbortSignal,
) => Promise<SceneHandle | null>;

interface ThreeCanvasProps {
  sceneFactory: SceneFactory;
  targetFPS?: number;
}

export default function ThreeCanvas({ sceneFactory, targetFPS = 20 }: ThreeCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    // Aborting lets a strict mode remount skip the first build instead of creating two renderers
    const abort = new AbortController();
    let handle: SceneHandle | null = null;
    let frameId = 0;
    let resizeTimer = 0;
    let visible = true;
    const frameInterval = 1000 / targetFPS;
    let lastFrame = performance.now();

    // requestAnimationFrame pauses in hidden tabs and the interval check caps the frame rate
    const loop = (now: number) => {
      frameId = requestAnimationFrame(loop);
      const elapsed = now - lastFrame;
      if (!handle || !visible || elapsed < frameInterval) return;
      lastFrame = now - (elapsed % frameInterval);
      handle.render(Math.min(elapsed / 1000, 0.1));
    };

    sceneFactory(canvas, abort.signal)
      .then((result) => {
        if (!result) return;
        if (abort.signal.aborted) {
          result.dispose();
          return;
        }
        handle = result;
        frameId = requestAnimationFrame(loop);
        setIsLoading(false);
      })
      .catch((error) => {
        console.error(error);
        setIsLoading(false);
      });

    const resizeObserver = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => handle?.resize(), 100);
    });
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    intersectionObserver.observe(canvas);

    return () => {
      abort.abort();
      cancelAnimationFrame(frameId);
      window.clearTimeout(resizeTimer);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      handle?.dispose();
      handle = null;
    };
  }, [sceneFactory, targetFPS]);

  return (
    <div ref={containerRef} className="relative h-full w-full">
      <canvas ref={canvasRef} className="block h-full w-full" />
      {/* Black cover that fades out once the first frame is drawn */}
      <div
        className={`pointer-events-none absolute inset-0 bg-black transition-opacity duration-1000 ease-out motion-reduce:transition-none ${
          isLoading ? "opacity-100" : "opacity-0"
        }`}
      />

    </div>
  );
}
