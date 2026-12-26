"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

interface ThemeContextValue {
  dark: boolean;
  toggleDark: () => void;
  reducedMotion: boolean;
  toggleReducedMotion: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  dark: false,
  toggleDark: () => {},
  reducedMotion: false,
  toggleReducedMotion: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem("tg-theme");
    const savedMotion = localStorage.getItem("tg-reduced-motion");
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (savedTheme === "dark") {
      setDark(true);
      document.documentElement.classList.add("dark");
    }
    if (savedMotion === "true" || prefersReduced) {
      setReducedMotion(true);
      document.documentElement.classList.add("reduce-motion");
    }
  }, []);

  const toggleDark = () => {
    setDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      localStorage.setItem("tg-theme", next ? "dark" : "light");
      return next;
    });
  };

  const toggleReducedMotion = () => {
    setReducedMotion((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("reduce-motion", next);
      localStorage.setItem("tg-reduced-motion", String(next));
      return next;
    });
  };

  return (
    <ThemeContext.Provider
      value={{ dark, toggleDark, reducedMotion, toggleReducedMotion }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
