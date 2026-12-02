import { useServerFn } from "@tanstack/react-start";
import { getOperationsRules } from "@/lib/config.functions";
import { defaultOpsRules } from "@/lib/operations-rules";
import { useConfigurationQuery } from "@/hooks/useConfigurationQuery";
import { configurationChanged } from "@/lib/configuration-events";

export function invalidateOperationsRules() {
  configurationChanged("operations-configuration");
}

/** Operations rules from Operations Configuration (60s cache). */
export function useOperationsRules() {
  const load = useServerFn(getOperationsRules);
  const result = useConfigurationQuery("operations-configuration", "rules", () => load());
  return result.data ?? defaultOpsRules();
}
