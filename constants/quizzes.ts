import { QUIZ_1950_QUESTIONS } from "@/constants/quiz1950";
import { QUIZ_1954_QUESTIONS } from "@/constants/quiz1954";
import { QUIZ_1958_QUESTIONS } from "@/constants/quiz1958";
import { QUIZ_1962_QUESTIONS } from "@/constants/quiz1962";
import { QUIZ_1966_QUESTIONS } from "@/constants/quiz1966";
import { QUIZ_1970_QUESTIONS } from "@/constants/quiz1970";
import { QUIZ_1974_QUESTIONS } from "@/constants/quiz1974";
import { QUIZ_1978_QUESTIONS } from "@/constants/quiz1978";
import { QUIZ_1982_QUESTIONS } from "@/constants/quiz1982";
import { QUIZ_1986_QUESTIONS } from "@/constants/quiz1986";
import { QUIZ_1990_QUESTIONS } from "@/constants/quiz1990";
import { QUIZ_1994_QUESTIONS } from "@/constants/quiz1994";
import { QUIZ_1998_QUESTIONS } from "@/constants/quiz1998";
import { QUIZ_2002_QUESTIONS } from "@/constants/quiz2002";
import { QUIZ_2006_QUESTIONS } from "@/constants/quiz2006";
import { QUIZ_2010_QUESTIONS } from "@/constants/quiz2010";
import { QUIZ_2014_QUESTIONS } from "@/constants/quiz2014";
import { QUIZ_2018_QUESTIONS } from "@/constants/quiz2018";
import { QUIZ_2022_QUESTIONS } from "@/constants/quiz2022";
import { QUIZ_2026_QUESTIONS } from "@/constants/quiz2026";
import {
  QUIZ_1966_PIVOTS,
  QUIZ_1966_SETBACKS,
  QUIZ_1966_WINS,
} from "@/constants/quiz1966Bonuses";
import { QuizPackId, QuizQuestion } from "@/constants/types";
import { WC_DATA } from "@/constants/wcdata";
import { buildYearQuiz } from "@/utils/quizBuilder";
import { getDisplayLevel } from "@/utils/wcLevels";

export type QuizPackMeta = {
  id: QuizPackId;
  title: string;
  subtitle: string;
  emoji: string;
};

/** Years with hand-authored main quizzes (playable from the level map). */
export const AUTHORED_QUIZ_YEARS = new Set([
  1966, 1950, 1954, 1958, 1962, 1970, 1974, 1978, 1982, 1986, 1990, 1994, 1998,
  2002, 2006, 2010, 2014, 2018, 2022, 2026,
]);

const PACK_META_1966: Record<QuizPackId, QuizPackMeta> = {
  main: {
    id: "main",
    title: "Main quiz",
    subtitle: "10 questions · full 1966 campaign",
    emoji: "🏆",
  },
  setbacks: {
    id: "setbacks",
    title: "Bonus Quiz – Setbacks",
    subtitle: "8 questions · setbacks & controversies",
    emoji: "⚡",
  },
  pivots: {
    id: "pivots",
    title: "Bonus Quiz – Pivots & Tactics",
    subtitle: "8 questions · tactical pivots",
    emoji: "🧭",
  },
  wins: {
    id: "wins",
    title: "Bonus Quiz – Wins & Celebrations",
    subtitle: "8 questions · wins & successes",
    emoji: "🏅",
  },
};

const PACK_META_1950_MAIN: QuizPackMeta = {
  id: "main",
  title: "Main quiz",
  subtitle: "20 questions · full 1950 campaign",
  emoji: "⚽",
};

const PACK_META_1954_MAIN: QuizPackMeta = {
  id: "main",
  title: "Main quiz",
  subtitle: "20 questions · full 1954 campaign",
  emoji: "⚽",
};

const PACK_META_1958_MAIN: QuizPackMeta = {
  id: "main",
  title: "Main quiz",
  subtitle: "20 questions · full 1958 campaign",
  emoji: "⚽",
};

