import type { Workspace } from './api';
import { CentralText } from '../learning/LearningLayout';
import styles from './Writing.module.css';

export function WritingBrief({ task }: { task: Workspace['task'] }) {
  return (
    <aside className={styles.brief}>
      <p className={styles.eyebrow}>
        {task.courseTitle} · Unit {task.unitNumber}
      </p>
      <h1>{task.title}</h1>
      <p className={styles.prompt}>{task.prompt}</p>
      {task.instructions?.trim() &&
        task.instructions.trim() !== task.requirements.join('\n').trim() && (
          <>
            <h2>Hướng dẫn bổ sung</h2>
            <p className={styles.preserved}>{task.instructions}</p>
          </>
        )}
      <h2>Yêu cầu bài viết</h2>
      <ul>
        {task.requirements.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
      {(task.minSentences != null || task.maxSentences != null) && (
        <p className={styles.hint}>
          Độ dài: {task.minSentences ?? 'không quy định'}–
          {task.maxSentences ?? 'không giới hạn'} câu. Hãy tự đối chiếu với đề
          trước khi nộp.
        </p>
      )}
      {(task.minWords != null || task.maxWords != null) && (
        <p>
          Số từ: {task.minWords ?? 0}–{task.maxWords ?? 'không giới hạn'}.
        </p>
      )}
      <details>
        <summary>Ngữ liệu trung tâm · {task.centralText.title}</summary>
        <CentralText text={task.centralText} />
      </details>
      <details>
        <summary>
          Tiêu chí đánh giá {task.rubric ? `· ${task.rubric.title}` : ''}
        </summary>
        {task.rubric ? (
          <>
            <p>
              {task.rubric.description} · Phiên bản {task.rubric.version}
            </p>
            {task.rubric.criteria.map((criterion) => (
              <section key={criterion.id}>
                <h3>{criterion.title}</h3>
                <p>{criterion.description}</p>
                <ul>
                  {criterion.levels.map((level) => (
                    <li key={level.score}>
                      <strong>
                        {level.label} ({level.score})
                      </strong>{' '}
                      — {level.description}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </>
        ) : (
          <p>Chưa có bộ tiêu chí cho đề này.</p>
        )}
      </details>
    </aside>
  );
}
