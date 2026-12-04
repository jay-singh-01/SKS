// Motion tokens. Every animation in the code uses one of these (see docs/MOTION_BIBLE.md).
export const ease = {
  silk: [0.22, 1, 0.36, 1] as const, // reveals
  drape: [0.65, 0, 0.35, 1] as const, // scene changes
  thread: [0.33, 0, 0.15, 1] as const, // line drawing
};
export const gsapEase = {
  silk: "silk",
  drape: "drape",
  thread: "thread",
};
export const spring = {
  tap: { type: "spring", stiffness: 260, damping: 26 } as const,
  sheet: { type: "spring", stiffness: 140, damping: 22 } as const,
  card: { type: "spring", stiffness: 320, damping: 30 } as const,
};
export const dur = { micro: 0.15, ui: 0.26, reveal: 0.7, page: 0.52 };
export const stagger = 0.055;
export const scrub = 0.8;
