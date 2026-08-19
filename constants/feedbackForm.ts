import type { SurveyRecommend } from "@/utils/survey";

/**
 * Internal testing feedback — Google Form linked to a Sheet.
 *
 * Collect email via a normal Short answer question (entry ID below).
 * Do NOT enable Form Settings → "Collect email addresses" — that requires
 * Google sign-in and makes programmatic POST fail (HTTP 400).
 */
export const FEEDBACK_FORM_QUESTIONS = [
  "Overall experience (1–5 stars)",
  "What worked well?",
  "What needs improvement?",
  "Email (optional)",
] as const;

export type FeedbackFormEntryIds = {
  rating: string;
  workedWell: string;
  needsImprovement: string;
  /** Present when Form has a Short answer Email question wired via env. */
  email?: string;
};

export function getFeedbackFormUrl(): string | null {
  const url = process.env.EXPO_PUBLIC_FEEDBACK_FORM_URL?.trim();
  return url || null;
}

export function getFeedbackFormSubmitUrl(): string | null {
  const submitUrl = process.env.EXPO_PUBLIC_FEEDBACK_FORM_SUBMIT_URL?.trim();
  if (submitUrl) return submitUrl;

  const viewUrl = getFeedbackFormUrl();
  if (!viewUrl) return null;
  return viewUrl.replace(/\/viewform.*$/, "/formResponse");
}

export function getFeedbackFormEntryIds(): FeedbackFormEntryIds | null {
  const rating = process.env.EXPO_PUBLIC_FEEDBACK_ENTRY_RATING?.trim();
  const workedWell = process.env.EXPO_PUBLIC_FEEDBACK_ENTRY_WORKED_WELL?.trim();
  const needsImprovement = process.env.EXPO_PUBLIC_FEEDBACK_ENTRY_NEEDS_IMPROVEMENT?.trim();
  const email = process.env.EXPO_PUBLIC_FEEDBACK_ENTRY_EMAIL?.trim();

  if (!rating || !workedWell || !needsImprovement) {
    return null;
  }

  return {
    rating,
    workedWell,
    needsImprovement,
    ...(email ? { email } : {}),
  };
}

function entryIdNumber(entryKey: string): string {
  return entryKey.replace(/^entry\./, "");
}

function recommendLabel(value: SurveyRecommend | null): string {
  if (value === "yes") return "Yes — would recommend to other England fans";
  if (value === "maybe") return "Maybe — might recommend";
  if (value === "no") return "No — would not recommend";
  return "No answer";
}

function buildPartialResponse(
  entries: FeedbackFormEntryIds,
  input: {
    rating: number;
    recommend: SurveyRecommend | null;
    comment: string;
    email: string;
  },
  fbzx: string,
): string {
  const ratingId = entryIdNumber(entries.rating);
  const workedWellId = entryIdNumber(entries.workedWell);
  const needsImprovementId = entryIdNumber(entries.needsImprovement);

  const answers: Array<[null, number, [string], number]> = [
    [null, Number(ratingId), [String(input.rating)], 0],
    [null, Number(workedWellId), [recommendLabel(input.recommend)], 0],
    [null, Number(needsImprovementId), [input.comment.trim() || "—"], 0],
  ];

  if (entries.email) {
    answers.push([
      null,
      Number(entryIdNumber(entries.email)),
      [input.email.trim() || "—"],
      0,
    ]);
  }

  const payload = [answers, null, fbzx];

  return JSON.stringify(payload);
}

async function fetchFormFbzx(viewUrl: string): Promise<string | null> {
  try {
    const response = await fetch(viewUrl, { method: "GET" });
    const html = await response.text();

    const hiddenFbzx = html.match(/name="fbzx" value="([^"]+)"/)?.[1];
    if (hiddenFbzx) return hiddenFbzx;

    const shuffleSeed = html.match(/data-shuffle-seed="([^"]+)"/)?.[1];
    return shuffleSeed ?? null;
  } catch (error) {
    console.warn("Could not read Google Form metadata:", error);
    return null;
  }
}

export type SubmitFeedbackResult =
  | { ok: true }
  | { ok: false; reason: "not_configured" | "network" | "rejected" };

/**
 * POST in-app survey answers to Google Forms.
 *
 * App mapping:
 * - rating → Overall experience
 * - recommend → What worked well?
 * - comment → What needs improvement?
 * - email → Email (short answer; not Form "Collect email addresses")
 */
export async function submitFeedbackToGoogleForm(input: {
  rating: number;
  recommend: SurveyRecommend | null;
  comment: string;
  email: string;
}): Promise<SubmitFeedbackResult> {
  const submitUrl = getFeedbackFormSubmitUrl();
  const viewUrl = getFeedbackFormUrl();
  const entries = getFeedbackFormEntryIds();

  if (!submitUrl || !viewUrl || !entries) {
    return { ok: false, reason: "not_configured" };
  }

  const fbzx = await fetchFormFbzx(viewUrl);
  if (!fbzx) {
    return { ok: false, reason: "network" };
  }

  const emailValue = input.email.trim() || "—";

  const fields: Record<string, string> = {
    [entries.rating]: String(input.rating),
    [`${entries.rating}_sentinel`]: "",
    [entries.workedWell]: recommendLabel(input.recommend),
    [entries.needsImprovement]: input.comment.trim() || "—",
    fvv: "1",
    pageHistory: "0",
    fbzx,
    submissionTimestamp: "-1",
    partialResponse: buildPartialResponse(entries, input, fbzx),
  };

  if (entries.email) {
    fields[entries.email] = emailValue;
  }

  try {
    const response = await fetch(submitUrl, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(fields).toString(),
    });

    const body = await response.text();
    const validationFailed = body.includes("data-validation-failed=\"true\"");

    if (!response.ok || validationFailed) {
      console.warn(
        "Google Form submit rejected:",
        response.status,
        validationFailed ? "validation failed" : "",
      );
      return { ok: false, reason: "rejected" };
    }

    return { ok: true };
  } catch (error) {
    console.warn("Google Form submit failed:", error);
    return { ok: false, reason: "network" };
  }
}
