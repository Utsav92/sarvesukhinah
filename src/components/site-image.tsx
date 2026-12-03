/* eslint-disable @next/next/no-img-element -- our own pre-sized pictures with explicit srcSet/dimensions */
import { mediaUrl } from "@/lib/media";
export function SiteImage({ id, alt = "", sizes, className = "", priority = false }: { id: string; alt?: string; sizes: string; className?: string; priority?: boolean }) {
  return (
    <img
      src={mediaUrl(id, 800)} srcSet={`${mediaUrl(id, 800)} 800w, ${mediaUrl(id, 1600)} 1600w`} sizes={sizes}
      width={1536} height={1024} alt={alt} loading={priority ? "eager" : "lazy"} decoding="async" fetchPriority={priority ? "high" : "auto"}
      className={`h-auto w-full ${className}`}
    />
  );
}
