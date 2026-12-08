// In-memory chapter discussion for the landing page. Posting and liking work on the page and are never sent anywhere.
import { ok } from "../sample";

const ago = (min) => new Date(Date.now() - min * 60000).toISOString();
let nextId = 100;
const COMMENTS = [
  {
    commentId: 1, commentedBy: "Ananya Rao", isTutor: 0, userXpPoints: 4455, commentedAt: ago(42),
    comment: "Why does my error middleware never run when a route throws inside an async handler?",
    reactions: [{ reactionId: 1, count: 4, userReacted: 0 }],
    nestedComments: [
      {
        commentId: 2, commentedBy: "Ravi Kumar", isTutor: 1, commentedAt: ago(30), reactions: [{ reactionId: 1, count: 6, userReacted: 0 }],
        comment: "@[Ananya Rao](user:7) Express 4 doesn’t catch rejected promises. Wrap the handler or call next(err) in a catch, and it reaches your error middleware.",
      },
    ],
  },
  {
    commentId: 3, commentedBy: "Meera S.", isTutor: 0, userXpPoints: 4820, commentedAt: ago(12),
    comment: "Tip: put the error middleware last, after every route. Order matters!",
    reactions: [{ reactionId: 1, count: 2, userReacted: 0 }], nestedComments: [],
  },
];

export const getAllComments = () => ok({ comments: COMMENTS, totalCount: COMMENTS.length });
export const getMentionCandidates = () => ok({ candidates: [
  { name: "Ravi Kumar", kind: "tutor", id: 3 }, { name: "Ananya Rao", kind: "user", id: 7 }, { name: "Meera S.", kind: "user", id: 8 },
] });
export const publishReaction = () => ok({});
export const publishComment = ({ comment }) => ok({ data: { commentId: nextId++, commentedBy: "You", isTutor: 0, comment, createdAt: new Date().toISOString() } });
