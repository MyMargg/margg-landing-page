// Gender-based avatar illustrations. Every place that shows a student's illustration picks it here, so a male student
// sees the male illustration everywhere and each leaderboard row shows that student's own. Each style keeps its
// frame (ring, glow…); the male files are the male illustration placed in the same frames. Unknown gender keeps the
// illustration the app has always shown.
import { useSelector } from "react-redux";
import FemalePlain from "../../images/course/userIcon.png";
import FemaleRound from "../../images/roadmap/avatar.png";
import FemaleJourney from "../../images/roadmap-journey/avatar.png";
import FemaleRing from "../../images/course/user-avatar.png";
import FemaleProfile from "../../images/profile/avatar.png";
import FemaleGlow from "../../images/profile/profile-icon.png";
import MalePlain from "../../images/avatars/male.png";
import MaleJourney from "../../images/avatars/male-journey.png";
import MaleRing from "../../images/avatars/male-ring.png";
import MaleProfile from "../../images/avatars/male-profile.png";
import MaleGlow from "../../images/avatars/male-glow.png";

const STYLES = {
  plain: { female: FemalePlain, male: MalePlain }, // a round illustration, no frame
  round: { female: FemaleRound, male: MalePlain }, // the same at 128 px (leaderboard, locked courses)
  journey: { female: FemaleJourney, male: MaleJourney }, // light ring on purple (roadmap path)
  ring: { female: FemaleRing, male: MaleRing }, // lavender ring (milestones)
  profile: { female: FemaleProfile, male: MaleProfile }, // deep purple ring (achievements)
  glow: { female: FemaleGlow, male: MaleGlow }, // illustration on a soft glow (modal headers)
};

export const genderOf = (g) => (/^(m|male|man)$/i.test(g ?? "") ? "male" : /^(f|female|woman)$/i.test(g ?? "") ? "female" : null);

export const avatarSrc = (gender, style = "plain") => {
  const set = STYLES[style] ?? STYLES.plain;
  return genderOf(gender) === "male" ? set.male : set.female;
};

// The signed-in student's own illustration.
export const useMyAvatar = (style) => avatarSrc(useSelector((state) => state.user?.config?.gender), style);
