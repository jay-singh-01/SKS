// Tiny vibrations on Android Chrome; silently skipped elsewhere and for reduced motion.
export function haptic(ms = 8) {
  try {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    navigator.vibrate?.(ms);
  } catch {}
}
