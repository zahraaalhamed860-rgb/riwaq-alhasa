import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export function useUser() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let active = true;
    let authEventReceived = false;
    const { data } = supabase.auth.onAuthStateChange((_e, session) => {
      authEventReceived = true;
      if (active) { setUser(session?.user ?? null); setReady(true); }
    });
    supabase.auth.getUser().then(({ data }) => {
      if (active && !authEventReceived) { setUser(data.user); setReady(true); }
    }).catch(() => {
      if (active && !authEventReceived) { setUser(null); setReady(true); }
    });
    return () => { active = false; data.subscription.unsubscribe(); };
  }, []);
  return { user, ready };
}
