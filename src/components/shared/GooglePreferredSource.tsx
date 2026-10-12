"use client";

/**
 * GooglePreferredSource
 *
 * Renders Google's official Preferred Sources widget container.
 * Google's publisher.js (loaded in root layout) initialises this div
 * into its own UI widget. If the widget is unavailable for a given
 * visitor or region, the div remains empty — no broken UI.
 *
 * Language:
 *   Reads Obrive's active language from CountryContext and passes it
 *   as data-lang so Google's widget uses the page language, not the
 *   browser default. Obrive language codes are ISO 639-1 and map
 *   directly to BCP-47 codes accepted by publisher.js.
 *   If the language code is absent or unrecognised, data-lang is
 *   omitted and Google falls back to the user's browser language.
 *
 * Eligibility note:
 *   This widget enables users to add obrive.com as a preferred source
 *   at the domain level. Whether Google recognises or displays Obrive
 *   in any experience is determined solely by Google.
 */

import React, { useEffect } from "react";
import type { LanguageCode } from "@/config/languages";
import { useCountry } from "@/context/CountryContext";

/**
 * Obrive language codes that are valid BCP-47/ISO 639-1 codes
 * accepted by Google's publisher.js data-lang attribute.
 * Codes are identical to Obrive's LanguageCode values — no mapping needed.
 *
 * Codes intentionally supported: en, ar, es, pt, fr, de, nl, sv, it,
 * zh, ja, ko, ms, id, th, ru.
 *
 * If a future language code is added to Obrive that is not in this set,
 * the fallback (omitting data-lang) is safe — Google uses browser language.
 */
const GOOGLE_SUPPORTED_LANG_CODES = new Set<LanguageCode>([
  "en",
  "ar",
  "es",
  "pt",
  "fr",
  "de",
  "nl",
  "sv",
  "it",
  "zh",
  "ja",
  "ko",
  "ms",
  "id",
  "th",
  "ru",
]);

interface GooglePreferredSourceProps {
  /** Override theme for sections with dark backgrounds. Defaults to "light". */
  theme?: "light" | "dark";
  /** "icon" renders only Google's logo button. "badge" renders Google's default pill widget. Defaults to "icon". */
  variant?: "badge" | "icon";
  className?: string;
}

export default function GooglePreferredSource({
  theme = "light",
  variant = "icon",
  className = "",
}: GooglePreferredSourceProps) {
  const { language } = useCountry();

  // Only pass data-lang when the code is in our verified set.
  // Otherwise omit the attribute and let Google use browser language.
  const dataLang = GOOGLE_SUPPORTED_LANG_CODES.has(language)
    ? language
    : undefined;

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Google's publisher.js provides a callback queue via self.PREFERRED_SOURCE.
    const win = window as unknown as {
      PREFERRED_SOURCE?:
        | Array<(api: { init: () => void; addPreferredSource: () => void }) => void>
        | { push: (callback: (api: { init: () => void; addPreferredSource: () => void }) => void) => void };
    };

    win.PREFERRED_SOURCE = win.PREFERRED_SOURCE || [];

    if (variant === "badge" && typeof win.PREFERRED_SOURCE.push === "function") {
      win.PREFERRED_SOURCE.push((api) => {
        if (api && typeof api.init === "function") {
          api.init();
        }
      });
    }
  }, [language, theme, variant]);

  const handleAddPreferredSource = () => {
    if (typeof window === "undefined") return;
    const win = window as unknown as {
      PREFERRED_SOURCE?: {
        push: (callback: (api: { addPreferredSource: () => void }) => void) => void;
      };
    };

    if (win.PREFERRED_SOURCE && typeof win.PREFERRED_SOURCE.push === "function") {
      win.PREFERRED_SOURCE.push((api) => {
        if (api && typeof api.addPreferredSource === "function") {
          api.addPreferredSource();
          return;
        }
        window.open(
          "https://news.google.com/preferences/source?q=obrive.com",
          "_blank",
          "noopener,noreferrer"
        );
      });
    } else {
      window.open(
        "https://news.google.com/preferences/source?q=obrive.com",
        "_blank",
        "noopener,noreferrer"
      );
    }
  };

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={handleAddPreferredSource}
        title="Add Obrive to Google Preferred Sources"
        aria-label="Add Obrive to Google Preferred Sources"
        className={`inline-flex items-center justify-center hover:scale-110 transition-transform cursor-pointer focus:outline-none ${className}`}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            fill="#4285F4"
          />
          <path
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            fill="#34A853"
          />
          <path
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            fill="#FBBC05"
          />
          <path
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            fill="#EA4335"
          />
        </svg>
      </button>
    );
  }

  // Use React.createElement to safely pass the non-standard attribute
  // `google-add-preferred-source-btn` — JSX would strip or warn on unknown
  // boolean-looking attributes. This mirrors the ElevenLabsConvai.tsx pattern.
  // Using key ensures clean remount and re-init when language or theme changes.
  return React.createElement("div", {
    key: `${language}-${theme}`,
    "google-add-preferred-source-btn": "",
    "data-theme": theme,
    className,
    ...(dataLang ? { "data-lang": dataLang } : {}),
  });
}
