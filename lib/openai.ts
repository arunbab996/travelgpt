import OpenAI from "openai";

// Singleton pattern — one client instance for the app
let client: OpenAI | null = null;

export function getOpenAIClient(): OpenAI {
  if (!client) {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error(
        "OPENAI_API_KEY is not set. Add it to your .env.local file."
      );
    }
    client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }
  return client;
}

// Helper: call GPT-4o and parse JSON response
export async function callGPT4o<T>(prompt: string): Promise<T> {
  const openai = getOpenAIClient();

  const completion = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "system",
        content:
          "You are Voyager, an AI travel operator. You always respond with valid JSON only — no markdown, no prose, no code blocks.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    temperature: 0.7,
    max_tokens: 16000,
    response_format: { type: "json_object" },
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) {
    throw new Error("No response from GPT-4o");
  }

  try {
    return JSON.parse(content) as T;
  } catch {
    throw new Error(`Failed to parse GPT-4o response as JSON: ${content}`);
  }
}
