// src/middleware.ts

import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import {
  COUNTRIES,
  type CountryCode,
  DEFAULT_COUNTRY,
  getCountryConfig,
  isValidCountryCode,
} from "@/config/countries";
import { isValidLanguageCode, type LanguageCode } from "@/config/languages";

// Exclude static assets, internal endpoints, and global portal routes
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|animations/|audio/|images/|videos/|certificates/|ai/|api/|client-login|employee-login|dashboard|audio-room|client/|community-forum|profile|legal|security|support|apply\\.career\\.obrive\\.com|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|mp4|webm|ogg|mp3|wav|riv|woff|woff2|ttf|otf|eot|css|js|json|pdf|txt|xml)$).*)",
  ],
};

function mapGeoCountryToSupported(
  geoCountry?: string | null,
): CountryCode | null {
  if (!geoCountry) return null;
  const upper = geoCountry.toUpperCase();
  if (upper === "GB" || upper === "UK") return "uk";
  const lower = geoCountry.toLowerCase();
  if (isValidCountryCode(lower)) {
    return lower as CountryCode;
  }
  return null;
}

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const segments = pathname.split("/").filter(Boolean);
  const firstSegment = segments[0]?.toLowerCase();
  const secondSegment = segments[1]?.toLowerCase();

  const host = req.headers.get("host") || "";
  const isIndiaDomain = host.includes("obrive.in");
  const baseCanonicalDomain = isIndiaDomain
    ? "https://obrive.in"
    : "https://obrive.com";

  // IP Geolocation detection (Vercel: x-vercel-ip-country, Cloudflare: cf-ipcountry)
  const userAgent = req.headers.get("user-agent") || "";
  const isBot = /bot|googlebot|crawler|spider|robot|crawling/i.test(userAgent);
  const geoOverrideCookie = req.cookies.get("obrive-geo-override");

  if (!isBot && !geoOverrideCookie && !isIndiaDomain) {
    const rawGeo =
      req.headers.get("x-vercel-ip-country") || req.headers.get("cf-ipcountry");
    const detectedGeo = mapGeoCountryToSupported(rawGeo);

    if (detectedGeo === "in") {
      return NextResponse.redirect(
        new URL(`https://obrive.in${pathname}${search}`),
        { status: 307 },
      );
    }
  }

  // 0. Specific Legacy Route 301 Redirects
  if (pathname === "/faqs") {
    return NextResponse.redirect(
      new URL(`${baseCanonicalDomain}/faq${search}`),
      { status: 301 },
    );
  }
  if (firstSegment === "solutions") {
    const subpath = segments.slice(1).join("/");
    return NextResponse.redirect(
      new URL(`${baseCanonicalDomain}/services/${subpath}${search}`),
      { status: 301 },
    );
  }
  if (pathname === "/coming-soon/mixed-reality") {
    return NextResponse.redirect(
      new URL(
        `${baseCanonicalDomain}/services/mixed-reality-development${search}`,
      ),
      { status: 301 },
    );
  }

  // 1. Redirect /in completely to obrive.in
  if (firstSegment === "in") {
    const hasLang = isValidLanguageCode(secondSegment);
    const subpath = hasLang
      ? segments.slice(2).join("/")
      : segments.slice(1).join("/");
    const redirectUrl = `https://obrive.in${subpath ? `/${subpath}` : ""}${search}`;
    return NextResponse.redirect(new URL(redirectUrl), { status: 301 });
  }

  // 2. Country-specific subpath resolution (e.g. /us/en/about, /fr/fr/about, /cn/zh/about)
  if (isValidCountryCode(firstSegment)) {
    const countryCode = firstSegment as CountryCode;
    const countryConfig = getCountryConfig(countryCode);

    // Canonicalize uppercase/mixed-case country in URL (e.g. /US -> /us)
    if (segments[0] !== countryCode) {
      const canonicalUrl = req.nextUrl.clone();
      canonicalUrl.pathname = `/${countryCode}${segments.length > 1 ? `/${segments.slice(1).join("/")}` : ""}`;
      return NextResponse.redirect(canonicalUrl, { status: 301 });
    }

    if (isValidLanguageCode(secondSegment)) {
      const languageCode = secondSegment as LanguageCode;

      // Canonicalize language case
      if (segments[1] !== languageCode) {
        const canonicalUrl = req.nextUrl.clone();
        canonicalUrl.pathname = `/${countryCode}/${languageCode}${segments.length > 2 ? `/${segments.slice(2).join("/")}` : ""}`;
        return NextResponse.redirect(canonicalUrl, { status: 301 });
      }

      const requestHeaders = new Headers(req.headers);
      requestHeaders.set("x-obrive-country", countryCode);
      requestHeaders.set("x-obrive-language", languageCode);
      requestHeaders.set("x-obrive-pathname", req.nextUrl.pathname);

      const subpath = segments.slice(2).join("/");
      const rewriteUrl = req.nextUrl.clone();
      rewriteUrl.pathname = subpath ? `/${subpath}` : "/";
      rewriteUrl.search = search;

      return NextResponse.rewrite(rewriteUrl, {
        request: {
          headers: requestHeaders,
        },
      });
    } else {
      // Missing language code (e.g. /us/about) -> Redirect to /{countryCode}/{defaultLanguage}/about
      const restOfPath = segments.slice(1).join("/");
      const redirectUrl = req.nextUrl.clone();
      redirectUrl.pathname = `/${countryCode}/${countryConfig.defaultLanguage}${restOfPath ? `/${restOfPath}` : ""}`;
      return NextResponse.redirect(redirectUrl, { status: 301 });
    }
  }

  // 3. International Global Requests (Non-prefixed routes like /, /about)
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set(
    "x-obrive-country",
    isIndiaDomain ? "in" : DEFAULT_COUNTRY,
  );
  requestHeaders.set("x-obrive-language", "en");
  requestHeaders.set("x-obrive-pathname", pathname);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}
