import {
  emptyOnboardingDraft,
  onboardingDraftSchema,
  type OnboardingDraft,
} from "../model/survey";

const STORAGE_KEY = "syntaqma:onboarding-draft:v1";

export function readOnboardingDraft(): OnboardingDraft {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);

    if (raw === null) {
      return emptyOnboardingDraft;
    }

    const data = JSON.parse(raw);
    const result = onboardingDraftSchema.safeParse(data);

    if (!result.success) {
      return emptyOnboardingDraft;
    }

    return result.data;
  } catch {
    return emptyOnboardingDraft;
  }
}

export function writeOnboardingDraft(draft: OnboardingDraft): void {
  const validDraft = onboardingDraftSchema.parse(draft);

  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(validDraft));
}

export function clearOnboardingDraft(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Không chặn điều hướng khi browser từ chối storage.
  }
}
