# SolveStack 

**Your AI-Powered LeetCode Coding Assistant**

SolveStack is a Chrome Extension that brings AI-powered coding assistance directly into the LeetCode problem-solving experience. It extracts the current problem statement, examples, constraints, programming language, and editor code, then uses Google's Gemini API to provide contextual assistance.

The goal is to help developers understand problems, improve their code, identify mistakes, and strengthen their problem-solving skills without constantly switching between LeetCode and external AI tools.

---

##  Screenshots

### SolveStack in action

![SolveStack problem extraction](docs/problem-extraction.png)

*Extracting the LeetCode problem statement, examples, constraints, language, and editor code.*

![SolveStack AI features](docs/ai-features.png)

*The dashboard with all five AI-powered features.*

---

##  Features

###  AI-Powered Coding Assistance

SolveStack provides five AI-powered features:

| Feature | Description |
|---|---|
| Get Hint | Provides contextual hints to help approach a problem without immediately revealing the complete solution. |
| Debug Code | Analyzes submitted code and helps identify potential errors and bugs. |
| Explain Code | Explains the user's code and its logic in an understandable way. |
| Analyze Complexity | Analyzes the time and space complexity of the code. |
| Identify Pattern | Helps identify the underlying DSA pattern or algorithmic approach. |

###  Automatic Problem Extraction

Extracts relevant information directly from the active LeetCode problem page:

- Problem title
- Problem description
- Examples
- Constraints
- Selected programming language
- Code from the editor

###  Authentication and Session Management

- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Access and refresh tokens.
- Refresh-token rotation.
- Protected API routes.
- Logout and refresh-token revocation.

###  Performance and Reliability

- Redis-based AI response caching.
- Cache keys generated using SHA-256.
- Configurable cache expiration.
- Graceful operation when Redis is unavailable.
- API rate limiting.
- Centralized error handling.
- Security middleware using Helmet.
- Input validation and protected endpoints.

###  User Interface

- React-based Chrome Extension popup.
- Consistent login, signup, and dashboard interfaces.
- Markdown-rendered AI responses.
- Loading indicators and error feedback.
- Duplicate-request prevention.

---

##  Technology Stack

### Frontend

- React
- JavaScript
- Vite
- CSS
- Chrome Extension Manifest V3
- React Markdown
- Remark GFM

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- bcryptjs
- Google Gemini API

### Performance and Security

- Redis
- Helmet
- CORS
- express-rate-limit
- SHA-256 hashing

---

##  System Architecture

SolveStack follows a client-server architecture. The Chrome Extension handles the user interface and LeetCode page extraction, while the Express backend manages authentication, AI requests, caching, and database operations.

### Request flow

1. The user opens a LeetCode problem.
2. The content script extracts problem information and editor code.
3. The React popup communicates with the Chrome background service worker.
4. The background service worker sends authenticated requests to the backend.
5. Authentication middleware verifies the access token.
6. The AI controller checks Redis for a cached response.
7. If a cache entry exists, the cached response is returned.
8. Otherwise, the Gemini API generates a response, which is cached when Redis is available.
9. The response travels back to the extension and is displayed in the popup.

---

### Backend responsibilities

| Directory / File | Responsibility |
|---|---|
| config | Database and Redis configuration |
| controllers | Authentication and AI request handling |
| middlewares | Authentication, validation, rate limiting, and error handling |
| models | MongoDB data models |
| routes | REST API route definitions |
| scripts | Utility and maintenance scripts |
| services | Gemini API and supporting services |
| utils | Token and helper utilities |
| app.js | Express application configuration |
| server.js | Backend server startup |

### Extension responsibilities

| Directory / File | Responsibility |
|---|---|
| public | Static extension assets |
| src | React application and frontend services |
| dist | Production build output |
| index.html | Extension popup entry point |
| vite.config.js | Vite build configuration |

The Chrome extension also uses a content script and background service worker to communicate with LeetCode pages and the backend.

---

##  Installation and Setup

SolveStack currently runs locally. You need Node.js, MongoDB, a Gemini API key, and optionally Redis for caching.

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd SolveStack
```

### 2. Configure the backend

```bash
cd backend
npm install
```

Create your `.env` file using `.env.example` as a reference.

Configure your environment variables, including the required database connection, JWT secrets, and Gemini API key. Set `PORT`, `CHROME_EXTENSION_ORIGIN`, and `REDIS_URL` according to your local configuration.

Start the backend:

```bash
node server.js
```

The API should be available at:

```text
http://localhost:5000
```

Check the root endpoint:

```text
GET http://localhost:5000/
```

### 3. Build the Chrome Extension

Open another terminal:

```bash
cd extension
npm install
npm run build
```

This generates the production extension inside the `dist/` directory.

### 4. Load the extension into Chrome

1. Open Google Chrome.
2. Navigate to `chrome://extensions`.
3. Enable **Developer mode**.
4. Click **Load unpacked**.
5. Select the `extension/dist` folder.
6. Open a LeetCode problem.
7. Click the SolveStack extension icon.

