import { Button } from '../../shared/components/Button';
import { Textarea } from '../../shared/components/FormControls';
import { WritingDialog } from './WritingDialog';
import { PublishedFeedback } from '../feedback/PublishedFeedback';
import { writingStatus } from './writing-status';
import { useState } from 'react';
import { Link, useBlocker } from 'react-router-dom';
import { useAccount } from '../account/AccountContext';
import { spacePath } from '../learning/learning-space';
import { LearningLayout } from '../learning/LearningLayout';
import type { Workspace } from './api';
import { useWritingDraft } from './useWritingDraft';
import { WritingBrief } from './WritingBrief';
import styles from './Writing.module.css';

const formatTime = (value: string) => new Date(value).toLocaleString('vi-VN');

export function WritingWorkspace({ initial }: { initial: Workspace }) {
  const { session } = useAccount();
  const draft = useWritingDraft(initial, session.user?.id ?? '');
  const [tab, setTab] = useState<'write' | 'history'>('write');
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const blocker = useBlocker(
    draft.dirty || draft.busy || draft.submitting || draft.resolving,
  );
  const { server, text } = draft;
  const words = text.content.trim().match(/\S+/gu)?.length ?? 0;
  const disabled = !draft.editable || draft.submitting || draft.resolving;
  return (
    <LearningLayout space={server.task.space}>
      <div className={styles.topline}>
        <Link
          to={`${spacePath(server.task.space)}?course=${encodeURIComponent(server.task.courseId)}`}
        >
          ← Về lộ trình
        </Link>
        <Link to="/learn/writing">Bài viết của tôi</Link>
      </div>
      <div className={styles.grid}>
        <WritingBrief task={server.task} />
        <section className={styles.workspace} aria-label="Không gian viết">
          <div className={styles.titleRow}>
            <h2>Bài viết của bạn</h2>
            <span className={styles.badge} data-status={server.status}>{writingStatus(server.status)}</span>
          </div>
          <div
            className={styles.tabs}
            role="group"
            aria-label="Chế độ bài viết"
          >
            <Button
              aria-pressed={tab === 'write'}
              onClick={() => setTab('write')}
            >
              Soạn bài
            </Button>
            <Button
              aria-pressed={tab === 'history'}
              onClick={() => setTab('history')}
            >
              Lịch sử nộp ({server.history.length})
            </Button>
          </div>
          {tab === 'write' ? (
            <>
              {server.history[0]?.feedback && (
                <PublishedFeedback
                  feedback={server.history[0].feedback}
                  conclusion={server.history[0].conclusion}
                  assistedByAi={server.history[0].assistedByAi}
                  criteria={server.task.rubric?.criteria}
                />
              )}
              {draft.recovered && draft.dirty && (
                <p className={styles.notice}>
                  Đã khôi phục nội dung chưa lưu từ tab này. Hãy kiểm tra trước
                  khi lưu.
                </p>
              )}
              {draft.storageError && (
                <p role="alert">
                  Trình duyệt không giữ được bản dự phòng. Hãy lưu hoặc sao chép
                  nội dung trước khi rời trang.
                </p>
              )}
              {draft.error && (
                <p role="alert" className={styles.error}>
                  {draft.error}
                </p>
              )}
              {draft.conflict && (
                <section
                  className={styles.notice}
                  aria-label="Đối chiếu bản nháp"
                >
                  <h3>Có phiên bản khác trên máy chủ</h3>
                  <p>
                    Nội dung bạn đang nhập vẫn ở bên dưới. Chọn bản muốn giữ sau
                    khi đối chiếu.
                  </p>
                  <details>
                    <summary>Bản máy chủ gần nhất đã tải</summary>
                    <h4>Dàn ý</h4>
                    <p className={styles.preserved}>
                      {server.outline || '(Trống)'}
                    </p>
                    <h4>Nội dung</h4>
                    <p className={styles.preserved}>
                      {server.content || '(Trống)'}
                    </p>
                  </details>
                  <Button
                    disabled={draft.busy || draft.submitting || draft.resolving}
                    onClick={() => void draft.resolveConflict(false)}
                  >
                    Dùng bản mới nhất trên máy chủ
                  </Button>
                  <Button
                    disabled={draft.busy || draft.submitting || draft.resolving}
                    onClick={() => void draft.resolveConflict(true)}
                  >
                    Giữ nội dung đang nhập để lưu thay thế
                  </Button>
                </section>
              )}
              {!draft.editable && (
                <p className={styles.notice}>
                  Bài đã được lưu thành phiên bản nộp. Bạn có thể xem lại ở Lịch
                  sử nộp.
                </p>
              )}
              <label className={styles.label} htmlFor="writing-outline">
                Dàn ý <span>Tùy chọn</span>
              </label>
              <Textarea
                id="writing-outline"
                value={text.outline}
                readOnly={disabled}
                maxLength={10000}
                rows={3}
                onChange={(event) =>
                  draft.change('outline', event.target.value)
                }
                placeholder="Ghi các ý chính của bạn…"
              />
              <label className={styles.label} htmlFor="writing-content">
                Nội dung bài viết
              </label>
              <Textarea
                id="writing-content"
                className={styles.editor}
                value={text.content}
                readOnly={disabled}
                maxLength={60000}
                rows={9}
                lang="en"
                spellCheck
                onChange={(event) =>
                  draft.change('content', event.target.value)
                }
                placeholder="Start writing here…"
              />
              <div className={styles.saveLine}>
                <span>
                  {words} từ · {text.content.length.toLocaleString('vi-VN')}
                  /60.000 ký tự
                </span>
                <span role="status">
                  {draft.busy
                    ? 'Đang lưu…'
                    : draft.dirty
                      ? 'Có thay đổi chưa lưu'
                      : `Đã lưu · ${formatTime(server.updatedAt)}`}
                </span>
              </div>
              {draft.editable && (
                <div className={styles.actions}>
                  <Button
                    disabled={draft.busy || draft.submitting || draft.conflict}
                    onClick={() => void draft.save()}
                  >
                    Lưu bản nháp
                  </Button>
                  <Button
                    variant="primary"
                    disabled={
                      draft.busy ||
                      draft.submitting ||
                      draft.conflict ||
                      !text.content.trim()
                    }
                    onClick={() => setConfirmSubmit(true)}
                  >
                    {draft.submitting ? 'Đang nộp…' : 'Nộp bài'}
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className={styles.submissionHistory} tabIndex={0} aria-label="Lịch sử bài nộp">
              <h3>Các phiên bản đã nộp</h3>
              {!server.history.length && (
                <p>Chưa có lần nộp nào. Bản nháp vẫn nằm trong Soạn bài.</p>
              )}
              {server.history.map((version) => (
                <details className={styles.version} key={version.id}>
                  <summary>
                    Phiên bản {version.version} ·{' '}
                    {formatTime(version.submittedAt)} · {version.words} từ
                  </summary>
                  <p>
                    {version.assignmentStatus === 'waiting'
                      ? 'Chờ quản trị viên phân công'
                      : version.status === 'DaDanhGia'
                        ? 'Đã đánh giá'
                        : 'Chờ giáo viên phản hồi'}
                  </p>
                  <h4>Dàn ý đã nộp</h4>
                  <p className={styles.preserved}>
                    {version.outline || '(Không có dàn ý)'}
                  </p>
                  <h4>Bài viết đã nộp</h4>
                  <p className={styles.preserved}>{version.content}</p>
                  {version.feedback && (
                    <PublishedFeedback
                      feedback={version.feedback}
                      conclusion={version.conclusion}
                      assistedByAi={version.assistedByAi}
                      criteria={server.task.rubric?.criteria}
                    />
                  )}
                </details>
              ))}
            </div>
          )}
          {!draft.editable && draft.dirty && (
            <p role="alert">
              Nội dung khôi phục bên dưới chưa thuộc bản đã nộp. Bạn có thể sao
              chép để giữ lại; xem bản nộp chính xác trong Lịch sử nộp.
            </p>
          )}
        </section>
      </div>
      {confirmSubmit && (
        <WritingDialog
          titleId="submit-title"
          onClose={() => setConfirmSubmit(false)}
        >
          <h2 id="submit-title">Nộp bài cho giáo viên?</h2>
          <p>
            Hệ thống sẽ lưu dàn ý và nội dung hiện tại thành một phiên bản. Bạn
            sẽ không sửa được bài trong lúc chờ phản hồi.
          </p>
          <p>
            Hãy đối chiếu yêu cầu về độ dài và các ý cần có trong đề trước khi
            nộp.
          </p>
          <div className={styles.actions}>
            <Button autoFocus onClick={() => setConfirmSubmit(false)}>
              Viết tiếp
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setConfirmSubmit(false);
                void draft.submit();
              }}
            >
              Xác nhận nộp bài
            </Button>
          </div>
        </WritingDialog>
      )}
      {blocker.state === 'blocked' && (
        <WritingDialog
          titleId="leave-title"
          onClose={() => blocker.state === 'blocked' && blocker.reset()}
        >
          <h2 id="leave-title">Bài viết còn thay đổi chưa lưu</h2>
          <p>
            Lưu bản nháp trước khi chuyển trang, hoặc ở lại để tiếp tục viết.
          </p>
          <div className={styles.actions}>
            <Button autoFocus onClick={() => blocker.reset()}>
              Ở lại
            </Button>
            <Button
              variant="primary"
              disabled={
                draft.busy ||
                draft.submitting ||
                draft.resolving ||
                draft.conflict
              }
              onClick={async () => {
                if (await draft.save()) blocker.proceed();
              }}
            >
              Lưu và rời trang
            </Button>
            <Button
              disabled={draft.busy || draft.submitting || draft.resolving}
              onClick={() => blocker.proceed()}
            >
              Rời trang, giữ bản dự phòng trong tab
            </Button>
          </div>
        </WritingDialog>
      )}
    </LearningLayout>
  );
}
