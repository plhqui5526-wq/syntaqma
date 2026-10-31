import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  type OnboardingDraft,
  type SurveyPurpose,
  type SurveyConfidence,
  type SurveyStudyTime,
  type SurveyTopic,
} from '../model/survey';

import {
  readOnboardingDraft,
  writeOnboardingDraft,
  clearOnboardingDraft,
} from '../storage/onboardingDraftStore';

import styles from './SurveyPage.module.css';

import { BrandMark } from '../../home/components/BrandMark';

const purposeOptions: { value: SurveyPurpose; label: string }[] = [
  { value: 'NenTang', label: 'Viết câu và đoạn văn cơ bản vững hơn' },
  { value: 'HocTap', label: 'Phục vụ việc học' },
  { value: 'CongViec', label: 'Phục vụ công việc' },
  { value: 'KyThi', label: 'Chuẩn bị cho một kỳ thi' },
  { value: 'TuLap', label: 'Viết tự tin và độc lập hơn' },
  { value: 'ChuaXacDinh', label: 'Mình vẫn đang tìm hướng đi' },
];

const confidenceOptions: { value: SurveyConfidence; label: string }[] = [
  { value: 'ChuaTuTin', label: 'Mình chưa tự tin' },
  { value: 'HoiTuTin', label: 'Hơi tự tin một chút' },
  { value: 'KhaTuTin', label: 'Khá tự tin' },
  { value: 'RatTuTin', label: 'Rất tự tin' },
  { value: 'KhongMuonTraLoi', label: 'Mình chưa muốn trả lời' },
];

const studyTimeOptions: { value: SurveyStudyTime; label: string }[] = [
  { value: 'Duoi30Phut', label: 'Dưới 30 phút' },
  { value: 'Tu30Den60Phut', label: '30–60 phút' },
  { value: 'Tu1Den2Gio', label: '1–2 giờ' },
  { value: 'Tren2Gio', label: 'Trên 2 giờ' },
  { value: 'ChuaCoLich', label: 'Chưa có lịch cố định' },
];

const topicOptions: { value: SurveyTopic; label: string }[] = [
  { value: 'CuocSongHangNgay', label: 'Bản thân và cuộc sống hằng ngày' },
  { value: 'HocTap', label: 'Học tập' },
  { value: 'CongViec', label: 'Công việc' },
  { value: 'MoiQuanHe', label: 'Con người và các mối quan hệ' },
  { value: 'DuLich', label: 'Du lịch và địa điểm' },
  { value: 'CongNghe', label: 'Công nghệ' },
  { value: 'CongDong', label: 'Môi trường và cộng đồng' },
  { value: 'ChuaXacDinh', label: 'Chưa xác định' },
];

const stepTitles = [
  'Bạn muốn việc viết tiếng Anh giúp mình điều gì?',
  'Hiện tại, bạn cảm thấy thế nào khi viết?',
  'Một tuần yên ổn sẽ có bao nhiêu thời gian cho việc học?',
  'Bạn muốn bắt đầu viết về những điều gì?',
];

export function SurveyPage() {
  const navigate = useNavigate();

  const questionRef = useRef<HTMLLegendElement>(null);

  const [draft, setDraft] = useState<OnboardingDraft>(() =>
    readOnboardingDraft(),
  );

  const [saveStatus, setSaveStatus] = useState('');
  const [topicMessage, setTopicMessage] = useState('');

  const currentStep = draft.currentStep;

  useEffect(() => {
    questionRef.current?.focus();
  }, [currentStep]);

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
      setTopicMessage('Bạn đã chọn đủ 3 chủ đề. Hãy bỏ một lựa chọn trước.');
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

    navigate('/register');
  }

  function skipSurvey() {
    clearOnboardingDraft();
    navigate('/register');
  }

  return (
    <main className={styles.page}>
      <div className={styles.layout}>
        <BrandMark />

        <section
          className={styles.card}
          aria-labelledby="survey-title"
        >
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
            <legend
              ref={questionRef}
              tabIndex={-1}
            >
              {stepTitles[currentStep]}
            </legend>

            {currentStep === 0 && (
              <div className={styles.choiceGrid}>
                {purposeOptions.map((option) => (
                  <label
                    key={option.value}
                    className={styles.choice}
                  >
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
                  <label
                    key={option.value}
                    className={styles.choice}
                  >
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
                  <label
                    key={option.value}
                    className={styles.choice}
                  >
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
                  Không bắt buộc · chọn tối đa 3 chủ đề
                </p>

                <div className={styles.choiceGrid}>
                  {topicOptions.map((option) => (
                    <label
                      key={option.value}
                      className={styles.choice}
                    >
                      <input
                        type="checkbox"
                        checked={draft.topics.includes(option.value)}
                        onChange={() => toggleTopic(option.value)}
                      />
                      <span>{option.label}</span>
                    </label>
                  ))}
                </div>

                <p
                  className={styles.status}
                  aria-live="polite"
                >
                  {topicMessage || `Đã chọn ${draft.topics.length}/3 chủ đề.`}
                </p>
              </>
            )}
          </fieldset>

          <p
            className={styles.status}
            aria-live="polite"
          >
            {saveStatus}
          </p>

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={goBack}
            >
              {currentStep === 0 ? 'Về trang chủ' : 'Quay lại'}
            </button>

            <button
              type="button"
              className={styles.primaryButton}
              onClick={goForward}
            >
              {currentStep === 3 ? 'Tiếp tục tạo tài khoản' : 'Câu tiếp theo'}
            </button>
          </div>

          <button
            type="button"
            className={styles.skipButton}
            onClick={skipSurvey}
          >
            Bỏ qua khảo sát
          </button>
        </section>
      </div>
    </main>
  );
}
