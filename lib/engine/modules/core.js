// Slim replacement for Mori's modules/core.js.
// The original file grabs ~100 DOM elements of Mori's UI at import time; the download
// pipeline only needs the active language, so that is all this exports.
import { translations, getInitialLanguage } from "../i18n/index.js";

export let currentLang = getInitialLanguage();
export function setCurrentLang(v) {
  currentLang = v;
}
export const isNative = () => !!window.Capacitor?.isNativePlatform?.();
export const t = (key) => (translations[currentLang] || translations.en)[key] || key;
