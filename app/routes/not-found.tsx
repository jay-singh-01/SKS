import { Link } from "react-router";
import { Kolam } from "~/components/Ornaments";
import type { Route } from "./+types/not-found";

export const meta: Route.MetaFunction = () => [{ title: "Not found · Shobha Sarees" }, { name: "robots", content: "noindex" }];

export function NotFound() {
  return (
    <section className="grid min-h-[90svh] place-items-center px-6 pt-20 text-center">
      <div>
        <Kolam className="mx-auto h-56 w-56 text-zari" draw size={7} />
        <p className="kicker mt-6">404</p>
        <h1 className="display mt-2 text-5xl">This thread came loose.</h1>
        <p className="mt-3 text-ivory-dim">The page you were looking for isn't here, but the silk is.</p>
        <Link to="/" className="btn btn-gold mt-8">
          Follow the thread home
        </Link>
      </div>
    </section>
  );
}

export default NotFound;
