import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { resolveProvisionedSchool } from "./school.server";
import { classLevelResolver } from "./education-levels";

/** School-bound catalog for operational reads and writes, including historical classes. */
export async function loadEducationCatalog(supabase: SupabaseClient<Database>) {
  const school = await resolveProvisionedSchool(supabase);
  if (!school) throw new Error("School education configuration is unavailable.");

  const { data: configured, error: schoolError } = await supabase
    .from("schools").select("level_codes").eq("id", school.id).single();
  if (schoolError || !configured) throw new Error("Could not read the school's configured education levels.");

  type ClassRow = Pick<Database["public"]["Tables"]["school_classes"]["Row"], "id" | "name" | "level_code" | "active">;
  const classes: ClassRow[] = [];
  // Read in ordered pages rather than silently losing catalog rows at the API cap.
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await supabase.from("school_classes")
      .select("id, name, level_code, active").eq("school_id", school.id)
      .order("sort_order").order("id").range(offset, offset + 499);
    if (error) throw new Error("Could not read the school's class catalog.");
    classes.push(...(data ?? []));
    if ((data?.length ?? 0) < 500) break;
  }

  const codes = [...new Set([...configured.level_codes, ...classes.map((row) => row.level_code)])];
  const { data: rows, error: levelError } = codes.length
    ? await supabase.from("education_levels").select("code, name, active, sort_order")
        .in("code", codes).order("sort_order").order("code")
    : { data: [], error: null };
  if (levelError) throw new Error("Could not read the education-level catalog.");
  const levels = rows ?? [];
  if (codes.some((code) => !levels.some((level) => level.code === code))) {
    throw new Error("An education level referenced by this school is missing from the catalog.");
  }
  const billingLevels = levels.filter((level) => level.active && configured.level_codes.includes(level.code));
  const billingCodes = new Set(billingLevels.map((level) => level.code));
  const billingClasses = classes.filter((row) => row.active && billingCodes.has(row.level_code));
  return {
    school,
    levels,
    classes,
    classCatalog: classes.map((row) => ({ name: row.name, levelCode: row.level_code })),
    billingLevels,
    billingClasses,
    billingClassCatalog: billingClasses.map((row) => ({ name: row.name, levelCode: row.level_code })),
  };
}

/** Existing finance callers reuse the same tenant-bound catalog and exact-name policy. */
export async function classLevelCode(supabase: SupabaseClient<Database>, className: string | null | undefined): Promise<string | null> {
  if (!className) return null;
  const catalog = await loadEducationCatalog(supabase);
  return classLevelResolver(catalog.classCatalog)(className);
}