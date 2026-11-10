// A B0 test oracle, NOT a B2 migration or an application import. It demonstrates
// preservation assertions for the future implementation; it never accesses DB.
export function idMap(entries) {
  const forward = new Map(),
    backward = new Map();
  for (const [oldId, newId] of entries) {
    if (
      (forward.has(oldId) && forward.get(oldId) !== newId) ||
      (backward.has(newId) && backward.get(newId) !== oldId)
    )
      throw new Error('Ambiguous content identifier mapping.');
    forward.set(oldId, newId);
    backward.set(newId, oldId);
  }
  return { forward, backward };
}
const mapId = (id, mapping) => {
  if (mapping.forward.has(id)) return mapping.forward.get(id);
  if (mapping.backward.has(id)) return id; // already converted
  throw new Error('Unmapped activity identifier; preserve original backup.');
};
const mapRecord = (record, mapping) => {
  const result = {};
  for (const [id, value] of Object.entries(record)) {
    const target = mapId(id, mapping);
    if (Object.hasOwn(result, target))
      throw new Error(
        'Mixed old/new keys collide; preserve both for comparison.',
      );
    result[target] = value;
  }
  return result;
};
export function mapProgress(state, entries) {
  const mapping = idMap(entries),
    next = structuredClone(state);
  next.currentActivityId = mapId(next.currentActivityId, mapping);
  for (const field of [
    'completedActivityIds',
    'queueOrder',
    'navigationHistory',
  ])
    next[field] = next[field].map((id) => mapId(id, mapping));
  next.answers = mapRecord(next.answers, mapping);
  next.readingPositions = mapRecord(next.readingPositions, mapping);
  return next;
}
export function mapLocalDraft(draft, entries, expectedVersion) {
  if (draft.version !== expectedVersion)
    throw new Error(
      'Stale draft requires comparison, not automatic replacement.',
    );
  return {
    ...structuredClone(draft),
    drafts: mapRecord(draft.drafts, idMap(entries)),
  };
}
export function mapPending(input, entries) {
  return {
    ...structuredClone(input),
    activityId: mapId(input.activityId, idMap(entries)),
  };
}
export function mapLessonUrl(value, lessonIds) {
  const url = new URL(value, 'http://b0.example.test');
  const m = url.pathname.match(/^\/(learn|practice)\/lessons\/([^/]+)$/);
  if (!m) throw new Error('Not a lesson URL.');
  const mapping = idMap(lessonIds);
  url.pathname =
    '/' +
    m[1] +
    '/lessons/' +
    encodeURIComponent(mapId(decodeURIComponent(m[2]), mapping));
  return url.pathname + url.search + url.hash;
}

// Write/verify new cache first. Never delete the old key, even on success, during
// B0 tests. Actual removal/migration needs a later approved B2 implementation.
export function stageStorage(storage, oldKey, newKey, entries, version) {
  const raw = storage.getItem(oldKey);
  if (!raw) return null;
  const next = mapLocalDraft(JSON.parse(raw), entries, version);
  const present = storage.getItem(newKey),
    serialized = JSON.stringify(next);
  if (present && present !== serialized)
    throw new Error(
      'Existing target backup differs; manual comparison required.',
    );
  storage.setItem(newKey, serialized);
  if (storage.getItem(newKey) !== serialized)
    throw new Error('Storage write was not confirmed.');
  return next;
}
