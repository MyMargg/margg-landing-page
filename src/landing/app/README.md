# Student web app components (vendored)

The "Inside the web app" walkthrough on the landing page renders the real `student-web` components: the same
markup, styles and animations students see. Folders mirror `student-web/src`. Student path aliases were rewritten
to relative imports; component code is otherwise unchanged. Data comes from `shims/`, which replace the API
services and app-only store actions with sample data for one sample learner (`shims/sample.js`).

| Stop | Component (student-web/src) |
|---|---|
| Roadmap | `components/roadmapJourney/RoadmapPath.jsx`, `IsoBlock.jsx` (Milestones roadmap card, completion hop) |
| Chapter | `components/courses/ChapterOverview.jsx`, `components/courses/CourseProgress.jsx` |
| Discussion | `components/courses/courseComments/CourseComments.jsx` (posts and likes stay on the page) |
| Flashcards | `CardFace` and `RoundButton` from `components/interview-prep/FlashCardCard.jsx` → `FlashCardFace.jsx` |
| Quiz | `containers/quiz/QuizSummary.jsx` |
| AI interview | `modules/mockInterview/components/MarkFigure.jsx`, `mark.js`, `mockInterview.css` |
| Streaks | `components/home/HomeWidgets.jsx` (`Greeting`) with `components/home/StreakHeatmap.jsx` |
| XP and levels | `components/milestones/BadgesXPBarV2.jsx` |
| Leaderboard | `components/leaderboard/*` |
| Community | `components/community/PostCard.jsx`, `ui.jsx` (reactions, type chips) and `margo/Owl.jsx` (the Margo mascot) |
| Daily Recall | `components/recall/LevelMap.jsx`, `games.js`, `recall.css` |
| Today’s plan | `components/home/TodayPlan.jsx` with `components/streaks/StreakReactor.jsx` (streak ring and freezes) |
| Certificate | the PDF service-core renders (`api/v1/helpers/certificate-pdf.js`) for the sample learner, as an image |

The coding stop is the one exception: the app's problem page needs the Monaco editor from a CDN, so it is drawn
with the app's tokens in `../story/widgets.jsx`.

Also vendored: `styles/theme.css` (student-web tokens and utilities, imported by `src/index.css`), `styles/app.css`
(the progress-fill animation from student-web `index.css`), and every image and helper the components import.

Changes from student-web:
- `components/interview-prep/FlashCardFace.jsx` holds only `CardFace` and `RoundButton` (the rest of that file is a
  full-screen modal tied to the API).
- `shims/hooks/index.js` holds only `useAutoFontSize`.
- `components/community/ui.jsx` imports `formatDistanceToNowStrict` from `shims/dateFns.js` instead of `date-fns` (the landing
  page doesn't ship date-fns).
- `components/ui/PageSkeletons.jsx` holds only `TodayPlanSkeleton`, as `null`: the landing page always passes sample data.
- `src/landing/app/**` is excluded from the landing page's ESLint run; it is linted in student-web.

To update a component: copy it again from student-web (keeping this folder layout), rewrite its aliases to relative
paths, and extend `shims/` if it calls a service that isn't stubbed yet.
