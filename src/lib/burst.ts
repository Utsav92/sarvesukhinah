/**
 * A burst of golden sparks and marigold petals, with a ring of light, from one point of the screen (viewport
 * coordinates). Decoration only; does nothing for people who ask for reduced motion. Styles: ".burst" in globals.css.
 */
export function burst(x: number, y: number, { count = 16, reach = 70 }: { count?: number; reach?: number } = {}) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const root = document.createElement("div");
  root.className = "burst";
  root.setAttribute("aria-hidden", "true");
  root.style.left = `${x}px`;
  root.style.top = `${y}px`;
  root.style.setProperty("--reach", `${reach}px`);
  for (let i = 0; i < count; i++) {
    const bit = document.createElement("i");
    if (i % 3 === 0) bit.className = "petal";
    bit.style.setProperty("--angle", `${(360 / count) * i + Math.random() * 18}deg`);
    bit.style.setProperty("--far", (0.55 + Math.random() * 0.65).toFixed(2));
    root.append(bit);
  }
  document.body.append(root);
  setTimeout(() => root.remove(), 1000);
}
