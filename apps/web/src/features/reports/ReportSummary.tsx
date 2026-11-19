import { Link } from 'react-router-dom';
import { MetricCard } from '../../shared/components/MetricCard';
import { duration } from './api';
import type { ReportRole, Summary, PersonalReport } from './api';
import styles from './Reports.module.css';
export function ReportSummary({
  summary,
  load,
  role,
  month,
}: {
  summary: Summary;
  load: PersonalReport['load'];
  role: ReportRole;
  asOf: string;
  month: string;
}) {
  const metrics: [string, string | number | null, ('positive' | 'negative')?][] =
    role === 'teacher'
      ? [
          ['Bài viết đã chấm', summary.graded],
          ['Lượt nội dung đã gửi', summary.submitted],
          ['Hoàn tất đúng hạn', summary.onTime, summary.onTime > 0 ? 'positive' : undefined],
          ['Hoàn tất trễ hạn', summary.late, summary.late > 0 ? 'negative' : undefined],
          ['Chưa có hạn để đối chiếu', summary.unknownDeadline],
          [
            'Từ giao đến xử lý · TB',
            summary.handlingHours === null
              ? null
              : duration(summary.handlingHours),
          ],
          [
            'Người học chờ phản hồi · TB',
            summary.waitingHours === null
              ? null
              : duration(summary.waitingHours),
          ],
        ]
      : role === 'editor'
        ? [
            ['Đã phê duyệt', summary.approved],
            ['Đã yêu cầu sửa', summary.revision],
            ['Đã xuất bản', summary.published],
            ['Duyệt đúng hạn', summary.onTime, summary.onTime > 0 ? 'positive' : undefined],
            ['Duyệt trễ hạn', summary.late, summary.late > 0 ? 'negative' : undefined],
            ['Chưa có hạn để đối chiếu', summary.unknownDeadline],
            [
              'Từ giao đến duyệt · TB',
              summary.handlingHours === null
                ? null
                : duration(summary.handlingHours),
            ],
          ]
        : [
            ['Thao tác phân công', summary.assignments],
            ['Trong đó: đổi người', summary.reassignments],
            ['Trong đó: gia hạn', summary.extensions],
            ['Thay đổi vai trò', summary.roleChanges],
          ];
  const primary = metrics.slice(0, 4);
  const supporting = metrics.slice(4);
  return (
    <>
      <section
        className={styles.panel}
        aria-label="Kết quả trong tháng đã chọn"
      >
        <div className={styles.sectionHead}>
          <div>
            <h2>Kết quả tháng {month}</h2>
          </div>
        </div>
        <div className={styles.cards}>
          {primary.map(([label, value, tone]) => (
            <MetricCard
              key={label}
              label={label}
              value={value}
              tone={tone}
            />
          ))}
        </div>
        {supporting.length > 0 && (
          <dl className={styles.supporting} aria-label="Chỉ số bổ sung">
            {supporting.map(([label, value, tone]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd data-tone={tone}>
                  {value ?? '—'}
                  {value === null && <small>Chưa có dữ liệu</small>}
                </dd>
              </div>
            ))}
          </dl>
        )}
        <details className={styles.explanation}>
          <summary>Cách đọc số liệu</summary>
          <p>
            Kết quả ghi cho người thực hiện tại thời điểm hoàn tất. Phê duyệt và
            xuất bản là hai hoạt động riêng. Thời gian là khoảng chờ theo lịch,
            không phải số giờ làm việc thực tế. Mốc thiếu dữ liệu được loại khỏi
            trung bình tương ứng.
          </p>
        </details>
      </section>
      <section
        className={styles.panel}
        aria-label={
          role === 'admin'
            ? 'Tình hình toàn hệ thống hiện tại'
            : 'Công việc hiện tại'
        }
      >
        <div className={styles.sectionHead}>
          <div>
            <h2>
              {role === 'admin'
                ? 'Tình hình toàn hệ thống hiện tại'
                : 'Công việc hiện tại'}
            </h2>
          </div>
        </div>
        <div className={`${styles.cards} ${styles.currentCards}`}>
          {role === 'admin' && (
            <MetricCard label="Chờ phân công" value={load.waiting} />
          )}
          <MetricCard label="Đang phụ trách / đang xử lý" value={load.open} />
          <MetricCard
            label="Đang quá hạn"
            value={load.overdue}
            tone={load.overdue > 0 ? 'negative' : undefined}
          />
          {role !== 'teacher' && (
            <MetricCard
              label="Đã duyệt, chờ xuất bản"
              value={load.awaitingPublication}
            />
          )}
          {role === 'admin' && (
            <MetricCard
              label="Cần kiểm tra phân công"
              value={load.needsAttention}
              tone={load.needsAttention > 0 ? 'negative' : undefined}
            />
          )}
          {role !== 'editor' && (
            <MetricCard
              label="Người học đang chờ lâu nhất"
              value={
                load.longestWaitHours === null
                  ? null
                  : duration(load.longestWaitHours)
              }
            />
          )}
        </div>
        {role === 'admin' && (
          <Link className={styles.textLink} to="/studio/admin?manage=jobs">
            Mở hàng chờ phân công →
          </Link>
        )}
      </section>
    </>
  );
}
