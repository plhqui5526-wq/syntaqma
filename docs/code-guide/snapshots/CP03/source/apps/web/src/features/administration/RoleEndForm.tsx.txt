import workStyles from '../staff/StaffWork.module.css';
import { Button } from '../../shared/components/Button';
import { Textarea } from '../../shared/components/FormControls';
import { useRef, useState } from 'react';
import { useAccount } from '../account/AccountContext';
import { WritingDialog } from '../writing/WritingDialog';
import { administrationApi } from './api';
import type { ManagedAccountDetail } from './api';
import { dateLabel, roleLabels } from './labels';
import styles from './Administration.module.css';

export function RoleEndForm({
  detail,
  disabled,
  onBusy,
  onEnded,
  onReload,
}: {
  detail: ManagedAccountDetail;
  disabled: boolean;
  onBusy: (value: boolean) => void;
  onEnded: () => void;
  onReload: () => void;
}) {
  const { session } = useAccount();
  const [selected, setSelected] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const pending = useRef(false);
  const assignment = detail.assignments.find(
    (a) => a.assignmentId === selected,
  );
  const selfAdmin = (name: string) =>
    name === 'QuanTriVien' && session.user?.id === detail.account.id;
  async function end() {
    if (
      disabled ||
      pending.current ||
      !assignment ||
      assignment.status !== 'DangHieuLuc' ||
      reason.trim().length < 10 ||
      selfAdmin(assignment.roleName)
    )
      return;
    pending.current = true;
    onBusy(true);
    setError('');
    setMessage('');
    try {
      await administrationApi.end(
        detail.account.id,
        assignment.assignmentId,
        reason.trim(),
      );
      setMessage(
        `Đã kết thúc vai trò ${roleLabels[assignment.roleName]} của ${detail.account.email}.`,
      );
      setSelected(null);
      setReason('');
      onEnded();
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : 'Chưa xác nhận được kết quả. Hãy tải lại tài khoản trước khi thử lại.',
      );
    } finally {
      pending.current = false;
      onBusy(false);
    }
  }
  return (
    <section aria-label="Các phân công vai trò">
      <h3>Các phân công vai trò</h3>
      {!detail.assignments.length && <p>Chưa có phân công.</p>}
      <ul className={styles.assignments}>
        {detail.assignments
          .filter((a) => a.status === 'DangHieuLuc')
          .map((a) => (
            <li key={a.assignmentId}>
              <strong>{roleLabels[a.roleName]}</strong> ·{' '}
              {a.effective
                ? 'Đang hiệu lực'
                : 'Chưa hoặc không còn hiệu lực theo thời gian'}
              <p>
                Bắt đầu: {dateLabel(a.assignedAt)}
                {a.endedAt && ` · Hết hạn: ${dateLabel(a.endedAt)}`}
              </p>
              <Button
                type="button"
                disabled={disabled || selfAdmin(a.roleName)}
                onClick={() => {
                  setSelected(a.assignmentId);
                  setReason('');
                  setError('');
                }}
              >
                Kết thúc vai trò {roleLabels[a.roleName]}
              </Button>
              {selfAdmin(a.roleName) && (
                <p>Bạn không thể tự kết thúc vai trò Quản trị viên của mình.</p>
              )}
            </li>
          ))}
      </ul>
      <details>
        <summary>Phân công đã kết thúc</summary>
        <ul>
          {detail.assignments
            .filter((a) => a.status === 'DaKetThuc')
            .map((a) => (
              <li key={a.assignmentId}>
                {roleLabels[a.roleName]} · {dateLabel(a.assignedAt)} →{' '}
                {a.endedAt ? dateLabel(a.endedAt) : 'Đã kết thúc'}
              </li>
            ))}
        </ul>
        <small>
          Hiển thị tối đa 100 phân công, ưu tiên các phân công chưa kết thúc.
        </small>
      </details>
      {message && (
        <p role="status" className={styles.success}>
          {message}
        </p>
      )}
      {assignment && (
        <WritingDialog
          className={`${workStyles.dialog} ${styles.dialog}`}
          titleId="role-end-confirm"
          onClose={() => {
            if (!disabled) setSelected(null);
          }}
        >
          <h2 id="role-end-confirm">
            Kết thúc vai trò {roleLabels[assignment.roleName]}?
          </h2>
          <p>
            Tài khoản: {detail.account.displayName} · {detail.account.email}
          </p>
          <p>
            Quyền được cấp bởi phân công này sẽ chấm dứt. Tài khoản và dữ liệu
            đã tạo vẫn được giữ.
          </p>
          <label>
            Lý do kết thúc
            <Textarea
              value={reason}
              minLength={10}
              maxLength={500}
              rows={3}
              disabled={disabled}
              onChange={(e) => setReason(e.target.value)}
            />
          </label>
          <p>Lý do từ 10–500 ký tự sẽ được lưu trong nhật ký.</p>
          {error && (
            <p role="alert" className={styles.error}>
              {error}
            </p>
          )}
          {assignment.status === 'DaKetThuc' && (
            <p>
              Phân công này đã kết thúc trên máy chủ. Bạn có thể đóng cửa sổ để
              xem lịch sử.
            </p>
          )}
          <Button type="button" disabled={disabled} onClick={onReload}>
            Kiểm tra trạng thái phân công
          </Button>
          <Button
            type="button"
            disabled={disabled}
            onClick={() => setSelected(null)}
          >
            Quay lại
          </Button>
          <Button
            variant="danger"
            type="button"
            disabled={
              disabled ||
              reason.trim().length < 10 ||
              assignment.status !== 'DangHieuLuc'
            }
            onClick={() => void end()}
          >
            Xác nhận kết thúc vai trò
          </Button>
        </WritingDialog>
      )}
    </section>
  );
}
