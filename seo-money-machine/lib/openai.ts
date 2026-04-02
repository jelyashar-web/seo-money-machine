/**
 * OpenAI Fallback Client
 * Secondary AI provider when Ollama is unavailable
 */

export interface OpenAIResponse {
  content: string;
  model: string;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export interface OpenAIGenerateOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

const OPENAI_API_KEY = process.env.OPENAI_API_KEY || "";
const OPENAI_BASE_URL =
  process.env.OPENAI_BASE_URL || "https://api.openai.com/v1";

/**
 * Generate content using OpenAI API
 * @param prompt - The prompt to send to the model
 * @param options - Generation options
 * @returns Promise with generated content
 */
export async function generate(
  prompt: string,
  options: OpenAIGenerateOptions = {}
): Promise<OpenAIResponse> {
  if (!OPENAI_API_KEY) {
    throw new Error(
      "OpenAI API key not configured. Set OPENAI_API_KEY environment variable."
    );
  }

  const model = options.model || "gpt-4o-mini";
  const temperature = options.temperature ?? 0.7;
  const maxTokens = options.maxTokens || 2000;

  try {
    const response = await fetch(`${OPENAI_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "system",
            content:
              "You are a helpful assistant specialized in Hebrew content generation and SEO optimization.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature,
        max_tokens: maxTokens,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMessage =
        errorData.error?.message || `OpenAI API error (${response.status})`;
      throw new Error(errorMessage);
    }

    const data = await response.json();
    const message = data.choices?.[0]?.message;

    if (!message || !message.content) {
      throw new Error("Invalid response format from OpenAI API");
    }

    return {
      content: message.content,
      model: data.model || model,
      usage: data.usage,
    };
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Unknown error during OpenAI API call");
  }
}

/**
 * Check if OpenAI is configured and available
 * @returns Promise<boolean>
 */
export async function isAvailable(): Promise<boolean> {
  if (!OPENAI_API_KEY) {
    return false;
  }

  try {
    const response = await fetch(`${OPENAI_BASE_URL}/models`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      signal: AbortSignal.timeout(5000),
    });
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * List available models
 * @returns Promise with array of model names
 */
export async function listModels(): Promise<string[]> {
  if (!OPENAI_API_KEY) {
    return [];
  }

  try {
    const response = await fetch(`${OPENAI_BASE_URL}/models`, {
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch models: ${response.status}`);
    }

    const data = await response.json();
    return (data.data || [])
      .filter((m: { id: string }) => m.id.includes("gpt"))
      .map((m: { id: string }) => m.id);
  } catch (error) {
    console.error("Failed to list OpenAI models:", error);
    return [];
  }
}
