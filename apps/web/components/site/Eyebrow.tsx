/** Small uppercase mono label above a heading, with a gold diamond (DESIGN.md 2.3). */
export function Eyebrow({
  children,
  tone = "light",
  className = "",
}: {
  children: React.ReactNode;
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <p
      className={`m-0 inline-flex items-center gap-2.5 font-mono text-[11px] tracking-[0.22em] uppercase ${tone === "dark" ? "text-gold" : "text-label"} ${className}`}
    >
      <span aria-hidden="true" className="size-1.5 rotate-45 bg-gold" />
      {children}
    </p>
  );
}

/** Serif section heading (Instrument Serif, tight tracking). */
export function SectionTitle({
  children,
  id,
  className = "",
  as: Tag = "h2",
}: {
  children: React.ReactNode;
  id?: string;
  className?: string;
  as?: "h1" | "h2";
}) {
  return (
    <Tag
      id={id}
      className={`m-0 font-serif text-[clamp(36px,4.6vw,58px)] leading-[1.02] font-normal tracking-[-0.04em] ${className}`}
    >
      {children}
    </Tag>
  );
}
