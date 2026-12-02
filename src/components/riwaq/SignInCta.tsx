import { useI18n } from "@/lib/i18n";

export function SignInCta() {
  const { lang } = useI18n();
  return (
    <div className="rounded-2xl border border-dashed border-accent/50 bg-secondary/40 p-6 text-center">
      <p className="text-sm">
        {lang === "ar"
          ? "هذه الميزة غير متاحة للزوار حاليًا. يمكنك استكشاف المباني وبيانات الطقس."
          : "This feature is currently unavailable to visitors. You can explore buildings and weather data."}
      </p>
    </div>
  );
}