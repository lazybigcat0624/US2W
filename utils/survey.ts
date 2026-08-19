import { submitFeedbackToGoogleForm } from "@/constants/feedbackForm";

/**
 * Post-Level 1 micro-survey.
 *
 * Saved locally and submitted to the linked Google Form (Sheet) when configured.
 */
const LEVEL1_SURVEY_KEY = "3l2w_level1_survey";

export type SurveyRecommend = "yes" | "maybe" | "no";

export type Level1SurveyResponse = {
  rating: number;
  recommend: SurveyRecommend | null;
  comment: string;
  email: string;
  submittedAt: number;
  syncedToGoogleForm?: boolean;
};

async function getStorage() {
  return require("@react-native-async-storage/async-storage").default;
}

export async function hasSubmittedLevel1Survey(): Promise<boolean> {
  try {
    const AsyncStorage = await getStorage();
    return (await AsyncStorage.getItem(LEVEL1_SURVEY_KEY)) !== null;
  } catch {
    return false;
  }
}

export async function getLevel1Survey(): Promise<Level1SurveyResponse | null> {
  try {
    const AsyncStorage = await getStorage();
    const raw = await AsyncStorage.getItem(LEVEL1_SURVEY_KEY);
    return raw ? (JSON.parse(raw) as Level1SurveyResponse) : null;
  } catch {
    return null;
  }
}

export type SaveLevel1SurveyResult = {
  response: Level1SurveyResponse;
  googleFormSynced: boolean;
  googleFormError?: "not_configured" | "network" | "rejected";
};

export async function saveLevel1Survey(
  input: Omit<Level1SurveyResponse, "submittedAt" | "syncedToGoogleForm">,
): Promise<SaveLevel1SurveyResult> {
  const formResult = await submitFeedbackToGoogleForm({
    rating: input.rating,
    recommend: input.recommend,
    comment: input.comment,
    email: input.email,
  });

  const response: Level1SurveyResponse = {
    ...input,
    comment: input.comment.trim(),
    email: input.email.trim(),
    submittedAt: Date.now(),
    syncedToGoogleForm: formResult.ok,
  };

  try {
    const AsyncStorage = await getStorage();
    await AsyncStorage.setItem(LEVEL1_SURVEY_KEY, JSON.stringify(response));
  } catch (error) {
    console.warn("Could not save Level 1 survey:", error);
  }

  return {
    response,
    googleFormSynced: formResult.ok,
    googleFormError: formResult.ok ? undefined : formResult.reason,
  };
}
