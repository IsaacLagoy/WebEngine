import type { ReactNode } from "react";

interface InvertedTextProps {
  children: ReactNode;
  className?: string;
}

/**
 * Text that inverts whatever is painted behind it.
 * Inverting a mid grey gives the same mid grey, so a second copy brightens the result to keep it readable.
 * Set --invert-boost to a darker grey for a purer inversion, which suits very large type.
 * No ancestor can create a stacking context (z-index, opacity, transform, filter) or there is nothing to blend with.
 */
export default function InvertedText({ children, className = "" }: InvertedTextProps) {
  return (
    <span className={`relative block ${className}`}>
      <span className="relative z-10 block text-white mix-blend-difference">{children}</span>
      <span
        aria-hidden
        inert
        className="absolute inset-0 z-10 block text-(--invert-boost,#808080) mix-blend-color-dodge pointer-events-none select-none"
      >
        {children}
      </span>
    </span>
  );
}
