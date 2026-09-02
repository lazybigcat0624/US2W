type QuizEventName =
  | "quiz_question_checked"
  | "quiz_question_answered"
  | "quiz_level_completed"
  | "quiz_retry_tapped"
  | "quiz_payback_ad";

type QuizEventPayload = Record<string, string | number | boolean>;

export function logQuizEvent(name: QuizEventName, payload: QuizEventPayload) {
  // Local logger now; replace with analytics SDK later.
  console.log(`[quiz-event] ${name}`, payload);
}

