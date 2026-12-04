import { Link } from "react-router";
import { stores } from "@content/stores";
import { Monogram } from "~/components/Monogram";
import { displayPhone } from "~/lib/links";
import type { Route } from "./+types/offline";

export const meta: Route.MetaFunction = () => [{ title: "You're offline · Shobha Sarees" }, { name: "robots", content: "noindex" }];

export default function Offline() {
  return (
    <section className="grid min-h-[90svh] place-items-center px-6 pt-20 text-center">
      <div>
        <Monogram className="mx-auto h-20 w-20 text-zari [animation:pulse-ring_2s_infinite]" />
        <h1 className="display mt-6 text-5xl">The signal dropped a stitch.</h1>
        <p className="mt-3 text-ivory-dim">You're offline. Your trunk is saved on this phone, and you can still call us.</p>
        <ul className="mt-6 space-y-2">
          {stores.filter((s) => s.phone).map((s) => (
            <li key={s.id}>
              <a className="btn btn-ghost w-full" href={`tel:${s.phone}`}>{s.town} · {displayPhone(s.phone)}</a>
            </li>
          ))}
        </ul>
        <Link to="/shortlist" className="btn btn-gold mt-6">Open my trunk</Link>
      </div>
    </section>
  );
}
