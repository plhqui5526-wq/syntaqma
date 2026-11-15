import { describe, it, expect, beforeEach } from "vitest";
import {
  loadDraftBackup,
  saveDraftBackup,
  resolveCourseId,
} from "./content-storage";
import type { Lesson } from "./api";
const lesson = {
  id: "pk:lesson",
  contentVersion: "pk:lesson",
  activities: [{ id: "pk:q" }],
  identity: {
    format: "pk",
    lesson: { id: "pk:lesson", legacyId: "old" },
    course: { id: "pk:course", legacyId: "writing-1" },
    legacyVersion: "v1",
    activities: [{ id: "pk:q", legacyId: "q" }],
  },
} as Lesson;
const oldKey = "syntaqma:learning-draft:alice:old",
  pending = {
    revision: 3,
    requestId: "11111111-1111-4111-8111-111111111111",
    activityId: "q",
    action: "answer" as const,
    value: ["group-a"],
  };
const raw = JSON.stringify({
  version: "v1",
  drafts: { q: ["group-a"] },
  pending,
});
beforeEach(() => sessionStorage.clear());
describe("B2 draft and pending request preservation", () => {
  it("maps old keys/activities, keeps original backup and pending request ID", () => {
    sessionStorage.setItem(oldKey, raw);
    const x = loadDraftBackup(sessionStorage, "alice", "study", "old", lesson);
    expect(x.backup.drafts).toEqual({ "pk:q": ["group-a"] });
    expect(x.backup.pending).toEqual({ ...pending, activityId: "pk:q" });
    expect(sessionStorage.getItem(oldKey)).toBe(raw);
  });
  it("does not replay an unchanged old backup over a newer target", () => {
    sessionStorage.setItem(oldKey, raw);
    const x = loadDraftBackup(sessionStorage, "alice", "study", "old", lesson);
    saveDraftBackup(sessionStorage, x.key, {
      ...x.backup,
      drafts: { "pk:q": "new" },
    });
    expect(
      loadDraftBackup(sessionStorage, "alice", "study", "old", lesson).backup
        .drafts,
    ).toEqual({ "pk:q": "new" });
  });
  it("detects an old tab editing its backup; preserves both conflicting values", () => {
    sessionStorage.setItem(oldKey, raw);
    const x = loadDraftBackup(sessionStorage, "alice", "study", "old", lesson);
    const target = sessionStorage.getItem(x.key);
    const changed = JSON.stringify({
      version: "v1",
      drafts: { q: "different" },
    });
    sessionStorage.setItem(oldKey, changed);
    expect(() =>
      loadDraftBackup(sessionStorage, "alice", "study", "old", lesson),
    ).toThrow("khác nhau");
    expect(sessionStorage.getItem(oldKey)).toBe(changed);
    expect(sessionStorage.getItem(x.key)).toBe(target);
  });
  it.each([
    "{bad",
    JSON.stringify({ version: "unknown", drafts: { q: "answer" } }),
    JSON.stringify({ version: "v1", drafts: { missing: "answer" } }),
  ])("preserves malformed/stale/unmapped source %s", (value) => {
    sessionStorage.setItem(oldKey, value);
    expect(() =>
      loadDraftBackup(sessionStorage, "alice", "study", "old", lesson),
    ).toThrow();
    expect(sessionStorage.getItem(oldKey)).toBe(value);
  });
  it("never loads another account backup", () => {
    sessionStorage.setItem(oldKey, raw);
    expect(
      loadDraftBackup(sessionStorage, "bob", "study", "old", lesson).backup
        .drafts,
    ).toEqual({});
  });
  it("quota/readback failure preserves source", () => {
    sessionStorage.setItem(oldKey, raw);
    const fake = {
      getItem: (k: string) => sessionStorage.getItem(k),
      setItem: () => {
        throw new Error("quota");
      },
    } as unknown as Storage;
    expect(() =>
      loadDraftBackup(fake, "alice", "study", "old", lesson),
    ).toThrow("quota");
    expect(sessionStorage.getItem(oldKey)).toBe(raw);
  });
  it("maps PK drafts back for the compatible rollback frontend without changing option/group IDs", () => {
    sessionStorage.setItem(oldKey, raw);
    const x = loadDraftBackup(sessionStorage, "alice", "study", "old", lesson);
    const legacy = {
      ...lesson,
      id: "old",
      contentVersion: "v1",
      activities: [{ id: "q" }],
      identity: { ...lesson.identity!, format: "legacy" as const },
    } as Lesson;
    expect(
      loadDraftBackup(sessionStorage, "alice", "study", "pk:lesson", legacy)
        .backup.drafts,
    ).toEqual({ q: ["group-a"] });
    expect(sessionStorage.getItem(oldKey)).toBe(raw);
    expect(x.key).toContain("pk:lesson");
  });
  it("rejects ambiguous/unknown course instead of picking a different course", () => {
    expect(
      resolveCourseId("writing-1", [{ id: "pk", legacyId: "writing-1" }]),
    ).toBe("pk");
    expect(() => resolveCourseId("unknown", [{ id: "pk" }])).toThrow();
    expect(() =>
      resolveCourseId("pk", [{ id: "pk" }, { id: "other", legacyId: "pk" }]),
    ).toThrow();
  });
});
