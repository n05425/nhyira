import { readSchoolSettings } from "@/lib/school.server";
import { OPS_FEATURE_KEY, parseOpsRules } from "@/lib/operations-rules";

/** The sole authenticated Operations policy read, with tenant resolution and error propagation. */
export async function loadOperationsRules(supabase: any) {
  const settings = await readSchoolSettings(supabase);
  return parseOpsRules(settings?.features?.[OPS_FEATURE_KEY]);
}