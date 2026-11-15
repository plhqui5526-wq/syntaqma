import { ForbiddenException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';
import { CatalogService } from './catalog.service.js';
import type { ContentIdentifiers } from './content-identifiers.js';

function row(
  id: string,
  unitNumber: number,
  progressStatus: string | null = null,
  lessonState = 'SanSang',
  courseId = 'writing-1',
) {
  return {
    courseId,
    courseTitle: courseId,
    unitId: `${courseId}-${unitNumber}`,
    unitNumber,
    unitTitle: `Unit ${unitNumber}`,
    lessonId: id,
    lessonNumber: id,
    lessonTitle: id,
    estimatedMinutes: 10,
    lessonState,
    progressStatus,
    textTitle: 'Meet Bao',
    sentences: [{ number: 1, text: 'Bao introduces himself.' }],
    textNotes: [],
    writingPrompt: 'Write about yourself.' as string | null,
    writingId: `writing-${unitNumber}`,
    writingTitle: 'Introduce yourself',
    requirements: ['Use full sentences.'],
    minSentences: 5,
    maxSentences: 6,
  };
}

function service(rows: ReturnType<typeof row>[], staff = false) {
  const courses = [
    ...new Map([
      ...rows.map(
        (row) =>
          [row.courseId, { id: row.courseId, title: row.courseTitle }] as const,
      ),
      ['writing-2', { id: 'writing-2', title: 'Writing 2' }] as const,
      ['writing-3', { id: 'writing-3', title: 'Writing 3' }] as const,
    ]).values(),
  ];
  const execute = vi.fn(async (sql: string) => {
    if (sql.includes('FROM PhanCongVaiTro'))
      return [staff ? [{ maPhanCong: 'active-staff' }] : []];
    return [sql.includes('FROM KhoaHoc WHERE') ? courses : rows];
  });
  const database = {
    getPool: () => ({ execute }),
  } as unknown as DatabaseService;
  const identifiers = {
    resolve: async (_kind: string, id: string) => ({ id, legacyId: id }),
  } as ContentIdentifiers;
  return new CatalogService(database, identifiers);
}

describe('sequential lesson access', () => {
  it.each(['study', 'practice'] as const)(
    'lets active staff enter ready %s lessons and writing tasks across Units without completing lessons',
    async (space) => {
      const catalog = service(
        [
          { ...row('1.1', 1), writingPrompt: 'Write about yourself.' },
          row('1.2', 1, 'DaHoanThanh'),
          row('1.3', 1, null, 'BiKhoa'),
          row('1.4', 1, null, 'SapRaMat'),
          row('2.1', 2),
        ],
        true,
      );
      const result = await catalog.catalog('staff', space);
      const lessons = result.courses[0].units.flatMap((unit) => unit.lessons);
      expect(lessons.map((lesson) => lesson.access)).toEqual([
        'available',
        'completed',
        'locked',
        'locked',
        'available',
      ]);
      expect(lessons.map((lesson) => lesson.status)).toEqual([
        'new',
        'completed',
        'new',
        'new',
        'new',
      ]);
      expect(result.courses[0].units[0].writingTask?.access).toBe('available');
      const task = await catalog.writingTask('staff', 'writing-1', space);
      expect(task.access).toBe('available');
      const load = vi.spyOn(catalog, 'lesson').mockResolvedValue({} as never);
      await catalog.accessibleLesson('staff', '2.1', space);
      expect(load).toHaveBeenCalledWith('2.1');
      await expect(
        catalog.accessibleLesson('staff', '1.3', space),
      ).rejects.toBeInstanceOf(ForbiddenException);
    },
  );
  it('keeps unpublished courses visible without invented lessons', async () => {
    const catalog = await service([row('1.1', 1)]).catalog('learner');
    expect(catalog.courses.map((course) => course.availability)).toEqual([
      'available',
      'coming-soon',
      'coming-soon',
    ]);
    expect(catalog.courses[2].units).toEqual([]);
  });

  it('requires a writing task in Study while a ready Practice lesson can open without one', async () => {
    const withoutTask = [{ ...row('1.1', 1), writingPrompt: null }];
    const study = await service(withoutTask, true).catalog('staff', 'study');
    const practice = await service(withoutTask).catalog('learner', 'practice');
    expect(study.courses[0].units[0].lessons[0].access).toBe('locked');
    expect(practice.courses[0].units[0].lessons[0].access).toBe('available');
    expect(practice.courses[0].units[0].writingTask).toBeNull();
  });

  it('opens the writing brief only after all Unit lessons are complete', async () => {
    const first = {
      ...row('1.1', 1, 'DaHoanThanh'),
      writingPrompt: 'Write about yourself.',
    };
    const second = { ...row('1.2', 1), writingPrompt: first.writingPrompt };
    await expect(
      service([first, second]).writingTask('learner', 'writing-1'),
    ).rejects.toBeInstanceOf(ForbiddenException);
    const task = await service([
      first,
      { ...second, progressStatus: 'DaHoanThanh' },
    ]).writingTask('learner', 'writing-1');
    expect(task.prompt).toBe(first.writingPrompt);
    expect(task.unitNumber).toBe(1);
    expect(task.access).toBe('available');
  });
  it('unlocks only the next unfinished lesson across Units and starts each course independently', async () => {
    const catalog = await service([
      row('1.1', 1, 'DaHoanThanh'),
      row('1.2', 1),
      row('2.1', 2),
      row('other-1.1', 1, null, 'SanSang', 'writing-2'),
    ]).catalog('learner');
    const lessons = catalog.courses.flatMap((course) =>
      course.units.flatMap((unit) => unit.lessons),
    );
    expect(lessons.map((lesson) => lesson.access)).toEqual([
      'completed',
      'available',
      'locked',
      'available',
    ]);
  });

  it('preserves completed lessons from earlier progress, but does not skip unpublished lessons', async () => {
    const catalog = await service([
      row('1.1', 1, 'DangHoc'),
      row('1.2', 1, 'DaHoanThanh'),
      row('1.3', 1, null, 'BiKhoa'),
      row('1.4', 1, null, 'SapRaMat'),
      row('2.1', 2),
    ]).catalog('learner');
    const lessons = catalog.courses[0].units.flatMap((unit) => unit.lessons);
    expect(lessons.map((lesson) => lesson.access)).toEqual([
      'available',
      'completed',
      'locked',
      'locked',
      'locked',
    ]);
    expect(lessons[0].status).toBe('started');
    expect(lessons[1].status).toBe('completed');
  });

  it('denies a locked lesson before loading its activities', async () => {
    const catalog = service([row('1.1', 1), row('1.2', 1)]);
    const load = vi.spyOn(catalog, 'lesson');
    await expect(
      catalog.accessibleLesson('learner', '1.2'),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(load).not.toHaveBeenCalled();
  });
});
