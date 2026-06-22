/**
 * Internal testing feedback form.
 *
 * Create a Google Form with these 5 questions, publish it, then set
 * EXPO_PUBLIC_FEEDBACK_FORM_URL in mobile/.env to the form's view URL.
 */
export const FEEDBACK_FORM_QUESTIONS = [
  "Overall experience (1–5 stars)",
  "What did you like?",
  "What was broken, or confusing?",
  "How can we improve the game?",
  "Would you recommend the app to other fans/users?",
] as const;

export function getFeedbackFormUrl(): string | null {
  const url = process.env.EXPO_PUBLIC_FEEDBACK_FORM_URL?.trim();
  return url || null;
}
