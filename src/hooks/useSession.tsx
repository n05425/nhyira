import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { subscribeConfigurationChanges } from "@/lib/configuration-events";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import type { AccessLevel, Role } from "@/lib/access";
import { useServerFn } from "@tanstack/react-start";
import { getMyPortalProfile } from "@/lib/role-governance.functions";

export interface PortalProfile {
  id: string;
  full_name: string;
  email: string;
  role: Role;
  access_level: AccessLevel;
  status: string;
  force_password_change: boolean;
  avatar_url?: string | null;
}

interface SessionState {
  session: Session | null;
  profile: PortalProfile | null;
  loading: boolean;
  refresh: () => Promise<void>;
}

const SessionContext = createContext<SessionState>({
  session: null,
  profile: null,
  loading: true,
  refresh: async () => {},
});

export function SessionProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const account = useRef<string | null>(null);
  const profileRequest = useRef(0);
  const fetchProfile = useServerFn(getMyPortalProfile);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<PortalProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = async (userId: string | undefined) => {
    const request = ++profileRequest.current;
    if (!userId) {
      setProfile(null);
      return;
    }
    try {
      const data = await fetchProfile();
      if (request === profileRequest.current) setProfile((data as PortalProfile | null) ?? null);
    } catch {
      if (request === profileRequest.current) setProfile(null);
    }
  };

  useEffect(() => {
    return subscribeConfigurationChanges(() => {
      // A settings change may affect any dependent operational projection.
      void queryClient.invalidateQueries();
    });
  }, [queryClient]);

  useEffect(() => {
    let active = true;
    const replaceAccount = (next: Session | null) => {
      const id = next?.user.id ?? null;
      if (account.current !== id) {
        account.current = id;
        ++profileRequest.current;
        setProfile(null);
        void queryClient.cancelQueries();
        queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== "branding" });
      }
      setSession(next);
    };
    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      if (!active) return;
      replaceAccount(next);
      void loadProfile(next?.user.id);
    });

    void supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      replaceAccount(data.session);
      await loadProfile(data.session?.user.id);
      setLoading(false);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const refresh = async () => {
    const { data } = await supabase.auth.getSession();
    setSession(data.session);
    await loadProfile(data.session?.user.id);
  };

  return (
    <SessionContext.Provider value={{ session, profile, loading, refresh }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  return useContext(SessionContext);
}
