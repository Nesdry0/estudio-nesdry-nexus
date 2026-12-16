import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_HOST,
  STUDIO_HOST,
  WILDRIFT_HOST,
  detectSiteHost,
} from "@/lib/domains";

export function proxy(request: NextRequest) {
  const host =
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    "";
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-site-host", host);

  const info = detectSiteHost(host);
  const { pathname, search } = request.nextUrl;

  if (info.isAdminHost) {
    if (pathname === "/") {
      return NextResponse.rewrite(new URL("/admin", request.url), {
        request: { headers: requestHeaders },
      });
    }
    if (pathname === "/login") {
      return NextResponse.rewrite(new URL("/admin/login", request.url), {
        request: { headers: requestHeaders },
      });
    }
    if (!pathname.startsWith("/admin")) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  if (info.isWildRiftHost) {
    if (pathname === "/") {
      return NextResponse.rewrite(new URL(`/wild-rift${search}`, request.url), {
        request: { headers: requestHeaders },
      });
    }
    if (pathname === "/wild-rift") {
      return NextResponse.redirect(new URL(`/${search}`, request.url));
    }
    if (pathname.startsWith("/pago/")) {
      return NextResponse.rewrite(
        new URL(`/wild-rift${pathname}`, request.url),
        { request: { headers: requestHeaders } }
      );
    }
    if (pathname.startsWith("/admin")) {
      return NextResponse.redirect(new URL(`https://${ADMIN_HOST}`));
    }
    if (pathname.startsWith("/sobre-mi") || pathname.startsWith("/coaching")) {
      return NextResponse.redirect(
        new URL(`https://${STUDIO_HOST}${pathname}${search}`)
      );
    }
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  if (info.isStudioHost) {
    if (pathname.startsWith("/admin")) {
      return NextResponse.redirect(new URL(`https://${ADMIN_HOST}`));
    }
    if (pathname.startsWith("/wild-rift")) {
      const rest = pathname.replace(/^\/wild-rift\/?/, "");
      return NextResponse.redirect(
        new URL(`https://${WILDRIFT_HOST}/${rest}${search}`)
      );
    }
    if (pathname.startsWith("/cuenta")) {
      return NextResponse.redirect(new URL(`https://${WILDRIFT_HOST}/cuenta`));
    }
  }

  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|api|images|uploads|favicon.ico|robots.txt|sitemap.xml).*)",
  ],
};
