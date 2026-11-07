import { lazy, Suspense } from 'react';
import { useSearchParams } from 'react-router-dom';
const Lessons = lazy(() =>
  import('../authoring/AuthoringWorkspace').then((m) => ({
    default: m.AuthoringWorkspace,
  })),
);
const Tasks = lazy(() =>
  import('../writing-authoring/WritingAuthoringWorkspace').then((m) => ({
    default: m.WritingAuthoringWorkspace,
  })),
);
export function EditorArea() {
  const [params] = useSearchParams();
  const writing = params.get('work') === 'writing';
  return (
    <div>
      <Suspense fallback={<p role="status">Đang tải kiểm duyệt…</p>}>
        {writing ? <Tasks editor /> : <Lessons editor />}
      </Suspense>
    </div>
  );
}
