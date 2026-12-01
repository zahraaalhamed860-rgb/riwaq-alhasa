import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, ScanSearch, GitCompareArrows, CloudSun, MapPinned } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n, pick } from "@/lib/i18n";
import { buildingsQuery } from "@/lib/data";
import { SeverityBadge } from "@/components/riwaq/SeverityBadge";
import hero from "@/assets/riwaq-hero.jpg.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "RIWAQ Al-Ahsa | رِواق الأحساء — Heritage conservation with AI" },
      { name: "description", content: "AI image analysis, live weather and interactive maps to monitor deterioration in Al-Ahsa's heritage buildings." },
      { property: "og:title", content: "RIWAQ Al-Ahsa | رِواق الأحساء" },
      { property: "og:description", content: "Preserving the Past, Protecting the Future." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(buildingsQuery()),
  component: Index,
});

function Index() {
  const { t, lang, dir } = useI18n();
  const { data: buildings } = useSuspenseQuery(buildingsQuery());
  const Arrow = dir === "rtl" ? ArrowLeft : ArrowRight;
  const features = [
    { icon: ScanSearch, k: "f_ai", d: "f_ai_d", to: "/analyze" },
    { icon: GitCompareArrows, k: "f_cmp", d: "f_cmp_d", to: "/compare" },
    { icon: CloudSun, k: "f_wx", d: "f_wx_d", to: "/dashboard" },
    { icon: MapPinned, k: "f_map", d: "f_map_d", to: "/explore" },
  ] as const;
  const signs = ["sign_cracks", "sign_salt", "sign_stain", "sign_peel", "sign_erosion"] as const;

  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pt-20">
          <div className="flex flex-col justify-center">
            <p className="mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-accent/40 bg-secondary/50 px-3 py-1 text-xs font-medium text-accent">
              {t("hero_kicker")}
            </p>
            <h1 className="font-display text-5xl leading-[1.1] text-foreground sm:text-6xl lg:text-7xl">{t("hero_title")}</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">{t("hero_body")}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg"><Link to="/analyze">{t("cta_analyze")}<Arrow /></Link></Button>
              <Button asChild size="lg" variant="outline"><Link to="/explore">{t("cta_explore")}</Link></Button>
            </div>
            <p className="mt-10 font-display text-xl text-accent">{t("tagline")}</p>
          </div>
          <div className="relative">
            <div className="absolute -inset-4 rounded-[2rem] bg-palm" />
            <img src={hero.url} alt={t("brand")} fetchPriority="high" width={1672} height={940} className="relative aspect-[4/5] w-full rounded-[1.75rem] object-cover shadow-soft lg:aspect-[4/5]" />
          </div>
        </div>
      </section>

      <section className="bg-charcoal text-sand">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 className="font-display text-4xl">{t("problem_title")}</h2>
            <p className="mt-4 leading-relaxed opacity-80">{t("problem_body")}</p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {signs.map((s, i) => (
              <li key={s} className="flex items-center gap-4 rounded-xl border border-sand/15 p-4">
                <span className="font-display text-2xl text-accent">0{i + 1}</span>
                <span>{t(s)}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <h2 className="font-display text-4xl">{t("features_title")}</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <Link key={f.k} to={f.to} className="group rounded-2xl border border-border bg-card p-6 transition hover:-translate-y-1 hover:shadow-soft">
              <f.icon className="size-7 text-primary" />
              <h3 className="mt-5 text-lg font-semibold">{t(f.k)}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t(f.d)}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-4xl">{t("sites_title")}</h2>
          <Link to="/explore" className="text-sm font-medium text-primary">{t("cta_explore")}</Link>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {buildings.slice(0, 8).map((b) => (
            <Link key={b.id} to="/buildings/$id" params={{ id: b.id }} className="rounded-2xl border border-border bg-card p-5 bg-palm transition hover:shadow-soft">
              <SeverityBadge value={b.status} />
              <h3 className="mt-4 font-display text-xl">{pick(lang, b.name_ar, b.name_en)}</h3>
              <p className="text-sm text-muted-foreground">{lang === "ar" ? b.name_en : b.name_ar}</p>
              <p className="mt-3 text-xs text-muted-foreground">{b.area}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
