// Link builders. Every Maps, WhatsApp and phone link on the site comes from here.
import type { Store } from "@content/stores";

const digits = (e164: string) => e164.replace(/\D/g, "");

export const mapsPlaceUrl = (s: Store) =>
  `https://www.google.com/maps/search/?api=1&query=${s.lat}%2C${s.lng}&query_place_id=${s.placeId}`;
export const directionsUrl = (s: Store) =>
  `https://www.google.com/maps/dir/?api=1&destination=${s.lat}%2C${s.lng}&destination_place_id=${s.placeId}`;
export const telUrl = (s: Store) => (s.phone ? `tel:${s.phone}` : "");
export const waUrl = (number: string, text: string) => `https://wa.me/${digits(number)}?text=${encodeURIComponent(text)}`;

/** Display format: +91 94402 51581 for mobiles, 08554 276374 for landlines. */
// STD codes of our five towns: Anantapur 8554, Kurnool 8518, Nandyal 8514, Adoni 8512, Raichur 8532.
const LANDLINE = /^(8554|8518|8514|8512|8532)/;
export function displayPhone(e164: string) {
  const d = digits(e164).replace(/^91/, "");
  return LANDLINE.test(d) ? `0${d.slice(0, 4)} ${d.slice(4)}` : `+91 ${d.slice(0, 5)} ${d.slice(5)}`;
}

/**
 * "Ask on WhatsApp" with the brief's fallback: the store's WhatsApp, then any store's WhatsApp (nearest first),
 * then a call to the nearest store with a phone, then directions.
 */
export function askLink(preferred: Store | undefined, ordered: Store[], text: string): { kind: "wa" | "tel" | "dir"; href: string; store: Store } {
  const list = preferred ? [preferred, ...ordered.filter((s) => s.id !== preferred.id)] : ordered;
  const wa = list.find((s) => s.whatsapp);
  // When the store being asked about has no WhatsApp yet, another store answers; the message says which store it is about.
  if (wa) return { kind: "wa", href: waUrl(wa.whatsapp, preferred && wa.id !== preferred.id ? `${text}

(I’m asking about the ${preferred.town} store.)` : text), store: wa };
  const tel = list.find((s) => s.phone);
  if (tel) return { kind: "tel", href: telUrl(tel), store: tel };
  return { kind: "dir", href: directionsUrl(list[0]), store: list[0] };
}

export async function share(data: { title: string; text?: string; url: string; files?: File[] }): Promise<"shared" | "cancelled" | "copied" | "failed"> {
  try {
    if (data.files?.length && navigator.canShare?.({ files: data.files })) {
      await navigator.share(data);
      return "shared";
    }
    if (navigator.share) {
      await navigator.share({ title: data.title, text: data.text, url: data.url });
      return "shared";
    }
  } catch (e) {
    if ((e as Error).name === "AbortError") return "cancelled";
  }
  try {
    await navigator.clipboard.writeText(data.text ? `${data.text}` : data.url);
    return "copied";
  } catch {
    return "failed";
  }
}

/**
 * A thumb that lands on a WhatsApp button while scrolling can register as a tap. This guard ignores taps on any
 * WhatsApp link or button (`a[href^="https://wa.me"]`, `[data-wa]`) that arrive during a scroll or within 450 ms of
 * one, so scrolling never opens WhatsApp. Deliberate taps on a still page work as normal. Returns a cleanup.
 */
export function guardWhatsAppTaps() {
  let lastScroll = -Infinity;
  const mark = () => (lastScroll = performance.now());
  const onClick = (e: MouseEvent) => {
    const el = (e.target as Element | null)?.closest?.('a[href^="https://wa.me"], [data-wa]');
    if (el && performance.now() - lastScroll < 450) {
      e.preventDefault();
      e.stopPropagation();
    }
  };
  addEventListener("scroll", mark, { passive: true, capture: true });
  addEventListener("touchmove", mark, { passive: true });
  document.addEventListener("click", onClick, true);
  return () => {
    removeEventListener("scroll", mark, { capture: true });
    removeEventListener("touchmove", mark);
    document.removeEventListener("click", onClick, true);
  };
}
