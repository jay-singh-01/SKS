import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("stores", "routes/stores.tsx"),
  route("stores/:town", "routes/store.tsx"),
  route("collections", "routes/collections.tsx"),
  route("collections/:slug", "routes/collection.tsx"),
  route("bridal", "routes/bridal.tsx"),
  route("discover", "routes/discover.tsx"),
  route("visit", "routes/visit.tsx"),
  route("shortlist", "routes/shortlist.tsx"),
  route("care", "routes/care.tsx"),
  route("about", "routes/about.tsx"),
  route("offline", "routes/offline.tsx"),
  route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;
