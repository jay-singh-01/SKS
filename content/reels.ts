// Drape reels. Put clips in content/videos/ (e.g. drape-8.mp4) and describe them here.
// Any clip named drape-*.mp4 that isn't listed still appears, with a generic title.
// weave: a collection slug; stores: store ids where this saree can be seen.
// credit: set for free-licence mood films (shown as the caption); leave it out for your own showroom clips.
export type Reel = { video: string; title: string; weave?: string; stores?: string[]; credit?: string };

const pexels = "Mood film · Pexels";
export const reels: Reel[] = [
  { video: "drape-4", title: "Bridal green, chosen at the counter", weave: "bridal", credit: pexels },
  { video: "drape-1", title: "Saffron silk with a woven border", credit: pexels },
  { video: "drape-3", title: "Teal silk on the temple steps", credit: pexels },
  { video: "drape-2", title: "Royal-blue silk with a zari border", credit: pexels },
  { video: "drape-7", title: "Wedding day, in full silk", weave: "bridal", credit: pexels },
  { video: "drape-5", title: "Black designer drape", weave: "fancy-designer", credit: pexels },
  { video: "drape-6", title: "Black and silver, styled", weave: "fancy-designer", credit: pexels },
];
