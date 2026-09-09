import { describe, it, expect, beforeEach } from "vitest";
import {
  getClaudeSessionId,
  rememberClaudeSessionId,
  forgetClaudeSessionId,
  clearSessionRegistry,
} from "../src/session-registry";

describe("session-registry", () => {
  beforeEach(() => {
    clearSessionRegistry();
  });

  it("returns undefined for an unknown pi session", () => {
    expect(getClaudeSessionId("pi-1")).toBeUndefined();
  });

  it("returns undefined when the pi session ID is missing", () => {
    expect(getClaudeSessionId(undefined)).toBeUndefined();
  });

  it("round-trips a remembered CLI session ID", () => {
    rememberClaudeSessionId("pi-1", "cli-1");
    expect(getClaudeSessionId("pi-1")).toBe("cli-1");
  });

  it("keeps pi sessions isolated from each other", () => {
    rememberClaudeSessionId("pi-1", "cli-1");
    rememberClaudeSessionId("pi-2", "cli-2");

    expect(getClaudeSessionId("pi-1")).toBe("cli-1");
    expect(getClaudeSessionId("pi-2")).toBe("cli-2");
  });

  it("overwrites the mapping when the CLI reports a new session", () => {
    rememberClaudeSessionId("pi-1", "cli-1");
    rememberClaudeSessionId("pi-1", "cli-2");

    expect(getClaudeSessionId("pi-1")).toBe("cli-2");
  });

  it("ignores writes with a missing pi or CLI session ID", () => {
    rememberClaudeSessionId(undefined, "cli-1");
    rememberClaudeSessionId("pi-1", undefined);

    expect(getClaudeSessionId("pi-1")).toBeUndefined();
  });

  it("forgets a mapping", () => {
    rememberClaudeSessionId("pi-1", "cli-1");
    forgetClaudeSessionId("pi-1");

    expect(getClaudeSessionId("pi-1")).toBeUndefined();
  });

  it("tolerates forgetting an unknown or missing pi session", () => {
    expect(() => forgetClaudeSessionId("nope")).not.toThrow();
    expect(() => forgetClaudeSessionId(undefined)).not.toThrow();
  });

  it("clears every mapping", () => {
    rememberClaudeSessionId("pi-1", "cli-1");
    rememberClaudeSessionId("pi-2", "cli-2");
    clearSessionRegistry();

    expect(getClaudeSessionId("pi-1")).toBeUndefined();
    expect(getClaudeSessionId("pi-2")).toBeUndefined();
  });
});
