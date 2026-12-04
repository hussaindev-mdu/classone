import Image from "next/image";
import { withBase } from "@/lib/base-path";

/**
 * Full ClassOne lockup. /public/logo.webp is a 431x126 export of logo.png (827x242,
 * same aspect ratio): 3x the largest display size, ~23 KB instead of ~126 KB.
 * logo.png is kept for structured data and other uses.
 */
export function Logo({ height = 36, priority = false, className = "" }: { height?: number; priority?: boolean; className?: string }) {
  const width = Math.round((height * 827) / 242);
  return (
    <Image
      src={withBase("/logo.webp")}
      alt="ClassOne Consulting"
      width={width}
      height={height}
      priority={priority}
      sizes={`${width}px`}
      className={className}
    />
  );
}
