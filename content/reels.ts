// Drape reels from your own videos. Put clips in content/videos/ (e.g. drape-1.mp4) and describe them here.
// Any clip named drape-*.mp4 that isn't listed still appears, with a generic title.
// weave: a collection slug; stores: store ids where this saree can be seen.
export type Reel = { video: string; title: string; weave?: string; stores?: string[] };

export const reels: Reel[] = [
  // Example: { video: "drape-1", title: "Peacock-blue Kanchi pattu", weave: "kanchipuram-pattu", stores: ["nandyal"] },
];
