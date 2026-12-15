/**
 * 3D & VR: the monuments viewer is a static app in public/3d-vr. This serves its page at /library/3d-vr
 * (its <base> points every asset at /3d-vr/). The page is read from the static file over HTTP, since
 * files in public/ are served from the CDN and are not part of the function's own files.
 */
export async function GET(request: Request) {
  const page = new URL("/3d-vr/index.html", request.url);
  try {
    const res = await fetch(page, { cache: "no-store" });
    if (res.ok) {
      return new Response(await res.text(), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" } });
    }
  } catch {
    /* fall through to the redirect */
  }
  return Response.redirect(page, 307);
}
