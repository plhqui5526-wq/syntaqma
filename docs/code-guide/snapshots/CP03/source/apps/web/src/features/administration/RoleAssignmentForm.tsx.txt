import workStyles from '../staff/StaffWork.module.css';
import { Button } from '../../shared/components/Button';
import { Select, Textarea } from '../../shared/components/FormControls';
import { useRef, useState } from 'react';
import { administrationApi } from './api';
import type { ManagedAccount, RoleAssignment } from './api';
import { WritingDialog } from '../writing/WritingDialog';
import { ApiError } from '../../shared/api/request';
import { roleLabels, statusLabels } from './labels';
import styles from './Administration.module.css';

const roles = ['NguoiHoc', 'GiaoVien', 'BienTapVien', 'QuanTriVien'] as const;
export function RoleAssignmentForm({
  account,
  onBusy,
  onAssigned,
  disabled,
}: {
  account: ManagedAccount;
  onBusy: (busy: boolean) => void;
  onAssigned: (assignment: RoleAssignment) => void;
  disabled: boolean;
}) {
  const [role, setRole] = useState<'' | (typeof roles)[number]>('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const requestBusy = useRef(false);
  const available = roles.filter(
    (name) => !account.activeRoles.some((item) => item.roleName === name),
  );
  const eligible = account.status === 'DangHoatDong' && account.verified;
  async function assign() {
    if (
      disabled ||
      requestBusy.current ||
      !role ||
      !available.includes(role) ||
      !eligible ||
      reason.trim().length < 10
    )
      return;
    requestBusy.current = true;
    setBusy(true);
    onBusy(true);
    setError('');
    setMessage('');
    try {
      const saved = await administrationApi.assign(
        account.id,
        role,
        reason.trim(),
      );
      onAssigned(saved);
      setRole('');
      setReason('');
      setMessage(
        `Đã gán vai trò ${roleLabels[saved.roleName]} cho ${account.email}.`,
      );
    } catch (failure) {
      setError(
        failure instanceof ApiError
          ? failure.message
          : 'Chưa xác nhận được kết quả. Hãy kiểm tra lại tài khoản trước khi thử lại.',
      );
    } finally {
      requestBusy.current = false;
      setBusy(false);
      onBusy(false);
    }
  }
  return (
    <section
      className={`${workStyles.panel} ${styles.panel}`}
      aria-label="Phân công vai trò"
    >
      <h2>Phân công vai trò</h2>
      <h3>{account.displayName}</h3>
      <p className={styles.email}>{account.email}</p>
      <p>
        {statusLabels[account.status]} ·{' '}
        {account.verified ? 'Email đã xác minh' : 'Email chưa xác minh'}
      </p>
      <p>
        Vai trò hiện có:{' '}
        <strong>
          {account.activeRoles
            .map((item) => roleLabels[item.roleName] ?? item.roleName)
            .join(', ') || 'Chưa có'}
        </strong>
      </p>
      {!eligible ? (
        <p>
          Chỉ có thể gán vai trò khi tài khoản đang hoạt động và đã xác minh
          email.
        </p>
      ) : available.length === 0 ? (
        <p>Tài khoản đã có đủ các vai trò hiện có trong hệ thống.</p>
      ) : (
        <form
          className={styles.form}
          onSubmit={(event) => {
            event.preventDefault();
            if (!disabled) setConfirm(true);
          }}
        >
          <label>
            Vai trò cần gán
            <Select
              value={role}
              disabled={busy || disabled}
              onChange={(event) => setRole(event.target.value as typeof role)}
              required
            >
              <option value="">Chọn vai trò</option>
              {available.map((name) => (
                <option value={name} key={name}>
                  {roleLabels[name]}
                </option>
              ))}
            </Select>
          </label>
          <label>
            Lý do phân công
            <Textarea
              value={reason}
              disabled={busy || disabled}
              minLength={10}
              maxLength={500}
              required
              rows={3}
              onChange={(event) => setReason(event.target.value)}
            />
          </label>
          <small>Lý do từ 10–500 ký tự sẽ được lưu trong nhật ký.</small>
          <Button
            type="submit"
            variant="primary"
            disabled={
              busy ||
              disabled ||
              !role ||
              !available.includes(role) ||
              reason.trim().length < 10
            }
          >
            {busy ? 'Đang xử lý…' : 'Gán vai trò'}
          </Button>
        </form>
      )}
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className={styles.success} role="status">
          {message}
        </p>
      )}
      {confirm && (
        <WritingDialog
          className={`${workStyles.dialog} ${styles.dialog}`}
          titleId="role-grant-confirm"
          onClose={() => setConfirm(false)}
        >
          <h2 id="role-grant-confirm">Gán vai trò {roleLabels[role]}?</h2>
          <p>
            Tài khoản: {account.displayName} · {account.email}
          </p>
          <p>Lý do: {reason.trim()}</p>
          {role === 'QuanTriVien' && (
            <p>
              Vai trò này có quyền quản lý và kết thúc phân công vai trò của tài
              khoản khác.
            </p>
          )}
          <Button type="button" onClick={() => setConfirm(false)}>
            Quay lại
          </Button>
          <Button
            variant="primary"
            type="button"
            disabled={busy || disabled}
            onClick={() => {
              setConfirm(false);
              void assign();
            }}
          >
            Xác nhận gán vai trò
          </Button>
        </WritingDialog>
      )}
    </section>
  );
}
