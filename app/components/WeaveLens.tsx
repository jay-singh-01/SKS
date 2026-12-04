// The Weave Lens: press and hold any product image. A gold-rimmed loupe appears above the thumb and
// magnifies the 1440w image 2.5×, following the finger, so people can inspect zari and borders.
// Shows a one-time hint on the first product image. Keyboard/mouse users can click the loupe button.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { imageMeta } from "~/lib/images";
import { dismissHint, useHints } from "~/lib/state";
import { haptic } from "~/lib/haptics";
import { t } from "~/lib/i18n";
import { IconLoupe } from "./Icons";

const ZOOM = 2.5;
const SIZE = 150;

export function WeaveLens({ id, children, hint = false, className = "" }: { id: string; children: ReactNode; hint?: boolean; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [lens, setLens] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const timer = useRef(0);
  const start = useRef<{ x: number; y: number } | null>(null);
  const hints = useHints();
  const showHint = hint && !hints.includes("lens");
  const meta = imageMeta(id);
  const big = meta ? `/img/${id}-${meta.widths.at(-1)}.webp` : "";

  useEffect(() => {
    const el = box.current;
    if (!el || !lens) return;
    // While the lens is open, stop the page from scrolling under the finger.
    const stop = (e: TouchEvent) => e.preventDefault();
    el.addEventListener("touchmove", stop, { passive: false });
    return () => el.removeEventListener("touchmove", stop);
  }, [lens]);

  if (!meta) return <>{children}</>;

  const place = (cx: number, cy: number) => {
    const r = box.current!.getBoundingClientRect();
    setLens({ x: Math.min(Math.max(cx - r.left, 0), r.width), y: Math.min(Math.max(cy - r.top, 0), r.height), w: r.width, h: r.height });
  };

  return (
    <div
      ref={box}
      className={`relative select-none [-webkit-touch-callout:none] ${className}`}
      onPointerDown={(e) => {
        start.current = { x: e.clientX, y: e.clientY };
        const { clientX, clientY } = e;
        timer.current = window.setTimeout(() => {
          place(clientX, clientY);
          haptic(10);
          dismissHint("lens");
        }, 320);
      }}
      onPointerMove={(e) => {
        if (lens) place(e.clientX, e.clientY);
        else if (start.current && Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) > 10) clearTimeout(timer.current);
      }}
      onPointerUp={() => (clearTimeout(timer.current), setLens(null))}
      onPointerCancel={() => (clearTimeout(timer.current), setLens(null))}
      onContextMenu={(e) => e.preventDefault()}
      onClickCapture={(e) => lens && e.preventDefault()}
    >
      {children}
      {showHint && (
        <span className="pointer-events-none absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-ink/75 px-3 py-1.5 text-[0.72rem] text-ivory backdrop-blur [animation:fade-up_600ms_1s_both]">
          <IconLoupe size={14} className="text-zari" /> {t.item.lensHint}
        </span>
      )}
      {lens && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute z-20 rounded-full border-[3px] border-zari shadow-[0_12px_40px_rgb(0_0_0/0.6),inset_0_0_0_1px_rgb(255_255_255/0.3)] [animation:lens-in_220ms_var(--ease-silk)_both]"
          style={{
            width: SIZE,
            height: SIZE,
            left: lens.x - SIZE / 2,
            top: lens.y - SIZE - 36,
            backgroundImage: `url(${big})`,
            backgroundColor: meta.color,
            backgroundRepeat: "no-repeat",
            backgroundSize: `${lens.w * ZOOM}px ${lens.h * ZOOM}px`,
            backgroundPosition: `${-(lens.x * ZOOM - SIZE / 2)}px ${-(lens.y * ZOOM - SIZE / 2)}px`,
          }}
        />
      )}
    </div>
  );
}
