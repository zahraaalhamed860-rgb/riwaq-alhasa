import { createFileRoute, redirect } from "@tanstack/react-router";

// Keep old bookmarks working after removing the sign-in and registration UI.
export const Route = createFileRoute("/auth")({
  beforeLoad: () => {
    throw redirect({ to: "/", replace: true });
  },
});