export type GithubErrorCode =
  "missing-token" | "unauthorized" | "rate-limited" | "timeout" | "not-found" | "upstream";

export class GithubError extends Error {
  readonly code: GithubErrorCode;
  /** ISO timestamp for when a rate limit lifts, when GitHub tells us. */
  readonly resetAt?: string;

  constructor(code: GithubErrorCode, message: string, resetAt?: string) {
    super(message);
    this.name = "GithubError";
    this.code = code;
    this.resetAt = resetAt;
  }
}

export type SerializedGithubError = {
  code: GithubErrorCode;
  message: string;
  resetAt?: string;
};

export function serializeGithubError(error: unknown): SerializedGithubError {
  if (error instanceof GithubError) {
    return { code: error.code, message: error.message, resetAt: error.resetAt };
  }
  console.error(error);
  return { code: "upstream", message: "Something went wrong while talking to GitHub." };
}
