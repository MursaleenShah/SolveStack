const sendAIMessage = async (type, problemData) => {
  try {
    const response = await chrome.runtime.sendMessage({
      type,
      payload: problemData,
    });

    if (!response?.success) {
      throw new Error(response?.message || "AI request failed");
    }

    return response.data;
  } catch (error) {
    throw new Error(
      error.message || "Could not communicate with background service",
    );
  }
};

export const aiAPI = {
  hint: (problemData) => sendAIMessage("AI_HINT", problemData),

  debug: (problemData) => sendAIMessage("AI_DEBUG", problemData),

  explain: (problemData) => sendAIMessage("AI_EXPLAIN", problemData),

  complexity: (problemData) =>
    sendAIMessage("AI_COMPLEXITY", problemData),

  pattern: (problemData) => sendAIMessage("AI_PATTERN", problemData),
};