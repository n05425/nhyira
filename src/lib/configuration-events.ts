import type { ConfigDomainId } from "@/lib/config-domains";

export type ConfigurationChange = { domain: ConfigDomainId };
const listeners = new Set<(change: ConfigurationChange) => void>();

/** Browser-safe refresh contract; never stores configuration or tenant records. */
export function configurationChanged(domain: ConfigDomainId) {
  for (const listener of listeners) listener({ domain });
}

export function subscribeConfigurationChanges(listener: (change: ConfigurationChange) => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

/** Membership is resolved on the server; never reuse another account's projection. */
export function configurationQueryKey(userId: string | null, domain: ConfigDomainId, resource: string) {
  return ["school-configuration", userId, domain, resource] as const;
}