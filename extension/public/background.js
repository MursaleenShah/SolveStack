console.log("SolveStack background service worker started");

const API_BASE_URL = "http://localhost:5000/api";

async function saveTokens(accessToken, refreshToken) {
  await chrome.storage.local.set({
    accessToken,
    refreshToken,
  });
}

async function clearTokens() {
  await chrome.storage.local.remove(["accessToken", "refreshToken"]);
}

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
}

async function handleSignup(payload) {
  const data = await apiRequest("/auth/signup", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  return {
    message: data.message,
    user: data.user,
  };
}

async function handleLogin(payload) {
  const data = await apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  await saveTokens(data.accessToken, data.refreshToken);

  return {
    message: data.message,
    user: data.user,
  };
}

async function handleRefresh() {
  const { refreshToken } = await chrome.storage.local.get("refreshToken");

  if (!refreshToken) {
    throw new Error("No refresh token found. Please login again.");
  }

  const data = await apiRequest("/auth/refresh", {
    method: "POST",
    body: JSON.stringify({ refreshToken }),
  });

  await saveTokens(data.accessToken, data.refreshToken);

  return {
    message: data.message,
  };
}

async function authenticatedRequest(endpoint, options = {}) {
  const { accessToken } = await chrome.storage.local.get("accessToken");

  if (!accessToken) {
    throw new Error("Please login to continue.");
  }

  const sendRequest = (token) => {
    return fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
        Authorization: `Bearer ${token}`,
      },
    });
  };

  let response = await sendRequest(accessToken);

  if (response.status === 401) {
    try {
      await handleRefresh();

      const tokens = await chrome.storage.local.get("accessToken");

      response = await sendRequest(tokens.accessToken);
    } catch (error) {
      await clearTokens();
      throw new Error("Session expired. Please login again.");
    }
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

async function handleGetSession() {
  const { accessToken, refreshToken } = await chrome.storage.local.get([
    "accessToken",
    "refreshToken",
  ]);

  if (!accessToken || !refreshToken) {
    return { user: null };
  }

  const data = await authenticatedRequest("/auth/me");

  return {
    user: data.user,
  };
}

const AI_ENDPOINTS = {
  AI_HINT: "/ai/hint",
  AI_DEBUG: "/ai/debug",
  AI_EXPLAIN: "/ai/explain",
  AI_COMPLEXITY: "/ai/complexity",
  AI_PATTERN: "/ai/pattern",
};

async function handleAIRequest(messageType, payload) {
  const endpoint = AI_ENDPOINTS[messageType];

  if (!endpoint) {
    throw new Error("Invalid AI feature requested.");
  }

  if (!payload || typeof payload !== "object") {
    throw new Error("Invalid problem data.");
  }

  return await authenticatedRequest(endpoint, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

async function handleLogout() {
  const { accessToken } = await chrome.storage.local.get("accessToken");

  if (!accessToken) {
    await clearTokens();
    return { message: "Logged out successfully" };
  }

  try {
    await authenticatedRequest("/auth/logout", {
      method: "POST",
    });
  } finally {
    await clearTokens();
  }

  return {
    message: "Logged out successfully",
  };
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  const handlers = {
    AUTH_SIGNUP: () => handleSignup(message.payload),
    AUTH_LOGIN: () => handleLogin(message.payload),
    AUTH_REFRESH: () => handleRefresh(),
    AUTH_GET_SESSION: () => handleGetSession(),
    AUTH_LOGOUT: () => handleLogout(),

    AI_HINT: () => handleAIRequest("AI_HINT", message.payload),
    AI_DEBUG: () => handleAIRequest("AI_DEBUG", message.payload),
    AI_EXPLAIN: () => handleAIRequest("AI_EXPLAIN", message.payload),
    AI_COMPLEXITY: () => handleAIRequest("AI_COMPLEXITY", message.payload),
    AI_PATTERN: () => handleAIRequest("AI_PATTERN", message.payload),
  };

  const handler = handlers[message.type];

  if (!handler) return;

  handler()
    .then((data) => {
      sendResponse({
        success: true,
        data,
      });
    })
    .catch((error) => {
      console.error("SolveStack authentication error:", error);

      sendResponse({
        success: false,
        message: error.message,
      });
    });

  return true;
});
