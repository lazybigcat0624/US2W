import { WC_DATA } from "@/constants/wcdata";
import { QuizQuestion } from "@/constants/types";
import { getDisplayLevel } from "@/utils/wcLevels";

function parseOpponent(match: string): string | null {
  const vs = match.match(/England\s+[\d:]+\s+(.+)$/i);
  return vs ? vs[1].trim() : null;
}

function firstOpponentFromMatches(
  wc: (typeof WC_DATA)[number],
): { label: string; answer: string; emoji: string } | null {
  const matches = [
    wc.quarterFinal?.match,
    wc.semiFinal?.match,
    wc.final?.match,
    ...wc.groupStage.map((g) => g.match),
  ].filter(Boolean) as string[];

  for (const match of matches) {
    const opp = parseOpponent(match);
    if (opp && !/^england$/i.test(opp)) {
      const emoji =
        opp.includes("Germany") ? "🇩🇪" :
        opp.includes("Brazil") ? "🇧🇷" :
        opp.includes("Argentina") ? "🇦🇷" :
        opp.includes("USA") || opp.includes("United States") ? "🇺🇸" :
        opp.includes("Spain") ? "🇪🇸" :
        opp.includes("Italy") ? "🇮🇹" :
        opp.includes("France") ? "🇫🇷" :
        opp.includes("Portugal") ? "🇵🇹" :
        "⚽";
      return { label: "Opponent", answer: opp.toUpperCase(), emoji };
    }
  }
  return null;
}

function topScorerAnswer(goalScorers?: string): string | null {
  if (!goalScorers) return null;
  const name = goalScorers.split("(")[0].trim();
  if (!name || name.length > 24) return null;
  return name.toUpperCase();
}

/** Build 10 picture-led questions for a World Cup year from campaign data. */
export function buildYearQuiz(year: number): QuizQuestion[] {
  const wc = WC_DATA[year];
  if (!wc || year === 1966 || year === 1950 || year === 1954 || year === 1958 || year === 1962) return [];

  const level = getDisplayLevel(year);
  const host = wc.hostNation.toUpperCase();
  const opponent = firstOpponentFromMatches(wc);
  const scorer = topScorerAnswer(wc.goalScorers);

  const seeds: Omit<QuizQuestion, "id">[] = [
    {
      year,
      level,
      picture: "🌍",
      pictureLabel: "Host nation",
      hint: "HOST NATION",
      answer: host.includes(",") ? host.split(",")[0].trim() : host,
      fact: `${year} — hosted by ${wc.hostNation}.`,
    },
    {
      year,
      level,
      picture: "🏴",
      pictureLabel: "England",
      hint: "THREE LIONS",
      answer: "ENGLAND",
      fact: `England at the ${year} FIFA World Cup.`,
    },
    {
      year,
      level,
      picture: "📅",
      pictureLabel: "Tournament dates",
      hint: "CAMPAIGN WINDOW",
      answer: wc.startDate.toUpperCase().includes("JULY") ? "JULY" : "JUNE",
      decoyLetters: ["X", "Z"],
      fact: `Campaign ran ${wc.startDate} – ${wc.endDate}.`,
    },
  ];

  if (opponent) {
    seeds.push({
      year,
      level,
      picture: opponent.emoji,
      pictureLabel: opponent.label,
      hint: "KEY OPPONENT",
      answer: opponent.answer,
      decoyLetters: ["X", "Z", "Q"],
      fact: `From the ${year} draw: ${opponent.answer}.`,
    });
  }

  if (wc.final) {
    const finalOpp = parseOpponent(wc.final.match);
    if (finalOpp) {
      seeds.push({
        year,
        level,
        picture: "🏆",
        pictureLabel: "Final",
        hint: "FINAL FOE",
        answer: finalOpp.toUpperCase(),
        decoyLetters: ["X", "Z", "K"],
        fact: `Final: ${wc.final.match} (${wc.final.result}).`,
      });
    }
  }

  if (scorer) {
    seeds.push({
      year,
      level,
      picture: "⚽",
      pictureLabel: "Goals",
      hint: "TOP SCORER",
      answer: scorer,
      decoyLetters: ["X", "Z", "Q"],
      fact: wc.goalScorers ?? "",
    });
  }

  if (wc.quarterFinal) {
    const qfOpp = parseOpponent(wc.quarterFinal.match);
    if (qfOpp) {
      seeds.push({
        year,
        level,
        picture: "🥅",
        pictureLabel: "Knockout",
        hint: "QF OPPONENT",
        answer: qfOpp.toUpperCase(),
        decoyLetters: ["X", "Z"],
        fact: `Quarter-final: ${wc.quarterFinal.match}.`,
      });
    }
  }

  const groupWin = wc.groupStage.find((g) => g.result.includes("win"));
  if (groupWin) {
    const opp = parseOpponent(groupWin.match);
    if (opp) {
      seeds.push({
        year,
        level,
        picture: "✅",
        pictureLabel: "Group win",
        hint: "GROUP WIN VS",
        answer: opp.toUpperCase(),
        decoyLetters: ["X", "Z"],
        fact: groupWin.match,
      });
    }
  }

  const groupLoss = wc.groupStage.find((g) => g.result.includes("loss"));
  if (groupLoss) {
    const opp = parseOpponent(groupLoss.match);
    if (opp) {
      seeds.push({
        year,
        level,
        picture: "📉",
        pictureLabel: "Setback",
        hint: "GROUP LOSS VS",
        answer: opp.toUpperCase(),
        decoyLetters: ["X", "Z"],
        fact: groupLoss.match,
      });
    }
  }

  if (wc.semiFinal) {
    const sfOpp = parseOpponent(wc.semiFinal.match);
    if (sfOpp) {
      seeds.push({
        year,
        level,
        picture: "🥇",
        pictureLabel: "Semi-final",
        hint: "SEMI FOE",
        answer: sfOpp.toUpperCase(),
        decoyLetters: ["X", "Z"],
        fact: `Semi-final: ${wc.semiFinal.match}.`,
      });
    }
  }

  const unique: Omit<QuizQuestion, "id">[] = [];
  const seenAnswers = new Set<string>();
  for (const q of seeds) {
    const key = q.answer.replace(/[^A-Z0-9]/g, "");
    if (seenAnswers.has(key)) continue;
    seenAnswers.add(key);
    unique.push(q);
  }

  while (unique.length < 10) {
    unique.push({
      year,
      level,
      picture: "🦁",
      pictureLabel: "Three Lions",
      hint: `WC ${year}`,
      answer: "ENGLAND",
      decoyLetters: ["X", "Z", "Q", "P"],
      fact: `Level ${level} — England at World Cup ${year}.`,
    });
    if (unique.length >= 10) break;
  }

  return unique.slice(0, 10).map((q, i) => ({ ...q, id: year * 100 + i + 1 }));
}
