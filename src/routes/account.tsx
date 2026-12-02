import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useI18n, pick } from "@/lib/i18n";
import { useUser } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { SignInCta } from "@/components/riwaq/SignInCta";
import { SeverityBadge } from "@/components/riwaq/SeverityBadge";
import { meta } from "@/lib/seo";
import { QueryState } from "@/components/riwaq/RecordViews";

export const Route = createFileRoute("/account")({
  head: () => ({ meta: [...meta("My account", "Your saved buildings and records."), { name: "robots", content: "noindex" }] }),
  component: Account,
});

function Account() {
  const { t, lang } = useI18n();
  const { user, ready } = useUser();
  const saved = useQuery({
    queryKey: ["saved", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from("saved_buildings").select("building_id, buildings(*)").eq("user_id", user!.id);
      if (error) throw error;
      return data;
    },
  });
  const mine = useQuery({
    queryKey: ["my-assessments", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from("assessments").select("*").eq("created_by", user!.id).order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  if (!ready) return <p className="p-10 text-center">{t("loading")}</p>;
  if (!user) return <div className="mx-auto max-w-md py-16"><SignInCta /></div>;
  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-6">
      <h1 className="font-display text-4xl">{t("nav_account")}</h1>
      <p className="text-muted-foreground" dir="ltr">{user.email}</p>
      <section>
        <h2 className="mb-3 text-xl font-semibold">{t("my_saved")}</h2>
        <QueryState pending={saved.isPending} error={saved.isError} retry={() => saved.refetch()} />
        {saved.data?.length ? saved.data.map((s) => s.buildings && (
          <Link key={s.building_id} to="/buildings/$id" params={{ id: s.building_id }} className="mb-2 block rounded-xl border border-border bg-card p-4">{pick(lang, s.buildings.name_ar, s.buildings.name_en)}</Link>
        )) : !saved.isPending && !saved.isError && <p className="text-sm text-muted-foreground">{t("empty")}</p>}
      </section>
      <section>
        <h2 className="mb-3 text-xl font-semibold">{t("my_records")}</h2>
        <QueryState pending={mine.isPending} error={mine.isError} retry={() => mine.refetch()} />
        {mine.data?.length ? mine.data.map((a) => (
          <Link key={a.id} to="/buildings/$id" params={{ id: a.building_id }} className="mb-2 flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
            <span className="min-w-0 truncate">{a.summary}</span><SeverityBadge value={a.severity} />
          </Link>
        )) : !mine.isPending && !mine.isError && <p className="text-sm text-muted-foreground">{t("empty")}</p>}
      </section>
    </div>
  );
}
