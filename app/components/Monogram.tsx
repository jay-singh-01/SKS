// The Shobha monogram: one continuous thread that forms an "S" inside a temple-arch silhouette.
// The same path is used by the splash (inline markup in root.tsx), the favicon and the PWA icons.
export const ARCH_PATH = "M14 92V44C14 22 30 8 50 8s36 14 36 36v48";
export const S_PATH = "M64 34c-2-7-8-11-15-11-9 0-15 5-15 12 0 16 31 10 31 28 0 8-7 14-16 14-8 0-14-4-17-11";

export function Monogram({ className = "", title = "Shobha Sarees" }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}>
      <path d={ARCH_PATH} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <path d="M22 92V46C22 27 35 16 50 16s28 11 28 30v46" fill="none" stroke="currentColor" strokeWidth="1.2" opacity=".6" />
      <path d={S_PATH} fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="50" cy="4" r="2.4" fill="currentColor" />
    </svg>
  );
}
