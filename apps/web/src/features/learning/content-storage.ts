import type { Lesson, Mutation } from "./api";
type Drafts = Record<string, string | string[]>;
export interface DraftBackup {
  version: string;
  drafts: Drafts;
  pending?: Mutation;
  sources?: Record<string, string>;
}
export function draftStorageKey(
  account: string,
  space: string,
  lesson: Lesson,
) {
  return lesson.identity
    ? `syntaqma:learning-draft:v2:${account}:${space}:${lesson.identity.lesson.id}`
    : `syntaqma:learning-draft:${account}:${lesson.id}`;
}
function mappedId(id: string, lesson: Lesson) {
  const entries =
    lesson.identity?.activities ??
    lesson.activities.map((a) => ({ id: a.id, legacyId: a.id }));
  const matches = entries.filter((a) => a.id === id || a.legacyId === id);
  if (matches.length !== 1)
    throw new Error(
      "Không thể ánh xạ bản nháp. Dữ liệu dự phòng được giữ nguyên.",
    );
  return lesson.identity?.format === "legacy"
    ? matches[0].legacyId
    : matches[0].id;
}
function normalize(value: DraftBackup, lesson: Lesson): DraftBackup {
  if (
    !value ||
    typeof value.version !== "string" ||
    ![
      lesson.contentVersion,
      lesson.identity?.legacyVersion,
      lesson.identity?.lesson.id,
    ].includes(value.version)
  )
    throw new Error(
      "Bản nháp thuộc phiên bản khác. Dữ liệu dự phòng được giữ nguyên.",
    );
  if (
    !value.drafts ||
    typeof value.drafts !== "object" ||
    Array.isArray(value.drafts)
  )
    throw new Error("Bản nháp không hợp lệ; dữ liệu gốc được giữ nguyên.");
  const pairs: [string, string | string[]][] = [];
  const seen = new Set<string>();
  for (const [oldId, v] of Object.entries(value.drafts)) {
    const id = mappedId(oldId, lesson);
    if (
      seen.has(id) ||
      !(
        typeof v === "string" ||
        (Array.isArray(v) && v.every((x) => typeof x === "string"))
      )
    )
      throw new Error(
        "Bản nháp có dữ liệu xung đột; dữ liệu gốc được giữ nguyên.",
      );
    seen.add(id);
    pairs.push([id, v]);
  }
  if (
    value.pending &&
    (!Number.isSafeInteger(value.pending.revision) ||
      value.pending.revision < 0 ||
      typeof value.pending.requestId !== "string" ||
      !/^[a-f0-9-]{36}$/i.test(value.pending.requestId) ||
      !["visit", "read", "answer", "continue", "reading-part", "back"].includes(
        value.pending.action,
      ))
  )
    throw new Error(
      "Yêu cầu đang chờ không hợp lệ; bản dự phòng được giữ nguyên.",
    );
  const pending = value.pending
    ? {
        ...value.pending,
        activityId: mappedId(value.pending.activityId, lesson),
      }
    : undefined;
  return {
    ...value,
    version: lesson.contentVersion,
    drafts: Object.fromEntries(pairs),
    pending,
  };
}
// Keep legacy keys. A receipt stores the exact consumed source bytes: an old tab
// writing a DIFFERENT value is detected, while an unchanged old backup is not
// reapplied over a newer answer. Write/readback must succeed before use.
export function loadDraftBackup(
  storage: Storage,
  account: string,
  space: string,
  requestedId: string,
  lesson: Lesson,
) {
  const key = draftStorageKey(account, space, lesson),
    raw = storage.getItem(key);
  const result: DraftBackup = raw
    ? normalize(JSON.parse(raw), lesson)
    : { version: lesson.contentVersion, drafts: {} };
  result.sources = { ...result.sources };
  const legacyIds = new Set(
    [
      requestedId,
      lesson.id,
      lesson.identity?.lesson.id,
      lesson.identity?.lesson.legacyId,
    ].filter((id): id is string => Boolean(id)),
  );
  let changed = false;
  for (const id of legacyIds) {
    const oldKey = `syntaqma:learning-draft:${account}:${id}`;
    if (oldKey === key) continue;
    const old = storage.getItem(oldKey);
    if (!old || result.sources[oldKey] === old) continue;
    const next = normalize(JSON.parse(old), lesson);
    for (const [activity, value] of Object.entries(next.drafts)) {
      if (
        Object.hasOwn(result.drafts, activity) &&
        JSON.stringify(result.drafts[activity]) !== JSON.stringify(value)
      )
        throw new Error(
          "Hai bản nháp khác nhau. Cả hai bản được giữ nguyên để đối chiếu.",
        );
      result.drafts[activity] = value;
    }
    if (next.pending) {
      if (
        result.pending &&
        JSON.stringify(result.pending) !== JSON.stringify(next.pending)
      )
        throw new Error(
          "Hai yêu cầu đang chờ khác nhau; bản dự phòng được giữ nguyên.",
        );
      result.pending = next.pending;
    }
    result.sources[oldKey] = old;
    changed = true;
  }
  if (changed) saveDraftBackup(storage, key, result);
  return { key, backup: result };
}
export function saveDraftBackup(
  storage: Storage,
  key: string,
  backup: DraftBackup,
) {
  const serialized = JSON.stringify(backup);
  storage.setItem(key, serialized);
  if (storage.getItem(key) !== serialized)
    throw new Error("Chưa xác nhận được bản dự phòng mới.");
}
export function resolveCourseId(
  id: string,
  courses: { id: string; legacyId?: string; canonicalId?: string }[],
) {
  const matches = courses.filter(
    (c) => c.id === id || c.legacyId === id || c.canonicalId === id,
  );
  if (matches.length !== 1)
    throw new Error("Mã khóa học không có ánh xạ duy nhất.");
  return matches[0].id;
}
