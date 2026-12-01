import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const cls: Record<string, string> = {
  unknown: "bg-sev-unknown/15 text-foreground border-sev-unknown/40",
  low: "bg-sev-low/15 text-sev-low border-sev-low/40",
  moderate: "bg-sev-moderate/20 text-charcoal border-sev-moderate/50",
  high: "bg-sev-high/15 text-sev-high border-sev-high/40",
};

export function SeverityBadge({ value, className }: { value: string; className?: string }) {
  const { t } = useI18n();
  const key = (["low", "moderate", "high"].includes(value) ? value : "unknown") as "unknown" | "low" | "moderate" | "high";
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium", cls[key], className)}>
      <span className={cn("size-1.5 rounded-full", key === "unknown" ? "bg-sev-unknown" : key === "low" ? "bg-sev-low" : key === "moderate" ? "bg-sev-moderate" : "bg-sev-high")} />
      {t(`st_${key}`)}
    </span>
  );
}
