// Festival themes switch automatically by date. Dates for 2027 are approximate: check them against
// the panchangam and set confirmed: true. A countdown is shown only for confirmed dates.
export type Festival = {
  id: string;
  name: string;
  script?: string;
  from: string; // theme starts (YYYY-MM-DD)
  to: string; // theme ends
  day?: string; // the festival day, for the countdown
  confirmed: boolean;
  accent: string;
  line: string;
  featured: string; // collection slug
  motif: "kite" | "mango-leaves" | "lamp" | "kalasam" | "garland";
};

export const festivals: Festival[] = [
  { id: "wedding-2026", name: "Wedding season", script: "పెళ్ళిళ్ళ సీజన్", from: "2026-11-15", to: "2026-12-31", confirmed: true, accent: "#B3122E", line: "The muhurtham silks have arrived.", featured: "bridal", motif: "garland" },
  { id: "sankranti-2027", name: "Sankranti", script: "సంక్రాంతి", from: "2027-01-01", to: "2027-01-16", day: "2027-01-14", confirmed: false, accent: "#E8A317", line: "New silks for a new harvest.", featured: "kanchipuram-pattu", motif: "kite" },
  { id: "wedding-2027-spring", name: "Wedding season", from: "2027-01-17", to: "2027-03-20", confirmed: true, accent: "#B3122E", line: "Bridal trunks, packed and ready.", featured: "bridal", motif: "garland" },
  { id: "ugadi-2027", name: "Ugadi", script: "ఉగాది", from: "2027-03-21", to: "2027-04-08", day: "2027-04-07", confirmed: false, accent: "#3E8E41", line: "A fresh year deserves a fresh drape.", featured: "pochampally-ikat", motif: "mango-leaves" },
  { id: "varalakshmi-2027", name: "Varalakshmi Vratham", script: "వరలక్ష్మీ వ్రతం", from: "2027-07-25", to: "2027-08-14", day: "2027-08-13", confirmed: false, accent: "#C2185B", line: "Silks fit for the Friday puja.", featured: "dharmavaram", motif: "kalasam" },
  { id: "dasara-2027", name: "Dasara", script: "దసరా", from: "2027-09-25", to: "2027-10-17", day: "2027-10-16", confirmed: false, accent: "#5A0F1E", line: "Nine nights, nine colours.", featured: "banarasi", motif: "garland" },
  { id: "deepavali-2027", name: "Deepavali", script: "దీపావళి", from: "2027-10-18", to: "2027-11-05", day: "2027-10-29", confirmed: false, accent: "#E8A317", line: "Light up in zari.", featured: "fancy-designer", motif: "lamp" },
];

export const defaultTheme = { id: "default", name: "", accent: "#C9A44C", line: "Five towns. One family of silk.", featured: "kanchipuram-pattu", motif: "kalasam" as const };

export function currentFestival(today = new Date()) {
  const ymd = new Date(today.getTime() + 5.5 * 3600e3).toISOString().slice(0, 10); // IST date
  return festivals.find((f) => ymd >= f.from && ymd <= f.to) ?? null;
}
