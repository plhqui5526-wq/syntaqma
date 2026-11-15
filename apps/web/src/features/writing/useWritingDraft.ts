import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '../../shared/api/request';
import { writingApi } from './api';
import type { DraftInput, Workspace } from './api';
import { draftKey, readDraft, writeDraft } from './draft-storage';

type DraftText = { content: string; outline: string };

function sameText(a: DraftText, b: DraftText) {
  return a.content === b.content && a.outline === b.outline;
}

function canEdit(status: Workspace['status']) {
  return status === 'BanNhap' || status === 'CanChinhSua';
}
export function useWritingDraft(initial: Workspace, accountId: string) {
  const key = draftKey(accountId, initial.id);
  const [recovery] = useState(() => {
    let failed = false;
    const local = readDraft(key, () => {
      failed = true;
    });
    return { local, failed };
  });
  const local = recovery.local;
  const [server, setServer] = useState(initial);
  const base = useRef(initial);
  const [text, setText] = useState<DraftText>(() => {
    const source = local ?? initial;
    return { content: source.content, outline: source.outline };
  });
  const current = useRef(text);
  const pending = useRef<DraftInput | undefined>(
    local && !sameText(local, initial) ? local.pending : undefined,
  );
  const [busy, setBusy] = useState(false);
  const running = useRef(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [storageError, setStorageError] = useState(recovery.failed);
  const [resolving, setResolving] = useState(false);
  const [conflict, setConflict] = useState(
    Boolean(
      local &&
      !sameText(local, initial) &&
      local.revision !== initial.revision &&
      !local.pending,
    ),
  );
  const editable = canEdit(server.status);
  const dirty = !sameText(text, server);
  const persist = useCallback(() => {
    const value =
      !sameText(current.current, base.current) || pending.current
        ? {
            content: current.current.content,
            outline: current.current.outline,
            revision: base.current.revision,
            ...(pending.current ? { pending: pending.current } : {}),
          }
        : null;
    setStorageError(!writeDraft(key, value));
  }, [key]);
  const accept = (next: Workspace) => {
    base.current = next;
    setServer(next);
  };
  const change = (field: 'outline' | 'content', value: string) => {
    current.current = { ...current.current, [field]: value };
    setText(current.current);
    setError('');
    persist();
  };

  const save = useCallback(async () => {
    if (
      running.current ||
      conflict ||
      !canEdit(base.current.status)
    )
      return false;
    running.current = true;
    setBusy(true);
    setError('');
    try {
      // Replay a save whose response was lost before sending any newer typing.
      if (pending.current) {
        accept(await writingApi.save(initial.id, pending.current));
        pending.current = undefined;
        persist();
      }
      if (!sameText(current.current, base.current)) {
        pending.current = {
          content: current.current.content,
          outline: current.current.outline,
          revision: base.current.revision,
          key: crypto.randomUUID(),
        };
        persist();
        accept(await writingApi.save(initial.id, pending.current));
        pending.current = undefined;
      }
      persist();
      return sameText(current.current, base.current);
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 409) {
        setConflict(true);
        try {
          accept(await writingApi.get(initial.id));
        } catch {
          /* Keep the last confirmed server copy for comparison. */
        }
      }
      setError(
        failure instanceof Error
          ? failure.message
          : 'Chưa lưu được. Nội dung vẫn được giữ.',
      );
      persist();
      return false;
    } finally {
      running.current = false;
      setBusy(false);
    }
  }, [conflict, initial.id, persist]);

  useEffect(() => {
    if (!recovery.failed) persist();
  }, [persist, recovery.failed]);
  useEffect(() => {
    if (!editable || !dirty || busy || submitting || error || conflict) return;
    const timer = window.setTimeout(() => {
      void save();
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [text, dirty, editable, busy, submitting, error, conflict, save]);
  useEffect(() => {
    const leave = (event: BeforeUnloadEvent) => {
      if (dirty || busy || submitting || resolving) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', leave);
    return () => window.removeEventListener('beforeunload', leave);
  }, [dirty, busy, submitting, resolving]);

  async function resolveConflict(useLocal: boolean) {
    if (running.current) return;
    running.current = true;
    setResolving(true);
    try {
      const next = await writingApi.get(initial.id);
      accept(next);
      pending.current = undefined;
      if (!useLocal) {
        current.current = { content: next.content, outline: next.outline };
        setText(current.current);
      }
      setConflict(false);
      setError('');
      persist();
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : 'Chưa tải được bản trên máy chủ.',
      );
    } finally {
      running.current = false;
      setResolving(false);
    }
  }

  async function submit() {
    if (running.current || conflict) return;
    setSubmitting(true);
    try {
      if (!(await save())) return;
      running.current = true;
      const next = await writingApi.submit(initial.id, {
        revision: base.current.revision,
        key: crypto.randomUUID(),
      });
      accept(next);
      persist();
    } catch (failure) {
      // A lost HTTP response may still have committed the submission. Read its durable state.
      let confirmed = false;
      try {
        const next = await writingApi.get(initial.id);
        confirmed = next.status === 'ChoPhanHoi' && sameText(current.current, next);
        if (!sameText(current.current, next)) setConflict(true);
        accept(next);
        persist();
      } catch {
        /* Keep local text and the last confirmed revision. */
      }
      setError(
        confirmed
          ? ''
          : failure instanceof Error
            ? failure.message
            : 'Chưa xác nhận được lần nộp.',
      );
    } finally {
      running.current = false;
      setSubmitting(false);
    }
  }
  return {
    server,
    text,
    change,
    dirty,
    editable,
    busy,
    submitting,
    resolving,
    error,
    conflict,
    storageError,
    recovered: Boolean(local && !sameText(local, initial)),
    save,
    submit,
    resolveConflict,
  };
}
