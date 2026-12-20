// community/ui.jsx calls: reactions always save on the landing page; nothing is sent anywhere.
import { ok } from "../sample";
export const react = (_kind, _id, kind, on) => ok({ reactions: { [kind]: on ? 1 : 0 }, myReactions: on ? [kind] : [] });
export const report = () => ok({});
export const getMe = () => ok({});
