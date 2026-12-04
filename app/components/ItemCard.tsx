// A catalogue item: image with the Weave Lens, heart, store chips or "available to order", and a WhatsApp enquiry.
import { storeById } from "@content/stores";
import { displayName, itemCaption, weaveName, type CatalogueItem } from "~/lib/images";
import { t } from "~/lib/i18n";
import { Picture } from "./Picture";
import { WeaveLens } from "./WeaveLens";
import { Heart } from "./Heart";
import { AskButton } from "./StoreActions";

export function ItemCard({ item, hint = false, compact = false, sizes = "(min-width: 768px) 33vw, 50vw" }: { item: CatalogueItem; hint?: boolean; compact?: boolean; sizes?: string }) {
  const stores = item.stores.map((s) => storeById(s)).filter((s) => !!s);
  return (
    <article className="group">
      <div className="relative">
        <WeaveLens id={item.id} hint={hint}>
          <Picture id={item.id} sizes={sizes} className="aspect-[3/4] rounded-2xl" position="50% 25%" />
        </WeaveLens>
        <Heart id={item.id} className="absolute right-2 top-2" />
      </div>
      <div className="mt-2.5 px-0.5">
        <p className="text-[0.68rem] uppercase tracking-[0.18em] text-zari-text">{weaveName(item.weave)}</p>
        <h3 className="mt-0.5 line-clamp-2 text-[0.95rem] font-semibold leading-snug">{displayName(item)}</h3>
        {!compact && (
          <>
            <p className="mt-1 text-[0.72rem] text-ivory-dim">
              {stores.length ? `${t.item.availableAt} ${stores.map((s) => s.town).join(", ")}` : t.item.order}
            </p>
            <p className="mt-0.5 text-[0.65rem] text-ivory-dim/70">{itemCaption(item)}</p>
            <AskButton text={t.wa.item(displayName(item), weaveName(item.weave), item.id)} store={stores[0]} small className="mt-2.5 w-full" />
          </>
        )}
      </div>
    </article>
  );
}
