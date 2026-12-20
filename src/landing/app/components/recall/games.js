// The eight Daily Recall games: how each is named, explained and coloured.
import { PiArrowsLeftRightDuotone, PiBracketsSquareDuotone, PiCardsDuotone, PiListChecksDuotone, PiPuzzlePieceDuotone, PiSquaresFourDuotone, PiTextAaDuotone, PiTextTDuotone } from "react-icons/pi";

export const GAMES = {
  swipe: { title: "Right or wrong", how: "Swipe right if it’s right, left if it’s wrong.", icon: PiArrowsLeftRightDuotone, color: "#7be3b4", seconds: 15 },
  pick: { title: "Pick the answer", how: "One of these is right. You get one try.", icon: PiListChecksDuotone, color: "#ffb547", seconds: 30 },
  match: { title: "Match the pairs", how: "Drag a line from one side to the other, or tap both.", icon: PiPuzzlePieceDuotone, color: "#6fd3ff" },
  memory: { title: "Memory cards", how: "Remember where each card is, then turn over the pairs.", icon: PiCardsDuotone, color: "#ff9ecb" },
  gap: { title: "Fill the blank", how: "Choose the word that belongs in the gap.", icon: PiBracketsSquareDuotone, color: "#c9b2ff", seconds: 30 },
  spell: { title: "Spell it", how: "Put the letters in order. You can type, too.", icon: PiTextAaDuotone, color: "#ffd76b", seconds: 45 },
  order: { title: "Build the sentence", how: "Tap the pieces in the right order.", icon: PiTextTDuotone, color: "#9ad0ff", seconds: 45 },
  sort: { title: "Group them", how: "Throw each card into its group, or tap the group.", icon: PiSquaresFourDuotone, color: "#ffa98f" },
};

const KEY = "margg:recall-timer";
/** Interview rounds and later worlds run against a clock, which a student can turn off. */
export const timerOn = () => { try { return localStorage.getItem(KEY) !== "off"; } catch { return true; } };
export const setTimerOn = (on) => { try { localStorage.setItem(KEY, on ? "on" : "off"); } catch { /* private mode */ } };

export const cardsOf = (game) => game.board.prompts ?? game.board.cards;

/** What the right answer reads as, from its id (or the word or sentence itself). */
export const answerText = (game, card, answer) => {
  if (game.format === "swipe") return answer === "y1" ? "Right" : "Wrong";
  const list = card.options ?? game.board.answers ?? game.board.buckets;
  return list?.find((option) => option.id === answer)?.text ?? answer;
};
