import { lazy, Suspense } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAccount } from '../account/AccountContext';
import { TeacherWorkspace } from '../feedback/TeacherWorkspace';
const AuthoringWorkspace = lazy(() =>
  import('../authoring/AuthoringWorkspace').then((module) => ({
    default: module.AuthoringWorkspace,
  })),
);
const WritingAuthoringWorkspace = lazy(() =>
  import('../writing-authoring/WritingAuthoringWorkspace').then((module) => ({
    default: module.WritingAuthoringWorkspace,
  })),
);
export function TeacherArea() {
  const { session } = useAccount();
  const [params] = useSearchParams();
  const canAuthor = session.user?.permissions.includes('BIEN_SOAN_NOI_DUNG');
  const canReview = session.user?.permissions.includes('DANH_GIA_BAI_VIET');
  const writing = canAuthor && params.get('work') === 'writing';
  const author =
    canAuthor && !writing && (params.get('work') === 'lessons' || !canReview);
  return (
    <div>
      {writing ? (
        <Suspense fallback={<p role="status">Đang tải trình soạn đề…</p>}>
          <WritingAuthoringWorkspace />
        </Suspense>
      ) : author ? (
        <Suspense fallback={<p role="status">Đang tải trình soạn…</p>}>
          <AuthoringWorkspace />
        </Suspense>
      ) : canReview ? (
        <TeacherWorkspace />
      ) : null}
    </div>
  );
}