You can now use SolveStack locally.

---

##  Backend API Overview

All API endpoints are served through the local Express backend.

Base URL:

```text
http://localhost:5000/api
```

### Authentication endpoints

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/auth/signup` | Register a new user | Public |
| POST | `/auth/login` | Authenticate a user | Public |
| POST | `/auth/refresh` | Refresh access token | Refresh token |
| POST | `/auth/logout` | Logout and revoke refresh token | Protected |
| GET | `/auth/me` | Retrieve authenticated user | Protected |

### AI endpoints

All AI endpoints require authentication.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/ai/hint` | Generate a problem hint |
| POST | `/ai/debug` | Debug submitted code |
| POST | `/ai/explain` | Explain submitted code |
| POST | `/ai/complexity` | Analyze time and space complexity |
| POST | `/ai/pattern` | Identify the DSA pattern |

The AI endpoints accept problem-related information such as the title, description, examples, constraints, code, and programming language, as applicable to each feature.

---

##  Authentication and Security

Authentication is implemented using JWT access tokens and refresh tokens.

Important implementation details:

- Passwords are hashed using bcryptjs.
- Protected endpoints use authentication middleware.
- Refresh-token rotation is implemented.
- Refresh tokens are revoked during logout.
- Token handling is integrated with the Chrome extension background service worker.
- Helmet adds HTTP security headers.
- CORS restricts requests to configured origins.
- Rate limiting helps protect authentication and AI endpoints.
- Centralized error handling provides consistent API error responses.

---

##  Redis Caching

SolveStack uses Redis to reduce unnecessary Gemini API calls and improve response times for repeated requests.

### How caching works

1. An AI request reaches the backend.
2. The controller generates a cache key using the task and request data.
3. The backend checks Redis for an existing response.
4. If the response exists, it is returned without another Gemini API call.
5. If no cached response exists, the Gemini API is called.
6. The generated response is stored in Redis with a one-hour TTL.
7. Subsequent identical requests can reuse the cached response.

Cache keys use SHA-256 hashing and a versioned `solvestack:ai:v1:` prefix.

Redis is optional. If Redis is unavailable, the application can continue processing AI requests without caching.

---

##  Technical Challenges and Learnings

Building SolveStack involved working through several practical full-stack development challenges.

### 1. Chrome Extension and LeetCode integration

Extracting problem statements and editor code required inspecting the LeetCode DOM and working with content scripts and background service workers.

One important challenge was dealing with changing DOM structures and selectors.

### 2. Authentication in a Chrome Extension

Implementing authentication required understanding how the popup, background service worker, and backend communicate.

Refresh-token rotation and protected API requests were implemented to maintain authenticated sessions.

### 3. AI API integration

The Gemini API was integrated through a backend service rather than exposing the API key in the extension.

This keeps provider credentials on the server and allows centralized error handling.

### 4. Redis caching

Caching required generating consistent request keys, managing expiration, handling cache misses, and ensuring Redis failures do not interrupt the application.

### 5. Backend security and reliability

The project incorporates authentication middleware, request validation, rate limiting, CORS configuration, Helmet, and centralized error handling.

---

##  Known Limitations

- LeetCode may change its DOM structure, which can affect problem extraction.
- The backend must be running locally for the extension to communicate with it.
- AI response availability depends on Gemini API availability and the configured API quota.
- Redis caching requires a working Redis connection; the application can operate without it.

---

##  Future Improvements

Potential improvements include:

- More robust LeetCode DOM extraction.
- Support for additional coding platforms.
- Improved AI response customization.
- Better code editor integration.
- AI conversation history.
- More advanced DSA learning features.

---

##  Project Goals

SolveStack was built as a hands-on full-stack project to explore and implement:

- React-based frontend development.
- Chrome Extension architecture using Manifest V3.
- REST API development with Node.js and Express.
- MongoDB database integration.
- JWT authentication and refresh-token rotation.
- Third-party AI API integration.
- Redis caching and performance optimization.
- Backend security and error handling.

---

 If you find SolveStack interesting, consider giving the repository a star!
