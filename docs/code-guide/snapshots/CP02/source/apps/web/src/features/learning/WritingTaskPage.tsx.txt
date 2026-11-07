import { Button } from '../../shared/components/Button';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { spacePath } from './learning-space';
import type { LearningSpace } from './learning-space';
import { writingApi } from '../writing/api';
import type { Workspace } from '../writing/api';
import { WritingWorkspace } from '../writing/WritingWorkspace';
import { LearningLayout } from './LearningLayout';
import { useAccount } from '../account/AccountContext';

export function WritingTaskPage({
  space = 'study',
}: {
  space?: LearningSpace;
}) {
  const { id = '' } = useParams();
  const { session } = useAccount();
  return (
    <WritingTaskContent
      key={`${space}:${session.user?.id ?? ''}:${id}`}
      space={space}
      id={id}
    />
  );
}
function WritingTaskContent({
  id,
  space,
}: {
  id: string;
  space: LearningSpace;
}) {
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    writingApi
      .open(id, space)
      .then((next) => {
        if (active) setWorkspace(next);
      })
      .catch((failure) => {
        if (active)
          setError(
            failure instanceof Error
              ? failure.message
              : 'Chưa mở được nhiệm vụ viết.',
          );
      });
    return () => {
      active = false;
    };
  }, [id, attempt, space]);
  if (workspace)
    return <WritingWorkspace key={workspace.id} initial={workspace} />;
  return (
    <LearningLayout space={space}>
      <Link to={spacePath(space)}>← Về lộ trình</Link>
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
      ) : (
        <p role="status">Đang mở nhiệm vụ viết…</p>
      )}
    </LearningLayout>
  );
}
