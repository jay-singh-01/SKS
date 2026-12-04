// The zari thread at the top of the screen: scroll progress (CSS scroll timeline, off the main thread)
// and, while a route loads, a navigation progress line with a tiny shuttle riding its tip.
import { useNavigation } from "react-router";

export function ScrollThread() {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[55] h-[2px]" aria-hidden="true">
      <div className="scroll-progress h-full origin-left bg-[linear-gradient(90deg,#8a6a26,#e9cd84,#c9a44c)] shadow-[0_0_8px_rgb(233_205_132/0.7)] [transform:scaleX(0)]" />
    </div>
  );
}

export function NavThread() {
  const nav = useNavigation();
  const busy = nav.state !== "idle";
  return (
    <div className={`pointer-events-none fixed inset-x-0 top-0 z-[56] h-[3px] transition-opacity duration-300 ${busy ? "opacity-100" : "opacity-0"}`} aria-hidden="true">
      <div className={`relative h-full bg-zari ${busy ? "w-[85%] transition-[width] duration-[2.5s] ease-out" : "w-full transition-[width] duration-200"}`}>
        <span className="absolute -right-2 -top-[5px] h-3 w-5 rounded-[50%] bg-ivory shadow-[0_0_10px_#e9cd84]" />
      </div>
    </div>
  );
}
