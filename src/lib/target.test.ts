import { describe, expect, test } from "bun:test";

import { parseTarget, targetSearchQualifier } from "./target";

describe("parseTarget", () => {
  test("reads an organization name", () => {
    expect(parseTarget("vercel")).toEqual({ kind: "owner", owner: "vercel" });
  });

  test("reads owner/repo", () => {
    expect(parseTarget("vercel/next.js")).toEqual({
      kind: "repo",
      owner: "vercel",
      repo: "next.js",
    });
  });

  test("reads full GitHub URLs with extra slashes and .git", () => {
    expect(parseTarget(" https://www.github.com/oven-sh/bun.git/ ")).toEqual({
      kind: "repo",
      owner: "oven-sh",
      repo: "bun",
    });
    expect(parseTarget("github.com/rust-lang")).toEqual({ kind: "owner", owner: "rust-lang" });
  });

  test("rejects names GitHub doesn't allow", () => {
    expect(parseTarget("")).toBeNull();
    expect(parseTarget("-leading-dash")).toBeNull();
    expect(parseTarget("has space")).toBeNull();
    expect(parseTarget("owner/repo with space")).toBeNull();
  });
});

describe("targetSearchQualifier", () => {
  test("counts a person's authored PRs, an org's repos, or one repo", () => {
    expect(targetSearchQualifier({ kind: "person", owner: "octocat" })).toBe("author:octocat");
    expect(targetSearchQualifier({ kind: "owner", owner: "vercel" })).toBe("user:vercel");
    expect(targetSearchQualifier({ kind: "repo", owner: "vercel", repo: "next.js" })).toBe(
      "repo:vercel/next.js",
    );
  });
});
