import { validContentId } from '../learning/content-identity.js';
import { BadRequestException } from '@nestjs/common';
import { revisionInput } from '../authoring/authoring.validation.js';
export type Rubric = {
  title: string;
  description: string;
  criteria: {
    id: string;
    title: string;
    description: string;
    levels: { score: number; label: string; description: string }[];
  }[];
};
export type TaskDraft = {
  title: string;
  prompt: string;
  instructions: string;
  requirements: string[];
  minSentences: number | null;
  maxSentences: number | null;
  minWords: number | null;
  maxWords: number | null;
  rubric: Rubric | null;
};
export function parseTask(body: unknown) {
  const base = revisionInput(body);
  const d = (body as { data: TaskDraft }).data;
  const text = (s: unknown, max = 10000) =>
    typeof s === 'string' && s.length <= max;
  const fail = () => {
    throw new BadRequestException(
      'Đề hoặc bộ tiêu chí chưa đúng cấu trúc, hoặc vượt giới hạn.',
    );
  };
  if (
    !d ||
    !text(d.title, 250) ||
    !text(d.prompt) ||
    !text(d.instructions) ||
    !Array.isArray(d.requirements) ||
    d.requirements.length > 30 ||
    d.requirements.some((s) => !text(s, 2000))
  )
    fail();
  for (const n of [d.minSentences, d.maxSentences, d.minWords, d.maxWords])
    if (n !== null && (!Number.isSafeInteger(n) || n < 1 || n > 10000)) fail();
  let rubric: Rubric | null = null;
  if (d.rubric !== null) {
    const r = d.rubric;
    if (
      !r ||
      !text(r.title, 250) ||
      !text(r.description) ||
      !Array.isArray(r.criteria) ||
      r.criteria.length > 20
    )
      fail();
    const ids = new Set<string>();
    const criteria = r.criteria.map((c) => {
      if (
        !c ||
        !validContentId(c.id) ||
        ids.has(c.id) ||
        !text(c.title, 200) ||
        !text(c.description) ||
        !Array.isArray(c.levels) ||
        c.levels.length > 10
      )
        fail();
      ids.add(c.id);
      return {
        id: c.id,
        title: c.title,
        description: c.description,
        levels: c.levels.map((l) => {
          if (
            !l ||
            !Number.isSafeInteger(l.score) ||
            l.score < 0 ||
            l.score > 100 ||
            !text(l.label, 100) ||
            !text(l.description)
          )
            fail();
          return { score: l.score, label: l.label, description: l.description };
        }),
      };
    });
    rubric = { title: r.title, description: r.description, criteria };
  }
  return {
    ...base,
    data: {
      title: d.title,
      prompt: d.prompt,
      instructions: d.instructions,
      requirements: d.requirements,
      minSentences: d.minSentences,
      maxSentences: d.maxSentences,
      minWords: d.minWords,
      maxWords: d.maxWords,
      rubric,
    },
  };
}
export function taskReadiness(d: TaskDraft) {
  const issues: string[] = [];
  if (!d.title.trim()) issues.push('Thiếu tên nhiệm vụ viết.');
  if (!d.prompt.trim()) issues.push('Thiếu đề viết.');
  if (!d.requirements.length || d.requirements.some((x) => !x.trim()))
    issues.push('Cần yêu cầu bài viết rõ ràng.');
  for (const [min, max] of [
    [d.minSentences, d.maxSentences],
    [d.minWords, d.maxWords],
  ])
    if (min !== null && max !== null && min > max)
      issues.push('Giới hạn tối thiểu vượt tối đa.');
  if (d.rubric) {
    if (!d.rubric.title.trim() || !d.rubric.criteria.length)
      issues.push('Bộ tiêu chí cần tên và ít nhất một tiêu chí.');
    for (const [i, c] of d.rubric.criteria.entries()) {
      if (!c.title.trim() || !c.description.trim() || !c.levels.length)
        issues.push(`Tiêu chí ${i + 1} thiếu tên, mô tả hoặc mức đánh giá.`);
      if (
        new Set(c.levels.map((x) => x.score)).size !== c.levels.length ||
        c.levels.some((x) => !x.label.trim() || !x.description.trim())
      )
        issues.push(
          `Tiêu chí ${i + 1} có mức trùng điểm hoặc thiếu nhãn/mô tả.`,
        );
    }
  }
  return issues;
}
