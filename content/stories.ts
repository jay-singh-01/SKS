// The "New at the store" stories rail. Add one entry per story; stories older than 30 days drop off.
// image: a catalogue item id or an image key; video: a file in content/videos/ (optional).
export type Story = { store: string; date: string; image: string; video?: string; caption: string };

export const stories: Story[] = [
  // Example: { store: "nandyal", date: "2026-12-04", image: "nandyal-new-arrivals", caption: "Fresh Kanchi pattu for the wedding season" },
];
