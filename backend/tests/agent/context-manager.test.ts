import { describe, it, expect, vi, beforeAll } from "vitest";

// Mock OpenAI before importing context-manager (it creates client at module level)
vi.mock("openai", () => {
  return { default: class { constructor() {} } };
});

import { countTokens, shouldSummarize, buildMessages } from "../../src/agent/context-manager.js";

describe("countTokens", () => {
  it("returns a positive number for non-empty text", () => {
    const count = countTokens("Hello, world!");
    expect(count).toBeGreaterThan(0);
  });

  it("returns 0 for empty string", () => {
    const count = countTokens("");
    expect(count).toBe(0);
  });

  it("returns more tokens for longer text", () => {
    const short = countTokens("Hi");
    const long = countTokens("This is a much longer piece of text that should produce more tokens");
    expect(long).toBeGreaterThan(short);
  });
});

describe("shouldSummarize", () => {
  it("returns false when history is small relative to available space", () => {
    // 1000 doc tokens, 100 history tokens, 400k max => plenty of room
    expect(shouldSummarize(1000, 100)).toBe(false);
  });

  it("returns true when history exceeds threshold of available space", () => {
    // maxTokens = 1000, reserve = 200, available = 800 - 100 doc = 700
    // history = 600 => 600/700 = 0.857 > 0.7
    expect(shouldSummarize(100, 600, 1000)).toBe(true);
  });

  it("returns true when document alone fills the context", () => {
    // available for history <= 0
    expect(shouldSummarize(900, 10, 1000)).toBe(true);
  });

  it("returns false when history is just under threshold", () => {
    // maxTokens=1000, reserve=200, available=800-100=700
    // history=400 => 400/700=0.571 < 0.7
    expect(shouldSummarize(100, 400, 1000)).toBe(false);
  });
});

describe("buildMessages", () => {
  it("builds correct structure without summary", () => {
    const msgs = buildMessages(
      "System prompt",
      "Document text",
      null,
      [{ role: "user", content: "Q1" }, { role: "assistant", content: "A1" }],
      "Q2",
    );

    expect(msgs).toHaveLength(4); // system + 2 history + user
    expect(msgs[0].role).toBe("system");
    expect(msgs[0].content).toContain("System prompt");
    expect(msgs[0].content).toContain("<document>");
    expect(msgs[0].content).not.toContain("<chat_summary>");
    expect(msgs[1]).toEqual({ role: "user", content: "Q1" });
    expect(msgs[2]).toEqual({ role: "assistant", content: "A1" });
    expect(msgs[3]).toEqual({ role: "user", content: "Q2" });
  });

  it("builds correct structure with summary", () => {
    const msgs = buildMessages(
      "System prompt",
      "Document text",
      "Summary of old chat",
      [],
      "Q1",
    );

    expect(msgs).toHaveLength(2); // system + user
    expect(msgs[0].content).toContain("<chat_summary>");
    expect(msgs[0].content).toContain("Summary of old chat");
  });

  it("includes document text in system message", () => {
    const msgs = buildMessages("SP", "My document content", null, [], "Hi");
    expect(msgs[0].content).toContain("My document content");
  });
});
