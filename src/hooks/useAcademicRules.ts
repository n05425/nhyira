import { useServerFn } from "@tanstack/react-start";
import { getAcademicRules } from "@/lib/config.functions";
import { defaultRules } from "@/lib/academic-rules";
import { useConfigurationQuery } from "@/hooks/useConfigurationQuery";
import { configurationChanged } from "@/lib/configuration-events";

export function invalidateAcademicRules() {
  configurationChanged("academic-configuration");
}

/** Academic rules from Academic Configuration (60s cache). */
export function useAcademicRules() {
  const load = useServerFn(getAcademicRules);
  const result = useConfigurationQuery("academic-configuration", "rules", () => load());
  return result.data ?? defaultRules();
}
