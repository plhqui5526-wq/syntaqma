// Preparation-only test: actual application storage migration is not deployed.
import { describe, it, expect } from "vitest";
import { stageStorage } from "../../../api/database/cdm-b0/id-mapping.mjs";

describe("B0 sessionStorage recovery contract for an unfinished lesson", () => {
  const oldKey = "syntaqma:learning-draft:fixture-user:lesson-1";
  const newKey = "syntaqma:learning-draft:fixture-user:content:lesson";
  const source = {
    version: "legacy-v1",
    drafts: { question: "unsent answer", order: ["group-B", "group-A"] },
  };
  const mapping = [
    ["question", "db:question"],
    ["order", "db:order"],
  ];
  it("writes/verifies the new key, keeps old backup and restores after reopening", () => {
    sessionStorage.clear();
    sessionStorage.setItem(oldKey, JSON.stringify(source));
    stageStorage(sessionStorage, oldKey, newKey, mapping, "legacy-v1");
    expect(JSON.parse(sessionStorage.getItem(newKey)).drafts).toEqual({
      "db:question": "unsent answer",
      "db:order": ["group-B", "group-A"],
    });
    expect(JSON.parse(sessionStorage.getItem(oldKey))).toEqual(source);
    expect(
      stageStorage(sessionStorage, oldKey, newKey, mapping, "legacy-v1"),
    ).toEqual(JSON.parse(sessionStorage.getItem(newKey)));
  });
  it("keeps an unknown or conflicting draft intact for manual comparison", () => {
    sessionStorage.clear();
    sessionStorage.setItem(oldKey, JSON.stringify(source));
    sessionStorage.setItem(newKey, "different target");
    expect(() =>
      stageStorage(sessionStorage, oldKey, newKey, mapping, "legacy-v1"),
    ).toThrow(/differs/);
    expect(sessionStorage.getItem(newKey)).toBe("different target");
    expect(JSON.parse(sessionStorage.getItem(oldKey))).toEqual(source);
  });
  it("storage-full failure never removes the source backup", () => {
    const values = new Map([[oldKey, JSON.stringify(source)]]);
    const failing = {
      getItem: (k) => values.get(k) ?? null,
      setItem: () => {
        throw new Error("quota");
      },
    };
    expect(() =>
      stageStorage(failing, oldKey, newKey, mapping, "legacy-v1"),
    ).toThrow("quota");
    expect(values.get(oldKey)).toBe(JSON.stringify(source));
    expect(values.has(newKey)).toBe(false);
  });
});
