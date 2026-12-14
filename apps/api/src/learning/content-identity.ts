// One reversible alias map per lesson. Options/groups are answer data and are
// never passed through this map. Unknown/colliding keys stop, never reset state.
export interface ContentAlias {
  id: string;
  legacyId: string;
}
export interface LessonIdentity {
  format: 'pk' | 'legacy';
  lesson: ContentAlias;
  course: ContentAlias;
  legacyVersion: string;
  activities: ContentAlias[];
}
// MySQL VARCHAR counts Unicode code points, not UTF-16 units or display glyphs.
export function validContentId(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    Array.from(value).length <= 191 &&
    !Array.from(value).some((character) => {
      const code = character.codePointAt(0)!;
      return code < 32 || code === 127;
    })
  );
}
export function identityMap(entries: ContentAlias[], legacy = false) {
  const result = new Map<string, string>();
  for (const entry of entries) {
    const target = legacy ? entry.legacyId : entry.id;
    for (const source of [entry.id, entry.legacyId]) {
      if (result.has(source) && result.get(source) !== target)
        throw new Error('AMBIGUOUS_CONTENT_ID');
      result.set(source, target);
    }
  }
  return result;
}
export function mapActivityId(
  id: string,
  entries: ContentAlias[],
  legacy = false,
) {
  const mapped = identityMap(entries, legacy).get(id);
  if (mapped === undefined) throw new Error('UNMAPPED_ACTIVITY_ID');
  return mapped;
}
export function mapActivityRecord<T>(
  record: Record<string, T>,
  entries: ContentAlias[],
  legacy = false,
) {
  const pairs: [string, T][] = [],
    seen = new Set<string>();
  for (const [key, value] of Object.entries(record)) {
    const id = mapActivityId(key, entries, legacy);
    if (seen.has(id)) throw new Error('COLLIDING_ACTIVITY_KEYS');
    seen.add(id);
    pairs.push([id, value]);
  }
  return Object.fromEntries(pairs);
}
export function mapProgressIdentity<T extends object>(
  value: T,
  identity: LessonIdentity,
  legacy = false,
): T {
  const state = structuredClone(value) as Record<string, unknown>;
  if (
    state.contentVersion !== undefined &&
    state.contentVersion !== identity.lesson.id &&
    state.contentVersion !== identity.legacyVersion
  )
    throw new Error('CONTENT_VERSION_MISMATCH');
  if (state.currentActivityId !== undefined)
    state.currentActivityId = mapActivityId(
      state.currentActivityId as string,
      identity.activities,
      legacy,
    );
  for (const key of [
    'completedActivityIds',
    'queueOrder',
    'navigationHistory',
  ]) {
    if (state[key] !== undefined) {
      if (!Array.isArray(state[key])) throw new Error('INVALID_PROGRESS_ARRAY');
      state[key] = (state[key] as string[]).map((id) =>
        mapActivityId(id, identity.activities, legacy),
      );
    }
  }
  for (const key of ['answers', 'readingPositions', 'readingReveals']) {
    if (state[key] !== undefined) {
      if (
        !state[key] ||
        typeof state[key] !== 'object' ||
        Array.isArray(state[key])
      )
        throw new Error('INVALID_PROGRESS_RECORD');
      state[key] = mapActivityRecord(
        state[key] as Record<string, unknown>,
        identity.activities,
        legacy,
      );
    }
  }
  if (state.contentVersion !== undefined)
    state.contentVersion = legacy ? identity.legacyVersion : identity.lesson.id;
  return state as T;
}
