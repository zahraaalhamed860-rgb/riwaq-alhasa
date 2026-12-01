import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";
import { meta } from "@/lib/seo";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: meta("Reset password", "Set a new RIWAQ password.") }),
  component: Reset,
});

function Reset() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [pw, setPw] = useState("");
  return (
    <form className="mx-auto mt-16 max-w-md space-y-4 rounded-2xl border border-border bg-card p-8" onSubmit={async (e) => {
      e.preventDefault();
      const { error } = await supabase.auth.updateUser({ password: pw });
      if (error) toast.error(error.message); else navigate({ to: "/" });
    }}>
      <h1 className="font-display text-2xl">{t("new_password")}</h1>
      <Input type="password" minLength={6} required dir="ltr" value={pw} onChange={(e) => setPw(e.target.value)} aria-label={t("new_password")} />
      <Button type="submit" className="w-full">{t("save")}</Button>
    </form>
  );
}
