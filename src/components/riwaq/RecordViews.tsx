import type { ReactNode } from "react";
import { useI18n } from "@/lib/i18n";
import { asStrings, type Assessment, type Building } from "@/lib/data";
import { SeverityBadge } from "./SeverityBadge";
import { Button } from "@/components/ui/button";

export function QueryState({
  pending,
  error,
  retry,
}: {
  pending: boolean;
  error: boolean;
  retry?: () => void;
}) {
  const { t } = useI18n();
  if (pending)
    return (
      <p role="status" className="p-6 text-muted-foreground">
        {t("loading")}
      </p>
    );
  if (error)
    return (
      <div role="alert" className="rounded-xl border border-border p-6">
        <p>{t("load_failed")}</p>
        {retry && (
          <Button variant="outline" onClick={retry}>
            {t("retry")}
          </Button>
        )}
      </div>
    );
  return null;
}
export function Page({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6">
      <h1 className="font-display text-4xl">{title}</h1>
      {children}
    </div>
  );
}
export function BuildingSelect({
  buildings,
  value,
  onChange,
  disabled = false,
}: {
  buildings: Building[];
  value: string;
  onChange: (id: string) => void;
  disabled?: boolean;
}) {
  const { t, lang } = useI18n();
  return (
    <label className="block space-y-2">
      <span>{t("choose_building")}</span>
      <select
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-border bg-background p-3"
      >
        <option value="">{t("choose_building")}</option>
        {buildings.map((b) => (
          <option key={b.id} value={b.id}>
            {lang === "ar" ? b.name_ar : b.name_en}
          </option>
        ))}
      </select>
    </label>
  );
}
export function AssessmentView({ assessment }: { assessment: Assessment }) {
  const { t, lang } = useI18n();
  return (
    <article className="space-y-4 rounded-2xl border border-border bg-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SeverityBadge value={assessment.severity} />
        <time className="text-xs text-muted-foreground">
          {new Date(assessment.created_at).toLocaleString(lang === "ar" ? "ar-SA" : "en-GB")}
        </time>
      </div>
      <h3 className="font-semibold">{assessment.summary}</h3>
      {(["observations", "possible_causes", "recommendations"] as const).map((key) => (
        <section key={key}>
          <h4 className="font-medium">
            {t(
              key === "possible_causes"
                ? "causes"
                : key === "recommendations"
                  ? "recs"
                  : "observations",
            )}
          </h4>
          <ul className="list-inside list-disc text-sm text-muted-foreground">
            {asStrings(assessment[key]).map((text, i) => (
              <li key={i}>{text}</li>
            ))}
          </ul>
        </section>
      ))}
      <p className="text-sm text-muted-foreground">{assessment.limitations || t("disclaimer")}</p>
    </article>
  );
}
