// Generated placeholder: a woven silk swatch in a weave's colours, with a zari border.
// Fills any image slot until a real photo or catalogue image arrives.
import { useId } from "react";

export function SilkSwatch({ colours, label }: { colours: [string, string, string]; label?: string }) {
  const [body, border, zari] = colours;
  const id = useId().replace(/:/g, "");
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <pattern id={`w${id}`} width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" fill={body} />
          <path d="M0 1.5h6M0 4.5h6" stroke="#000" strokeOpacity=".12" strokeWidth="1" />
          <path d="M1.5 0v6M4.5 0v6" stroke="#fff" strokeOpacity=".06" strokeWidth="1" />
        </pattern>
        <linearGradient id={`s${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset=".35" stopColor="#fff" stopOpacity="0" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".22" />
          <stop offset=".65" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <pattern id={`m${id}`} width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M20 8c6 0 9 5 7 10s-9 7-9 13c-4-3-6-8-4-14s2-9 6-9z" fill={zari} fillOpacity=".28" />
        </pattern>
      </defs>
      <rect width="300" height="400" fill={`url(#w${id})`} />
      <rect width="300" height="400" fill={`url(#m${id})`} />
      <rect x="0" y="300" width="300" height="100" fill={border} />
      <path d="M0 300h300M0 308h300M0 392h300" stroke={zari} strokeWidth="3" />
      <path d={Array.from({ length: 16 }, (_, i) => `M${i * 20} 322l10-12 10 12z`).join("")} fill={zari} fillOpacity=".85" />
      <path d={Array.from({ length: 30 }, (_, i) => `M${i * 10 + 5} 350m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0`).join("")} fill={zari} fillOpacity=".6" />
      <rect width="300" height="400" fill={`url(#s${id})`} />
      {label && (
        <text x="10" y="22" fontSize="11" fill="#fff" fillOpacity=".55" fontFamily="monospace">
          {label}
        </text>
      )}
    </svg>
  );
}
