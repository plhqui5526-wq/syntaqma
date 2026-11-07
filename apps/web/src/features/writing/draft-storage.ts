import type { DraftInput } from './api';

export type LocalDraft = {
  content: string;
  outline: string;
  revision: number;
  pending?: DraftInput;
};
export const draftKey = (accountId: string, workspaceId: string) =>
  `syntaqma:writing:${accountId}:${workspaceId}`;

export function readDraft(
  key: string,
  onFailure?: () => void,
): LocalDraft | null {
  try {
    const value = JSON.parse(
      sessionStorage.getItem(key) ?? 'null',
    ) as LocalDraft | null;
    if (
      !value ||
      typeof value.content !== 'string' ||
      typeof value.outline !== 'string' ||
      !Number.isSafeInteger(value.revision)
    )
      return null;
    if (
      value.pending &&
      (typeof value.pending.key !== 'string' ||
        typeof value.pending.content !== 'string' ||
        typeof value.pending.outline !== 'string' ||
        !Number.isSafeInteger(value.pending.revision))
    )
      delete value.pending;
    return value;
  } catch {
    onFailure?.();
    return null;
  }
}

export function writeDraft(key: string, value: LocalDraft | null) {
  try {
    if (value) sessionStorage.setItem(key, JSON.stringify(value));
    else sessionStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}
