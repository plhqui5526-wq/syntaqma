import { Button } from '../../../shared/components/Button';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { type OnboardingDraft, type SurveyTopic, type SurveyTopicOption } from '../model/survey';
import { accountApi } from '../../account/api';

import {
  readOnboardingDraft,
  writeOnboardingDraft,
  clearOnboardingDraft,
} from '../storage/onboardingDraftStore';

import styles from './SurveyPage.module.css';

import { BrandMark } from '../../home/components/BrandMark';

import {
  confidenceOptions,
  purposeOptions,
  studyTimeOptions,
} from '../model/survey-options';

const stepTitles = [
  'Bạn muốn việc viết tiếng Anh giúp mình điều gì?',
  'Hiện tại, bạn cảm thấy thế nào khi viết?',
  'Thông thường, một tuần bạn sẽ có bao nhiêu thời gian cho việc học tiếng Anh?',
  'Bạn muốn bắt đầu viết về những chủ đề gì?',
];

export function SurveyPage() {
  const navigate = useNavigate();

  const questionRef = useRef<HTMLLegendElement>(null);

  const [draft, setDraft] = useState<OnboardingDraft>(() =>
    readOnboardingDraft(),
  );

  const [saveStatus, setSaveStatus] = useState('');
  const [topicMessage, setTopicMessage] = useState('');
  const [topicCatalog, setTopicCatalog] = useState<SurveyTopicOption[] | 'error' | null>(null);
  const [topicAttempt, setTopicAttempt] = useState(0);

  const currentStep = draft.currentStep;

  useEffect(() => {
    questionRef.current?.focus();
  }, [currentStep]);
  useEffect(() => {
    if (currentStep !== 3) return;
    let active = true;
    accountApi.topics().then(
      (result) => {
        if (active) setTopicCatalog(result);
      },
      () => {
        if (active) setTopicCatalog('error');
      },
    );
    return () => {
      active = false;
    };
  }, [currentStep, topicAttempt]);

  const topics = Array.isArray(topicCatalog) ? topicCatalog : null;
  const unavailableTopics = topics
    ? draft.topics.filter((code) => !topics.some((topic) => topic.code === code))
    : [];

  function commitDraft(nextDraft: OnboardingDraft) {
    setDraft(nextDraft);

    try {
      writeOnboardingDraft(nextDraft);
      setSaveStatus('Đã tự động lưu trong tab này.');
    } catch {
      setSaveStatus('Không thể lưu bản nháp, nhưng bạn vẫn có thể tiếp tục.');
    }
  }

  function toggleTopic(topic: SurveyTopic) {
    if (draft.topics.includes(topic)) {
      commitDraft({
        ...draft,
        topics: draft.topics.filter((currentTopic) => currentTopic !== topic),
      });

      setTopicMessage('');
      return;
    }

    if (draft.topics.length >= 3) {
      setTopicMessage('Bạn đã chọn đủ 3 chủ đề rồi á.');
      return;
    }

    commitDraft({
      ...draft,
      topics: [...draft.topics, topic],
    });

    setTopicMessage('');
  }

  function goBack() {
    if (currentStep === 0) {
      navigate('/');
      return;
    }

    if (currentStep === 3) setTopicCatalog(null);
    commitDraft({
      ...draft,
      currentStep: currentStep - 1,
    });
  }

  function goForward() {
    if (currentStep < 3) {
      commitDraft({
        ...draft,
        currentStep: currentStep + 1,
      });
      return;
    }

    try {
      writeOnboardingDraft(draft);
    } catch {
      // Không chặn điều hướng nếu browser từ chối storage.
    }

    navigate('/register', { state: { surveyDraft: draft } });
  }

  function skipSurvey() {
    clearOnboardingDraft();
    navigate('/register', { state: { skipSurvey: true } });
  }

  return (
    <main className={styles.page}>
      <div className={styles.layout}>
        <BrandMark />

        <section className={styles.card} aria-labelledby="survey-title">
          <header className={styles.cardHeader}>
            <span>Câu hỏi {currentStep + 1}</span>
            <span>{currentStep + 1}/4</span>
          </header>

          <div
            className={styles.progress}
            role="progressbar"
            aria-label="Tiến độ khảo sát"
            aria-valuemin={1}
            aria-valuemax={4}
            aria-valuenow={currentStep + 1}
          >
            {[0, 1, 2, 3].map((step) => (
              <span
                key={step}
                className={step <= currentStep ? styles.progressActive : ''}
              />
            ))}
          </div>

          <fieldset className={styles.fieldset}>
            <legend ref={questionRef} tabIndex={-1}>
              {stepTitles[currentStep]}
            </legend>

            {currentStep === 0 && (
              <div className={styles.choiceGrid}>
                {purposeOptions.map((option) => (
                  <label key={option.value} className={styles.choice}>
                    <input
                      type="radio"
                      name="purpose"
                      checked={draft.purpose === option.value}
                      onChange={() =>
                        commitDraft({
                          ...draft,
                          purpose: option.value,
                        })
                      }
                    />
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
            )}

            {currentStep === 1 && (
              <div className={styles.choiceGrid}>
                {confidenceOptions.map((option) => (
                  <label key={option.value} className={styles.choice}>
                    <input
                      type="radio"
                      name="confidence"
                      checked={draft.confidence === option.value}
                      onChange={() =>
                        commitDraft({
                          ...draft,
                          confidence: option.value,
                        })
                      }
                    />
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
            )}

            {currentStep === 2 && (
              <div className={styles.choiceGrid}>
                {studyTimeOptions.map((option) => (
                  <label key={option.value} className={styles.choice}>
                    <input
                      type="radio"
                      name="studyTime"
                      checked={draft.studyTime === option.value}
                      onChange={() =>
                        commitDraft({
                          ...draft,
                          studyTime: option.value,
                        })
                      }
                    />
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
            )}

            {currentStep === 3 && (
              <>
                <p className={styles.hint}>
                  Chọn tối đa 3 chủ đề nha
                </p>

                <div className={styles.choiceGrid}>
                  {topics?.map(({ code, name }) => (
                    <label key={code} className={styles.choice}>
                      <input
                        type="checkbox"
                        checked={draft.topics.includes(code)}
                        onChange={() => toggleTopic(code)}
                      />
                      <span>{name}</span>
                    </label>
                  ))}
                </div>
                {topicCatalog === 'error' ? (
                  <div role="alert">
                    <p>Chưa tải được danh mục chủ đề.</p>
                    <Button type="button" onClick={() => {
                      setTopicCatalog(null);
                      setTopicAttempt((attempt) => attempt + 1);
                    }}>Thử tải lại</Button>
                  </div>
                ) : topics === null ? (
                  <p role="status">Đang tải chủ đề…</p>
                ) : topics.length === 0 ? (
                  <p>Chưa có chủ đề trong danh mục.</p>
                ) : null}
                {unavailableTopics.map((code) => (
                  <Button type="button" key={code} onClick={() => toggleTopic(code)}>
                    Bỏ chủ đề đã ngừng dùng ({code})
                  </Button>
                ))}

                <p className={styles.status} aria-live="polite">
                  {topicMessage || `Đã chọn ${draft.topics.length}/3 chủ đề.`}
                </p>
              </>
            )}
          </fieldset>

          <p className={styles.status} aria-live="polite">
            {saveStatus}
          </p>

          <div className={styles.actions}>
            <Button
              type="button"
              className={styles.secondaryButton}
              onClick={goBack}
            >
              {currentStep === 0 ? 'Về trang chủ' : 'Quay lại'}
            </Button>

            <Button
              variant="primary"
              type="button"
              className={styles.primaryButton}
              disabled={currentStep === 3 && draft.topics.length > 0 &&
                (topics === null || unavailableTopics.length > 0)}
              onClick={goForward}
            >
              {currentStep === 3 ? 'Tiếp tục tạo tài khoản' : 'Câu tiếp theo'}
            </Button>
          </div>

          <Button
            variant="ghost"
            type="button"
            className={styles.skipButton}
            onClick={skipSurvey}
          >
            Bỏ qua khảo sát
          </Button>
        </section>
      </div>
    </main>
  );
}
