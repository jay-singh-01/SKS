import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { site } from "@content/site";
import { PageHead } from "~/components/PageHead";
import { ItemCard } from "~/components/ItemCard";
import { Picture } from "~/components/Picture";
import { IconClose, IconShare, IconWhatsApp, IconArrow } from "~/components/Icons";
import { displayName, itemById, weaveName } from "~/lib/images";
import { orderedStores, RENAMED_IDS, trunkStore, useLocation, useTrunk } from "~/lib/state";
import { share } from "~/lib/links";
import { t } from "~/lib/i18n";
import { seo } from "~/lib/seo";
import type { Route } from "./+types/shortlist";

export const meta: Route.MetaFunction = () => [...seo({ title: `My trunk · ${site.brandName}`, description: "The sarees you saved. Share them with family on WhatsApp, then show them at the counter.", path: "/shortlist" }), { name: "robots", content: "noindex" }];

export default function Shortlist() {
  useLocation();
  const mine = useTrunk();
  const [params] = useSearchParams();
  const sharedIds = (params.get("items") ?? "").split(",").map((id) => RENAMED_IDS[id] ?? id).filter((id) => itemById(id));
  const viewingShared = sharedIds.length > 0;
  const ids = viewingShared ? sharedIds : mine;
  const items = ids.map(itemById).filter((i) => !!i);
  const [counter, setCounter] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(""), 2400);
    return () => clearTimeout(id);
  }, [toast]);

  const url = typeof location !== "undefined" ? `${location.origin}/shortlist?items=${ids.join(",")}` : "";
  const nearest = orderedStores()[0];

  const shareCard = async () => {
    setBusy(true);
    try {
      const { drawTrunkCard } = await import("~/lib/shareCard");
      const blob = await drawTrunkCard(ids, url, `Nearest store: ${site.brandName}, ${nearest.town}`);
      const files = blob ? [new File([blob], "my-shobha-trunk.jpg", { type: "image/jpeg" })] : [];
      const result = await share({ title: "My Shobha trunk", text: t.wa.trunk(url), url, files });
      if (result === "copied") setToast("Link copied. Paste it in WhatsApp.");
      if ((result === "failed" || result === "copied") && blob) {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "my-shobha-trunk.jpg";
        a.click();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHead
        kicker={viewingShared ? "A trunk shared with you" : t.trunk.title}
        title={<>{viewingShared ? "Their" : "Your"} <em className="text-zari-text">trunk</em></>}
        intro={items.length ? `${items.length} ${items.length === 1 ? "saree" : "sarees"} saved. Share them with family, then show them at the counter.` : t.trunk.empty}
      />
      {items.length > 0 ? (
        <>
          <div className="flex flex-wrap gap-2 px-5">
            <button className="btn btn-gold" onClick={shareCard} disabled={busy}>
              <IconShare size={18} /> {busy ? "Weaving your card…" : t.trunk.share}
            </button>
            <a className="btn btn-wa" href={`https://wa.me/?text=${encodeURIComponent(t.wa.trunk(url))}`} target="_blank" rel="noopener">
              <IconWhatsApp size={18} /> Send link
            </a>
            <button className="btn btn-ghost" onClick={() => setCounter(true)}>
              {t.trunk.counter}
            </button>
            {viewingShared && (
              <button className="btn btn-ghost" onClick={() => (trunkStore.set([...new Set([...mine, ...sharedIds])]), setToast("Added to your trunk"))}>
                Add all to my trunk
              </button>
            )}
          </div>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-8 px-5 pb-16 pt-8 md:grid-cols-4">
            {items.map((i) => (
              <li key={i.id}>
                <ItemCard item={i} />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <div className="flex flex-wrap gap-2 px-5 pb-20">
          <Link to="/discover" className="btn btn-gold">Start Saree Swipe <IconArrow size={18} /></Link>
          <Link to="/collections" className="btn btn-ghost">Browse collections</Link>
        </div>
      )}

      {counter && (
          <div className="fixed inset-0 z-[95] overflow-y-auto bg-ivory text-ink [animation:fade-in_300ms_both]" role="dialog" aria-modal="true" aria-label="Show at the counter">
            <div className="sticky top-0 flex items-center justify-between bg-ivory/95 px-5 py-4 backdrop-blur">
              <p className="display text-2xl">Show at the counter</p>
              <button onClick={() => setCounter(false)} className="grid h-12 w-12 place-items-center rounded-full border border-ink/20" aria-label="Close">
                <IconClose />
              </button>
            </div>
            <ul className="space-y-8 px-5 pb-16">
              {items.map((i) => (
                <li key={i.id}>
                  <Picture id={i.id} sizes="100vw" className="aspect-[3/4] rounded-2xl" position="50% 25%" />
                  <p className="mt-3 text-sm uppercase tracking-widest text-maroon">{weaveName(i.weave)}</p>
                  <p className="display text-3xl">{displayName(i)}</p>
                  <p className="mt-1 font-mono text-xl font-bold">Ref: {i.id}</p>
                </li>
              ))}
            </ul>
          </div>
      )}
      {toast && (
        <p role="status" className="fixed inset-x-6 bottom-28 z-[96] rounded-full bg-ivory px-5 py-3 text-center text-sm font-semibold text-ink shadow-xl [animation:fade-up_300ms_both]">
          {toast}
        </p>
      )}
    </>
  );
}
