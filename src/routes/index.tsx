import { ThemeToggle } from "@/components/riwaq/ThemeToggle";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpLeft, ArrowUpRight, Languages, MapPinned, ScanLine, CloudSun } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { LogoMark } from "@/components/riwaq/Logo";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "رِواق الأحساء | RIWAQ — للأثر حكاية تستحق البقاء" },
    { name: "description", content: "Discover RIWAQ Al-Ahsa: heritage building records, interactive maps and environmental monitoring." },
  ] }),
  component: Welcome,
});

function Welcome() {
  const { lang, toggle, t } = useI18n();
  const tr = (ar: string, en: string) => lang === "ar" ? ar : en;
  const Arrow = lang === "ar" ? ArrowUpLeft : ArrowUpRight;
  return (
    <div className="riwaq-welcome">
      <header className="welcome-header">
        <Link to="/" className="welcome-brand" aria-label={t("brand")}>
          <LogoMark className="size-10" />
          <span><b>{tr("رِواق", "RIWAQ")}</b><small>{tr("الأحساء", "AL-AHSA")}</small></span>
        </Link>
        <span className="welcome-header-note">{tr("ذاكرة المكان. رؤية المستقبل.", "ROOTED IN HERITAGE. LOOKING AHEAD.")}</span>
        <div className="welcome-controls"><ThemeToggle /><button className="welcome-language" onClick={toggle} aria-label={t("switch_lang")}><Languages size={16}/>{t("switch_lang")}</button></div>
      </header>

      <section className="welcome-stage">
        <div className="welcome-copy">
          <p className="welcome-kicker"><span/>{tr("من الأحساء… ولأثرٍ يبقى", "FROM AL-AHSA. FOR A LASTING LEGACY.")}</p>
          <h1>{tr("للأثر حكاية", "Every place")}<br/><em>{tr("تستحق البقاء.", "has a story.")}</em></h1>
          <p className="welcome-description">{tr("بين جدران الطين وظلال النخيل، ذاكرة لا تُعوّض. نقرّب لك مشهد التراث، لنفهم حاله اليوم ونحافظ على حكايته للغد.", "Between earthen walls and palm shadows lives an irreplaceable memory. See our heritage more clearly, understand its condition today, and help preserve its story for tomorrow.")}</p>
          <div className="welcome-actions">
            <Link to="/overview" className="welcome-enter">{tr("ابدأ الاستكشاف", "Begin exploring")}<span><Arrow size={21}/></span></Link>
            <Link to="/about" className="welcome-about">{tr("اكتشف فكرة رِواق", "The story behind RIWAQ")}<Arrow size={16}/></Link>
          </div>
          <p className="welcome-access">{tr("استكشف الخريطة وسجلات المباني مباشرة، دون تسجيل دخول.", "Explore the map and building records directly. No sign-in required.")}</p>
        </div>

        <div className="welcome-visual" aria-hidden="true">
          <span className="welcome-orbit orbit-one"/>
          <span className="welcome-orbit orbit-two"/>
          <span className="welcome-visual-coordinate">AL-AHSA · 25.42° N / 49.62° E</span>
          <div className="welcome-arch">
            <div className="welcome-arch-inner">
              <div className="welcome-sun"/>
              <svg className="welcome-palms" viewBox="0 0 400 500" fill="none">
                <path d="M300 500Q280 310 270 175M270 180Q210 85 140 155M270 180Q325 85 395 155M270 180Q185 135 155 225M270 180Q345 135 380 230M270 180Q250 100 275 70" stroke="currentColor" strokeWidth="9" strokeLinecap="round"/>
                <path d="M70 500Q95 340 100 290M100 290Q45 220 5 270M100 290Q150 220 200 275M100 290Q40 265 25 330M100 290Q150 265 175 330" stroke="currentColor" strokeWidth="6" strokeLinecap="round"/>
              </svg>
              <div className="welcome-building rear-building"><i/><i/><i/></div>
              <div className="welcome-building front-building"><div className="welcome-door"/><i/><i/></div>
              <div className="welcome-dune"/>
            </div>
          </div>
          <div className="welcome-art-label"><span>01 / RIWAQ</span><p>{tr("أصالةٌ نرصدها. وإرثٌ نصونه.", "A heritage observed. A legacy preserved.")}</p></div>
          <div className="welcome-seal">رِواق<span>RIWAQ · AL AHSA</span></div>
        </div>
      </section>

      <footer className="welcome-footer">
        <p>{tr("من المكان، تبدأ المعرفة", "KNOWLEDGE BEGINS WITH PLACE")}</p>
        <div className="welcome-capabilities">
          <span><MapPinned size={17}/>{tr("خريطة التراث", "Heritage map")}</span>
          <span><ScanLine size={17}/>{tr("سجلات المباني", "Building records")}</span>
          <span><CloudSun size={18}/>{tr("رصد بيئي", "Environmental insight")}</span>
        </div>
        <span className="welcome-edition">{tr("الأحساء · المملكة العربية السعودية", "AL-AHSA · SAUDI ARABIA")}</span>
      </footer>
    </div>
  );
}
