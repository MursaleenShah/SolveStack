console.log("SolveStack content script loaded");

function extractEditorCode() {
  const editor = document.querySelector(".monaco-editor");

  if (!editor) return "";

  const codeElement = editor.querySelector(".view-lines");

  return codeElement?.innerText || "";
}

function extractLanguage() {
  const button = document.querySelector(
    '[data-e2e-locator="lang-selector-button"]',
  );

  return button?.innerText?.trim() || "Unknown";
}

function extractTitle() {
  const currentProblemPath = window.location.pathname;

  const titleElement = [
    ...document.querySelectorAll('a[href^="/problems/"]'),
  ].find((element) => {
    return (
      element.getAttribute("href") === currentProblemPath &&
      element.innerText.trim() !== ""
    );
  });

  const rawTitle = titleElement?.innerText?.trim() || "";

  return rawTitle.replace(/^\d+\.\s*/, "");
}

function extractProblemDetails() {
  const container = document.querySelector(
    '[data-track-load="description_content"]',
  );

  if (!container) {
    return {
      description: "",
      examples: "",
      constraints: "",
    };
  }

  const descriptionParts = [];
  const exampleParts = [];
  const constraintParts = [];

  let currentSection = "description";

  for (const element of container.children) {
    const text = element.innerText?.trim() || "";

    if (!text) continue;

    const strong = element.querySelector("strong");
    const heading = strong?.innerText?.trim() || "";

    if (/^Example\s+\d+:/i.test(heading)) {
      currentSection = "examples";
    }

    if (/^Constraints:/i.test(heading)) {
      currentSection = "constraints";
    }

    if (currentSection === "description") {
      descriptionParts.push(text);
    } else if (currentSection === "examples") {
      exampleParts.push(text);
    } else if (currentSection === "constraints") {
      constraintParts.push(text);
    }
  }

  return {
    description: descriptionParts.join("\n\n"),
    examples: exampleParts.join("\n\n"),
    constraints: constraintParts.join("\n\n"),
  };
}

function extractProblem() {
  const details = extractProblemDetails();

  return {
    title: extractTitle(),
    ...details,
    code: extractEditorCode(),
    language: extractLanguage(),
  };
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === "GET_PROBLEM") {
    try {
      const problem = extractProblem();

      sendResponse({
        success: true,
        data: problem,
      });
    } catch (error) {
      sendResponse({
        success: false,
        error: error.message,
      });
    }
  }

  return true;
});
