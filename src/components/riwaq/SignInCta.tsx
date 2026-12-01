import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export function SignInCta() {
  const { t } = useI18n();
  return (
    <div className="rounded-2xl border border-dashed border-accent/50 bg-secondary/40 p-6 text-center">
      <p className="mb-3 text-sm">{t("need_signin")}</p>
      <Button asChild><Link to="/auth">{t("sign_in")}</Link></Button>
    </div>
  );
}
