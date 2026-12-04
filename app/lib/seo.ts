// Per-route meta tags and JSON-LD. SITE_URL comes from the environment at build time.
import { site } from "@content/site";
import type { Store } from "@content/stores";
import { mapsPlaceUrl } from "./links";
import { DAYS } from "./hours";

declare const __SITE_URL__: string;
export const SITE_URL = __SITE_URL__.replace(/\/$/, "");

export function seo({ title, description, path, image }: { title: string; description: string; path: string; image?: string }) {
  const url = `${SITE_URL}${path}`;
  const img = `${SITE_URL}${image ?? "/og/home.jpg"}`;
  return [
    { title },
    { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: url },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: site.brandName },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:image", content: img },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: img },
  ];
}

export const jsonLd = (data: object) => ({ "script:ld+json": data });

export function storeLd(s: Store) {
  const hours = s.hours
    ? s.hours.flatMap((h, i) => (h ? [{ "@type": "OpeningHoursSpecification", dayOfWeek: `https://schema.org/${DAYS[i]}`, opens: h[0], closes: h[1] }] : []))
    : undefined;
  const [street] = s.address.split(/,\s*(?=[^,]*\d{6}$)/);
  return {
    "@context": "https://schema.org",
    "@type": "ClothingStore",
    "@id": `${SITE_URL}/stores/${s.id}#store`,
    name: `${site.brandName}, ${s.town}`,
    alternateName: s.signageName,
    url: `${SITE_URL}/stores/${s.id}`,
    image: `${SITE_URL}/og/store-${s.id}.jpg`,
    address: {
      "@type": "PostalAddress",
      streetAddress: street,
      addressLocality: s.town,
      postalCode: s.address.match(/\d{6}$/)?.[0],
      addressRegion: s.state,
      addressCountry: "IN",
    },
    geo: { "@type": "GeoCoordinates", latitude: s.lat, longitude: s.lng },
    ...(s.phone ? { telephone: s.phone } : {}),
    ...(hours ? { openingHoursSpecification: hours } : {}),
    hasMap: mapsPlaceUrl(s),
    parentOrganization: { "@id": `${SITE_URL}/#org` },
  };
}

export function breadcrumbs(items: [name: string, path: string][]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [["Home", "/"] as [string, string], ...items].map(([name, path], i) => ({
      "@type": "ListItem", position: i + 1, name, item: `${SITE_URL}${path}`,
    })),
  };
}
