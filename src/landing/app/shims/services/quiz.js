import { ok, quizHistory, quizzes } from "../sample";
export const getAvailableQuizzes = () => ok({ quizzes });
export const getQuizHistory = () => ok({ quizHistory });

const q = (id, questionText, optionText) => ({ quizQuestionId: id, questionText, optionText });
export const getQuizAttemptSummary = () => ok({
  quizTitle: "REST basics", courseName: "Full-Stack Web Development", completedAt: new Date().toISOString(),
  percentageAchieved: 90, isPassed: true, passingPercentage: 60, scoreAchieved: 9, totalScore: 10,
  correctQuestionCount: 9, incorrectQuestionCount: 1, skippedQuestionCount: 0, xpPointsAwarded: 40, chapterProgressId: 1,
  quizSummary: {
    incorrectQuestions: [q(4, "Which status code means the resource was created?", "200 OK")],
    correctQuestions: [
      q(1, "Which HTTP method is idempotent?", "PUT"),
      q(2, "Where should error-handling middleware go?", "After every route"),
      q(3, "What does REST stand for?", "Representational State Transfer"),
    ],
  },
});
