import { useQuery } from "@tanstack/react-query";
import { useSession } from "@/hooks/useSession";
import { configurationQueryKey } from "@/lib/configuration-events";
import type { ConfigDomainId } from "@/lib/config-domains";

/** One account-scoped, deduplicated read policy for all central settings projections. */
export function useConfigurationQuery<T>(domain: ConfigDomainId, resource: string, load: () => Promise<T>) {
  const { session } = useSession();
  const userId = session?.user.id ?? null;
  return useQuery({
    queryKey: configurationQueryKey(userId, domain, resource),
    queryFn: load,
    enabled: Boolean(userId),
    staleTime: 60_000,
    refetchInterval: 60_000,
    refetchOnWindowFocus: "always",
    retry: false,
  });
}