import { useEffect, useState } from 'react';
import type { HeartSample } from './useLessonHearts';
import styles from './Lesson.module.css';

function remainingTime(seconds: number) {
  if (!seconds) return 'Đang kiểm tra hồi';
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours) return 'Hồi sau ' + hours + ' giờ ' + minutes + ' phút';
  if (minutes) return 'Hồi sau ' + minutes + ' phút';
  return 'Hồi sau ' + seconds + ' giây';
}

export function LessonHeartBadge({ sample }: { sample: HeartSample }) {
  const { status, receivedAt } = sample;
  const [now, setNow] = useState(() => performance.now());
  useEffect(() => {
    if (status.nextRecoveryAt === null) return;
    const tick = () => setNow(performance.now());
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [status.nextRecoveryAt]);

  const seconds = status.nextRecoveryAt === null ? null : Math.max(0, Math.ceil(
    (status.nextRecoveryAt - status.serverNow - Math.max(0, now - receivedAt)) / 1000,
  ));
  return (
    <div className={styles.hearts}>
      <span className={styles.heartCount} role="status" aria-label="Trái tim còn lại">
        <span aria-hidden="true">♥</span>
        {status.remaining}/{status.capacity}
      </span>
      {seconds !== null && <small>{remainingTime(seconds)}</small>}
    </div>
  );
}
