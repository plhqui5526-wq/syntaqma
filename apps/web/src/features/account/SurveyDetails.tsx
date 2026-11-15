import type { SurveyResponses, SurveyTopicOption } from '../onboarding/model/survey';
import {
  confidenceOptions,
  purposeOptions,
  studyTimeOptions,
} from '../onboarding/model/survey-options';

export function SurveyDetails({
  survey,
}: {
  survey?: SurveyResponses & { topicDetails?: SurveyTopicOption[] };
}) {
  const fields = [
    [
      'Mục đích học',
      purposeOptions.find(({ value }) => value === survey?.purpose)?.label,
    ],
    [
      'Mức tự tin',
      confidenceOptions.find(({ value }) => value === survey?.confidence)
        ?.label,
    ],
    [
      'Thời gian học mỗi tuần',
      studyTimeOptions.find(({ value }) => value === survey?.studyTime)?.label,
    ],
    [
      'Chủ đề quan tâm',
      survey?.topics
        .map((code) => survey.topicDetails?.find((topic) => topic.code === code)?.name ?? code)
        .join(', '),
    ],
  ];

  return fields.map(([label, value]) => (
    <div key={label}>
      <dt>{label}</dt>
      <dd>{value || 'Chưa có thông tin'}</dd>
    </div>
  ));
}
