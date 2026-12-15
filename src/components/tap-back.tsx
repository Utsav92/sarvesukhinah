"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

// Pages that get the "go back" helpers, and where Back goes when there is no earlier page in this tab.
const PAGES: [RegExp, string][] = [[/^\/services\/.+/, "/services"], [/^\/cities\/.+/, "/"], [/^\/services\/?$/, "/"], [/^\/seva\/?$/, "/"], [/^\/recommendations\/?$/, "/"]];
const INTERACTIVE = "a, button, input, select, textarea, label, summary, dialog, form, details, [role=button], [role=dialog], [contenteditable]";

/**
 * Going back without hunting for a button: touch (or click) the empty space at the side of the page, press Esc, or use the Back button.
 * "Side" means outside the column the content sits in, so tapping text, pictures and controls never leaves the page.
 */
export function TapBack() {
  const path = usePathname() ?? "", router = useRouter();
  const target = PAGES.find(([re]) => re.test(path))?.[1];
  useEffect(() => {
    if (!target) return;
    const back = () => { if (history.length > 1) router.back(); else router.push(target); };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented || document.querySelector("dialog[open]")) return;
      const el = document.activeElement as HTMLElement | null;
      if (el && /^(input|textarea|select)$/i.test(el.tagName)) return;
      back();
    };
    const click = (e: MouseEvent) => {
      const t = e.target as HTMLElement | null;
      if (!t || e.defaultPrevented || e.button !== 0 || t.closest(INTERACTIVE) || t.closest("header, footer, nav")) return;
      // the page's content columns are the max-w-* containers; the side is anywhere left or right of all of them
      let left = Infinity, right = -Infinity;
      for (const c of document.querySelectorAll<HTMLElement>('#main [class*="max-w-"]')) {
        const r = c.getBoundingClientRect();
        if (r.width > 320 && r.height > 0) { left = Math.min(left, r.left); right = Math.max(right, r.right); }
      }
      const side = left === Infinity ? true : e.clientX < left || e.clientX > right;
      if (side) back();
    };
    window.addEventListener("keydown", key);
    document.addEventListener("click", click);
    return () => { window.removeEventListener("keydown", key); document.removeEventListener("click", click); };
  }, [target, router]);
  if (!target) return null;
  return (
    <button type="button" onClick={() => { if (history.length > 1) router.back(); else router.push(target); }} aria-label="Go back" title="Go back (or touch the empty space beside the page, or press Esc)"
      className="btn btn-glass fixed bottom-4 right-4 z-40 !px-4 !py-2 text-sm">← Back</button>
  );
}
