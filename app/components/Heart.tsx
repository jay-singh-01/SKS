// Heart: saves an item to "My trunk" with a gold burst.
import { useState } from "react";
import { toggleTrunk, useTrunk } from "~/lib/state";
import { haptic } from "~/lib/haptics";
import { t } from "~/lib/i18n";
import { IconHeart } from "./Icons";

export function Heart({ id, className = "", size = 22 }: { id: string; className?: string; size?: number }) {
  const saved = useTrunk().includes(id);
  const [burst, setBurst] = useState(0);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? t.item.unheart : t.item.heart}
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
        if (toggleTrunk(id)) {
          setBurst((b) => b + 1);
          haptic(12);
        }
      }}
      className={`relative grid h-11 w-11 place-items-center rounded-full bg-ink/55 text-ivory backdrop-blur-md transition-transform duration-150 active:scale-90 ${className}`}
    >
      <span className={`transition-transform duration-300 ease-[var(--ease-silk)] ${saved ? "scale-110 text-[#ff4d6d]" : ""}`}>
        <IconHeart size={size} filled={saved} />
      </span>
      {burst > 0 && <HeartBurst key={burst} />}
    </button>
  );
}

export function HeartBurst() {
  return (
    <span className="pointer-events-none absolute inset-0" aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => (
        <span
          key={i}
          className="absolute left-1/2 top-1/2 h-1.5 w-1.5 rounded-full bg-zari"
          style={{ ["--a" as string]: `${i * 45}deg`, animation: "burst 600ms var(--ease-silk) forwards" }}
        />
      ))}
    </span>
  );
}
