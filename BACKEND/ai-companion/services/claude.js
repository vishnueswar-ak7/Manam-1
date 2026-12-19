import Anthropic from "@anthropic-ai/sdk";
import { SYSTEM_PROMPT } from "../prompts/companion.js";

export class MissingApiKeyError extends Error {
  constructor() {
    super("The AI is not set up yet. Add ANTHROPIC_API_KEY to .env");
    this.name = "MissingApiKeyError";
  }
}

export async function generateReply(messages) {
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (!apiKey) {
    throw new MissingApiKeyError();
  }

  const client = new Anthropic({ apiKey });
  const model = process.env.CLAUDE_MODEL?.trim() || "claude-haiku-5-5";

  const response = await client.messages.create({
    model,
    max_tokens: 400,
    system: SYSTEM_PROMPT,
    messages,
  });

  const textBlock = response.content.find((block) => block.type === "text");
  if (!textBlock?.text?.trim()) {
    throw new Error("Empty response from Claude API");
  }

  return textBlock.text.trim();
}
