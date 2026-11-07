import { Link } from 'react-router-dom';
import { Button } from '../../shared/components/Button';
import { MetricCard } from '../../shared/components/MetricCard';
import { actionLabels, duration, reportTime } from './api';
import type {
  ReportRole,
  PersonalReport,
  TeamReport,
  LearnerReport,
} from './api';
import styles from './Reports.module.css';
export function EventTable({
  data,
  admin,
}: {
  data: PersonalReport;
  admin: boolean;
}) {
  return (
    <>
      {!data.events.length ? (
        <div className={styles.emptyState}>
          <strong>Chưa có hoạt động</strong>
          <p>Chưa có hoạt động phù hợp trong tháng và bộ lọc này.</p>
        </div>
      ) : (
        <div
          className={styles.table}
          role="region"
          aria-label="Bảng chi tiết hoạt động"
          tabIndex={0}
        >
          <table>
            <caption>
              Mỗi hàng là một hoạt động đã ghi nhận, theo người thực hiện.
            </caption>
            <thead>
              <tr>
                <th scope="col">Công việc</th>
                <th scope="col">Hoạt động / thời điểm</th>
                <th scope="col">Người gửi / đối tượng</th>
                <th scope="col">Thời hạn</th>
                <th scope="col">Thời gian</th>
                {admin && <th scope="col">Đối chiếu</th>}
              </tr>
            </thead>
            <tbody>
              {data.events.map((e) => {
                const timed = ['graded', 'approved', 'revision'].includes(
                  e.action,
                );
                return (
                  <tr key={e.eventId}>
                    <td>
                      <strong>{e.title}</strong>
                      <small>
                        {e.space === 'practice'
                          ? 'Practice'
                          : e.space === 'study'
                            ? 'Study'
                            : 'Toàn hệ thống'}
                        {e.course &&
                          ` · ${e.course} · Unit ${e.unitNumber} · Lượt ${e.attempt}`}
                      </small>
                    </td>
                    <td>
                      {actionLabels[e.action] ?? e.action}
                      <small>{reportTime(e.at)}</small>
                    </td>
                    <td>{e.subject ?? 'Chưa có tên'}</td>
                    <td>
                      {timed ? (
                        <>
                          <span
                            className={styles.status}
                            data-state={
                              e.late === null
                                ? 'unknown'
                                : e.late
                                  ? 'late'
                                  : 'ok'
                            }
                          >
                            {e.late === null
                              ? 'Chưa có hạn'
                              : e.late
                                ? 'Trễ hạn'
                                : 'Đúng hạn'}
                          </span>
                          <small>Giao {reportTime(e.assignedAt)}</small>
                          <small>Hạn {reportTime(e.dueAt)}</small>
                        </>
                      ) : (
                        'Không áp dụng'
                      )}
                    </td>
                    <td>
                      {timed ? (
                        <>
                          Xử lý {duration(e.handlingHours)}
                          {e.action === 'graded' && (
                            <small>
                              Người học chờ {duration(e.waitingHours)}
                            </small>
                          )}
                        </>
                      ) : (
                        '—'
                      )}
                    </td>
                    {admin && (
                      <td>
                        {e.jobId ? (
                          <Link
                            to={
                              '/studio/admin?manage=jobs&job=' +
                              encodeURIComponent(e.jobId) +
                              '&queue=' +
                              (e.type === 'writing' ? 'writing' : 'content')
                            }
                          >
                            Xem lịch sử việc
                          </Link>
                        ) : (
                          'Nhật ký vai trò'
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
export function TeamTable({
  data,
  role,
  onPerson,
}: {
  data: TeamReport;
  role: ReportRole;
  onPerson: (id: string) => void;
}) {
  return (
    <>
      <p className={styles.note}>
        Có cả nhân sự đã kết thúc quyền nếu còn lịch sử.
      </p>
      {!data.people.length ? (
        <div className={styles.emptyState}>
          <strong>Chưa có nhân sự phù hợp</strong>
          <p>Thử đổi tên, email hoặc vai trò cần xem.</p>
        </div>
      ) : (
        <div
          className={styles.table}
          role="region"
          aria-label="Bảng kết quả nhân sự"
          tabIndex={0}
        >
          <table>
            <caption>
              Kết quả theo từng nhân sự. Có thể cuộn ngang để xem đủ cột.
            </caption>
            <thead>
              <tr>
                <th scope="col">Nhân sự</th>
                {role === 'teacher' ? (
                  <>
                    <th scope="col" className={styles.numeric}>
                      Đã chấm
                    </th>
                    <th scope="col" className={styles.numeric}>
                      Nội dung đã gửi
                    </th>
                  </>
                ) : role === 'editor' ? (
                  <>
                    <th scope="col" className={styles.numeric}>
                      Phê duyệt
                    </th>
                    <th scope="col" className={styles.numeric}>
                      Yêu cầu sửa
                    </th>
                    <th scope="col" className={styles.numeric}>
                      Xuất bản
                    </th>
                  </>
                ) : (
                  <>
                    <th scope="col" className={styles.numeric}>
                      Phân công
                    </th>
                    <th scope="col" className={styles.numeric}>
                      Thay đổi vai trò
                    </th>
                  </>
                )}
                {role !== 'admin' && (
                  <>
                    <th scope="col" className={styles.numeric}>
                      Trễ hạn
                    </th>
                    <th scope="col" className={styles.numeric}>
                      Chưa có hạn
                    </th>
                    <th scope="col" className={styles.numeric}>
                      Đang phụ trách
                    </th>
                    <th scope="col" className={styles.numeric}>
                      Quá hạn
                    </th>
                  </>
                )}
                <th scope="col">Chi tiết</th>
              </tr>
            </thead>
            <tbody>
              {data.people.map((person) => (
                <tr key={person.id}>
                  <th scope="row">
                    <strong>{person.name ?? 'Chưa có tên'}</strong>
                    <small>{person.email}</small>
                    <span
                      className={styles.status}
                      data-state={person.activeRole ? 'ok' : 'unknown'}
                    >
                      {person.activeRole
                        ? 'Có quyền hiện hành'
                        : 'Không có quyền hiện hành'}
                    </span>
                  </th>
                  {role === 'teacher' ? (
                    <>
                      <td className={styles.numeric}>{person.graded}</td>
                      <td className={styles.numeric}>{person.submitted}</td>
                    </>
                  ) : role === 'editor' ? (
                    <>
                      <td className={styles.numeric}>{person.approved}</td>
                      <td className={styles.numeric}>{person.revision}</td>
                      <td className={styles.numeric}>{person.published}</td>
                    </>
                  ) : (
                    <>
                      <td className={styles.numeric}>{person.assignments}</td>
                      <td className={styles.numeric}>{person.roleChanges}</td>
                    </>
                  )}
                  {role !== 'admin' && (
                    <>
                      <td className={styles.numeric}>{person.late}</td>
                      <td className={styles.numeric}>
                        {person.unknownDeadline}
                      </td>
                      <td className={styles.numeric}>{person.open}</td>
                      <td
                        className={`${styles.numeric} ${person.overdue ? styles.alert : ''}`}
                      >
                        {person.overdue}
                      </td>
                    </>
                  )}
                  <td>
                    <Button onClick={() => onPerson(person.id)}>
                      Xem báo cáo
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
export function LearnerSummary({ data }: { data: LearnerReport }) {
  const cards: [string, number][] = [
    ['Chưa ghi nhận học', data.summary.unrecorded],
    ['Từ 7 ngày', data.summary.inactive7],
    ['Từ 14 ngày', data.summary.inactive14],
    ['Từ 30 ngày', data.summary.inactive30],
  ];
  return (
    <section className={styles.panel} aria-label="Theo dõi học viên hiện tại">
      <div className={styles.sectionHead}>
        <div>
          <p className={styles.eyebrow}>Hoạt động học</p>
          <h2>Theo dõi học viên hiện tại</h2>
        </div>
        <span className={styles.scopeBadge}>Hiện tại</span>
      </div>
      <p className={styles.note}>
        Tại <time dateTime={data.asOf}>{reportTime(data.asOf)}</time> · Tài
        khoản hoạt động, đã xác minh email và còn vai trò Người học.
      </p>
      <p className={styles.population}>
        <strong>{data.summary.total.toLocaleString('vi-VN')}</strong> Học viên
        phù hợp tìm kiếm
      </p>
      <div className={styles.cards}>
        {cards.map(([label, value]) => (
          <MetricCard key={label} label={label} value={value} />
        ))}
      </div>
      <p className={styles.note}>
        Các nhóm “từ 7/14/30 ngày” có thể trùng nhau; không cộng các nhóm thành
        tổng. Ngưỡng ngày chỉ lọc danh sách bên dưới.
      </p>
      <details className={styles.explanation}>
        <summary>Cách xác định không hoạt động</summary>
        <p>
          Mốc không hoạt động lấy từ học/viết ở cả Study và Practice; đăng nhập
          được hiển thị riêng. Nếu chưa ghi nhận học, số ngày tính từ lúc tạo
          tài khoản. Mốc trước Chặng E chỉ khôi phục từ thời điểm học/mở hoặc
          nộp bài đã có, có thể thiếu lần lưu nháp cũ.
        </p>
      </details>
    </section>
  );
}
export function LearnerTable({ data }: { data: LearnerReport }) {
  return (
    <>
      {!data.learners.length ? (
        <div className={styles.emptyState}>
          <strong>Chưa có học viên phù hợp bộ lọc.</strong>
          <p>Thử đổi ngưỡng ngày hoặc nội dung tìm kiếm.</p>
        </div>
      ) : (
        <div
          className={styles.table}
          role="region"
          aria-label="Bảng hoạt động học viên"
          tabIndex={0}
        >
          <table>
            <caption>
              Hoạt động học và đăng nhập được theo dõi riêng. Có thể cuộn ngang
              để xem đủ cột.
            </caption>
            <thead>
              <tr>
                <th scope="col">Học viên</th>
                <th scope="col">Không hoạt động</th>
                <th scope="col">Học gần nhất</th>
                <th scope="col">Đăng nhập gần nhất</th>
                <th scope="col">Tình hình học / viết</th>
              </tr>
            </thead>
            <tbody>
              {data.learners.map((p) => (
                <tr key={p.id}>
                  <td>
                    <strong>{p.name ?? 'Chưa có tên'}</strong>
                    <small>{p.email}</small>
                  </td>
                  <td>
                    <strong
                      className={
                        p.inactiveDays >= 14 ? styles.alert : undefined
                      }
                    >
                      {p.inactiveDays} ngày
                    </strong>
                    {!p.lastLearningAt && (
                      <small>Từ khi tạo tài khoản, chưa ghi nhận học</small>
                    )}
                  </td>
                  <td>
                    {reportTime(p.lastLearningAt)}
                    <small>Study {reportTime(p.studyAt)}</small>
                    <small>Practice {reportTime(p.practiceAt)}</small>
                  </td>
                  <td>{reportTime(p.lastLoginAt)}</td>
                  <td>
                    {p.completedLessons} lượt bài học đã hoàn thành
                    <small>{p.waitingWriting} bài viết chờ phản hồi</small>
                    <small>Tổng từ trước đến nay</small>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
