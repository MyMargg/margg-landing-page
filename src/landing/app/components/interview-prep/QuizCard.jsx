// libs
import React, { memo, useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Link } from "react-router-dom";

// components
import PrepCard, { PrepStat } from "./PrepCard";
import { PrimaryButton } from "../common/Button";
import { Skeleton } from "../ui/Skeleton";

// store
import { setQuizStartModal } from "../../shims/store/appSlice";
import { setChapterProgressId, setQuizMeta, setQuizUserCourseId } from "../../shims/store/quizSlice";

// services
import { getAvailableQuizzes, getQuizHistory } from "../../shims/services/quiz";

// images
import Bulb from "../../images/interview-prep/bulb.png";

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "";

// Opens the quiz start modal for a row from /quiz/available (shared with the home page).
export const openQuiz = (dispatch, quiz) => {
  dispatch(setChapterProgressId(quiz.chapterProgressId));
  dispatch(setQuizUserCourseId(quiz.userCourseId));
  dispatch(setQuizMeta({ title: quiz.title, subtitle: quiz.courseName }));
  dispatch(setQuizStartModal(true));
};

// Next pending quiz from the learner's unlocked chapters, plus recent results.
const QuizCard = () => {
  const dispatch = useDispatch();
  const [quizzes, setQuizzes] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    let current = true;
    Promise.all([getAvailableQuizzes(), getQuizHistory(10, 0)]).then(([available, past]) => {
      if (!current) return;
      setQuizzes(available?.success ? available.data?.quizzes ?? [] : []);
      setHistory(past?.success ? past.data?.quizHistory ?? [] : []);
    });
    return () => { current = false; };
  }, []);

  const next = quizzes?.find((quiz) => !quiz.isCompleted) ?? quizzes?.[0];
  const average = history.length
    ? Math.round(history.reduce((sum, quiz) => sum + Number(quiz.scorePercent || 0), 0) / history.length)
    : null;

  const startQuiz = () => openQuiz(dispatch, next);

  return (
    <PrepCard
      art={Bulb}
      glow="#f5c84b"
      eyebrow="Quiz"
      title={quizzes === null ? "Test your knowledge" : next?.title ?? "No quizzes unlocked yet"}
      footer={
        quizzes === null ? (
          <Skeleton className="h-12" />
        ) : (
          <PrimaryButton
            onClick={startQuiz}
            disabled={!next}
            buttonText={next?.isCompleted ? "Retake quiz" : "Start quiz"}
            className="w-full"
          />
        )
      }
    >
      {quizzes === null ? (
        <div role="status" aria-label="Loading quizzes" className="flex flex-col gap-3">
          <Skeleton className="h-5 w-2/3" />
          <div className="grid grid-cols-2 gap-3"><Skeleton className="h-16" /><Skeleton className="h-16" /></div>
        </div>
      ) : (
        <>
          <p className="text-sm font-semibold text-content-secondary">
            {next
              ? `${next.courseName} · ${next.questionCount} questions${next.timeLimit ? ` · ${next.timeLimit} min` : ""}`
              : "Quizzes unlock as you progress through your course chapters."}
          </p>
          <div className="grid grid-cols-2 gap-3">
            <PrepStat label="Completed" value={history.length} />
            <PrepStat label="Average score" value={average === null ? "–" : `${average}%`} />
          </div>
          {history.length > 0 && (
            <ul className="flex flex-col gap-2" aria-label="Recent quiz results">
              {history.slice(0, 3).map((quiz) => (
                <li key={quiz.attemptId}>
                  <Link
                    to={`/quiz-summary/${quiz.attemptId}`}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-hairline px-4 py-2.5 transition-colors hover:border-primary-shade300 hover:bg-primary-shade50/50"
                  >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-content">{quiz.quizName || quiz.chapterName || "Quiz"}</p>
                    <p className="text-xs font-semibold text-content-secondary">{formatDate(quiz.completedAt)}</p>
                  </div>
                  <span className={`text-lg font-black ${quiz.isPassed ? "text-[var(--sem-status-success-text)]" : "text-content"}`}>
                    {Math.min(Number(quiz.scorePercent) || 0, 100)}%
                  </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </PrepCard>
  );
};

export default memo(QuizCard);
