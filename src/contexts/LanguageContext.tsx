import React, { createContext, useContext, useEffect, useState } from "react";

export type AppLanguage = {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
};

const defaultLang: AppLanguage = { code: "en", name: "English", nativeName: "English", flag: "🇺🇸" };

type LanguageContextValue = {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  setGoogleTranslateLanguage: (code: string) => void;
};

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
};

function loadGoogleTranslateScript() {
  if (document.getElementById("google-translate-script")) return;
  const script = document.createElement("script");
  script.id = "google-translate-script";
  script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
  script.async = true;
  document.body.appendChild(script);
}

function ensureGoogleTranslateElement() {
  if (document.getElementById("google_translate_element")) return;
  const div = document.createElement("div");
  div.id = "google_translate_element";
  div.style.position = "fixed";
  div.style.bottom = "-9999px"; // keep hidden but available
  div.style.right = "-9999px";
  document.body.appendChild(div);
}

// global init callback
// @ts-ignore
window.googleTranslateElementInit = function () {
  // @ts-ignore
  if (window.google && window.google.translate) {
    // @ts-ignore
    new window.google.translate.TranslateElement({ pageLanguage: "en" }, "google_translate_element");
  }
};

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<AppLanguage>(() => {
    const saved = localStorage.getItem("kv_lang");
    return saved ? JSON.parse(saved) : defaultLang;
  });

  useEffect(() => {
    localStorage.setItem("kv_lang", JSON.stringify(language));
  }, [language]);

  useEffect(() => {
    ensureGoogleTranslateElement();
    loadGoogleTranslateScript();
  }, []);

  const setGoogleTranslateLanguage = (code: string) => {
    const trySet = () => {
      const select = document.querySelector<HTMLSelectElement>(".goog-te-combo");
      if (select) {
        select.value = code;
        select.dispatchEvent(new Event("change"));
        return true;
      }
      return false;
    };
    if (!trySet()) {
      setTimeout(trySet, 600);
    }
  };

  const value: LanguageContextValue = {
    language,
    setLanguage: (lang) => {
      setLanguage(lang);
      setGoogleTranslateLanguage(lang.code);
    },
    setGoogleTranslateLanguage,
  };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};
