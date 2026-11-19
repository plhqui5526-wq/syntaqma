import { Button } from '../../shared/components/Button';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LearningLayout } from '../learning/LearningLayout';
import { writingApi } from './api';
import { spacePath } from '../learning/learning-space';
import { writingStatus } from './writing-status';
import styles from './Writing.module.css';

export function WritingHub() {
  const [data, setData] = useState<Awaited<
    ReturnType<typeof writingApi.list>
  > | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    writingApi
      .list()
      .then((next) => {
        if (active) setData(next);
      })
      .catch((failure) => {
        if (active)
          setError(
            failure instanceof Error
              ? failure.message
              : 'Chưa tải được bài viết.',
          );
      });
    return () => {
      active = false;
    };
  }, [attempt]);
  return (
    <LearningLayout>
      <div className={styles.hub}>
        <Link to="/learn">← Về khóa học</Link>
        <h1>Bài viết của tôi</h1>
        {error ? (
          <>
            <p role="alert">{error}</p>
            <Button
              onClick={() => {
                setError('');
                setAttempt(attempt + 1);
              }}
            >
              Thử lại
            </Button>
          </>
        ) : !data ? (
          <p role="status">Đang tải…</p>
        ) : (
          <>
            {!data.workspaces.length && (
              <p>
                Chưa có bài viết. Hoàn thành các bài học trong Unit để mở nhiệm
                vụ viết ở cuối lộ trình.
              </p>
            )}
            <ul tabIndex={0} aria-label="Danh sách bài viết">
              {data.workspaces.map((item) => (
                <li key={item.id}>
                  <Link
                    to={`${spacePath(item.space)}/writing/${encodeURIComponent(item.taskId)}`}
                  >
                    {item.title}
                  </Link>
                  <p>
                    {item.space === 'practice' ? 'Practice' : 'Study'} ·{' '}
                    {writingStatus(item.status)} ·{' '}
                    {new Date(item.updatedAt).toLocaleString('vi-VN')}
                  </p>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </LearningLayout>
  );
}
