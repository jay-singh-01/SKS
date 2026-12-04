// The five showrooms. Hours and coordinates come from each store's Google listing (December 2026).
// Leave a field as "" to hide it on the site. Never put a number here that isn't the store's own.

export type DayHours = [open: string, close: string] | null; // "09:30", "21:00"; null = closed
export type Store = {
  id: string;
  town: string;
  state: "Karnataka" | "Andhra Pradesh";
  signageName: string;
  address: string;
  phone: string; // E.164, e.g. "+919440251581"
  whatsapp: string; // E.164; "" until confirmed
  // Mon..Sun. null hours = unknown (the hours table is hidden)
  hours: DayHours[] | null;
  lat: number;
  lng: number;
  placeId: string;
  greeting: { script: "te" | "kn"; text: string; meaning: string };
  scriptName: "raichur" | "adoni" | "kurnool" | "nandyal" | "anantapur"; // key in supergraphics
  landmark: string;
  parking: string;
  carries: string[]; // collection slugs, taken from listings and reviews (Brief2.md); [] = "Ask at your nearest Shobha store"
  festivalNote: string;
};

const daily = (o: string, c: string): DayHours[] => Array.from({ length: 7 }, () => [o, c] as DayHours);

export const stores: Store[] = [
  {
    id: "raichur",
    town: "Raichur",
    state: "Karnataka",
    signageName: "Shobha Kanchi Sarees",
    address: "MPL No. 12-10-97, Santoshi Hub, Siya Talab Road, Gandhi Chowk, Raichur 584101",
    phone: "", // TODO: not listed publicly
    whatsapp: "", // TODO
    hours: null, // TODO: not listed on Google
    lat: 16.2081958,
    lng: 77.352582,
    placeId: "ChIJnTCGeQnXyTsRY7tlDVebevc",
    greeting: { script: "kn", text: "ಸ್ವಾಗತ", meaning: "Welcome" },
    scriptName: "raichur",
    landmark: "Santoshi Hub on Siya Talab Road, at Gandhi Chowk",
    parking: "Gandhi Chowk is busy in the evenings; an auto or two-wheeler is easiest.",
    carries: ["dress-materials", "readymades"], // from reviews; add the sarees it carries
    festivalNote: "",
  },
  {
    id: "adoni",
    town: "Adoni",
    state: "Andhra Pradesh",
    signageName: "Shobha Kanchi Sarees",
    address: "D.No. 18-651 & 652, Municipal Main Road, near New Mummy Daddy readymade showroom, Havanapet, Shakthi Gudi, Adoni 518301",
    phone: "+919346007011", // from the "SHOBHA kanchi sarees" Google listing at Havanapet
    whatsapp: "", // TODO
    hours: [...daily("09:30", "21:30").slice(0, 6), ["09:30", "19:00"]],
    lat: 15.6221603,
    lng: 77.272963,
    placeId: "ChIJu6qK7IZNtjsR7Znd8dQuAp4",
    greeting: { script: "te", text: "స్వాగతం", meaning: "Welcome" },
    scriptName: "adoni",
    landmark: "Municipal Main Road, Havanapet, near Shakthi Gudi",
    parking: "Main-road shop; two-wheelers can park in front.",
    carries: ["kanchipuram-pattu", "dharmavaram", "banarasi", "gadwal", "jaipuri-prints"],
    festivalNote: "Closes early (7 PM) on Sundays.",
  },
  {
    id: "kurnool",
    town: "Kurnool",
    state: "Andhra Pradesh",
    signageName: "Shobha Sarees",
    address: "Abdullah Khan Estate Lane, Gandhi Nagar, Kurnool 518001",
    phone: "", // TODO: not listed publicly
    whatsapp: "", // TODO
    hours: daily("09:30", "21:00"),
    lat: 15.8296514,
    lng: 78.039719,
    placeId: "ChIJD08BYV7ntTsR3GoH9YiX1Bk",
    greeting: { script: "te", text: "స్వాగతం", meaning: "Welcome" },
    scriptName: "kurnool",
    landmark: "Gandhi Nagar – Vinayak Ghat shopping area, lane opposite the Zilla Parishad office",
    parking: "Park on the main road and walk into Abdullah Khan Estate Lane.",
    carries: ["kanchipuram-pattu", "fancy-designer", "chanderi", "paithani", "bridal"],
    festivalNote: "",
  },
  {
    id: "nandyal",
    town: "Nandyal",
    state: "Andhra Pradesh",
    signageName: "Shobha Sarees",
    address: "3/202, Byrmal Street, Telugu Peta, Nandyal 518501",
    phone: "+919440251581",
    whatsapp: "+919440251581", // listed as "available on WhatsApp"; confirm with the store
    hours: daily("09:15", "21:15"),
    lat: 15.4888737,
    lng: 78.4862845,
    placeId: "ChIJFyci-FCttTsRl51qI9nnLBc",
    greeting: { script: "te", text: "స్వాగతం", meaning: "Welcome" },
    scriptName: "nandyal",
    landmark: "Byrmal Street, the town's silk-saree street",
    parking: "Byrmal Street is narrow and can't take a car. Come by two-wheeler or walk in from the main road.",
    carries: ["kanchipuram-pattu", "bridal", "fancy-designer"],
    festivalNote: "",
  },
  {
    id: "anantapur",
    town: "Anantapur",
    state: "Andhra Pradesh",
    signageName: "K. Shobha Sarees",
    address: "D.No. 14/1, Shop Nos. 21–24, Ground Floor, Raghuveera Towers, Subhash Road, Kamalanagar, Anantapur 515001",
    phone: "+918554276374",
    whatsapp: "", // TODO: the listed number is a landline
    hours: daily("09:00", "21:00"),
    lat: 14.679418,
    lng: 77.5998952,
    placeId: "ChIJ1dtedJVLsTsRNmZexi_DIvg",
    greeting: { script: "te", text: "స్వాగతం", meaning: "Welcome" },
    scriptName: "anantapur",
    landmark: "Ground floor of Raghuveera Towers, Subhash Road",
    parking: "Raghuveera Towers is on Subhash Road; two-wheeler parking in front of the complex.",
    carries: ["kanchipuram-pattu", "pochampally-ikat", "cotton", "fancy-designer", "lehengas", "dress-materials", "kids-wear", "banarasi"],
    festivalNote: "",
  },
];

export const storeById = (id: string) => stores.find((s) => s.id === id);
