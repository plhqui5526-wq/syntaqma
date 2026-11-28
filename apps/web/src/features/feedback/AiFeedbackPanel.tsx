import { useEffect, useRef, useState } from 'react';
import { Button } from '../../shared/components/Button';
import { Input } from '../../shared/components/FormControls';
import { ApiError } from '../../shared/api/request';
import {
  readBackup,
  storeBackup,
  removeBackup,
} from '../../shared/draft-backup';
import { WritingDialog } from '../writing/WritingDialog';
import { aiFeedbackApi } from './api';
import type { AiQuota, AiSuggestion, FeedbackDetail } from './api';
import styles from './AiFeedbackPanel.module.css';
import feedbackStyles from './Feedback.module.css';
import { RubricLevel } from './RubricLevel';

type Pending = { key: string; regenerate: boolean; beforeIds: string[] };
const statusText = {
  processing: 'Đang tạo',
  succeeded: 'Đã có gợi ý',
  failed: 'Chưa tạo được',
  cancelled: 'Đã dừng',
};
const failureText: Record<string, string> = {
  RATE_LIMITED: 'Dịch vụ đang giới hạn lượt gọi. Hãy thử lại sau.',
  AUTH_FAILED: 'Kết nối AI cần được quản trị viên kiểm tra.',
  PROVIDER_UNAVAILABLE: 'Dịch vụ AI tạm thời không khả dụng.',
  INVALID_RESPONSE: 'Kết quả chưa đạt định dạng cần thiết để sử dụng.',
  TIMEOUT: 'Dịch vụ AI phản hồi quá chậm.',
  INTERRUPTED: 'Lượt tạo gợi ý đã bị gián đoạn.',
  ACCESS_CHANGED: 'Quyền hoặc phân công đã thay đổi.',
  ASSIGNMENT_CHANGED: 'Phân công đã thay đổi.',
  ALREADY_PUBLISHED: 'Phản hồi đã được công bố.',
};
const quotaText = {
  submission: 'Đã dùng hết lượt gợi ý cho bài nộp này.',
  system_daily: 'Toàn hệ thống đã hết hạn mức AI trong ngày.',
  teacher_daily: 'Bạn đã hết lượt AI trong ngày.',
  cooldown: 'AI đang bận hoặc cần chờ trước khi gọi tiếp.',
};

