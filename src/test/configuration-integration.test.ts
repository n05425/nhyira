import { describe, expect, it, vi } from "vitest";
import { configurationChanged, configurationQueryKey, subscribeConfigurationChanges } from "@/lib/configuration-events";
import { loadOperationsRules } from "@/lib/operations-rules.server";
import { OPS_FEATURE_KEY, defaultOpsRules } from "@/lib/operations-rules";

function settingsClient(features: unknown, schoolError = false) {
  const eq = vi.fn((col: string, value: string) => ({
    eq: () => ({ maybeSingle: async () => ({ data: { id: value, name: "A", currency: "GHS", locale: "en" }, error: null }) }),
    maybeSingle: async () => ({ data: { school_id: value, features }, error: null }),
    col,
  }));
  return {
    eq,
    rpc: vi.fn(async () => ({ data: schoolError ? null : "school-a", error: schoolError ? { message: "x" } : null })),
    from: vi.fn(() => ({ select: () => ({ eq }) })),
  };
}

describe("central configuration integration", () => {
  it("reads Operations rules only for the authenticated school", async () => {
    const rules = { ...defaultOpsRules(), library: [{ key: "max-loans", label: "Books", value: 7 }] };
    const client = settingsClient({ [OPS_FEATURE_KEY]: rules });
    const loaded = await loadOperationsRules(client);
    expect(loaded.library[0]?.value).toBe(7);
    expect(client.eq).toHaveBeenCalledWith("school_id", "school-a");
  });
  it("fails closed when school membership cannot be resolved", async () => {
    await expect(loadOperationsRules(settingsClient({}, true))).rejects.toThrow("unambiguous school membership");
  });
  it("separates cached settings per signed-in account", () => {
    expect(configurationQueryKey("user-a", "operations-configuration", "rules")).not.toEqual(
      configurationQueryKey("user-b", "operations-configuration", "rules"),
    );
  });
  it("notifies dependent modules when a domain is saved", () => {
    const seen: string[] = [];
    const stop = subscribeConfigurationChanges((c) => seen.push(c.domain));
    configurationChanged("academic-configuration");
    stop();
    configurationChanged("operations-configuration");
    expect(seen).toEqual(["academic-configuration"]);
  });
});
