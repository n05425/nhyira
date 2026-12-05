import { describe, it, expect } from "vitest";
import { amountForLevel, appliesToLevel, classLevelResolver, levelOfClass, subjectsForClass } from "@/lib/education-levels";

const classes = [{ name: "JHS 1", levelCode: "JHS" }, { name: "SHS 1", levelCode: "SHS" }];
const subjects = [{ name: "Maths", levelCode: "JHS" }, { name: "Elective Physics", levelCode: "SHS" }];

describe("education level scoping", () => {
  it("a class offers only subjects of its own level", () => {
    expect(subjectsForClass(subjects, classes, "JHS 1")).toEqual(["Maths"]);
  });
  it("finds a class level case-insensitively", () => {
    expect(levelOfClass(classes, "shs 1")).toBe("SHS");
  });
  it("an unscoped charge applies to every level", () => {
    expect(appliesToLevel("", "JHS")).toBe(true);
  });
  it("a scoped charge does not apply to other levels", () => {
    expect(appliesToLevel("SHS:800", "JHS")).toBe(false);
  });
  it("a level amount overrides the base amount", () => {
    expect(amountForLevel({ amount: 500, levels: "JHS,SHS:800" }, "SHS")).toBe(800);
    expect(amountForLevel({ amount: 500, levels: "JHS,SHS:800" }, "JHS")).toBe(500);
  });
  it.each(["early-years", "primary", "junior-secondary", "senior-secondary", "tvet", "tertiary", "continuing", "custom-level"])(
    "preserves catalog-based resolution for %s without a fixed level shortlist", (levelCode) => {
      const catalog = [{ name: "Cohort Alpha", levelCode }];
      expect(classLevelResolver(catalog)(" cohort ALPHA ")).toBe(levelCode);
    },
  );
  it("never guesses Primary from an unknown class", () => {
    expect(classLevelResolver(classes)("Primary 99")).toBeNull();
    expect(classLevelResolver(classes)(null)).toBeNull();
  });
  it("fails closed for normalized class names mapped to different levels", () => {
    expect(classLevelResolver([{ name: "Alpha", levelCode: "tvet" }, { name: " ALPHA ", levelCode: "tertiary" }])("Alpha")).toBeNull();
  });
  it("compares financial scope codes consistently without changing catalog codes", () => {
    expect(appliesToLevel("TERTIARY:2200", "tertiary")).toBe(true);
    expect(amountForLevel({ amount: 900, levels: "TERTIARY:2200" }, "tertiary")).toBe(2200);
  });
});
