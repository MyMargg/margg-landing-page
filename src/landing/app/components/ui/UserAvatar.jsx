// The signed-in student's avatar: the female or male illustration by gender, otherwise two initials.
import { PiUserDuotone } from "react-icons/pi";
import { avatarSrc, genderOf } from "./avatars";

// Exactly two letters: first + last word of the name ("Gagan Kumar Vasanth" → GV), or the first two
// letters of a one-word name ("Gagan" → GA). Null when there is nothing usable.
export function initialsOf(name) {
  const words = String(name ?? "").trim().split(/\s+/).map((w) => w.replace(/[^\p{L}\p{N}]/gu, "")).filter(Boolean);
  if (!words.length) return null;
  const pair = words.length > 1 ? words[0][0] + words.at(-1)[0] : [...words[0]].slice(0, 2).join("");
  return pair.length === 2 ? pair.toUpperCase() : null;
}

export { genderOf };

export default function UserAvatar({ name, gender }) {
  const kind = genderOf(gender);
  if (kind) return <img src={avatarSrc(kind)} alt="" className="size-full rounded-full" />;
  const initials = initialsOf(name);
  return (
    <span className="grid size-full place-items-center rounded-full bg-primary-shade50 text-sm font-black tracking-wide text-primary-shade700 sm:text-base">
      {initials ?? <PiUserDuotone className="size-6" aria-hidden="true" />}
    </span>
  );
}
