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
import { MAX_PAYBACK_ADS_PER_QUESTION, PAYBACK_BACKGROUND_MIN_MS } from "@/utils/paybackAd";
import { POWER_UP_DEFS } from "@/utils/powerUps";

export type HelpSection = {
  id: string;
  title: string;
  body: string[];
  bullets?: string[];
};

const speedSeconds = Math.round(SPEED_BONUS_MS / 1000);
const paybackSeconds = Math.round(PAYBACK_BACKGROUND_MIN_MS / 1000);

export const HELP_SECTIONS: HelpSection[] = [
  {
    id: "gameplay",
    title: "How to play",
    body: [
      "Each question shows a picture and a short hint. Build the answer by placing letter tiles into the empty answer slots.",
      "Tap a tile to fill the next empty slot, or drag it onto a specific slot. Tap a filled unlocked slot to send that letter back to the tile bank.",
      "When every slot is filled, tap Check under the letter tiles. Wrong letters unlock again so you can keep trying. After a correct answer, tap NEXT.",
    ],
  },
  {
    id: "buttons",
    title: "Quiz buttons",
    body: [
      "On the right of the clue image you will see four floating buttons. They stay on screen after a correct answer, but CLUE, POWER, and CLEAR do nothing until the next question.",
    ],
    bullets: [
      "Help (?) — open this guide without leaving the quiz",
      "CLUE (bulb) — reveal one correct letter (see CLUE section)",
      "POWER (lightning) — spend a token on a stronger helper; badge shows your token count",
      "CLEAR (eraser) — remove all unlocked letters from the answer slots",
    ],
  },
  {
    id: "scoring",
    title: "Scoring",
    body: [
      "Points are awarded only when the answer is fully correct. After Check, you see a breakdown of how those points were earned.",
      "Total for that question = Base + Letters + Streak + Speed.",
    ],
    bullets: [
      `Base: +${QUESTION_BASE_POINTS} every correct answer`,
      "Letters: UK Scrabble values for each letter in the answer (spaces ignored)",
      `Streak: +${STREAK_BONUS_PER} × your current streak before this answer`,
      `Speed: +${SPEED_BONUS_POINTS} if you solve on the first Check within ${speedSeconds} seconds`,
      "A wrong Check resets your streak and removes the speed bonus for that question",
    ],
  },
  {
    id: "clues",
    title: "CLUE",
    body: [
      "CLUE reveals one correct letter in an empty slot. It does not spend a power token.",
      "The first time you play the first question of a level and use your free clue, a Watch ad for extra clue button appears so you know how extras work. Later, tap the CLUE bulb again after the free clue to watch an ad.",
      "Remove Ads buyers get unlimited CLUE with no ads.",
    ],
    bullets: [
      `${FREE_CLUES_PER_QUESTION} free CLUE per question`,
      `Up to ${MAX_REWARDED_CLUES_PER_QUESTION} extra clues via rewarded ads`,
      `Limit ${MAX_CLUES_PER_QUESTION} clues total per question — the app tells you when you hit the cap`,
    ],
  },
  {
    id: "power-ups",
    title: "POWER",
    body: [
      `Earn 1 power token every ${POINTS_PER_TOKEN} lifetime points. The token count is on the POWER lightning badge (not in the header).`,
      "With 0 tokens, POWER is dimmed and disabled — same idea as an unavailable CLUE.",
      "Each power-up costs 1 token. You can use only one power-up per question. Helpers unlock as lifetime points grow.",
    ],
    bullets: POWER_UP_DEFS.map(
      (def) => `${def.label} — unlocks at ${def.unlockAt.toLocaleString()} pts · ${def.description}`,
    ),
  },
  {
    id: "payback-ads",
    title: "Payback ads",
    body: [
      `If you leave the app mid-question for more than ${paybackSeconds} seconds, an interstitial ad may play when you return.`,
      "While the payback ad runs, the question is briefly locked. The game unlocks again even if an ad does not fill.",
      "Payback only applies on a live unsolved question (not after Correct! / NEXT, and not during the level intro).",
    ],
    bullets: [
      `Max ${MAX_PAYBACK_ADS_PER_QUESTION} payback ads per question`,
      "Counter resets when you move to the next question",
      "Remove Ads turns payback ads off",
    ],
  },
  {
    id: "remove-ads",
    title: "Remove Ads",
    body: [
      "Buy Remove Ads Forever from the Remove Ads tab for a one-time purchase.",
      "That removes interstitials, payback ads, and rewarded-ad gates for extra clues. Quiz progress and power tokens are unchanged.",
    ],
  },
];
