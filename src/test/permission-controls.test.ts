import { describe, it, expect } from "vitest";
import { moduleControlAllowed } from "@/lib/permission-controls";
import type { AccessOperation } from "@/lib/role-governance";

const projection = (actions: AccessOperation[]) => [{ moduleId: "library", actions }];
const enabled = (actions: AccessOperation[]) =>
  (["create", "update", "delete", "export", "import"] as const).filter((op) => moduleControlAllowed(projection(actions), "library", op));

describe("module buttons follow granted operations", () => {
  it("View only disables Add, Edit, Delete, Export and Import", () => {
    expect(enabled(["read"])).toEqual([]);
  });
  it("View, Add and Edit disables Delete, Export and Import", () => {
    expect(enabled(["read", "create", "update"])).toEqual(["create", "update"]);
  });
  it("View, Add, Edit and Delete disables Export and Import", () => {
    expect(enabled(["read", "create", "update", "delete"])).toEqual(["create", "update", "delete"]);
  });
  it("disables every action when View is missing", () => {
    expect(enabled(["create", "update", "delete", "export", "import"])).toEqual([]);
  });
  it("import buttons need Import and Add together", () => {
    const p = [{ moduleId: "financial-management", actions: ["read", "import"] as AccessOperation[] }];
    expect(moduleControlAllowed(p, "financial-management", { operation: "finance:importStaffPayroll" })).toBe(false);
    p[0]!.actions.push("create");
    expect(moduleControlAllowed(p, "financial-management", { operation: "finance:importStaffPayroll" })).toBe(true);
  });
});
