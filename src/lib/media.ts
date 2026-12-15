/**
 * Address of an approved catalogue picture. On the hosted site (STATIC_MEDIA=1, see next.config.ts) this is the ready-made
 * CDN file in public/m, so no server call or redirect is needed. Locally it is the /media route (which has no 480px size).
 */
export const mediaUrl = (id: string, w: 480 | 800 | 1600) =>
  /^https?:\/\//.test(id) ? id : process.env.NEXT_PUBLIC_STATIC_MEDIA === "1" ? `/m/${id}-${w}.webp` : `/media/${id}?w=${w === 480 ? 800 : w}`;
