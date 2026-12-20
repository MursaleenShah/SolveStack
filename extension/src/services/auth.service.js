const sendAuthMessage = async (type, payload = {}) => {
  try {
    const response = await chrome.runtime.sendMessage({
      type,
      payload,
    });

    if (!response?.success) {
      throw new Error(response?.message || "Authentication request failed");
    }

    return response.data;
  } catch (error) {
    throw new Error(
      error.message || "Could not communicate with background service",
    );
  }
};

export const authAPI = {
  signup: (userData) => sendAuthMessage("AUTH_SIGNUP", userData),

  login: (credentials) => sendAuthMessage("AUTH_LOGIN", credentials),

  refresh: () => sendAuthMessage("AUTH_REFRESH"),

  logout: () => sendAuthMessage("AUTH_LOGOUT"),
  getSession: () => sendAuthMessage("AUTH_GET_SESSION"),
};