const PACK_META_1962_MAIN: QuizPackMeta = {
  id: "main",
  title: "Main quiz",
  subtitle: "20 questions · full 1962 campaign",
  emoji: "⚽",
};

const PACK_META_1970_MAIN: QuizPackMeta = {
  id: "main",
  title: "Main quiz",
  subtitle: "20 questions · full 1970 campaign",
  emoji: "⚽",
};

const PACK_META_1974_MAIN: QuizPackMeta = {
  id: "main",
  title: "Main quiz",
  subtitle: "20 questions · full 1974 campaign",
  emoji: "⚽",
};

const PACK_META_1978_MAIN: QuizPackMeta = {
  id: "main",
  title: "Main quiz",
  subtitle: "20 questions · full 1978 campaign",
  emoji: "⚽",
};

const PACK_META_1982_MAIN: QuizPackMeta = {
  id: "main",
  title: "Main quiz",
  subtitle: "20 questions · full 1982 campaign",
  emoji: "⚽",
};

const PACK_META_1986_MAIN: QuizPackMeta = {
  id: "main",
  title: "Main quiz",
  subtitle: "20 questions · full 1986 campaign",
  emoji: "⚽",
};

const PACK_META_1990_MAIN: QuizPackMeta = {
  id: "main",
  title: "Main quiz",
  subtitle: "20 questions · full 1990 campaign",
  emoji: "⚽",
};

const PACK_META_1994_MAIN: QuizPackMeta = {
  id: "main",
  title: "Main quiz",
  subtitle: "20 questions · full 1994 campaign",
  emoji: "⚽",
};

const PACK_META_1998_MAIN: QuizPackMeta = {
  id: "main",
  title: "Main quiz",
  subtitle: "20 questions · full 1998 campaign",
  emoji: "⚽",
};

const PACK_META_2002_MAIN: QuizPackMeta = {
  id: "main",
  title: "Main quiz",
  subtitle: "20 questions · full 2002 campaign",
  emoji: "⚽",
};

const PACK_META_2006_MAIN: QuizPackMeta = {
  id: "main",
  title: "Main quiz",
  subtitle: "20 questions · full 2006 campaign",
  emoji: "⚽",
};

const PACK_META_2010_MAIN: QuizPackMeta = {
  id: "main",
  title: "Main quiz",
  subtitle: "20 questions · full 2010 campaign",
  emoji: "⚽",
};

const PACK_META_2014_MAIN: QuizPackMeta = {
  id: "main",
  title: "Main quiz",
  subtitle: "20 questions · full 2014 campaign",
  emoji: "⚽",
};

const PACK_META_2018_MAIN: QuizPackMeta = {
  id: "main",
  title: "Main quiz",
  subtitle: "20 questions · full 2018 campaign",
  emoji: "⚽",
};

const PACK_META_2022_MAIN: QuizPackMeta = {
  id: "main",
  title: "Main quiz",
  subtitle: "20 questions · full 2022 campaign",
  emoji: "⚽",
};

const PACK_META_2026_MAIN: QuizPackMeta = {
  id: "main",
  title: "Main quiz",
  subtitle: "20 questions · full 2026 campaign",
  emoji: "⚽",
};

const yearQuizCache = new Map<number, QuizQuestion[]>();

function getYearQuiz(year: number): QuizQuestion[] {
  if (year === 1966) return QUIZ_1966_QUESTIONS;
  if (year === 1950) return QUIZ_1950_QUESTIONS;
  if (year === 1954) return QUIZ_1954_QUESTIONS;
  if (year === 1958) return QUIZ_1958_QUESTIONS;
  if (year === 1962) return QUIZ_1962_QUESTIONS;
  if (year === 1970) return QUIZ_1970_QUESTIONS;
  if (year === 1974) return QUIZ_1974_QUESTIONS;
  if (year === 1978) return QUIZ_1978_QUESTIONS;
  if (year === 1982) return QUIZ_1982_QUESTIONS;
  if (year === 1986) return QUIZ_1986_QUESTIONS;
  if (year === 1990) return QUIZ_1990_QUESTIONS;
  if (year === 1994) return QUIZ_1994_QUESTIONS;
  if (year === 1998) return QUIZ_1998_QUESTIONS;
  if (year === 2002) return QUIZ_2002_QUESTIONS;
  if (year === 2006) return QUIZ_2006_QUESTIONS;
  if (year === 2010) return QUIZ_2010_QUESTIONS;
  if (year === 2014) return QUIZ_2014_QUESTIONS;
  if (year === 2018) return QUIZ_2018_QUESTIONS;
  if (year === 2022) return QUIZ_2022_QUESTIONS;
  if (year === 2026) return QUIZ_2026_QUESTIONS;
  let cached = yearQuizCache.get(year);
  if (!cached) {
    cached = buildYearQuiz(year);
    yearQuizCache.set(year, cached);
  }
  return cached;
}

