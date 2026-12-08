// The student app reads the signed-in learner from state.user; on the landing page that's the sample learner.
export const SAMPLE_USER = { userData: { name: "Ananya Rao" }, config: { gender: "female" } };
export default function userReducer(state = SAMPLE_USER) {
  return state;
}
