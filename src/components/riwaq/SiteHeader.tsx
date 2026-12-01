import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Menu, Languages } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useI18n, type DictKey } from "@/lib/i18n";
import { useUser } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { LogoMark } from "./Logo";

const links: { to: "/" | "/explore" | "/analyze" | "/compare" | "/dashboard" | "/alerts" | "/about"; k: DictKey }[] = [
  { to: "/", k: "nav_home" },
  { to: "/explore", k: "nav_explore" },
  { to: "/analyze", k: "nav_analyze" },
  { to: "/compare", k: "nav_compare" },
  { to: "/dashboard", k: "nav_dashboard" },
  { to: "/alerts", k: "nav_alerts" },
  { to: "/about", k: "nav_about" },
];

export function SiteHeader() {
  const { t, toggle, dir } = useI18n();
  const { user } = useUser();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  const nav = (mobile: boolean) =>
    links.map((l) => (
      <Link
        key={l.to}
        to={l.to}
        onClick={() => setOpen(false)}
        activeOptions={{ exact: l.to === "/" }}
        className={mobile ? "rounded-md px-3 py-2 text-base hover:bg-muted" : "rounded-full px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"}
        activeProps={{ className: mobile ? "bg-muted font-semibold" : "bg-secondary text-foreground font-medium" }}
      >
        {t(l.k)}
      </Link>
    ));

  return (
    <header className="sticky top-0 z-[1000] border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Link to="/" className="flex shrink-0 items-center gap-2 text-primary">
          <LogoMark className="size-8" />
          <span className="font-display text-lg font-semibold text-foreground">{t("brand")}</span>
        </Link>
        <nav className="hidden flex-1 items-center justify-center gap-1 lg:flex">{nav(false)}</nav>
        <div className="ms-auto flex items-center gap-2 lg:ms-0">
          <Button variant="ghost" size="sm" onClick={toggle} aria-label={t("switch_lang")}>
            <Languages className="size-4" />
            {t("switch_lang")}
          </Button>
          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Button asChild variant="outline" size="sm"><Link to="/account">{t("nav_account")}</Link></Button>
              <Button variant="ghost" size="sm" onClick={signOut}>{t("sign_out")}</Button>
            </div>
          ) : (
            <Button asChild size="sm" className="hidden sm:inline-flex"><Link to="/auth">{t("sign_in")}</Link></Button>
          )}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Menu"><Menu /></Button>
            </SheetTrigger>
            <SheetContent side={dir === "rtl" ? "left" : "right"} className="z-[1100] flex flex-col gap-1 pt-10">
              <SheetTitle className="px-3 font-display">{t("brand")}</SheetTitle>
              {nav(true)}
              {user ? (
                <>
                  <Link to="/account" onClick={() => setOpen(false)} className="rounded-md px-3 py-2 hover:bg-muted">{t("nav_account")}</Link>
                  <button onClick={signOut} className="rounded-md px-3 py-2 text-start hover:bg-muted">{t("sign_out")}</button>
                </>
              ) : (
                <Link to="/auth" onClick={() => setOpen(false)} className="rounded-md px-3 py-2 font-medium text-primary hover:bg-muted">{t("sign_in")}</Link>
              )}
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const { t } = useI18n();
  return (
    <footer className="mt-24 border-t border-border bg-charcoal text-sand">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-display text-xl">{t("brand")}</p>
          <p className="text-sm opacity-70">{t("tagline")}</p>
        </div>
        <p className="text-xs opacity-60">Open-Meteo · OpenStreetMap · Gemini</p>
      </div>
    </footer>
  );
}
