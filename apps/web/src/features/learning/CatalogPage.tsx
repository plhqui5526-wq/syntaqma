import { Button } from '../../shared/components/Button';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { unitTone } from './learning-space';
import type { LearningSpace } from './learning-space';
import { learningApi } from './api';
import type { Catalog } from './api';
import { CentralText, LearningLayout } from './LearningLayout';
import { LessonTrail } from './LessonTrail';
import styles from './Learning.module.css';
import courseStyles from './CourseCatalog.module.css';
import { OrbRings } from '../../shared/components/OrbRings';
import { useAccount } from '../account/AccountContext';

export function CatalogPage({ space = 'study' }: { space?: LearningSpace }) {
  return <CatalogContent key={space} space={space} />;
}

function CatalogContent({ space }: { space: LearningSpace }) {
  const { session } = useAccount();
  const [params, setParams] = useSearchParams();
  const selectedId = params.get('course');
  const memoryKey = `syntaqma:last-course:${session.user?.id ?? ''}:${space}`;
  useEffect(() => {
    if (!session.user) return;
    try {
      if (selectedId) {
        sessionStorage.setItem(memoryKey, selectedId);
      } else {
        const previous = sessionStorage.getItem(memoryKey);
        if (previous) setParams({ course: previous }, { replace: true });
      }
    } catch {
      // The URL keeps working when this tab cannot remember its last course.
    }
  }, [memoryKey, selectedId, session.user, setParams]);
  const [data, setData] = useState<Catalog | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let cancelled = false;
    learningApi
      .catalog(space)
      .then((next) => {
        if (!cancelled) setData(next);
      })
      .catch(() => {
        if (!cancelled) setError('Chưa tải được khóa học. Hãy thử lại.');
      });
    return () => {
      cancelled = true;
    };
  }, [attempt, space]);
  return (
    <LearningLayout space={space}>
      <h1>
        {space === 'practice' ? 'Không gian Practice' : 'Khóa học của bạn'}
      </h1>
      <p>
        {space === 'practice'
          ? 'Luyện kiến thức với ngữ liệu và bài tập mới.'
          : 'Học từng bước, xây nền tảng viết.'}
      </p>
      {error ? (
        <div role="alert">
          <p>{error}</p>
          <Button
            onClick={() => {
              setError('');
              setAttempt(attempt + 1);
            }}
          >
            Thử lại
          </Button>
        </div>
      ) : !data ? (
        <p role="status">Đang tải khóa học…</p>
      ) : data.courses.length === 0 ? (
        <p>Chưa có khóa học được công bố.</p>
      ) : (
        <>
          <div
            className={courseStyles.slide}
            data-space={space}
            data-has-selection={Boolean(selectedId)}
            role="group"
            aria-label="Chọn khóa học"
          >
            {data.courses.map((course, index) => (
              <button
                key={course.id}
                className={courseStyles.courseButton}
                data-selected={selectedId === course.id}
                data-upcoming={course.availability === 'coming-soon'}
                aria-expanded={selectedId === course.id}
                aria-controls={
                  selectedId === course.id
                    ? `course-path-${course.id}`
                    : undefined
                }
                onClick={(event) => {
                  if (selectedId === course.id) {
                    try {
                      sessionStorage.removeItem(memoryKey);
                    } catch {
                      // Selection remains available through the URL.
                    }
                  }
                  setParams(
                    selectedId === course.id ? {} : { course: course.id },
                  );
                  event.currentTarget.scrollIntoView?.({
                    block: 'nearest',
                    inline: 'center',
                    behavior: window.matchMedia?.(
                      '(prefers-reduced-motion: reduce)',
                    ).matches
                      ? 'auto'
                      : 'smooth',
                  });
                }}
              >
                <span className={courseStyles.courseOrb} aria-hidden="true">
                  <OrbRings />
                  <span>{index + 1}</span>
                </span>
                <strong>{course.title}</strong>
                <small>
                  {course.availability === 'coming-soon' ? 'Sắp ra mắt' : null}
                </small>
              </button>
            ))}
          </div>
          {data.courses
            .filter((course) => course.id === selectedId)
            .map((course) => (
              <section
                key={course.id}
                id={`course-path-${course.id}`}
                className={courseStyles.reveal}
                aria-label={`Lộ trình ${course.title}`}
              >
                <h2>{course.title}</h2>
                {course.units.length === 0 && (
                  <p className={courseStyles.upcoming} role="status">
                    Nội dung {course.title} đang được chuẩn bị.
                  </p>
                )}
                {course.units.map((unit) => (
                  <section
                    key={unit.id}
                    className={styles.unit}
                    data-tone={unitTone(space, unit.number)}
                  >
                    <div className={styles.unitHeading}>
                      <div>
                        <p className={styles.eyebrow}>Unit {unit.number}</p>
                        <h3>{unit.title}</h3>
                      </div>
                      <p className={styles.unitProgress}>
                        {
                          unit.lessons.filter(
                            (lesson) => lesson.access === 'completed',
                          ).length
                        }
                        /{unit.lessons.length} bài hoàn thành
                      </p>
                    </div>
                    {unit.centralText.title && (
                      <details>
                        <summary>
                          Ngữ liệu trung tâm · {unit.centralText.title}
                        </summary>
                        <CentralText text={unit.centralText} />
                      </details>
                    )}
                    {!unit.lessons.length && (
                      <p>Chưa có bài học được công bố trong Unit này.</p>
                    )}
                    <LessonTrail
                      space={space}
                      lessons={unit.lessons}
                      unitNumber={unit.number}
                      writingTask={unit.writingTask}
                    />
                  </section>
                ))}
              </section>
            ))}
        </>
      )}
    </LearningLayout>
  );
}
