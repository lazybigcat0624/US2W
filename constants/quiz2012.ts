import { QuizQuestion } from "./types";

const Y = 2012;
const L = 1;

/**
 * Level 1 — Team USA at the London 2012 Olympic Games (10 questions).
 *
 * SAMPLE CONTENT: placeholder questions so the demo is playable. Replace them
 * with the clip art, clues and answers from Ieti. Clip art goes under
 * assets/images/quiz/2012/1.png…10.png, then set `pictureSource` on each
 * question, e.g. `pictureSource: require("@/assets/images/quiz/2012/1.png")`.
 */
export const QUIZ_2012_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    year: Y,
    level: L,
    picture: "🏊",
    pictureLabel: "Most Decorated",
    hint: "MOST DECORATED",
    answer: "MICHAEL PHELPS",
    fact: "Phelps became the most decorated Olympian of all time in London.",
  },
  {
    id: 2,
    year: Y,
    level: L,
    picture: "🤸",
    pictureLabel: "All-Around Champion",
    hint: "ALL-AROUND CHAMPION",
    answer: "GABBY DOUGLAS",
    fact: "Douglas won gold in the individual all-around final.",
  },
  {
    id: 3,
    year: Y,
    level: L,
    picture: "🥇",
    pictureLabel: "Team Gold",
    hint: "GYMNASTICS TEAM GOLD",
    answer: "FIERCE FIVE",
    fact: "The US women's gymnastics team won the team final.",
  },
  {
    id: 4,
    year: Y,
    level: L,
    picture: "🌊",
    pictureLabel: "Teenage Star",
    hint: "TEENAGE STAR",
    answer: "MISSY FRANKLIN",
    fact: "Franklin won four swimming golds aged just 17.",
  },
  {
    id: 5,
    year: Y,
    level: L,
    picture: "🏀",
    pictureLabel: "Spain Beaten",
    hint: "SPAIN BEATEN IN THE FINAL",
    answer: "BASKETBALL GOLD",
    fact: "The US men beat Spain 107-100 in the final.",
  },
  {
    id: 6,
    year: Y,
    level: L,
    picture: "🎾",
    pictureLabel: "Golden Slam",
    hint: "SINGLES AND DOUBLES GOLD",
    answer: "SERENA WILLIAMS",
    fact: "Serena won singles gold and doubles gold with sister Venus.",
  },
  {
    id: 7,
    year: Y,
    level: L,
    picture: "🏃‍♀️",
    pictureLabel: "200m Champion",
    hint: "200M CHAMPION",
    answer: "ALLYSON FELIX",
    fact: "Felix won the 200m and two relay golds.",
  },
  {
    id: 8,
    year: Y,
    level: L,
    picture: "⚽",
    pictureLabel: "Wembley Final",
    hint: "BOTH GOALS IN THE FINAL",
    answer: "CARLI LLOYD",
    fact: "Lloyd scored twice as the USA beat Japan 2-1 at Wembley.",
  },
  {
    id: 9,
    year: Y,
    level: L,
    picture: "🏐",
    pictureLabel: "Third Straight Gold",
    hint: "THIRD STRAIGHT GOLD",
    answer: "BEACH VOLLEYBALL",
    fact: "Kerri Walsh Jennings and Misty May-Treanor won a third Olympic title in a row.",
  },
  {
    id: 10,
    year: Y,
    level: L,
    picture: "🇺🇸",
    pictureLabel: "Medal Table",
    hint: "46 GOLD MEDALS",
    answer: "TOP OF THE TABLE",
    fact: "The USA finished London 2012 top of the medal table.",
  },
];
