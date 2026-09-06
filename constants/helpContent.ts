import {
  QUESTION_BASE_POINTS,
  SPEED_BONUS_MS,
  SPEED_BONUS_POINTS,
  STREAK_BONUS_PER,
} from "@/utils/quizScore";
import { POINTS_PER_TOKEN } from "@/utils/playerEconomy";
import {
  FREE_CLUES_PER_QUESTION,
  MAX_CLUES_PER_QUESTION,
  MAX_REWARDED_CLUES_PER_QUESTION,
} from "@/utils/letterQuiz";
import { POWER_UP_DEFS } from "@/utils/powerUps";

export type HelpSection = {
  id: string;
  title: string;
  body: string[];
  bullets?: string[];
};

const speedSeconds = Math.round(SPEED_BONUS_MS / 1000);

/** Closed-test Help: three short screens only. */
export const HELP_SECTIONS: HelpSection[] = [
  {
    id: "play",
    title: "Play",
    body: [
      "Picture + hint = the question. Drag or tap tiles into the answer slots. Tap a filled letter to send it back.",
      "When every slot is full, tap Check. Wrong letters unlock so you can try again. Correct → NEXT.",
    ],
    bullets: [
      "? Help — open this guide",
      "💡 CLUE — +1 letter",
      "⚡ POWER — stronger hint (1 token)",
      "⌫ CLEAR — remove unlocked letters",
    ],
  },
  {
    id: "score-clue",
    title: "Score + Clue",
    body: [
      "Points only after a correct Check.",
      `💡 ${FREE_CLUES_PER_QUESTION} free + ${MAX_REWARDED_CLUES_PER_QUESTION} ad extra. Max ${MAX_CLUES_PER_QUESTION} per question. Remove Ads = unlimited 💡.`,
    ],
    bullets: [
      `+${QUESTION_BASE_POINTS} base`,
      "Scrabble letter values",
      `+${STREAK_BONUS_PER} × streak`,
      `+${SPEED_BONUS_POINTS} if first Check under ${speedSeconds}s`,
      "Wrong Check = streak gone, no speed bonus",
    ],
  },
  {
    id: "power",
    title: "Power",
    body: [
      `Earn 1 ⚡ token every ${POINTS_PER_TOKEN} lifetime points. One power-up per question. Not on the same question as an extra (ad) 💡. With 0 tokens, ⚡ is grey.`,
      "Feedback tab = send a bug.",
    ],
    bullets: POWER_UP_DEFS.map(
      (def) => `${def.unlockAt.toLocaleString()} pts · ${def.label} — ${def.description}`,
    ),
  },
];
