// Builds the stories rail: real stories from content/stories.ts (last 30 days), and until those exist,
// frames made from catalogue items, captioned honestly as brand collections to ask the store about.
import { stories as authored } from "@content/stories";
import { stores } from "@content/stores";
import { lifestyle, displayName, imageMeta, itemsForWeave, sareeOfTheDay, weaveName, type CatalogueItem } from "./images";
import { supplierById } from "@content/suppliers";
import { reels } from "@content/reels";
import videos from "~/generated/videos.json";

export type Frame = { image: string; caption: string; itemId?: string; storeId?: string; video?: string; credit?: string };
export type Ring = { id: string; label: string; cover: string; frames: Frame[]; storeId?: string; video?: string };

const frameFor = (item: CatalogueItem, storeId?: string, town?: string): Frame => ({
  image: item.id,
  itemId: item.id,
  storeId,
  caption: `${displayName(item)} · ${supplierById(item.supplier)?.name ?? ""} collection${town ? `. Ask us in ${town}` : ""}`,
});

export function buildRings(today = new Date()): Ring[] {
  const cutoff = new Date(today.getTime() - 30 * 864e5).toISOString().slice(0, 10);
  const rings: Ring[] = [];
  const pool = lifestyle();
  let k = 0;
  const take = (n: number, prefer: string[]) => {
    const pick: CatalogueItem[] = [];
    for (const w of prefer) for (const i of itemsForWeave(w)) if (pick.length < n && !pick.includes(i) && i.supplier !== "ksic") pick.push(i);
    while (pick.length < n && pool.length) pick.push(pool[k++ % pool.length]);
    return pick;
  };

  for (const s of stores) {
    const real = authored.filter((a) => a.store === s.id && a.date >= cutoff && imageMeta(a.image));
    const frames: Frame[] = real.length
      ? real.map((a) => ({ image: a.image, caption: a.caption, storeId: s.id, video: a.video }))
      : take(3, s.carries).map((i) => frameFor(i, s.id, s.town));
    if (frames.length) rings.push({ id: `store-${s.id}`, label: s.town, cover: frames[0].image, frames, storeId: s.id });
  }
  const bridal = ["bride-red-1", "bride-green", "bride-veil", "wedding-down"].filter((k) => imageMeta(k));
  if (bridal.length) rings.splice(1, 0, { id: "bridal", label: "Bridal", cover: bridal[0], frames: bridal.map((b) => ({ image: b, caption: "The wedding trunk is open. Plan a bridal visit." })) });
  // Drapes in motion: the first few reels as a video story.
  const clips = reels.filter((r) => r.video in videos).slice(0, 4);
  if (clips.length) rings.splice(2, 0, { id: "drapes", label: "In motion", cover: "", video: clips[0].video, frames: clips.map((c) => ({ image: "", video: c.video, caption: c.title, credit: c.credit })) });
  const sotd = sareeOfTheDay(today);
  if (sotd) rings.unshift({ id: `sotd-${sotd.id}`, label: "Today's pick", cover: sotd.id, frames: [{ ...frameFor(sotd), caption: `Saree of the day: ${displayName(sotd)} · ${weaveName(sotd.weave)}` }] });
  return rings;
}
