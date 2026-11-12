import "server-only";

import { createHash } from "node:crypto";

import { GithubError } from "./errors";

let fingerprintedToken: { token: string; fingerprint: string } | null = null;

export function readToken(): string {
  const token = process.env.GITHUB_TOKEN;
  if (token) return token;
  throw new GithubError(
    "missing-token",
    "Add GITHUB_TOKEN to .env.local so the app can call GitHub.",
  );
}

/**
 * A short hash of the token. Cache keys include it because what GitHub returns
 * depends on which private repositories the token can see.
 */
export function tokenFingerprint(): string {
  const token = readToken();
  if (fingerprintedToken?.token !== token) {
    const fingerprint = createHash("sha256").update(token).digest("hex").slice(0, 12);
    fingerprintedToken = { token, fingerprint };
  }
  return fingerprintedToken.fingerprint;
}
