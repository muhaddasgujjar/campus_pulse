type BrandMarkProps = {
  size?: number;
  glow?: boolean;
  /** "round" for the chat avatar, "square" (rounded corners) for the site logo. */
  shape?: "round" | "square";
  className?: string;
};

/**
 * Brand mark: gold graduation cap on primary green (DESIGN.md 2.4, palette of 2026-12-01).
 * Decorative by default; pass a visible label next to it for screen readers.
 */
export function BrandMark({ size = 40, glow = false, shape = "round", className = "" }: BrandMarkProps) {
  const radius = shape === "round" ? "rounded-(--radius-pill)" : "rounded-[28%]";
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center ${radius} bg-mark-bg text-mark-fg ${glow ? "shadow-(--glow)" : ""} ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 24 24"
        width={size * 0.56}
        height={size * 0.56}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z" />
        <path d="M22 10v6" />
        <path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5" />
      </svg>
    </span>
  );
}
