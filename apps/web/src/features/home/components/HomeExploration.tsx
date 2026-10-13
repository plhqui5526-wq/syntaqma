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
          description="Không gian học dành cho bài học theo lộ trình. Không gian luyện tập sẽ là nơi quay lại một kỹ năng đã gặp, thử thêm và sửa lại."
          visual={<LearningSpacesVisual />}
        />

        <ExploreSection
          id="lesson-rhythms"
          marker="03 · Nhịp của một bài học"
          title="Đi từ nhận biết đến tự viết."
          description="Tùy mục tiêu, một bài có thể dùng một phần hoặc toàn bộ nhịp này. Bài đầu tiên hiện tập trung vào dự đoán, đọc, tìm ý chính, ghép thông tin và phản tư; những bài viết đầy đủ sẽ được bổ sung theo cùng cấu trúc có chủ đích."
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
      <div>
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