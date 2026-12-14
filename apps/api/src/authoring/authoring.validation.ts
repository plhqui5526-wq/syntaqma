import { BadRequestException } from '@nestjs/common';
export const kinds = [
  'reading',
  'choice',
  'identify',
  'fill',
  'correct',
  'order',
] as const;
export type DraftActivity = {
  id: string;
  kind: (typeof kinds)[number];
  title: string;
  prompt: string;
  paragraphs: string[];
  markupVersion?: 1;
  options: { id: string; text: string }[];
  groups: { id: string; text: string }[];
  accepted: string[];
  references: number[];
  explanation?: string;
};
export type CentralTextDraft = {
  title: string;
  sentences: { number: number; text: string }[];
  notes: string[];
};

export type LessonDraft = {
  centralText?: CentralTextDraft;
  title: string;
  objective: string;
  description: string;
  minutes: number;
  activities: DraftActivity[];
};
export function revisionInput(body: unknown) {
  const b = body as { revision: number; key: string };
  if (
    !b ||
    !Number.isSafeInteger(b.revision) ||
    b.revision < 1 ||
    typeof b.key !== 'string' ||
    !/^[-a-zA-Z0-9]{16,64}$/.test(b.key)
  )
    throw new BadRequestException('Phiên bản hoặc mã yêu cầu chưa hợp lệ.');
  return { revision: b.revision, key: b.key };
}
export function parseLesson(body: unknown) {
  const base = revisionInput(body);
  const d = (body as { data: LessonDraft }).data;
  const text = (s: unknown, max: number) =>
    typeof s === 'string' && s.length <= max;
  const fail = () => {
    throw new BadRequestException('Nội dung chưa hợp lệ hoặc vượt giới hạn.');
  };
  if (
    !d ||
    !text(d.title, 250) ||
    !text(d.objective, 10000) ||
    !text(d.description, 10000) ||
    !Number.isSafeInteger(d.minutes) ||
    d.minutes < 1 ||
    d.minutes > 180 ||
    !Array.isArray(d.activities) ||
    d.activities.length > 100
  )
    fail();
  if (d.centralText !== undefined) {
    const t = d.centralText;
    if (
      !t ||
      !text(t.title, 250) ||
      !Array.isArray(t.sentences) ||
      t.sentences.length > 100 ||
      t.sentences.some(
        (s, i) => !s || s.number !== i + 1 || !text(s.text, 10000),
      ) ||
      !Array.isArray(t.notes) ||
      t.notes.length > 100 ||
      t.notes.some((note) => !text(note, 10000))
    )
      fail();
  }
  const ids = new Set<string>();
  const activities = d.activities.map((a) => {
    if (
      !a ||
      !text(a.id, 64) ||
      !/^[-a-zA-Z0-9]+$/.test(a.id) ||
      ids.has(a.id) ||
      !kinds.includes(a.kind) ||
      !text(a.title, 250) ||
      !text(a.prompt, 10000) ||
      (a.markupVersion !== undefined && a.markupVersion !== 1) ||
      (a.explanation !== undefined && !text(a.explanation, 10000))
    )
      fail();
    ids.add(a.id);
    for (const list of [a.paragraphs, a.accepted])
      if (
        !Array.isArray(list) ||
        list.length > 100 ||
        list.some((x) => !text(x, 10000))
      )
        fail();
    for (const list of [a.options, a.groups])
      if (
        !Array.isArray(list) ||
        list.length > 30 ||
        list.some((x) => !x || !text(x.id, 64) || !text(x.text, 2000)) ||
        new Set(list.map((x) => x.id)).size !== list.length
      )
        fail();
    if (
      !Array.isArray(a.references) ||
      a.references.length > 100 ||
      a.references.some((x) => !Number.isSafeInteger(x) || x < 1)
    )
      fail();
    return {
      id: a.id,
      kind: a.kind,
      title: a.title,
      prompt: a.prompt,
      paragraphs: a.paragraphs,
      ...(a.markupVersion === 1 ? { markupVersion: 1 as const } : {}),
      options: a.options.map((x) => ({ id: x.id, text: x.text })),
      groups: a.groups.map((x) => ({ id: x.id, text: x.text })),
      accepted: a.accepted,
      references: a.references,
      ...(a.kind !== 'reading' && a.explanation !== undefined ? { explanation: a.explanation } : {}),
    };
  });
  return {
    ...base,
    data: {
      ...(d.centralText
        ? {
            centralText: {
              title: d.centralText.title,
              sentences: d.centralText.sentences.map((s) => ({
                number: s.number,
                text: s.text,
              })),
              notes: d.centralText.notes,
            },
          }
        : {}),
      title: d.title,
      objective: d.objective,
      description: d.description,
      minutes: d.minutes,
      activities,
    },
  };
}
export function readiness(data: LessonDraft, sentenceCount: number, requireObjective = true) {
  const issues: string[] = [];
  if (
    data.centralText &&
    (!data.centralText.title.trim() ||
      !data.centralText.sentences.length ||
      data.centralText.sentences.some((s) => !s.text.trim()))
  )
    issues.push('Ngữ liệu trung tâm cần tên và ít nhất một câu đầy đủ.');
  if (!data.title.trim()) issues.push('Thiếu tên bài.');
  if (requireObjective && !data.objective.trim()) issues.push('Thiếu mục tiêu bài học.');
  if (!data.activities.length) issues.push('Cần ít nhất một hoạt động.');
  for (const [index, a] of data.activities.entries()) {
    const prefix = `Hoạt động ${index + 1}: `;
    if (!a.title.trim()) issues.push(prefix + 'thiếu tên.');
    if (a.references.some((n) => n > sentenceCount))
      issues.push(prefix + 'dẫn chiếu câu không tồn tại.');
    if (a.kind === 'reading') {
      if (!a.paragraphs.length || a.paragraphs.some((x) => !x.trim()))
        issues.push(prefix + 'thiếu đoạn lý thuyết.');
      continue;
    }
    if (!a.prompt.trim()) issues.push(prefix + 'thiếu câu hỏi.');
    if (a.accepted.length !== 1 && a.kind !== 'order')
      issues.push(prefix + 'cần đúng một đáp án rõ ràng.');
    if (
      a.accepted.some((x) => !x.trim() || x.length > 2000) ||
      !a.accepted.length
    )
      issues.push(prefix + 'đáp án còn trống hoặc quá dài.');
    if (
      a.kind === 'choice' &&
      (a.options.length < 2 ||
        a.options.some((x) => !x.id || !x.text.trim()) ||
        !a.options.some((x) => x.id === a.accepted[0]))
    )
      issues.push(
        prefix + 'cần ít nhất hai lựa chọn và đáp án thuộc lựa chọn.',
      );
    if (
      a.kind === 'order' &&
      (a.groups.length < 2 ||
        a.groups.some((x) => !x.id || !x.text.trim()) ||
        JSON.stringify([...a.accepted].sort()) !==
          JSON.stringify(a.groups.map((x) => x.id).sort()))
    )
      issues.push(prefix + 'thứ tự đáp án phải dùng mỗi nhóm đúng một lần.');
  }
  return issues;
}
