import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { describe, expect, it } from "vitest";
import { classLevelCode, loadEducationCatalog } from "@/lib/education-levels.server";

const codes = ["early-years", "primary", "junior-secondary", "senior-secondary", "tvet", "tertiary", "continuing", "custom-level"];
type Row = Record<string, unknown>;

function catalogClient(options: { missingMembership?: boolean; failedTable?: string; missingLevel?: boolean; manyClasses?: boolean } = {}) {
  const tables: Record<string, Row[]> = {
    schools: [{ id: "school-a", name: "School A", active: true, currency: "GHS", locale: "en", level_codes: codes }],
    education_levels: [...codes, "retired"].map((code, sort_order) => ({ code, name: code, active: code !== "retired", sort_order })),
    school_classes: [
      { id: "a1", school_id: "school-a", name: "Engineering", level_code: "tertiary", active: true },
      { id: "old", school_id: "school-a", name: "Old Course", level_code: "retired", active: false },
      { id: "b1", school_id: "school-b", name: "Engineering", level_code: "primary", active: true },
    ],
  };
  if (options.manyClasses) {
    tables["school_classes"] = Array.from({ length: 501 }, (_, i) => ({ id: `a${i}`, school_id: "school-a", name: `Course ${i}`, level_code: "tertiary", active: true }));
  }
  if (options.missingLevel) tables["education_levels"] = tables["education_levels"]?.filter((row) => row["code"] !== "tertiary") ?? [];
  const filters: Array<{ table: string; column: string; value: unknown }> = [];
  const ranges: Array<[number, number]> = [];
  const client = {
    rpc: async () => ({ data: options.missingMembership ? null : "school-a", error: null }),
    from(table: string) {
      let rows = tables[table] ?? [];
      const result = () => ({ data: rows, error: options.failedTable === table ? { message: "read failed" } : null });
      const query = {
        select: (_columns: string) => query,
        eq(column: string, value: unknown) {
          filters.push({ table, column, value });
          rows = rows.filter((row) => row[column] === value);
          return query;
        },
        in(column: string, values: string[]) {
          rows = rows.filter((row) => values.includes(String(row[column])));
          return query;
        },
        order: (_column: string) => query,
        single: async () => ({ ...result(), data: rows[0] ?? null }),
        maybeSingle: async () => ({ ...result(), data: rows[0] ?? null }),
        range: async (start: number, end: number) => {
          ranges.push([start, end]);
          return { ...result(), data: rows.slice(start, end + 1) };
        },
        then: (resolve: (value: ReturnType<typeof result>) => unknown) => Promise.resolve(result()).then(resolve),
      };
      return query;
    },
  };
  return { client: client as unknown as SupabaseClient<Database>, filters, ranges };
}

describe("school-bound education catalog", () => {
  it("preserves every existing seeded level and arbitrary custom levels", async () => {
    const { client } = catalogClient();
    const catalog = await loadEducationCatalog(client);
    expect(catalog.billingLevels.map((level) => level.code)).toEqual(codes);
    expect(catalog.billingLevels).toHaveLength(8);
  });
  it("isolates class resolution to the active membership's school", async () => {
    const { client, filters } = catalogClient();
    expect(await classLevelCode(client, "Engineering")).toBe("tertiary");
    expect(filters).toContainEqual({ table: "school_classes", column: "school_id", value: "school-a" });
  });
  it("retains inactive classes for invoice history but excludes them from new billing", async () => {
    const catalog = await loadEducationCatalog(catalogClient().client);
    expect(catalog.classCatalog).toContainEqual({ name: "Old Course", levelCode: "retired" });
    expect(catalog.billingClassCatalog).toEqual([{ name: "Engineering", levelCode: "tertiary" }]);
    expect(catalog.levels.map((level) => level.code)).toContain("retired");
    expect(catalog.billingLevels.map((level) => level.code)).not.toContain("retired");
  });
  it("never treats wildcard class input as ownership of another class", async () => {
    expect(await classLevelCode(catalogClient().client, "%Engineering%")).toBeNull();
  });
  it("reads large class catalogs in complete ordered pages", async () => {
    const { client, ranges } = catalogClient({ manyClasses: true });
    expect((await loadEducationCatalog(client)).classCatalog).toHaveLength(501);
    expect(ranges).toEqual([[0, 499], [500, 999]]);
  });
  it("fails closed when membership is unavailable", async () => {
    await expect(loadEducationCatalog(catalogClient({ missingMembership: true }).client)).rejects.toThrow("unambiguous school membership");
  });
  it.each(["school_classes", "education_levels"])("does not replace failed %s reads with a fallback catalog", async (failedTable) => {
    await expect(loadEducationCatalog(catalogClient({ failedTable }).client)).rejects.toThrow("Could not read");
  });
  it("rejects dangling level references rather than inventing a replacement", async () => {
    await expect(loadEducationCatalog(catalogClient({ missingLevel: true }).client)).rejects.toThrow("missing from the catalog");
  });
});