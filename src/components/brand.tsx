import Link from "next/link";
import Image from "next/image";

export function Brand({
  light = false,
  compact = false,
  tagline = "Grow with certainty",
  ariaLabel = "DigiFarm home",
}: {
  light?: boolean;
  compact?: boolean;
  tagline?: string;
  ariaLabel?: string;
} = {}) {
  return (
    <Link href="/" className="inline-flex items-center gap-3 text-left no-underline" aria-label={ariaLabel}>
      <span
        className={`relative block overflow-hidden rounded-xl ${
          light ? "bg-white/95 px-2.5 py-1 shadow-sm" : ""
        }`}
        style={{ width: compact ? 120 : 156, height: compact ? 40 : 52 }}
      >
        <Image
          src="/logo.png"
          alt=""
          fill
          priority
          sizes={compact ? "120px" : "156px"}
          className={`object-contain object-center ${light ? "" : "mix-blend-multiply"}`}
        />
      </span>
      <span className="sr-only">{tagline}</span>
    </Link>
  );
}
