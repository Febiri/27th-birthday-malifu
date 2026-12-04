const STORAGE_KEY = 'birthday27_pipeline_v1';

const DEFAULT_STATE = {
  unlockedStep: 1,
  currentStep: 1,
  completed: false,
  revealedPromises: [],
};

/**
 * Load persisted pipeline progress from localStorage.
 * Ensures first-time users cannot skip ahead past `unlockedStep`.
 */
export function loadPipelineState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };

    const parsed = JSON.parse(raw);
    const unlockedStep = Math.min(6, Math.max(1, Number(parsed.unlockedStep) || 1));
    const completed = Boolean(parsed.completed);
    const currentStep = completed
      ? 6
      : Math.min(unlockedStep, Math.max(1, Number(parsed.currentStep) || unlockedStep));

    return {
      unlockedStep: completed ? 6 : unlockedStep,
      currentStep,
      completed,
      revealedPromises: Array.isArray(parsed.revealedPromises)
        ? parsed.revealedPromises
        : [],
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

/**
 * Save pipeline progress to localStorage.
 */
export function savePipelineState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-browsing write errors
  }
}

/**
 * Reset pipeline progress (used if testing from Step 1).
 */
export function resetPipelineState() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  return { ...DEFAULT_STATE };
}