export function AiFeedbackPanel({
  submission,
  accountId,
  editorBusy,
  hasDraft,
  appliedRunId,
  onApply,
}: {
  submission: FeedbackDetail;
  accountId: string;
  editorBusy: boolean;
  hasDraft: boolean;
  appliedRunId: string | null;
  onApply: (run: AiSuggestion) => Promise<boolean>;
}) {
  const storageKey = `syntaqma:ai-request:${accountId}:${submission.id}`;
  const [pending, setPending] = useState<Pending | null>(() => {
    const value = readBackup(storageKey).value as Partial<Pending> | null;
    return value &&
      typeof value.key === 'string' &&
      /^[a-zA-Z0-9-]{16,64}$/.test(value.key) &&
      typeof value.regenerate === 'boolean' &&
      Array.isArray(value.beforeIds) &&
      value.beforeIds.every((x) => typeof x === 'string')
      ? (value as Pending)
      : null;
  });
  const [runs, setRuns] = useState<AiSuggestion[]>([]);
  const [enabled, setEnabled] = useState(false);
  const [quota, setQuota] = useState<AiQuota | null>(null);
  const [selectedId, setSelectedId] = useState('');
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [needsRecheck, setNeedsRecheck] = useState(Boolean(pending));
  const [retryUntil, setRetryUntil] = useState(0);
  const [dialog, setDialog] = useState<'generate' | 'apply' | null>(null);
  const [consent, setConsent] = useState(false);
  const [applyError, setApplyError] = useState('');
  const [refresh, setRefresh] = useState({ quotaOnly: false });
  const channel = useRef<BroadcastChannel | null>(null);
  const mounted = useRef(false);
  const version = useRef(0);
  const createBusy = useRef(false);
  const pendingRef = useRef(pending);
  const selected = runs.find((x) => x.id === selectedId);
  const locked = submission.review?.status === 'DaCongBo';
  const processing = runs.some((x) => x.status === 'processing');

  function remember(value: Pending | null) {
    pendingRef.current = value;
    setPending(value);
    if (value) storeBackup(storageKey, value);
    else removeBackup(storageKey);
  }

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      version.current++;
    };
  }, []);

  useEffect(() => {
    const current = ++version.current;
    setLoading(true);
    aiFeedbackApi
      .list(submission.id)
      .then((result) => {
        if (!mounted.current || current !== version.current) return;
        setEnabled(result.enabled);
        setQuota(result.quota);
        if (refresh.quotaOnly) return;
        setRuns(result.suggestions);
        setSelectedId((id) =>
          result.suggestions.some((x) => x.id === id)
            ? id
            : (result.suggestions.find((run) => run.status === 'succeeded') ?? result.suggestions[0])?.id ?? '',
        );
        const previous = pendingRef.current;
        if (
          previous &&
          result.suggestions.some((x) => !previous.beforeIds.includes(x.id))
        )
          remember(null);
        setNeedsRecheck(false);
        setError('');
      })
      .catch((e) => {
        if (mounted.current && current === version.current) {
          if (e instanceof ApiError && [401, 403, 404].includes(e.status)) {
            setRuns([]);
            setSelectedId('');
          }
          setQuota(null);
          setNeedsRecheck(true);
          if (!refresh.quotaOnly)
            setError(e instanceof Error ? e.message : 'Chưa tải được gợi ý AI.');
        }
      })
      .finally(() => {
        if (mounted.current && current === version.current) setLoading(false);
      });
    return () => {
      version.current++;
    };
    // A refresh only reads results. It must never generate another request.
  }, [submission.id, refresh]);

  useEffect(() => {
    const revalidate = () => {
      if (!createBusy.current) setRefresh({ quotaOnly: false });
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') revalidate();
    };
    window.addEventListener('focus', revalidate);
    document.addEventListener('visibilitychange', onVisibilityChange);
    const updates = typeof BroadcastChannel === 'undefined'
      ? null
      : new BroadcastChannel(`syntaqma:ai-feedback:${accountId}`);
    channel.current = updates;
    if (updates) updates.onmessage = revalidate;
    return () => {
      window.removeEventListener('focus', revalidate);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      updates?.close();
      channel.current = null;
    };
  }, [accountId]);

  useEffect(() => {
    if (creating || loading || locked || !quota) return;
    const delay = processing ? 4000 : Math.max(4, quota.refreshAfterSeconds) * 1000;
    const timer = setTimeout(() => setRefresh({ quotaOnly: !processing }), delay);
    return () => clearTimeout(timer);
  }, [processing, creating, loading, locked, quota, refresh]);

  useEffect(() => {
    if (!retryUntil) return;
    const timer = setTimeout(
      () => setRetryUntil(0),
      Math.max(0, retryUntil - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [retryUntil]);

  async function generate() {
    if (!consent || createBusy.current || cannotGenerate) return;
    const input = pendingRef.current ?? {
      key: crypto.randomUUID(),
      regenerate: runs.length > 0,
      beforeIds: runs.map((x) => x.id),
    };
    remember(input);
    createBusy.current = true;
    version.current++;
    setLoading(false);
    setCreating(true);
    setError('');
    setDialog(null);
    setConsent(false);
    try {
      const result = await aiFeedbackApi.create(submission.id, {
        key: input.key,
        regenerate: input.regenerate,
        allowExternalProcessing: true,
      });
      if (!mounted.current) return;
      remember(null);
      setRuns((old) => [result, ...old.filter((x) => x.id !== result.id)]);
      setSelectedId(result.status === 'succeeded'
        ? result.id
        : runs.find((run) => run.status === 'succeeded')?.id ?? result.id);
      setNeedsRecheck(false);
    } catch (e) {
      if (!mounted.current) return;
      setNeedsRecheck(true);
      setError(
        e instanceof Error ? e.message : 'Chưa xác định được kết quả yêu cầu.',
      );
      if (e instanceof ApiError && e.retryAfterSeconds)
        setRetryUntil(Date.now() + e.retryAfterSeconds * 1000);
    } finally {
      createBusy.current = false;
      if (mounted.current) {
        setCreating(false);
        setRefresh({ quotaOnly: true });
        channel.current?.postMessage('refresh');
      }
    }
  }

  const cannotGenerate =
    !enabled ||
    !quota ||
    Boolean(quota.blockReason) ||
    locked ||
    editorBusy ||
    creating ||
    loading ||
    processing ||
    needsRecheck ||
    Boolean(retryUntil);
  const time = (value: string) =>
    new Date(value).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
  return (
    <section className={styles.panel} aria-labelledby="ai-feedback-heading">
      <header className={styles.heading}>
        <h3 id="ai-feedback-heading">Gợi ý AI</h3>
        <p>
          Đối chiếu và chỉnh sửa gợi ý trước khi dùng. Giáo viên quyết định
          nội dung phản hồi.
        </p>
      </header>
      {quota && (
        <div
          className={styles.quota}
          data-tone={quota.remaining === 0 ? 'empty' : quota.remaining <= 2 ? 'low' : 'normal'}
        >
          <label>
            Hạn mức AI hôm nay
            <strong aria-live="polite">{quota.remaining}/{quota.limit} lượt còn lại</strong>
            <progress value={quota.remaining} max={quota.limit} />
          </label>
        </div>
      )}
      <div className={styles.actions}>
        <Button
          variant="primary"
          disabled={cannotGenerate}
          onClick={() => {
            setConsent(false);
            setDialog('generate');
          }}
        >
          {creating
            ? 'Đang tạo gợi ý…'
            : pending
              ? 'Gửi lại yêu cầu trước'
              : runs.length
                ? 'Tạo lại gợi ý AI'
                : 'Tạo gợi ý AI'}
        </Button>
        <Button
          disabled={loading || creating || editorBusy}
          onClick={() => setRefresh({ quotaOnly: false })}
        >
          Tải lại gợi ý
        </Button>
        {loading && <span role="status">Đang tải gợi ý…</span>}
      </div>
      {!loading && !enabled && (
        <p>
          Gợi ý AI chưa được bật. Bạn vẫn có thể chấm và công bố phản hồi thủ
          công.
        </p>
      )}
      {locked && <p>Phản hồi đã công bố. Gợi ý được giữ để đối chiếu.</p>}
      {creating && (
        <p role="status">
          AI đang đọc bài. Bạn có thể tiếp tục soạn và lưu phản hồi bên dưới.
        </p>
      )}
      {error && (
        <p role="alert" className={styles.message}>
          {error}
        </p>
      )}
      {needsRecheck && (
        <p>
          Tải lại gợi ý để kiểm tra kết quả trước khi gửi lại yêu cầu. Nội dung
          phản hồi đang soạn vẫn được giữ.
        </p>
      )}
      {retryUntil > 0 && (
        <p>
          Vui lòng chờ đến {time(new Date(retryUntil).toISOString())} trước khi
          gửi yêu cầu tiếp theo.
        </p>
      )}
      {enabled && !locked && quota?.blockReason && (
        <p>
          {quotaText[quota.blockReason]} Bạn vẫn có thể chấm và viết phản hồi thủ công.
        </p>
      )}
      {runs.length > 0 && (
        <>
          <div className={styles.history} role="group" aria-label="Lịch sử gợi ý AI">
            <h4>Lịch sử gợi ý</h4>
            <ul>
              {runs.map((run, i) => (
                <li key={run.id}>
                  <Button
                    aria-pressed={run.id === selectedId}
                    onClick={() => {
                      setApplyError('');
                      setDialog(null);
                      setSelectedId(run.id);
                    }}
                  >
                    Lượt {runs.length - i} · {statusText[run.status]} ·{' '}
                    <time dateTime={run.createdAt}>{time(run.createdAt)}</time>
                  </Button>
                </li>
              ))}
            </ul>
          </div>
          {selected && (
            <div className={styles.result}>
              <div className={styles.heading}>
                <p role="status">
                  {statusText[selected.status]} · {selected.provider} ·{' '}
                  {selected.model}
                </p>
                {appliedRunId === selected.id && (
                  <span className={styles.badge}>Đang dùng trong phản hồi</span>
                )}
              </div>
              {selected.status === 'processing' && (
                <p>
                  Kết quả sẽ được cập nhật tại đây. Tải lại trang không tạo thêm
                  lượt gọi AI.
                </p>
              )}
              {['failed', 'cancelled'].includes(selected.status) && (
                <p>
                  {failureText[selected.errorCode ?? ''] ??
                    'Lượt này chưa có kết quả có thể sử dụng. Bạn vẫn có thể chấm thủ công.'}
                </p>
              )}
              {selected.feedback && (
                <>
                  <div className={styles.preview}>
                    <div>
                      {selected.feedback.overall.trim() && (
                        <>
                          <h4>Nhận xét tổng quan</h4>
                          <p>{selected.feedback.overall}</p>
                        </>
                      )}
                      {selected.feedback.strengths.trim() && (
                        <>
                          <h4>Điểm mạnh</h4>
                          <p>{selected.feedback.strengths}</p>
                        </>
                      )}
                      {selected.feedback.priorities.trim() && (
                        <>
                          <h4>Ưu tiên chỉnh sửa</h4>
                          <p>{selected.feedback.priorities}</p>
                        </>
                      )}
                      {selected.feedback.inline.length > 0 && (
                        <details className={styles.inline}>
                          <summary>
                            Nhận xét theo đoạn ({selected.feedback.inline.length})
                          </summary>
                          {selected.feedback.inline.map((item, i) => (
                            <div key={i} className={feedbackStyles.inlineComment}>
                              <p><em>“{item.quote}”</em></p>
                              <p>→ {item.comment}</p>
                            </div>
                          ))}
                        </details>
                      )}
                      {!selected.canApply && (
                        <p>
                          Gợi ý này không còn áp dụng được theo phân công hoặc trạng
                          thái bài hiện tại.
                        </p>
                      )}
                      <Button
                        disabled={
                          !selected.canApply || locked || editorBusy || creating
                        }
                        onClick={() => {
                          setApplyError('');
                          setDialog('apply');
                        }}
                      >
                        Áp dụng vào bản nháp
                      </Button>
                    </div>
                    <div>
                      <h4>Gợi ý theo tiêu chí</h4>
                      {selected.feedback.criteria.length ? (
                        selected.feedback.criteria.map((item) => {
                          const criterion =
                            submission.task.rubric?.criteria.find(
                              (x) => x.id === item.criterionId,
                            );
                          return (
                            <div
                              key={item.criterionId}
                              className={styles.criterion}
                            >
                              <span className={feedbackStyles.criterionTitle}>
                                {criterion?.title ?? 'Tiêu chí'}
                              </span>
                              {' · '}
                              <RubricLevel score={item.score} levels={criterion?.levels} />
                              <p>{item.comment}</p>
                            </div>
                          );
                        })
                      ) : (
                        <p>Bài này chưa có bộ tiêu chí.</p>
                      )}
                    </div>
                  </div>

                </>
              )}
            </div>
          )}
        </>
      )}
      {dialog === 'generate' && (
        <WritingDialog
          titleId="ai-consent-title"
          onClose={() => setDialog(null)}
        >
          <h2 id="ai-consent-title">
            {runs.length ? 'Tạo lại gợi ý AI?' : 'Tạo gợi ý AI?'}
          </h2>
          <p>
            Bài viết đã nộp, đề bài và bộ tiêu chí sẽ được gửi tới Groq. Hồ sơ
            tài khoản, email và dàn ý riêng không được gửi kèm. Chính nội dung
            bài viết vẫn có thể chứa thông tin cá nhân.
          </p>
          <p>
            Gợi ý có thể sai. Kết quả được lưu riêng; phản hồi đang soạn và các
            lượt gợi ý cũ được giữ. AI không tự công bố phản hồi cho người học.
          </p>
          <label className={styles.consent}>
            <Input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
            />
            Tôi xác nhận được phép gửi nội dung bài này tới Groq.
          </label>
          <div className={styles.actions}>
            <Button onClick={() => setDialog(null)}>Hủy</Button>
            <Button
              variant="primary"
              disabled={!consent || cannotGenerate}
              onClick={() => void generate()}
            >
              Xác nhận tạo gợi ý
            </Button>
          </div>
        </WritingDialog>
      )}
      {dialog === 'apply' && selected && (
        <WritingDialog
          titleId="ai-apply-title"
          onClose={() => {
            if (!editorBusy) setDialog(null);
          }}
        >
          <h2 id="ai-apply-title">Đưa gợi ý vào bản nháp?</h2>
          <p>
            {hasDraft
              ? 'Thao tác này thay thế phần phản hồi đang mở: nhận xét, tiêu chí và các nhận xét đoạn đã thêm.'
              : 'Gợi ý sẽ được đưa vào phần phản hồi đang mở.'}{' '}
            Nhận xét đoạn chưa thêm được giữ lại.
          </p>
          <p>
            Bản nháp chưa được lưu lên máy chủ và chưa công bố. Bạn cần kiểm
            tra, chỉnh sửa rồi tự lưu và công bố.
          </p>
          {applyError && <p className={styles.message}>{applyError}</p>}
          <div className={styles.actions}>
            <Button
              aria-disabled={editorBusy}
              onClick={() => {
                if (!editorBusy) setDialog(null);
              }}
            >
              Hủy
            </Button>
            <Button
              variant="primary"
              loading={editorBusy}
              onClick={() =>
                void onApply(selected).then((ok) => {
                  if (ok) setDialog(null);
                  else
                    setApplyError(
                      'Chưa áp dụng được. Nội dung đang soạn được giữ nguyên. Đóng hộp thoại để xem thông tin lỗi và tải lại gợi ý.',
                    );
                })
              }
            >
              Xác nhận áp dụng
            </Button>
          </div>
        </WritingDialog>
      )}
    </section>
  );
}
