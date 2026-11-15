import { resolveCourseId } from "./content-storage";
import { Button } from "../../shared/components/Button";
import { useEffect, useState } from "react";
import { useSearchParams, useLocation, useNavigate } from "react-router-dom";
import { unitTone } from "./learning-space";
import type { LearningSpace } from "./learning-space";
import { learningApi } from "./api";
import type { Catalog } from "./api";
import { CentralText, LearningLayout } from "./LearningLayout";
import { LessonTrail } from "./LessonTrail";
import styles from "./Learning.module.css";
import courseStyles from "./CourseCatalog.module.css";
import { OrbRings } from "../../shared/components/OrbRings";
import { useAccount } from "../account/AccountContext";

export function CatalogPage({ space = "study" }: { space?: LearningSpace }) {
  return <CatalogContent key={space} space={space} />;
}

function CatalogContent({ space }: { space: LearningSpace }) {
  const { session } = useAccount();
  const [params] = useSearchParams();
  const requestedId = params.get("course");
  const location = useLocation();
  const navigate = useNavigate();
  const memoryKey = `syntaqma:last-course:${session.user?.id ?? ""}:${space}`;
  const [data, setData] = useState<Catalog | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [selectionNotice, setSelectionNotice] = useState("");
  let selectedId: string | null = null;
  if (data && requestedId) {
    try {
      selectedId = resolveCourseId(requestedId, data.courses);
    } catch {
      // Leave the list visible so the learner can choose a course.
    }
  }
  const selectedCourse = data?.courses.find((course) => course.id === selectedId);
  useEffect(() => {
    let cancelled = false;
    learningApi
      .catalog(space)
      .then((next) => {
        if (!cancelled) setData(next);
      })
      .catch(() => {
        if (!cancelled) setError("Chưa tải được khóa học. Hãy thử lại.");
      });
    return () => {
      cancelled = true;
    };
  }, [attempt, space]);
  useEffect(() => {
    if (!data) return;
    let courseId = selectedId;
    if (session.user) {
      try {
        if (selectedId) sessionStorage.setItem(memoryKey, selectedId);
        if (!requestedId) {
          const previous = sessionStorage.getItem(memoryKey);
          if (previous) {
            try {
              courseId = resolveCourseId(previous, data.courses);
            } catch {
              sessionStorage.removeItem(memoryKey);
              setSelectionNotice("Khóa đã chọn trước đây không còn trong danh mục.");
            }
          }
        }
      } catch {
        // Việc chọn khóa vẫn hoạt động khi trình duyệt từ chối lưu.
      }
    }
    if (!courseId || courseId === requestedId) return;
    const next = new URLSearchParams(params);
    next.set("course", courseId);
    navigate(location.pathname + "?" + next.toString() + location.hash, { replace: true });
  }, [
    data,
    session.user,
    memoryKey,
    requestedId,
    selectedId,
    params,
    navigate,
    location.pathname,
    location.hash,
  ]);
  return (
    <LearningLayout space={space}>
      <h1>
        {space === "practice" ? "Không gian Practice" : "Khóa học của bạn"}
      </h1>
      {error ? (
        <div role="alert">
          <p>{error}</p>
          <Button
            onClick={() => {
              setError("");
              setAttempt(attempt + 1);
            }}
          >
            Thử lại
          </Button>
        </div>
      ) : !data ? (
        <p role="status">Đang tải khóa học…</p>
      ) : data.courses.length === 0 ? (
        <p>Chưa có khóa học được công bố.</p>
      ) : (
        <>
          {requestedId && !selectedId ? (
            <p role="status">Khóa trong đường dẫn không còn trong danh mục. Hãy chọn một khóa bên dưới.</p>
          ) : selectionNotice ? <p role="status">{selectionNotice}</p> : null}
          <div
            className={courseStyles.slide}
            data-space={space}
            data-has-selection={Boolean(selectedId)}
            role="group"
            aria-label="Chọn khóa học"
          >
            {data.courses.map((course, index) => (
              <button
                key={course.id}
                className={courseStyles.courseButton}
                data-selected={selectedId === course.id}
                data-upcoming={course.availability === "coming-soon"}
                aria-expanded={selectedId === course.id}
                aria-controls={
                  selectedId === course.id
                    ? `course-path-${course.id}`
                    : undefined
                }
                onClick={(event) => {
                  setSelectionNotice("");
                  if (selectedId === course.id) {
                    try {
                      sessionStorage.removeItem(memoryKey);
                    } catch {
                      // Selection remains available through the URL.
                    }
                  }
                  const next = new URLSearchParams(params);
                  if (selectedId === course.id) next.delete("course");
                  else next.set("course", course.id);
                  const search = next.size ? `?${next.toString()}` : "";
                  navigate(location.pathname + search + location.hash);
                  event.currentTarget.scrollIntoView?.({
                    block: "nearest",
                    inline: "center",
                    behavior: window.matchMedia?.(
                      "(prefers-reduced-motion: reduce)",
                    ).matches
                      ? "auto"
                      : "smooth",
                  });
                }}
              >
                <span className={courseStyles.courseOrb} aria-hidden="true">
                  <OrbRings />
                  <span>{index + 1}</span>
                </span>
                <strong>{course.title}</strong>
                <small>
                  {course.availability === "coming-soon" ? "Sắp ra mắt" : null}
                </small>
              </button>
            ))}
          </div>
          {selectedCourse && (
            <section
              key={selectedCourse.id}
              id={`course-path-${selectedCourse.id}`}
              className={courseStyles.reveal}
              aria-label={`Lộ trình ${selectedCourse.title}`}
            >
              <h2>{selectedCourse.title}</h2>
              {selectedCourse.units.length === 0 && (
                <p className={courseStyles.upcoming} role="status">
                  Nội dung {selectedCourse.title} đang được chuẩn bị.
                </p>
              )}
              {selectedCourse.units.map((unit) => (
                <section
                  key={unit.id}
                  className={styles.unit}
                  data-tone={unitTone(space, unit.number)}
                >
                  <div className={styles.unitHeading}>
                    <div>
                      <p className={styles.eyebrow}>Unit {unit.number}</p>
                      <h3>{unit.title}</h3>
                    </div>
                    <p className={styles.unitProgress}>
                      {
                        unit.lessons.filter(
                          (lesson) => lesson.access === "completed",
                        ).length
                      }
                      /{unit.lessons.length} bài hoàn thành
                    </p>
                  </div>
                  {unit.centralText.title && (
                    <details>
                      <summary>
                        Ngữ liệu trung tâm · {unit.centralText.title}
                      </summary>
                      <CentralText text={unit.centralText} />
                    </details>
                  )}
                  {!unit.lessons.length && (
                    <p>Chưa có bài học được công bố trong Unit này.</p>
                  )}
                  <LessonTrail
                    space={space}
                    lessons={unit.lessons}
                    unitNumber={unit.number}
                    writingTask={unit.writingTask}
                  />
                </section>
              ))}
            </section>
          )}
        </>
      )}
    </LearningLayout>
  );
}
