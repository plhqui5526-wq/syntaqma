import { ExploreSection } from './ExploreSection';
import styles from './HomeExploration.module.css';

export function HomeExploration() {
  return (
    <section className={styles.exploration}>
      <ExploreSection
        id="explore"
        marker="01 · Syntaqma là gì?"
        title="Một nơi để học viết"
        description="Thay vì nhảy vào luyện đề ngay lập tức, người học sẽ được học theo một lộ trình giúp củng cố kỹ năng viết nền tảng."
        visual={<ClipboardVisual />}
      />

      <ExploreSection
        id="learning-spaces"
        marker="02 · Hai không gian"
        title="Học tập và luyện tập song hành"
        description="Hai không gian học tập và luyện tập, giúp người học vừa tích lũy vừa củng cố kiến thức."
        visual={<LearningSpacesVisual />}
      />

      <ExploreSection
        id="lesson-rhythms"
        marker="03 · Nhịp của một bài học"
        title="Từ nhận biết đến tự viết"
        description="Người học sẽ được làm quen với lý thuyết và làm các câu bài tập để có đủ nền tảng viết một bài luận."
        visual={<FlowVisual />}
      />
    </section>
  );
}

function ClipboardVisual() {
  return (
    <div className={styles.paperObject}>
      <span className={styles.paper}>
        <span className={styles.paperMark}></span>
        <span className={styles.paperLine}></span>
        <span className={styles.paperLine}></span>
        <span className={styles.paperLine}></span>
      </span>
    </div>
  );
}

function LearningSpacesVisual() {
  return (
    <div className={styles.spacesObject}>
      <span className={styles.learningSpace}></span>
      <span className={styles.practiceSpace}></span>
    </div>
  );
}

function FlowVisual() {
  return (
    <div className={styles.flowObject}>
      <div className={styles.flowNumberingContainer}>
        <span className={styles.flowNumbering}>1</span>
        <span className={styles.flowNumbering}>2</span>
      </div>
      <div className={styles.flowLineContainer}>
        <span className={styles.flowLine}></span>
        <span className={styles.flowLine}></span>
        <span className={styles.flowLine}></span>
      </div>
    </div>
  );
}
