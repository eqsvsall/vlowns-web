// Vlown's i18n — only Indonesian + English are bundled (the UI is Indonesian).
import en from "./locales/en.js";
import id from "./locales/id.js";

export const translations = { en, id };
export const SUPPORTED_LANGS = ["en", "id"];

export function detectSystemLanguage() {
  return "id";
}

export function getInitialLanguage() {
  try {
    const lang = localStorage.getItem("mori_lang");
    return lang && translations[lang] ? lang : "id";
  } catch {
    return "id";
  }
}

export function t(key, params = {}, lang = null) {
  const activeLang = lang || getInitialLanguage();
  let text = translations[activeLang]?.[key] ?? translations["en"]?.[key] ?? key;
  if (params && typeof params === "object") {
    for (const [k, v] of Object.entries(params)) {
      text = String(text).replaceAll(`\${${k}}`, String(v));
    }
  }
  return text;
}
