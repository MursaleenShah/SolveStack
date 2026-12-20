
const requiredEnvVariables = [
  "GEMINI_API_KEY",
  "ACCESS_TOKEN_SECRET",
  "REFRESH_TOKEN_SECRET",
  "MONGODB_URI",
];

export const validateEnv = () => {
  const missingVariables = requiredEnvVariables.filter(
    (variable) => !process.env[variable]
  );

  if (missingVariables.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missingVariables.join(", ")}`
    );
  }

  
  if (process.env.ACCESS_TOKEN_SECRET.length < 32) {
    throw new Error("ACCESS_TOKEN_SECRET must be at least 32 characters.");
  }

  if (process.env.REFRESH_TOKEN_SECRET.length < 32) {
    throw new Error("REFRESH_TOKEN_SECRET must be at least 32 characters.");
  }

  if (
    process.env.ACCESS_TOKEN_SECRET ===
    process.env.REFRESH_TOKEN_SECRET
  ) {
    throw new Error(
      "Access and refresh token secrets must be different."
    );
  }

  console.log("Environment variables validated successfully.");
};
