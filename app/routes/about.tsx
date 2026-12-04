import { stores } from "@content/stores";
import { site } from "@content/site";
import { PageHead } from "~/components/PageHead";
import { Picture } from "~/components/Picture";
import { breadcrumbs, jsonLd, seo } from "~/lib/seo";
import type { Route } from "./+types/about";

export const meta: Route.MetaFunction = () => [
  ...seo({ title: `Our story · ${site.brandName}`, description: "Shobha Sarees: one family of silk with five showrooms in Raichur, Adoni, Kurnool, Nandyal and Anantapur.", path: "/about" }),
  jsonLd(breadcrumbs([["Our story", "/about"]])),
];

// TODO (owner): replace the placeholder story below with the family's own words, years and photos.
// Never add founders, dates, awards or milestones that the family hasn't supplied.
export default function About() {
  return (
    <>
      <PageHead kicker="Our story" title={<>One family <em className="text-zari-text">of silk</em></>} word="shobhaTe" />
      <section className="grid gap-8 px-5 pb-16 md:grid-cols-2">
        <Picture id="gold-threads" sizes="(min-width: 768px) 50vw, 100vw" className="reveal-scale aspect-[4/5] rounded-[28px]" />
        <div className="space-y-5 text-lg text-ivory/85">
          <p className="display text-3xl leading-snug text-ivory">
            Five showrooms in {stores.map((s) => s.town).join(", ").replace(/, ([^,]*)$/, " and $1")}, one way of doing things: unfold the saree, let you feel it, and take the time to find the right one.
          </p>
          {import.meta.env.DEV && (
            <p className="rounded-2xl border border-dashed border-manjal/60 p-4 text-base text-manjal">
              TODO (owner): the family story goes here: how it began, who runs each store, and what the name Shobha means to you. Add photos to content/photos/ (see docs/PHOTO_SHOT_LIST.md).
            </p>
          )}
          <p>
            Every town has its favourite weaves, and every family its own wedding traditions. Whatever you are shopping for, come in, sit down, and let us show you the silk.
          </p>
        </div>
      </section>
      <section className="grid grid-cols-3 gap-2 px-5 pb-16">
        {["loom-weaver", "yarn-shelf", "teal-fabric"].map((k) => (
          <Picture key={k} id={k} sizes="33vw" className="reveal aspect-square rounded-2xl" />
        ))}
      </section>
    </>
  );
}
