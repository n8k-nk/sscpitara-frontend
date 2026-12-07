import { NextResponse } from "next/server";

// Real 404 status for impossible /pyq/ URLs. Pages under /pyq/ stream a loading screen first, which fixes the
// status at 200 before notFound() can run, so Google reports those URLs as soft 404s. These checks use only the
// URL shape, no fetches. Add a slug here when a second exam gets its own archive.
const EXAMS = new Set(["cgl"]);

function valid(parts) {
  // parts: path segments after "pyq"
  if (!parts.length) return true;
  const [first, second, third, fourth, fifth, ...rest] = parts;
  if (first === "practice") return parts.length === 1;
  if (first === "q") return parts.length <= 2 && (second === undefined || /^\d+$/.test(second));
  if (!EXAMS.has(first) || rest.length) return false;
  if (second === undefined) return true;
  if (second === "topics") return fifth === undefined;
  if (!/^\d{4}$/.test(second)) return false;
  if (third === undefined) return true;
  if (third !== "tier-i" && third !== "tier-ii") return false;
  return fifth === undefined;
}

export function proxy(request) {
  const parts = request.nextUrl.pathname.split("/").filter(Boolean).slice(1);
  if (valid(parts)) return NextResponse.next();
  return NextResponse.rewrite(new URL("/not-found-page", request.url), { status: 404 });
}

export const config = { matcher: "/pyq/:path*" };
