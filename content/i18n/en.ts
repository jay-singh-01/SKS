// Every UI string lives here so full Telugu (te.ts) and Kannada (kn.ts) versions can be added later.
// The language switcher appears only once a translation file is marked reviewed: true.
export const en = {
  reviewed: true,
  nav: { home: "Home", stores: "Stores", collections: "Collections", bridal: "Bridal", discover: "Swipe", visit: "Visit", trunk: "My trunk", care: "Care", about: "Our story" },
  bar: { nearest: "Nearest", call: "Call", whatsapp: "WhatsApp", directions: "Directions", trunk: "Trunk" },
  hero: { kicker: "Silk · Pattu · Bridal", cta: "Find your nearest Shobha", secondary: "See the collection" },
  store: {
    directions: "Directions", call: "Call", whatsapp: "WhatsApp", view: "View store", nearest: "Nearest to me",
    locating: "Finding you…", locationDenied: "Location is off. Pick your town instead.", km: "km away",
    askNearest: "Ask at your nearest Shobha store", hours: "Hours", unknownHours: "Hours coming soon. Call or visit to check.",
  },
  item: {
    ask: "Ask on WhatsApp", heart: "Save to my trunk", unheart: "Remove from my trunk",
    order: "Available to order at any Shobha store", availableAt: "Available at",
    colours: "colours may vary, see it in store", lensHint: "Hold to see the zari up close",
  },
  trunk: { title: "My trunk", empty: "Your trunk is empty. Tap the heart on any saree to save it here.", share: "Share my trunk", counter: "Show at the counter", saved: "saved" },
  quiz: { title: "Find your saree", q1: "What's the occasion?", q2: "Pick a colour you love", q3: "Your budget", result: "Sarees made for you", again: "Start again", share: "Share with family on WhatsApp" },
  footer: { brands: "Brands we carry", visit: "Come feel the silk." },
  wa: {
    item: (name: string, weave: string, id: string) => `Namaste! I saw ${name} (${weave}, ref ${id}) on your website and would like to know more.`,
    similar: (look: string) => `Namaste! I loved the "${look}" look on your website. Do you have sarees like this? When can I come and see them?`,
    general: (town: string) => `Namaste! I found Shobha Sarees, ${town} on your website and would like to know more.`,
    bridal: (date: string, town: string) => `Namaste! We're shopping for a wedding${date ? ` on ${date}` : ""}. Which day is best to visit Shobha Sarees, ${town}?`,
    trunk: (url: string) => `Look at the sarees I saved at Shobha Sarees: ${url}`,
    quiz: (names: string, url: string) => `I found my saree match at Shobha Sarees: ${names}. ${url}`,
  },
};
export type Strings = typeof en;
