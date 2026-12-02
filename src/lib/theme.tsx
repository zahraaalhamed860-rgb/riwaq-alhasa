import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type Theme = "light" | "dark";
const ThemeContext = createContext<{ theme: Theme; toggleTheme: () => void } | null>(null);
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  const apply = (value: Theme) => {
    document.documentElement.classList.toggle("dark", value === "dark");
    document.documentElement.style.colorScheme = value;
    setTheme(value);
  };
  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem("riwaq-theme"); } catch { /* Storage can be disabled. */ }
    const system = window.matchMedia?.("(prefers-color-scheme: dark)");
    apply(saved === "light" || saved === "dark" ? saved : system?.matches ? "dark" : "light");
    const sync = (event: StorageEvent) => {
      if (event.key === "riwaq-theme" || event.key === null) {
        apply(event.newValue === "light" || event.newValue === "dark" ? event.newValue : system?.matches ? "dark" : "light");
      }
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    apply(next);
    try { localStorage.setItem("riwaq-theme", next); } catch { /* Switching still works for this visit. */ }
  }
  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>;
}
export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("useTheme requires ThemeProvider");
  return value;
}
