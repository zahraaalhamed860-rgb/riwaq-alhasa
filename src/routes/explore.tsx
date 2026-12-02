import { addLocalBuilding } from "@/lib/local-buildings";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useI18n, pick } from "@/lib/i18n";
import { buildingsQuery } from "@/lib/data";
import { useUser } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { LazyMap } from "@/components/riwaq/LazyMap";
import { SeverityBadge } from "@/components/riwaq/SeverityBadge";
import { meta } from "@/lib/seo";

export const Route = createFileRoute("/explore")({
  validateSearch: (search: Record<string, unknown>): { add?: boolean } => (search["add"] === true || search["add"] === "true" ? { add: true } : {}),
  head: () => ({ meta: meta("Explore Heritage", "Interactive map and directory of Al-Ahsa heritage buildings with their latest assessment status.") }),
  loader: ({ context }) => context.queryClient.ensureQueryData(buildingsQuery()),
  component: Explore,
});

const statuses = ["all", "unknown", "low", "moderate", "high"] as const;

function Explore() {
  const { t, lang } = useI18n();
  const { data: buildings } = useSuspenseQuery(buildingsQuery());
  const navigate = useNavigate();
  const { user } = useUser();
  const qc = useQueryClient();
  const [status, setStatus] = useState<(typeof statuses)[number]>("all");
  const [area, setArea] = useState("all");
  const [q, setQ] = useState("");
  const [adding, setAdding] = useState(Route.useSearch().add === true);
  const [picked, setPicked] = useState<{ lat: number; lng: number } | null>(null);
  const [form, setForm] = useState({ name_ar: "", name_en: "", area: "", history_ar: "", history_en: "", materials_ar: "", materials_en: "" });

  const areas = useMemo(() => Array.from(new Set(buildings.map((b) => b.area))), [buildings]);
  const filtered = buildings.filter(
    (b) => (status === "all" || b.status === status) && (area === "all" || b.area === area) && (q === "" || (b.name_ar + b.name_en).toLowerCase().includes(q.toLowerCase())),
  );

  const add = useMutation({
    mutationFn: async () => {
      if (!picked || !form.name_ar.trim() || !form.name_en.trim()) throw new Error(lang === "ar" ? "أدخل الاسمين وحدد الموقع على الخريطة." : "Enter both names and choose a map location.");
      if (!user) {
        try { return addLocalBuilding({ ...form, ...picked, area: form.area.trim() }); }
        catch { throw new Error(lang === "ar" ? "تعذر الحفظ في المتصفح. تأكد من السماح بالتخزين وتوفر مساحة." : "Could not save locally. Check browser storage permissions and available space."); }
      }
      const { data, error } = await supabase
        .from("buildings")
        .insert({ ...form, area: form.area || "Al-Ahsa", history_ar: form.history_ar || null, history_en: form.history_en || null, materials_ar: form.materials_ar || null, materials_en: form.materials_en || null, lat: picked.lat, lng: picked.lng, created_by: user.id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (b) => {
      qc.invalidateQueries({ queryKey: ["buildings"] });
      toast.success(pick(lang, b.name_ar, b.name_en));
      navigate({ to: "/buildings/$id", params: { id: b.id } });
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-4xl">{t("nav_explore")}</h1>
        {!adding && <Button onClick={() => setAdding(true)}>{t("add_building")}</Button>}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("search")} className="max-w-xs" />
        <div className="flex flex-wrap gap-1 rounded-full border border-border p-1">
          {statuses.map((s) => (
            <button key={s} onClick={() => setStatus(s)} className={"rounded-full px-3 py-1 text-sm " + (status === s ? "bg-primary text-primary-foreground" : "text-muted-foreground")}>
              {s === "all" ? t("all") : t(`st_${s}`)}
            </button>
          ))}
        </div>
        <select value={area} onChange={(e) => setArea(e.target.value)} className="rounded-full border border-border bg-background px-3 text-sm" aria-label={t("area")}>
          <option value="all">{t("area")}: {t("all")}</option>
          {areas.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="relative z-0 overflow-hidden rounded-2xl border border-border shadow-soft">
          <LazyMap buildings={filtered} lang={lang} onOpen={(id) => navigate({ to: "/buildings/$id", params: { id } })} openLabel={t("view_profile")} {...(adding ? { onPick: (lat: number, lng: number) => setPicked({ lat, lng }), picked } : {})} className="h-[560px] w-full" />
        </div>
        <div className="space-y-3">
          {adding ? (
            <form className="space-y-3 rounded-2xl border border-border bg-card p-5" onSubmit={(e) => { e.preventDefault(); add.mutate(); }}>
              <p className="rounded-lg bg-secondary p-3 text-xs">{user ? (lang === "ar" ? "سيُحفظ المبنى في قاعدة البيانات بحسابك الحالي." : "This building will be saved to your account in the database.") : (lang === "ar" ? "سيُحفظ المبنى في هذا المتصفح فقط. حذف بيانات المتصفح يحذف المباني المحلية. حدّد موقعه بالضغط على الخريطة." : "Saved only in this browser. Clearing browser data removes local buildings. Click the map to select its location.")}</p>
              <p className="text-sm text-accent">{picked ? `${t("coords")}: ${picked.lat.toFixed(5)}, ${picked.lng.toFixed(5)}` : t("click_map")}</p>
              {(["name_ar", "name_en", "area"] as const).map((k) => (
                <div key={k} className="space-y-1">
                  <Label htmlFor={k}>{k === "area" ? t("area") : t(k)}</Label>
                  <Input id={k} required={k !== "area"} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} dir={k === "name_ar" ? "rtl" : "ltr"} />
                </div>
              ))}
              <Label>{t("history")}</Label>
              <Textarea placeholder="AR" dir="rtl" value={form.history_ar} onChange={(e) => setForm({ ...form, history_ar: e.target.value })} />
              <Textarea placeholder="EN" dir="ltr" value={form.history_en} onChange={(e) => setForm({ ...form, history_en: e.target.value })} />
              <Label>{t("materials")}</Label>
              <Input placeholder="AR" dir="rtl" value={form.materials_ar} onChange={(e) => setForm({ ...form, materials_ar: e.target.value })} />
              <Input placeholder="EN" dir="ltr" value={form.materials_en} onChange={(e) => setForm({ ...form, materials_en: e.target.value })} />
              <div className="flex gap-2">
                <Button type="submit" disabled={!picked || add.isPending}>{t("save")}</Button>
                <Button type="button" variant="ghost" onClick={() => { setAdding(false); setPicked(null); }}>{t("cancel")}</Button>
              </div>
            </form>
          ) : (
            filtered.map((b) => (
              <Link key={b.id} to="/buildings/$id" params={{ id: b.id }} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-border bg-card p-4 transition hover:shadow-soft">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{pick(lang, b.name_ar, b.name_en)}</p>
                  <p className="truncate text-xs text-muted-foreground">{b.area}</p>
                </div>
                <SeverityBadge value={b.status} />
              </Link>
            ))
          )}
          {!adding && filtered.length === 0 && <p className="text-sm text-muted-foreground">{t("empty")}</p>}
        </div>
      </div>
    </div>
  );
}
