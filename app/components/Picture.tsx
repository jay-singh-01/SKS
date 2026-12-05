// The only way images are rendered. Always sets width/height (no layout shift), shows the dominant
// colour while loading, then fades the image in. Missing images become a woven silk swatch.
import { useState, type CSSProperties } from "react";
import { imageMeta } from "~/lib/images";
import { SilkSwatch } from "./SilkSwatch";

type Props = {
  id?: string;
  alt?: string;
  sizes?: string;
  className?: string;
  imgClassName?: string;
  style?: CSSProperties;
  priority?: boolean;
  fallbackColours?: [string, string, string];
  fit?: "cover" | "contain";
  position?: string;
};

export function Picture({ id, alt, sizes = "100vw", className = "", imgClassName = "", style, priority, fallbackColours, fit = "cover", position = "50% 30%" }: Props) {
  const meta = id ? imageMeta(id) : undefined;
  const [loaded, setLoaded] = useState(false);
  if (!meta) {
    return (
      <div className={`${/(absolute|fixed)/.test(className) ? "" : "relative "}overflow-hidden ${className}`} style={style}>
        <SilkSwatch colours={fallbackColours ?? ["#5A0F1E", "#0F5E7A", "#C9A44C"]} label={import.meta.env.DEV ? id : undefined} />
      </div>
    );
  }
  const set = (ext: string) => meta.widths.map((w) => `/img/${id}-${w}.${ext} ${w}w`).join(", ");
  const mid = meta.widths.find((w) => w >= 768) ?? meta.widths.at(-1);
  return (
    <div
      className={`overflow-hidden ${className}`}
      style={{ backgroundColor: meta.color, ...style }}
    >
      <picture className="contents">
        <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
        <source type="image/webp" srcSet={set("webp")} sizes={sizes} />
        <img
          src={`/img/${id}-${mid}.jpg`}
          srcSet={set("jpg")}
          sizes={sizes}
          width={meta.w}
          height={meta.h}
          alt={alt ?? meta.alt}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding={priority ? "sync" : "async"}
          onLoad={() => setLoaded(true)}
          ref={(el) => {
            if (el?.complete) setLoaded(true);
          }}
          className={`h-full w-full ${fit === "cover" ? "object-cover" : "object-contain"} ${priority ? "" : "transition-opacity duration-300 ease-[var(--ease-silk)]"} ${!priority && !loaded ? "opacity-0" : "opacity-100"} ${imgClassName}`}
          style={{ objectPosition: position }}
          draggable={false}
        />
      </picture>
    </div>
  );
}
