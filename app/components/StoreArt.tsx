// A store's picture: its own photo when content/photos/store-<id>.jpg exists, otherwise a signage-style
// card (ink, zari border, the town in its own script). Never a stock photo pretending to be the shopfront.
import type { Store } from "@content/stores";
import { imageMeta } from "~/lib/images";
import { Picture } from "./Picture";
import { Supergraphic } from "./Supergraphic";
import { Monogram } from "./Monogram";

// Each store gets its own silk colour, so the five read as distinct places.
const TONE: Record<string, string> = { raichur: "#5A0F1E", adoni: "#0F4A60", kurnool: "#2F6B33", nandyal: "#8E1026", anantapur: "#3E1F5C" };

export function StoreArt({ store, className = "", priority }: { store: Store; className?: string; priority?: boolean }) {
  const photo = `store-${store.id}`;
  if (imageMeta(photo)) return <Picture id={photo} className={className} sizes="(min-width: 768px) 50vw, 100vw" priority={priority} />;
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ backgroundColor: TONE[store.id] ?? "#5A0F1E" }} aria-hidden="true">
      <div className="checks absolute inset-0 opacity-60" />
      <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_80%_0%,rgb(201_164_76/0.35),transparent_60%)]" />
      <div className="absolute inset-3 rounded-xl border border-zari/60" />
      <div className="absolute inset-[18px] rounded-lg border border-zari/30" />
      <Supergraphic word={store.scriptName} className="absolute -bottom-[12%] left-1/2 h-[78%] -translate-x-1/2 text-zari/25" />
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <Monogram className="mx-auto h-10 w-10 text-zari" title="" />
          <p className="display mt-2 text-[clamp(1.4rem,6vw,2.2rem)] text-ivory">{store.signageName}</p>
          <p className="kicker mt-1">{store.town}</p>
        </div>
      </div>
      <div className="sheen absolute inset-0" />
    </div>
  );
}
