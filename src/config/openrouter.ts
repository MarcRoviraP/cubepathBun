import { OpenRouter } from "@openrouter/sdk";

const apiKey = Bun.env.OPENROUTER_API_KEY;

if (!apiKey) {
  console.warn("⚠️ OPENROUTER_API_KEY is not defined in environment variables");
}

export const openrouter = new OpenRouter({
  apiKey: apiKey || "",
});