export function getQuizQuestions(year: number, pack: QuizPackId = "main"): QuizQuestion[] {
  if (year === 1966) {
    switch (pack) {
      case "setbacks":
        return QUIZ_1966_SETBACKS;
      case "pivots":
        return QUIZ_1966_PIVOTS;
      case "wins":
        return QUIZ_1966_WINS;
      default:
        return QUIZ_1966_QUESTIONS;
    }
  }
  if (pack !== "main") return [];
  return getYearQuiz(year);
}

export function hasQuizForYear(year: number): boolean {
  if (AUTHORED_QUIZ_YEARS.has(year)) return true;
  return Boolean(WC_DATA[year]) && getYearQuiz(year).length >= 10;
}

export function get1966BonusPacks(): QuizPackMeta[] {
  return [PACK_META_1966.setbacks, PACK_META_1966.pivots, PACK_META_1966.wins];
}

export function getQuizPackMeta(year: number, pack: QuizPackId): QuizPackMeta {
  if (year === 1966 && pack in PACK_META_1966) {
    return PACK_META_1966[pack];
  }
  if (year === 1950 && pack === "main") {
    return PACK_META_1950_MAIN;
  }
  if (year === 1954 && pack === "main") {
    return PACK_META_1954_MAIN;
  }
  if (year === 1958 && pack === "main") {
    return PACK_META_1958_MAIN;
  }
  if (year === 1962 && pack === "main") {
    return PACK_META_1962_MAIN;
  }
  if (year === 1970 && pack === "main") {
    return PACK_META_1970_MAIN;
  }
  if (year === 1974 && pack === "main") {
    return PACK_META_1974_MAIN;
  }
  if (year === 1978 && pack === "main") {
    return PACK_META_1978_MAIN;
  }
  if (year === 1982 && pack === "main") {
    return PACK_META_1982_MAIN;
  }
  if (year === 1986 && pack === "main") {
    return PACK_META_1986_MAIN;
  }
  if (year === 1990 && pack === "main") {
    return PACK_META_1990_MAIN;
  }
  if (year === 1994 && pack === "main") {
    return PACK_META_1994_MAIN;
  }
  if (year === 1998 && pack === "main") {
    return PACK_META_1998_MAIN;
  }
  if (year === 2002 && pack === "main") {
    return PACK_META_2002_MAIN;
  }
  if (year === 2006 && pack === "main") {
    return PACK_META_2006_MAIN;
  }
  if (year === 2010 && pack === "main") {
    return PACK_META_2010_MAIN;
  }
  if (year === 2014 && pack === "main") {
    return PACK_META_2014_MAIN;
  }
  if (year === 2018 && pack === "main") {
    return PACK_META_2018_MAIN;
  }
  if (year === 2022 && pack === "main") {
    return PACK_META_2022_MAIN;
  }
  if (year === 2026 && pack === "main") {
    return PACK_META_2026_MAIN;
  }
  const level = getDisplayLevel(year);
  return {
    id: "main",
    title: `Level ${level} · ${year}`,
    subtitle: "10 questions · tournament quiz",
    emoji: "⚽",
  };
}

export function parseQuizPack(value: string | string[] | undefined): QuizPackId {
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw === "setbacks" || raw === "pivots" || raw === "wins") return raw;
  return "main";
}
