import type { Config } from "@react-router/dev/config";
import { stores } from "./content/stores";
import { collections } from "./content/collections";

export default {
  ssr: false,
  // Every route, including all dynamic store and collection paths, is prerendered to static HTML.
  async prerender() {
    return [
      "/", "/stores", "/collections", "/bridal", "/discover", "/visit", "/shortlist", "/care", "/about", "/offline",
      ...stores.map((s) => `/stores/${s.id}`),
      ...collections.map((c) => `/collections/${c.slug}`),
    ];
  },
} satisfies Config;
