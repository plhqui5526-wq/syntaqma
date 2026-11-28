import { ExploreSection } from './ExploreSection';
import styles from './HomeExploration.module.css';

export function HomeExploration() {
  return (
    <section className={styles.exploration}>
      <ExploreSection
        id="explore"
        marker="Syntaqma là gì?"
        title="Một nơi để học viết"
        description="Thay vì nhảy vào luyện đề ngay lập tức, người học sẽ được học theo một lộ trình giúp củng cố kỹ năng viết nền tảng."
        visual={<ClipboardVisual />}
      />

      <ExploreSection
        id="learning-spaces"
        marker="Study và Practice"
        title="Học tập và luyện tập song hành"
        description="Study xây nền tảng viết. Practice giúp bạn luyện lại các kỹ năng đã học."
        visual={<LearningSpacesVisual />}
      />

      <ExploreSection
        id="lesson-rhythms"
        marker="Nhà phát triển"
        title="Phan Lê Hoàng Quí"
        description="Hơn 15 năm học tiếng Anh và tham gia vào các cuộc thi tiếng Anh học thuật. Hơn 3 năm kinh nghiệm giảng dạy/gia sư tiếng Anh."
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
      <img className={styles.images} src="../../../../public/Shrimp-Working-at-a-Laptop.png"></img>
    </div>
  );
}
