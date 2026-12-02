import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Landmark, ShieldAlert, ClipboardCheck, CloudSun, ArrowUpLeft, ArrowUpRight, Search, MapPinned, Droplets } from "lucide-react";
import { useI18n, pick } from "@/lib/i18n";
import { buildingsQuery } from "@/lib/data";
import { weatherQuery } from "@/lib/weather";
import { LazyMap } from "@/components/riwaq/LazyMap";
import { SeverityBadge } from "@/components/riwaq/SeverityBadge";
import { QueryState } from "@/components/riwaq/RecordViews";

export const Route = createFileRoute("/overview")({
  head: () => ({ meta: [
    { title: "RIWAQ Al-Ahsa | رِواق الأحساء" },
    { name: "description", content: "Heritage monitoring in Al-Ahsa. Building records, assessment status, interactive map and environmental data." },
  ] }),
  component: Index,
});

function Index() {
  const { t, lang } = useI18n();
  const tr = (ar: string, en: string) => lang === "ar" ? ar : en;
  const buildings = useQuery(buildingsQuery());
  const weather = useQuery(weatherQuery(25.42, 49.62));
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const list = buildings.data ?? [];
  const attention = list.filter(b => b.status === "high" || b.status === "moderate").length;
  const assessed = list.filter(b => ["low", "moderate", "high"].includes(b.status)).length;
  const filtered = list.filter(b => (
    filter === "all" || (filter === "attention" ? ["high", "moderate"].includes(b.status) : ["low", "moderate", "high"].includes(b.status))
  ) && (b.name_ar + " " + b.name_en + " " + b.area).toLowerCase().includes(search.trim().toLowerCase()));
  const mapped = filtered.filter(b => Number.isFinite(b.lat) && Number.isFinite(b.lng) && Math.abs(b.lat) <= 90 && Math.abs(b.lng) <= 180);
  const count = (value: number) => buildings.isError || buildings.isPending ? "—" : value.toLocaleString(lang === "ar" ? "ar-SA" : "en-GB");
  const Arrow = lang === "ar" ? ArrowUpLeft : ArrowUpRight;
  const current = weather.data?.current;
  const stats = [
    { id: "all", icon: Landmark, label: tr("المباني المسجّلة", "Registered buildings"), value: count(list.length), note: tr("ذاكرة الأحساء في مكان واحد", "Al-Ahsa's heritage, in one place"), tone: "palm" },
    { id: "attention", icon: ShieldAlert, label: tr("تحتاج انتباهًا", "Need attention"), value: count(attention), note: tr("حالة مسجّلة متوسطة أو مرتفعة", "Moderate or high recorded status"), tone: "clay" },
    { id: "assessed", icon: ClipboardCheck, label: tr("مبانٍ مقيّمة", "Assessed buildings"), value: count(assessed), note: tr("لها مستوى حالة معروف في السجل", "With a known status in the directory"), tone: "sand" },
  ];
  return (
    <main className="heritage-home">
      <section className="heritage-intro">
        <div className="heritage-intro-copy">
          <p className="heritage-eyebrow"><Landmark size={14}/>{tr("رِواق الأحساء · مرصد التراث", "RIWAQ AL-AHSA · HERITAGE OBSERVATORY")}</p>
          <h1>{tr("صورة أوضح لحالة تراثنا", "A clearer view of our heritage")}</h1>
          <p className="heritage-lead">{tr("المباني، أولويات الفحص والطقس — في نظرة واحدة.", "Buildings, inspection priorities and weather — at a glance.")}</p>
        </div>
        <Link to="/about" className="heritage-text-link">{tr("عن المرصد", "About the observatory")}<Arrow size={16}/></Link>
      </section>

      <section className="heritage-overview" aria-label={tr("نظرة عامة", "Overview")}>
        {stats.map(s => (
          <button key={s.id} type="button" aria-pressed={filter === s.id} className={"heritage-stat " + s.tone} onClick={() => { setFilter(s.id); document.getElementById("heritage-map")?.scrollIntoView({ behavior: "smooth" }); }}>
            <div className="heritage-stat-top"><span>{s.label}</span><s.icon size={21} /></div>
            <strong>{s.value}</strong><p>{s.note}</p>
          </button>
        ))}
        <a href="#home-weather" className="heritage-stat weather">
          <div className="heritage-stat-top"><span>{tr("طقس الأحساء", "Al-Ahsa weather")}</span><CloudSun size={25} /></div>
          <strong dir="ltr">{current?.temperature != null ? current.temperature + "°" : "—"}</strong>
          <p>{weather.isPending ? t("loading") : weather.isError ? tr("الطقس غير متاح حاليًا", "Weather currently unavailable") : <><Droplets size={13} /> {tr("الرطوبة الجوية", "Air humidity")} {current?.humidity != null ? current.humidity + "%" : "—"}</>}</p>
        </a>
      </section>

      <section id="heritage-map" className="heritage-workspace">
        <div className="heritage-section-heading">
          <div><p className="heritage-eyebrow">{tr("نظرة من المكان", "A VIEW FROM THE GROUND")}</p><h2>{tr("خريطة الأثر", "Heritage at a glance")}</h2></div>
          <Link to="/explore" search={{ add: true }} className="heritage-primary">{tr("إضافة مبنى", "Add building")}</Link>
          <Link to="/explore" className="heritage-text-link">{tr("فتح الدليل الكامل", "Open full directory")}<Arrow size={17} /></Link>
        </div>
        <div className="heritage-map-layout">
          <aside className="heritage-directory">
            <div className="heritage-directory-head"><h3>{tr("المباني التراثية", "Heritage buildings")}</h3><span>{count(filtered.length)}</span></div>
            <label className="heritage-search"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder={tr("ابحث عن مبنى أو منطقة…", "Search a building or area…")} aria-label={tr("البحث عن مبنى", "Search buildings")} /></label>
            <div className="heritage-filters">{([
              ["all", tr("الكل", "All")], ["attention", tr("تحتاج انتباهًا", "Attention")], ["assessed", tr("مقيّمة", "Assessed")],
            ] as const).map(([id, label]) => <button type="button" key={id} aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>)}</div>
            <QueryState pending={buildings.isPending} error={buildings.isError} retry={() => buildings.refetch()} />
            <div className="heritage-building-list">
              {filtered.map((b, i) => <Link key={b.id} to="/buildings/$id" params={{ id: b.id }} className="heritage-building">
                <span className="heritage-building-number">{String(i + 1).padStart(2, "0")}</span>
                <div><h4>{pick(lang, b.name_ar, b.name_en)}</h4><p><MapPinned size={12}/>{b.area || tr("المنطقة غير محددة", "Area not specified")}</p><SeverityBadge value={b.status} /></div><Arrow size={17} />
              </Link>)}
              {!buildings.isPending && !buildings.isError && !filtered.length && <p className="p-6 text-sm text-muted-foreground">{tr("لا توجد مبانٍ مطابقة. جرّب تغيير البحث أو التصفية.", "No matching buildings. Try another search or filter.")}</p>}
            </div>
          </aside>
          <div className="heritage-map-card">
            <div className="heritage-map-caption"><span><MapPinned size={16}/>{tr("الأحساء، المملكة العربية السعودية", "Al-Ahsa, Saudi Arabia")}</span><span>{tr("خريطة تفاعلية", "Interactive map")}</span></div>
            <LazyMap buildings={mapped} lang={lang} openLabel={t("view_profile")} onOpen={id => navigate({ to: "/buildings/$id", params: { id } })} autoFit className="heritage-main-map" />
            <div className="heritage-map-legend">{(["low", "moderate", "high", "unknown"] as const).map(status => <span key={status}><i className={"legend-" + status}/>{t(`st_${status}`)}</span>)}</div>
            {mapped.length !== filtered.length && <p className="px-5 pb-3 text-xs">{tr("بعض المباني لا تتوفر لها إحداثيات صالحة للعرض.", "Some buildings do not have valid map coordinates.")}</p>}
          </div>
        </div>
      </section>
      <section id="home-weather" className="heritage-bottom">
        <div><CloudSun size={28}/><div><h3>{tr("البيئة المحيطة بالأثر", "The environment around our heritage")}</h3><p>{tr("طقس مركز الأحساء من Open-Meteo. الظروف الجوية تساعد على فهم المخاطر، ولا تقيس رطوبة الجدران.", "Weather for central Al-Ahsa from Open-Meteo. Environmental conditions inform risk; they do not measure wall moisture.")}</p>
          {current?.time && <p>{tr("وقت بيانات الطقس (الرياض): ", "Weather time (Riyadh): ")}<bdi>{current.time.replace("T", " ")}</bdi></p>}
          {weather.isError && <button className="heritage-text-link" onClick={() => weather.refetch()}>{t("retry")}</button>}
        </div></div>
        <Link to="/dashboard" className="heritage-text-link">{tr("عرض التفاصيل والمؤشرات", "View details and trends")}<Arrow size={18}/></Link>
      </section>
      <p className="heritage-footnote">{tr("الحالات المعروضة من السجلات المتاحة، وليست تشخيصًا إنشائيًا. المباني غير المقيّمة تظهر بحالة «غير معروف».", "Statuses reflect available records, not a structural diagnosis. Unassessed buildings are shown as unknown.")}</p>
    </main>
  );
}
