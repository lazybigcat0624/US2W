/**
 * Post-Level 1 micro-survey.
 *
 * Captured in-app right after a player finishes Level 1 (1966) so we rely far
 * less on the external Google Form. Responses are stored locally on the device
 * and can be surfaced/exported later without sending users out to a browser.
 */
const LEVEL1_SURVEY_KEY = "3l2w_level1_survey";

export type SurveyRecommend = "yes" | "maybe" | "no";

export type Level1SurveyResponse = {
  rating: number;
  recommend: SurveyRecommend | null;
  comment: string;
  submittedAt: number;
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

export async function saveLevel1Survey(
  input: Omit<Level1SurveyResponse, "submittedAt">,
): Promise<Level1SurveyResponse> {
  const response: Level1SurveyResponse = {
    ...input,
    comment: input.comment.trim(),
    submittedAt: Date.now(),
  };
  try {
    const AsyncStorage = await getStorage();
    await AsyncStorage.setItem(LEVEL1_SURVEY_KEY, JSON.stringify(response));
  } catch (error) {
    console.warn("Could not save Level 1 survey:", error);
  }
  return response;
}
