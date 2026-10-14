import { ExploreSection } from "./ExploreSection";
import styles from "./HomeExploration.module.css"

export function HomeExploration() {
    return (
      <section className={styles.exploration}>
        <ExploreSection
          id="explore"
          marker="01 · Syntaqma là gì?"
          title="Một nơi để học viết chậm, rõ và có chủ đích."
          description="Syntaqma được xây như một lộ trình viết tiếng Anh dài hạn: từng ý được tách nhỏ, đi cùng ví dụ và một cơ hội tự suy nghĩ. Mục tiêu không phải tạo thêm áp lực hoàn thành, mà giúp người học hiểu mình đang luyện điều gì."
          visual={<ClipboardVisual />}
        />

        <ExploreSection
          id="learning-spaces"
          marker="02 · Hai không gian"
          title="Học tập và luyện tập song hành."
          description="Không còn sợ việc quên đi kiến thức vừa mới học do đã có hai không gian học tập và luyện tập, giúp người học vừa tích lũy vừa củng cố kiến thức."
          visual={<LearningSpacesVisual />}
        />

        <ExploreSection
          id="lesson-rhythms"
          marker="03 · Nhịp của một bài học"
          title="Đi từ nhận biết đến tự viết."
          description="Mỗi chương và từng bài học sẽ có một cấu trúc nhất định, từ đó giúp người học đi từ cơ bản đến nâng cao mà không cảm thấy bị quá tải hay mất động lực."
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