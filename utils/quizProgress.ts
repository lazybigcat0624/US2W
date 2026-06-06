const LEVEL1_MAIN_KEY = "3l2w_level1_main_complete";

async function getStorage() {
  return require("@react-native-async-storage/async-storage").default;
}

export async function markLevel1MainQuizComplete(): Promise<void> {
  try {
    const AsyncStorage = await getStorage();
    await AsyncStorage.setItem(LEVEL1_MAIN_KEY, "1");
  } catch (error) {
    console.warn("Could not save level 1 quiz progress:", error);
  }
}

export async function hasCompletedLevel1MainQuiz(): Promise<boolean> {
  try {
    const AsyncStorage = await getStorage();
    const value = await AsyncStorage.getItem(LEVEL1_MAIN_KEY);
    return value === "1";
  } catch {
    return false;
  }
}
