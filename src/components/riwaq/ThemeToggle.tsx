import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/theme";
import { useI18n } from "@/lib/i18n";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const { lang } = useI18n();
  const dark = theme === "dark";
  const label = lang === "ar" ? (dark ? "التبديل للوضع الفاتح" : "التبديل للوضع الداكن") : (dark ? "Switch to light mode" : "Switch to dark mode");
  return <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label={label} title={label}>
    {dark ? <Sun size={18}/> : <Moon size={18}/>}
    <span className="sr-only">{label}</span>
  </button>;
}
