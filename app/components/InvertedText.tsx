import type { ReactNode } from "react";

interface InvertedTextProps {
  children: ReactNode;
}

/**
 * Text that inverts whatever is painted behind it.
 * No ancestor can create a stacking context (z-index, opacity, transform, filter) or there is nothing to blend with.
 */
export default function InvertedText({ children }: InvertedTextProps) {
  return <span className="relative z-10 block text-white mix-blend-difference">{children}</span>;
}
