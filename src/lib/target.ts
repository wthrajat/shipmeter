/**
 * `owner` is what a URL says before we ask GitHub. Resolving it tells us
 * whether it is an organization (`owner`) or a person (`person`).
 */
export type Target =
  | { kind: "owner"; owner: string }
  | { kind: "person"; owner: string }
  | { kind: "repo"; owner: string; repo: string };

const OWNER_PATTERN = /^[a-z\d](?:[a-z\d-]{0,38})$/i;
const REPO_PATTERN = /^[\w.-]{1,100}$/;

function stripGithubPrefix(input: string): string {
  return input
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/^(www\.)?github\.com\/?/i, "")
    .replace(/^\/+|\/+$/g, "")
    .replace(/\.git$/i, "");
}

/** Accepts `vercel`, `vercel/next.js`, or any github.com org/repo URL. */
export function parseTarget(input: string): Target | null {
  const path = stripGithubPrefix(input);
  const [owner, repo] = path.split("/");

  if (!owner || !OWNER_PATTERN.test(owner)) return null;
  if (!repo) return { kind: "owner", owner };
  if (!REPO_PATTERN.test(repo)) return null;

  return { kind: "repo", owner, repo };
}

export function targetFromParams(owner: string, repo?: string): Target | null {
  const path = repo ? `${owner}/${repo}` : owner;
  return parseTarget(decodeURIComponent(path));
}

export function targetPath(target: Target): string {
  if (target.kind !== "repo") return `/${target.owner}`;
  return `/${target.owner}/${target.repo}`;
}

export function targetLabel(target: Target): string {
  if (target.kind !== "repo") return target.owner;
  return `${target.owner}/${target.repo}`;
}

/** A person's PRs are the ones they wrote anywhere; an org's are the ones in its repos. */
export function targetSearchQualifier(target: Target): string {
  if (target.kind === "person") return `author:${target.owner}`;
  if (target.kind === "owner") return `user:${target.owner}`;
  return `repo:${target.owner}/${target.repo}`;
}
