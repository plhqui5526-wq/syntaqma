import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { learningApi } from './api';
import type { Catalog } from './api';
import { CentralText, LearningLayout } from './LearningLayout';
import styles from './Learning.module.css';

const labels = {
  new: 'Chưa bắt đầu',
  started: 'Đang học',
  completed: 'Đã hoàn thành',
};

export function CatalogPage() {
  const [data, setData] = useState<Catalog | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let cancelled = false;
    learningApi
      .catalog()
      .then((next) => {
        if (!cancelled) setData(next);
      })
      .catch(() => {
        if (!cancelled) setError('Chưa tải được khóa học. Hãy thử lại.');
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);
  return (
    <LearningLayout>
      <p className={styles.eyebrow}>Không gian học</p>
      <h1>Khóa học của bạn</h1>
      <p>
        Đọc, quan sát và thực hành từng bước. Tiến độ được lưu theo tài khoản.
      </p>
      {error ? (
        <div role="alert">
          <p>{error}</p>
          <button
            onClick={() => {
              setError('');
              setAttempt(attempt + 1);
            }}
          >
            Thử lại
          </button>
        </div>
      ) : !data ? (
        <p role="status">Đang tải khóa học…</p>
      ) : data.courses.length === 0 ? (
        <p>Chưa có khóa học được công bố.</p>
      ) : (
        data.courses.map((course) => (
          <section key={course.id}>
            <h2>{course.title}</h2>
            {course.units.map((unit) => (
              <section
                key={unit.id}
                className={styles.unit}
              >
                <p className={styles.eyebrow}>Unit {unit.number}</p>
                <h3>{unit.title}</h3>
                <details>
                  <summary>
                    Ngữ liệu trung tâm · {unit.centralText.title}
                  </summary>
                  <CentralText text={unit.centralText} />
                </details>
                <ol className={styles.lessonList}>
                  {unit.lessons.map((lesson) => (
                    <li key={lesson.id}>
                      <Link
                        className={styles.lessonLink}
                        to={`/learn/lessons/${lesson.id}`}
                      >
                        <span>
                          <strong>
                            Bài {lesson.number} · {lesson.title}
                          </strong>
                          <small>{lesson.estimatedMinutes} phút dự kiến</small>
                        </span>
                        <span className={styles.status}>
                          {labels[lesson.status]} →
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
                {unit.writingTask && (
                  <details className={styles.writingTask}>
                    <summary>
                      Nhiệm vụ viết Unit {unit.number} ·{' '}
                      {unit.writingTask.minSentences}–
                      {unit.writingTask.maxSentences} câu
                    </summary>
                    <p>{unit.writingTask.prompt}</p>
                    <ul>
                      {unit.writingTask.requirements.map((text, index) => (
                        <li key={index}>{text}</li>
                      ))}
                    </ul>
                  </details>
                )}
              </section>
            ))}
          </section>
        ))
      )}
    </LearningLayout>
  );
}
