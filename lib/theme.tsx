"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type Theme = "blue" | "dark" | "light";

export const THEMES: {
  id: Theme;
  label: string;
  color: string;
  sbColor: string;
  pageBg: string;
  cardBg: string;
}[] = [
  { id: "blue",  label: "Ko'k",  color: "#0B2C5C", sbColor: "#061A3A", pageBg: "#f8fafc", cardBg: "#ffffff" },
  { id: "dark",  label: "Qora",  color: "#161b22", sbColor: "#0d1117", pageBg: "#0d1117", cardBg: "#161b22" },
  { id: "light", label: "Oq",    color: "#eef2f7", sbColor: "#eef2f7", pageBg: "#f0f4f8", cardBg: "#ffffff" },
];

interface ThemeCtx { theme: Theme; setTheme: (t: Theme) => void; }
const Ctx = createContext<ThemeCtx>({ theme: "blue", setTheme: () => {} });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("blue");

  useEffect(() => {
    const apply = (t: Theme) => {
      setThemeState(t);
      document.documentElement.dataset.theme = t;
    };

    const saved = (localStorage.getItem("sahih-theme") as Theme) || "blue";
    apply(saved);

    // Sync across browser tabs
    const handler = (e: StorageEvent) => {
      if (e.key === "sahih-theme" && e.newValue) apply(e.newValue as Theme);
    };
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, []);

  function setTheme(t: Theme) {
    setThemeState(t);
    localStorage.setItem("sahih-theme", t);
    document.documentElement.dataset.theme = t;
  }

  return <Ctx.Provider value={{ theme, setTheme }}>{children}</Ctx.Provider>;
}

export const useTheme = () => useContext(Ctx);
