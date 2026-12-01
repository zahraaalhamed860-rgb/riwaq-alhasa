import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { meta } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () => ({ meta: meta("About RIWAQ", "Mission, methodology, technology and limitations of RIWAQ Al-Ahsa.") }),
  component: About,
});

function About() {
  const { t } = useI18n();
  const blocks = [["mission", "mission_b"], ["method", "method_b"], ["tech", "tech_b"], ["limitations", "limitations_b"]] as const;
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-5xl">{t("about_title")}</h1>
      <p className="mt-3 font-display text-xl text-accent">{t("tagline")}</p>
      <div className="mt-10 grid gap-5 sm:grid-cols-2">
        {blocks.map(([h, b]) => (
          <div key={h} className="rounded-2xl border border-border bg-card p-6">
            <h2 className="text-lg font-semibold">{t(h)}</h2>
            <p className="mt-2 leading-relaxed text-muted-foreground">{t(b)}</p>
          </div>
        ))}
      </div>
      <p className="mt-8 rounded-xl bg-secondary/50 p-4 text-sm">{t("disclaimer")}</p>
    </div>
  );
}
