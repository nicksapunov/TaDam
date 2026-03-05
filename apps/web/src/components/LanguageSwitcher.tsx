"use client";

import { useLocale } from "./LocaleProvider";
import { SUPPORTED_LOCALES, type Locale } from "../i18n/locale";

const labels: Record<Locale, string> = {
  ru: "RU",
  en: "EN",
};

export function LanguageSwitcher() {
  const { locale, setLocale } = useLocale();

  return (
    <div className="flex items-center gap-1 text-sm">
      {SUPPORTED_LOCALES.map((loc, i) => (
        <span key={loc} className="flex items-center">
          {i > 0 && <span className="mx-1 text-gray-400">|</span>}
          <button
            onClick={() => setLocale(loc)}
            className={`px-1.5 py-0.5 rounded transition-colors ${
              locale === loc
                ? "font-semibold text-gray-900"
                : "text-gray-400 hover:text-gray-600"
            }`}
          >
            {labels[loc]}
          </button>
        </span>
      ))}
    </div>
  );
}
