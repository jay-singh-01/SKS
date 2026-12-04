// Original supergraphics drawn in SVG: temple-border bands, kolam dot-grids, paisley, outline numerals.

/** A gopuram / rettai pettu temple-border band. Its two halves weave in from opposite edges as it enters. */
export function TempleBorder({ className = "", tone = "zari" }: { className?: string; tone?: "zari" | "maroon" }) {
  const c = tone === "zari" ? "#C9A44C" : "#5A0F1E";
  const teeth = Array.from({ length: 24 }, (_, i) => `M${i * 20} 28l10-16 10 16z`).join("");
  const dots = Array.from({ length: 48 }, (_, i) => `M${i * 10 + 5} 38m-1.6 0a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0`).join("");
  return (
    <div className={`overflow-hidden ${className}`} aria-hidden="true">
      <svg viewBox="0 0 480 48" preserveAspectRatio="none" className="weave-in-left block h-6 w-full">
        <path d="M0 4h480M0 9h480" stroke={c} strokeWidth="1.5" />
        <path d={teeth} fill={c} />
        <path d={teeth} fill="none" stroke={c} strokeWidth=".8" transform="translate(10 0)" opacity=".5" />
      </svg>
      <svg viewBox="0 0 480 48" preserveAspectRatio="none" className="weave-in-right -mt-1 block h-5 w-full">
        <path d={dots} fill={c} />
        <path d="M0 44h480" stroke={c} strokeWidth="1.5" />
      </svg>
    </div>
  );
}

/** A kolam: dots on a grid with a single looping line drawn around them. `draw` animates the line. */
export function Kolam({ className = "", size = 5, draw = false }: { className?: string; size?: number; draw?: boolean }) {
  const step = 20;
  const n = size;
  const dots: [number, number][] = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (Math.abs(x - (n - 1) / 2) + Math.abs(y - (n - 1) / 2) <= (n - 1) / 2) dots.push([x, y]);
  // Loops around each dot, joined into one continuous path (a sikku-style approximation).
  const loops = dots
    .map(([x, y]) => {
      const cx = x * step + 10, cy = y * step + 10, r = 7;
      return `M${cx - r} ${cy} C${cx - r} ${cy - r * 1.4} ${cx + r} ${cy - r * 1.4} ${cx + r} ${cy} S${cx - r} ${cy + r * 1.4} ${cx - r} ${cy}`;
    })
    .join(" ");
  const w = n * step;
  return (
    <svg viewBox={`0 0 ${w} ${w}`} className={className} aria-hidden="true">
      {dots.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x * step + 10} cy={y * step + 10} r="1.6" fill="currentColor" />
      ))}
      <path
        d={loops}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="1"
        style={draw ? { strokeDashoffset: 1, animation: "kolam-draw 2.6s var(--ease-thread) forwards" } : undefined}
      />
      <path d={`M${w / 2} 2 L${w - 2} ${w / 2} L${w / 2} ${w - 2} L2 ${w / 2}Z`} fill="none" stroke="currentColor" strokeWidth=".6" opacity=".5" />
    </svg>
  );
}

/** Mango / paisley (mankolam) motif. */
export function Paisley({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 80" className={className} aria-hidden="true">
      <path d="M30 6c16 0 24 14 22 30-2 18-18 26-22 40-6-6-22-14-22-34C8 22 16 6 30 6z" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M30 18c9 0 13 8 12 17-1 10-10 15-12 22-4-4-12-8-12-19 0-11 5-20 12-20z" fill="none" stroke="currentColor" strokeWidth="1" opacity=".7" />
      <circle cx="30" cy="34" r="3" fill="currentColor" />
    </svg>
  );
}

/** Oversized outline numeral that fills with silk colour on scroll. */
export function Numeral({ children, className = "" }: { children: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`numeral-fill display block select-none bg-clip-text font-black leading-none text-transparent ${className}`}
      style={{
        WebkitTextStroke: "1.5px #C9A44C",
        backgroundImage: "linear-gradient(0deg, #C9A44C 0 50%, transparent 50% 100%)",
        backgroundSize: "100% 200%",
        backgroundPosition: "0 100%",
      }}
    >
      {children}
    </span>
  );
}
