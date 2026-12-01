import { ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense, type ComponentProps } from "react";

const Map = lazy(() => import("./BuildingMap"));

export function LazyMap(props: ComponentProps<typeof Map>) {
  const fallback = <div className={(props.className ?? "h-[520px] w-full") + " animate-pulse bg-muted"} />;
  return (
    <ClientOnly fallback={fallback}>
      <Suspense fallback={fallback}><Map {...props} /></Suspense>
    </ClientOnly>
  );
}
