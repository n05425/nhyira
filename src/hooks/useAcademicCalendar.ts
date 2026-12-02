import { useServerFn } from "@tanstack/react-start";
import { getAcademicCalendar } from "@/lib/config.functions";
import { useConfigurationQuery } from "@/hooks/useConfigurationQuery";
import { configurationChanged } from "@/lib/configuration-events";
import {
  MODE_LABEL,
  currentPeriod,
  defaultCalendar,
  withStatus,
} from "@/lib/academic-calendar";

export function invalidateAcademicCalendar() {
  configurationChanged("academic-configuration");
}

/** The configured academic calendar with live period statuses (60s cache). */
export function useAcademicCalendar() {
  const load = useServerFn(getAcademicCalendar);
  const result = useConfigurationQuery("academic-configuration", "calendar", () => load());
  const cal = result.data ?? defaultCalendar();
  return {
    calendar: cal,
    labels: MODE_LABEL[cal.mode],
    periods: withStatus(cal),
    current: currentPeriod(cal),
  };
}
