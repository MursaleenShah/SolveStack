import { useState, useEffect, useRef } from "react";
import { authAPI } from "./services/auth.service.js";
import { aiAPI } from "./services/ai.service.js";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function App() {
  const [view, setView] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [authLoading, setAuthLoading] = useState(false);
  const [user, setUser] = useState(null);

  const [aiResponse, setAiResponse] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [activeFeature, setActiveFeature] = useState("");

  const problemRequestInProgress = useRef(false);
  const aiRequestInProgress = useRef(false);

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const data = await authAPI.getSession();

        if (data.user) {
          setUser(data.user);
          setView("dashboard");
        }
      } catch (error) {
        console.error("Session restoration failed:", error);
      }
    };

    restoreSession();
  }, []);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();

    try {
      setAuthLoading(true);
      setMessage("");
      setMessageType("");

      if (view === "signup") {
        const data = await authAPI.signup({
          name,
          email,
          password,
        });

        setMessage(data.message || "Account created successfully");
        setMessageType("success");

        setView("login");
        setName("");
        setPassword("");
      } else {
        const data = await authAPI.login({
          email,
          password,
        });

        setUser(data.user);
        setView("dashboard");

        setName("");
        setEmail("");
        setPassword("");
      }
    } catch (error) {
      setMessage(error.message);
      setMessageType("error");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setUser(null);
      setProblem(null);
      setView("login");
      setMessage("You have been logged out.");
      setMessageType("success");
    }
  };

  const getProblem = async () => {
    if (problemRequestInProgress.current) return;
    problemRequestInProgress.current = true;
    try {
      setLoading(true);
      setError("");
      setProblem(null);

      const [tab] = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });

      if (!tab?.id || !tab.url?.startsWith("https://leetcode.com/problems/")) {
        throw new Error("Please open a LeetCode problem first.");
      }

      const response = await chrome.tabs.sendMessage(tab.id, {
        type: "GET_PROBLEM",
      });

      if (!response?.success) {
        throw new Error(response?.error || "Could not extract problem.");
      }

      setProblem(response.data);
      setAiResponse("");
      setAiError("");
      setActiveFeature("");
    } catch (error) {
      console.error("Extraction error:", error);
      setError(error.message);
    } finally {
      problemRequestInProgress.current = false;
      setLoading(false);
    }
  };

  const switchView = (nextView) => {
    setView(nextView);
    setMessage("");
    setName("");
    setEmail("");
    setPassword("");
    setMessageType("");
  };

  const handleAIRequest = async (feature) => {
    if (aiRequestInProgress.current) return;
    aiRequestInProgress.current = true;
    try {
      if (!problem) {
        throw new Error("Please extract a LeetCode problem first.");
      }

      if (!problem.description?.trim()) {
        throw new Error("Problem description is missing.");
      }

      const codeRequiredFeatures = ["debug", "explain", "complexity"];

      if (codeRequiredFeatures.includes(feature) && !problem.code?.trim()) {
        throw new Error("Please write your code in the LeetCode editor first.");
      }

      setAiLoading(true);
      setAiError("");
      setAiResponse("");
      setActiveFeature(feature);

      const problemData = {
        title: problem.title || "",
        description: problem.description,
        examples: problem.examples || "",
        constraints: problem.constraints || "",
        code: problem.code || "",
        language: problem.language || "Unknown",
      };

      const response = await aiAPI[feature](problemData);

      setAiResponse(response.data);
    } catch (error) {
      console.error(`${feature} request failed:`, error);
      setAiError(error.message);
    } finally {
      aiRequestInProgress.current = false;
      setAiLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>SolveStack</h1>
        <p>Your AI-powered coding assistant</p>
      </header>

      <main>
        {view === "login" && (
          <section className="auth-container">
            <h2>Welcome Back</h2>
            <p>Login to continue using SolveStack.</p>

            <form onSubmit={handleAuthSubmit}>
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button type="submit" disabled={authLoading}>
                {authLoading ? (
                  <>
                    <span className="spinner" aria-hidden="true" />
                    {view === "signup"
                      ? "Creating account..."
                      : "Logging in..."}
                  </>
                ) : view === "signup" ? (
                  "Create Account"
                ) : (
                  "Login"
                )}
              </button>
            </form>

            {message && (
              <p className={`status-message ${messageType}`} role="alert">
                {message}
              </p>
            )}

            <p>
              Don't have an account?{" "}
              <button type="button" onClick={() => switchView("signup")}>
                Sign up
              </button>
            </p>
          </section>
        )}

        {view === "signup" && (
          <section className="auth-container">
            <h2>Create Account</h2>
            <p>Join SolveStack and improve your coding skills.</p>

            <form onSubmit={handleAuthSubmit}>
              <input
                type="text"
                placeholder="Full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <input
                type="password"
                placeholder="Password (minimum 8 characters)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                required
              />

              <button type="submit" disabled={authLoading}>
                {authLoading ? (
                  <>
                    <span className="spinner" aria-hidden="true" />
                    {view === "signup"
                      ? "Creating account..."
                      : "Logging in..."}
                  </>
                ) : view === "signup" ? (
                  "Create Account"
                ) : (
                  "Login"
                )}
              </button>
            </form>

            {message && (
              <p className={`status-message ${messageType}`} role="alert">
                {message}
              </p>
            )}

            <p>
              Already have an account?{" "}
              <button type="button" onClick={() => switchView("login")}>
                Login
              </button>
            </p>
          </section>
        )}

        {view === "dashboard" && (
          <section>
            <div className="dashboard-header">
              <div>
                <h2>Welcome, {user?.name || "User"}!</h2>
                <p className="dashboard-subtitle">
                  Ready to improve your problem-solving skills?
                </p>
              </div>
            </div>

            <button onClick={getProblem} disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner" aria-hidden="true" />
                  Extracting...
                </>
              ) : (
                "Get Problem"
              )}
            </button>

            {error && (
              <p className="status-message error" role="alert">
                {error}
              </p>
            )}

            {problem && (
              <div className="problem">
                <h3>{problem.title || "Title not found"}</h3>

                <h4>Description</h4>
                <p>{problem.description || "Not found"}</p>

                <h4>Examples</h4>
                <p>{problem.examples || "Not found"}</p>

                <h4>Constraints</h4>
                <p>{problem.constraints || "Not found"}</p>

                <h4>Language</h4>
                <p>{problem.language || "Unknown"}</p>

                <h4>Your Code</h4>
                <pre>{problem.code || "No code found"}</pre>

                <hr />

                <h3>AI Assistant</h3>
                <p>Choose an AI feature to analyze your problem.</p>

                <div className="ai-buttons">
                  <button
                    onClick={() => handleAIRequest("hint")}
                    disabled={aiLoading}
                  >
                    Get Hint
                  </button>

                  <button
                    onClick={() => handleAIRequest("debug")}
                    disabled={aiLoading}
                  >
                    Debug Code
                  </button>

                  <button
                    onClick={() => handleAIRequest("explain")}
                    disabled={aiLoading}
                  >
                    Explain Code
                  </button>

                  <button
                    onClick={() => handleAIRequest("complexity")}
                    disabled={aiLoading}
                  >
                    Analyze Complexity
                  </button>

                  <button
                    onClick={() => handleAIRequest("pattern")}
                    disabled={aiLoading}
                  >
                    Identify Pattern
                  </button>
                </div>

                {aiLoading && (
                  <div
                    className="loading-status"
                    role="status"
                    aria-live="polite"
                  >
                    <span className="spinner" aria-hidden="true" />
                    <div>
                      <strong>Generating your response...</strong>
                      <p>
                        Analyzing your problem for the {activeFeature} feature.
                        Please wait.
                      </p>
                    </div>
                  </div>
                )}

                {aiError && (
                  <p className="status-message error" role="alert">
                    {aiError}
                  </p>
                )}

                {aiResponse && (
                  <div className="ai-response">
                    <h3>
                      {activeFeature.charAt(0).toUpperCase() +
                        activeFeature.slice(1)}{" "}
                      Response
                    </h3>

                    <div className="ai-response-content">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {aiResponse}
                      </ReactMarkdown>
                    </div>
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="logout-button"
            >
              Logout
            </button>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
