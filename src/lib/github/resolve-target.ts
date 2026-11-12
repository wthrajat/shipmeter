import "server-only";

import { DAY_MS, cached } from "@/lib/memory-cache";
import { type Target, targetLabel } from "@/lib/target";
import { GithubError } from "./api/errors";
import { githubGraphql } from "./api/graphql";
import { tokenFingerprint } from "./api/token";

export type ResolvedTarget = {
  target: Target;
  /** Canonical name with GitHub's casing, e.g. `vercel/next.js`. */
  label: string;
  kindLabel: "Organization" | "Person" | "Repository";
  avatarUrl: string;
  url: string;
};

type OwnerResponse = {
  repositoryOwner: {
    __typename: "Organization" | "User";
    login: string;
    avatarUrl: string;
    url: string;
  } | null;
};

type RepoResponse = {
  repository: { name: string; url: string; owner: { login: string; avatarUrl: string } } | null;
};

const OWNER_QUERY = `query($login: String!) {
  repositoryOwner(login: $login) { __typename login avatarUrl url }
}`;

const REPO_QUERY = `query($owner: String!, $name: String!) {
  repository(owner: $owner, name: $name) { name url owner { login avatarUrl } }
}`;

async function resolveOwner(owner: string): Promise<ResolvedTarget | null> {
  const data = await githubGraphql<OwnerResponse>(OWNER_QUERY, { login: owner });
  const found = data.repositoryOwner;
  if (!found) return null;

  return {
    target: { kind: found.__typename === "User" ? "person" : "owner", owner: found.login },
    label: found.login,
    kindLabel: found.__typename === "User" ? "Person" : "Organization",
    avatarUrl: found.avatarUrl,
    url: found.url,
  };
}

async function resolveRepo(owner: string, repo: string): Promise<ResolvedTarget | null> {
  const data = await githubGraphql<RepoResponse>(REPO_QUERY, { owner, name: repo });
  const found = data.repository;
  if (!found) return null;

  return {
    target: { kind: "repo", owner: found.owner.login, repo: found.name },
    label: `${found.owner.login}/${found.name}`,
    kindLabel: "Repository",
    avatarUrl: found.owner.avatarUrl,
    url: found.url,
  };
}

/** Returns null when no such account or repository is visible to the token. */
export async function resolveTarget(target: Target): Promise<ResolvedTarget | null> {
  try {
    const key = `target:${tokenFingerprint()}:${targetLabel(target).toLowerCase()}`;
    return await cached(key, DAY_MS, () =>
      target.kind === "repo" ? resolveRepo(target.owner, target.repo) : resolveOwner(target.owner),
    );
  } catch (error) {
    if (error instanceof GithubError && error.code === "not-found") return null;
    throw error;
  }
}
