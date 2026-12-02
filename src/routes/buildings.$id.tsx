import { isLocalBuilding } from "@/lib/local-buildings";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { buildingQuery, imagesQuery, assessmentsQuery } from "@/lib/data";
import { useI18n, pick } from "@/lib/i18n";
import { useUser } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { WeatherPanel } from "@/components/riwaq/WeatherPanel";
import { AssessmentView, Page, QueryState } from "@/components/riwaq/RecordViews";
import { SeverityBadge } from "@/components/riwaq/SeverityBadge";
import { Button } from "@/components/ui/button";
import { meta } from "@/lib/seo";

export const Route = createFileRoute("/buildings/$id")({
  head: () => ({
    meta: meta(
      "Building profile",
      "Heritage building, photographs, weather and assessment history.",
    ),
  }),
  component: Profile,
});
function Profile() {
  const { id } = Route.useParams();
  const { t, lang } = useI18n();
  const { user } = useUser();
  const qc = useQueryClient();
  const building = useQuery(buildingQuery(id));
  const images = useQuery(imagesQuery(id));
  const assessments = useQuery(assessmentsQuery(id));
  const saved = useQuery({
    queryKey: ["saved-building", user?.id, id],
    enabled: !!user && !isLocalBuilding(id),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("saved_buildings")
        .select("building_id")
        .eq("user_id", user!.id)
        .eq("building_id", id)
        .maybeSingle();
      if (error) throw error;
      return !!data;
    },
  });
  const save = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error(t("need_signin"));
      const { error } = await supabase
        .from("saved_buildings")
        .upsert(
          { user_id: user.id, building_id: id },
          { onConflict: "user_id,building_id", ignoreDuplicates: true },
        );
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["saved-building"] });
      qc.invalidateQueries({ queryKey: ["saved"] });
    },
    onError: () => toast.error(t("save_failed")),
  });
  if (building.isPending || building.isError)
    return (
      <Page title={t("view_profile")}>
        <QueryState
          pending={building.isPending}
          error={building.isError}
          retry={() => building.refetch()}
        />
      </Page>
    );
  const b = building.data;
  if (!b)
    return (
      <Page title={t("not_found")}>
        <Link to="/explore">{t("nav_explore")}</Link>
      </Page>
    );
  return (
    <Page title={pick(lang, b.name_ar, b.name_en)}>
      {isLocalBuilding(id) && <p className="rounded-lg bg-secondary p-3 text-sm">{lang === "ar" ? "مبنى محلي محفوظ في هذا المتصفح فقط؛ لم يُرفع إلى قاعدة البيانات." : "Local building saved only in this browser; not uploaded to the database."}</p>}
      <div className="flex flex-wrap items-center gap-3">
        <SeverityBadge value={b.status} />
        <span>{b.area}</span>
        {user && !isLocalBuilding(id) && (
          <Button
            variant="outline"
            disabled={save.isPending || saved.isPending || saved.isError || saved.data}
            onClick={() => save.mutate()}
          >
            {saved.data ? t("saved") : t("save_building")}
          </Button>
        )}
      </div>
      <QueryState pending={false} error={saved.isError} retry={() => saved.refetch()} />
      <div className="grid gap-6 md:grid-cols-2">
        {(["history", "materials"] as const).map((key) => (
          <section key={key} className="rounded-2xl border border-border bg-card p-6">
            <h2 className="mb-3 text-xl font-semibold">{t(key)}</h2>
            <p>
              {pick(
                lang,
                b[(key + "_ar") as "history_ar" | "materials_ar"],
                b[(key + "_en") as "history_en" | "materials_en"],
              ) || t("not_recorded")}
            </p>
          </section>
        ))}
      </div>
      {!isLocalBuilding(id) && <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link to="/analyze" search={{ building: id }}>
            {t("cta_analyze")}
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/compare" search={{ building: id }}>
            {t("nav_compare")}
          </Link>
        </Button>
      </div>}
      <h2 className="text-2xl font-semibold">{t("weather")}</h2>
      <WeatherPanel lat={b.lat} lng={b.lng} />
      <h2 className="text-2xl font-semibold">{t("gallery")}</h2>
      <QueryState
        pending={images.isPending}
        error={images.isError}
        retry={() => images.refetch()}
      />
      {images.data?.length === 0 && <p>{t("no_images")}</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {images.data?.map((image) => (
          <figure key={image.id} className="overflow-hidden rounded-xl border border-border">
            {image.url ? (
              <img
                src={image.url}
                alt={image.wall_label || t("gallery")}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover"
              />
            ) : (
              <p className="p-6">{t("image_unavailable")}</p>
            )}
            <figcaption className="p-3 text-sm">
              {image.wall_label} · {image.taken_at}
            </figcaption>
          </figure>
        ))}
      </div>
      <h2 className="text-2xl font-semibold">{t("history_list")}</h2>
      <QueryState
        pending={assessments.isPending}
        error={assessments.isError}
        retry={() => assessments.refetch()}
      />
      {assessments.data?.length === 0 && <p>{t("no_assess")}</p>}
      {assessments.data?.map((a) => (
        <AssessmentView key={a.id} assessment={a} />
      ))}
    </Page>
  );
}
