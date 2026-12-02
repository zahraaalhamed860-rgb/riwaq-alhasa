import { useState } from "react";
import { useI18n } from "@/lib/i18n";

export function CompareSlider({ before, after, beforeLabel, afterLabel }: { before: string; after: string; beforeLabel: string; afterLabel: string }) {
  const [pos, setPos] = useState(50);
  const { t } = useI18n();
  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-muted select-none" dir="ltr">
      <img src={after} alt={afterLabel} className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <img src={before} alt={beforeLabel} className="absolute inset-0 size-full object-cover" />
      </div>
      <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-background shadow" style={{ left: `${pos}%` }} />
      <span className="absolute left-3 top-3 rounded-full bg-charcoal/80 px-2 py-0.5 text-xs text-sand">{beforeLabel}</span>
      <span className="absolute right-3 top-3 rounded-full bg-charcoal/80 px-2 py-0.5 text-xs text-sand">{afterLabel}</span>
      <input type="range" min={0} max={100} value={pos} onChange={(e) => setPos(Number(e.target.value))} aria-label={t("nav_compare")} className="absolute inset-x-0 bottom-3 mx-auto w-2/3 accent-primary" />
    </div>
  );
}
