import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";
import { meta } from "@/lib/seo";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: meta("Sign in", "Sign in or create a RIWAQ Al-Ahsa account.") }),
  component: Auth,
});

function Auth() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up" | "reset">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "in") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate({ to: "/" });
      } else if (mode === "up") {
        const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin, data: { display_name: name } } });
        if (error) throw error;
        toast.success(t("check_email"));
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        if (error) throw error;
        toast.success(t("reset_sent"));
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <form onSubmit={submit} className="space-y-4 rounded-2xl border border-border bg-card p-8 shadow-soft">
        <h1 className="font-display text-3xl">{mode === "up" ? t("sign_up") : mode === "reset" ? t("forgot") : t("sign_in")}</h1>
        {mode === "up" && (
          <div className="space-y-1"><Label htmlFor="name">{t("display_name")}</Label><Input id="name" value={name} onChange={(e) => setName(e.target.value)} /></div>
        )}
        <div className="space-y-1"><Label htmlFor="email">{t("email")}</Label><Input id="email" type="email" required dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        {mode !== "reset" && (
          <div className="space-y-1"><Label htmlFor="pw">{t("password")}</Label><Input id="pw" type="password" required minLength={6} dir="ltr" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
        )}
        <Button type="submit" className="w-full" disabled={busy}>{mode === "up" ? t("sign_up") : mode === "reset" ? t("send_reset") : t("sign_in")}</Button>
        <div className="flex justify-between text-sm">
          <button type="button" className="text-primary" onClick={() => setMode(mode === "up" ? "in" : "up")}>{mode === "up" ? `${t("have_account")} ${t("sign_in")}` : `${t("no_account")} ${t("sign_up")}`}</button>
          {mode === "in" && <button type="button" className="text-muted-foreground" onClick={() => setMode("reset")}>{t("forgot")}</button>}
        </div>
      </form>
    </div>
  );
}
