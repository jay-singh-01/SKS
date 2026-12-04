// Tier A only: a WebGL2 silk shader over the hero image. Gentle cloth ripple (layered sines + value noise)
// and an anisotropic sheen band that follows the finger, the scroll and time.
// Capped at 30 fps while idle, 60 while touched; stops completely when off-screen or the tab is hidden.
import { useEffect, useRef, useState } from "react";
import { imageMeta } from "~/lib/images";
import { downgradeTier } from "~/motion/tier";

const VERT = `#version 300 es
in vec2 p; out vec2 uv;
void main(){ uv = p * .5 + .5; uv.y = 1. - uv.y; gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D img; uniform vec2 cover; uniform vec2 offs; uniform float t; uniform vec2 ptr; uniform float touch; uniform float scroll;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
void main(){
  vec2 q = uv;
  float w = sin(q.y * 9. + t * .9 + n(q * 3. + t * .15) * 2.5) * .5 + sin(q.x * 6. - t * .6 + q.y * 3.) * .5;
  float d = distance(q, ptr);
  float ring = touch * exp(-d * 9.) * sin(d * 40. - t * 6.);
  vec2 disp = vec2(w * .0035, w * .006) + (q - ptr) * ring * .012;
  vec2 tuv = (q + disp - .5) * cover + .5 + offs;
  vec3 c = texture(img, tuv).rgb;
  // Anisotropic sheen: a soft band across the weave, lit by the cloth's slope.
  float slope = cos(q.y * 9. + t * .9) * .5 + .5;
  float band = smoothstep(.35, 0., abs(q.x * .55 + q.y * .9 - (fract(t * .05 + scroll * .6) * 2.4 - .6) - (ptr.x - .5) * .25));
  float sheen = band * slope * .22 + ring * .05;
  c += vec3(1., .9, .7) * sheen;
  c *= .96 + w * .03;
  o = vec4(c, 1.);
}`;

export default function SilkShader({ image }: { image: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = ref.current!;
    const meta = imageMeta(image);
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl || !meta) {
      downgradeTier();
      return;
    }
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (name: string) => gl.getUniformLocation(prog, name);
    const uT = u("t"), uPtr = u("ptr"), uTouch = u("touch"), uScroll = u("scroll"), uCover = u("cover"), uOffs = u("offs");

    let raf = 0, visible = true, alive = true, last = 0, touchUntil = 0, touch = 0;
    const ptr = { x: 0.5, y: 0.45, tx: 0.5, ty: 0.45 };

    const resize = () => {
      const dpr = Math.min(devicePixelRatio, 1.5);
      const w = canvas.clientWidth, h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      // object-fit: cover with object-position 50% 22%
      const ca = w / h, ia = meta.w / meta.h;
      const sx = ca > ia ? 1 : ca / ia, sy = ca > ia ? ia / ca : 1;
      gl.uniform2f(uCover, sx, sy);
      gl.uniform2f(uOffs, 0, (1 - sy) * (0.22 - 0.5));
    };

    const img = new Image();
    img.decoding = "async";
    const w = meta.widths.find((x) => x >= 1080) ?? meta.widths.at(-1);
    img.src = `/img/${image}-${w}.webp`;
    img.onload = () => {
      if (!alive) return;
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      resize();
      const t0 = performance.now();
      const frame = (now: number) => {
        if (!alive) return;
        raf = requestAnimationFrame(frame);
        const active = now < touchUntil;
        if (!visible || (!active && now - last < 33)) return; // 30 fps idle cap
        last = now;
        ptr.x += (ptr.tx - ptr.x) * 0.08;
        ptr.y += (ptr.ty - ptr.y) * 0.08;
        touch += ((active ? 1 : 0) - touch) * 0.06;
        gl.uniform1f(uT, (now - t0) / 1000);
        gl.uniform2f(uPtr, ptr.x, ptr.y);
        gl.uniform1f(uTouch, touch);
        gl.uniform1f(uScroll, Math.min(scrollY / innerHeight, 1));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        if (!ready) setReady(true);
      };
      raf = requestAnimationFrame(frame);
    };

    const onPointer = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      ptr.tx = (e.clientX - r.left) / r.width;
      ptr.ty = (e.clientY - r.top) / r.height;
      touchUntil = performance.now() + 1400;
    };
    const section = canvas.closest("section") ?? canvas;
    section.addEventListener("pointermove", onPointer as EventListener, { passive: true });
    section.addEventListener("pointerdown", onPointer as EventListener, { passive: true });
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);
    const onVis = () => (visible = !document.hidden);
    document.addEventListener("visibilitychange", onVis);
    addEventListener("resize", resize);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      section.removeEventListener("pointermove", onPointer as EventListener);
      section.removeEventListener("pointerdown", onPointer as EventListener);
      document.removeEventListener("visibilitychange", onVis);
      removeEventListener("resize", resize);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [image]);

  return <canvas ref={ref} aria-hidden="true" className={`absolute inset-0 h-full w-full transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`} />;
}
