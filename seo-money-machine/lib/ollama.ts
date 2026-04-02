/**
 * Ollama Cloud Client
 * Primary AI provider for Hebrew content generation
 * Models configured for specific tasks
 */

export interface OllamaResponse {
  content: string;
  model: string;
  done: boolean;
}

export interface OllamaGenerateOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  task?: 'article' | 'code' | 'seo' | 'image-prompt';
}

// Ollama Cloud API Configuration
const OLLAMA_CLOUD_URL = 'https://ollama.com/api';
const OLLAMA_LOCAL_URL = process.env.OLLAMA_URL || "http://localhost:11434";
const USE_CLOUD = process.env.OLLAMA_USE_CLOUD === 'true';
const OLLAMA_BASE_URL = USE_CLOUD ? OLLAMA_CLOUD_URL : OLLAMA_LOCAL_URL;
const OLLAMA_API_KEY = process.env.OLLAMA_API_KEY || "";

/**
 * RECOMMENDED MODELS FOR SPECIFIC TASKS
 * Based on Ollama Cloud available models
 */
export const MODELS = {
  /**
   * ARTICLE WRITING - Best for Hebrew content generation
   * kimi-k2.5: State-of-the-art, 1.1TB, excellent Hebrew understanding
   * deepseek-v3.2: Great reasoning and structure
   * qwen3-next:80b: Fast and reliable
   */
  ARTICLE: {
    PRIMARY: 'kimi-k2.5',
    FALLBACK: 'deepseek-v3.2',
    FAST: 'qwen3-next:80b',
  },

  /**
   * CODE GENERATION - Technical SEO, scripts, automation
   * qwen3-coder:480b: Specialized coding model
   * qwen3-coder-next: Latest version
   * devstral-2:123b: Code-focused, efficient
   */
  CODE: {
    PRIMARY: 'qwen3-coder:480b',
    FALLBACK: 'qwen3-coder-next',
    LIGHT: 'devstral-2:123b',
  },

  /**
   * SEO OPTIMIZATION - Metadata, keywords, analysis
   * mistral-large-3:675b: Excellent for structured tasks
   * cogito-2.1:671b: Reasoning-focused, great for analysis
   * gemma3:27b: Balanced performance
   */
  SEO: {
    PRIMARY: 'mistral-large-3:675b',
    FALLBACK: 'cogito-2.1:671b',
    FAST: 'gemma3:27b',
  },

  /**
   * IMAGE PROMPTS - For generating image generation prompts
   * ministral-3:14b: Creative and descriptive
   * gemma3:12b: Fast creative output
   */
  IMAGE_PROMPT: {
    PRIMARY: 'ministral-3:14b',
    FAST: 'gemma3:12b',
  },
} as const;

/**
 * Select best model based on task type
 */
function selectModel(task?: string, preferredModel?: string): string {
  if (preferredModel) return preferredModel;

  switch (task) {
    case 'article':
      return MODELS.ARTICLE.PRIMARY;
    case 'code':
      return MODELS.CODE.PRIMARY;
    case 'seo':
      return MODELS.SEO.PRIMARY;
    case 'image-prompt':
      return MODELS.IMAGE_PROMPT.PRIMARY;
    default:
      return MODELS.ARTICLE.PRIMARY;
  }
}

/**
 * Generate content using Ollama Cloud API
 * @param prompt - The prompt to send to the model
 * @param options - Generation options including task type
 * @returns Promise with generated content
 */
export async function generate(
  prompt: string,
  options: OllamaGenerateOptions = {}
): Promise<OllamaResponse> {
  const model = selectModel(options.task, options.model);
  const temperature = options.temperature ?? 0.7;
  const maxTokens = options.maxTokens || 4000;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (USE_CLOUD && OLLAMA_API_KEY) {
    headers["Authorization"] = `Bearer ${OLLAMA_API_KEY}`;
  }

  try {
    const endpoint = USE_CLOUD
      ? `${OLLAMA_BASE_URL}/chat`
      : `${OLLAMA_BASE_URL}/api/generate`;

    const body = USE_CLOUD
      ? JSON.stringify({
          model,
          messages: [
            {
              role: "system",
              content: "אתה עוזר מקצועי לכתיבת תוכן SEO בעברית. כתוב בעברית ברורה, תקנית ומקצועית.",
            },
            { role: "user", content: prompt },
          ],
          temperature,
          max_tokens: maxTokens,
          stream: false,
        })
      : JSON.stringify({
          model,
          prompt,
          stream: false,
          options: { temperature, num_predict: maxTokens },
        });

    const response = await fetch(endpoint, {
      method: "POST",
      headers,
      body,
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "Unknown error");
      throw new Error(`Ollama API error (${response.status}): ${errorText}`);
    }

    const data = await response.json();

    // Handle Cloud API response format
    const content = USE_CLOUD
      ? data.message?.content || data.content || ""
      : data.response || "";

    return {
      content,
      model: data.model || model,
      done: data.done ?? true,
    };
  } catch (error) {
    if (error instanceof TypeError && error.message.includes("fetch")) {
      throw new Error(
        `Ollama connection failed. Check Ollama at ${OLLAMA_BASE_URL}`
      );
    }
    throw error;
  }
}

/**
 * Check if Ollama Cloud API is available
 * @returns Promise<boolean>
 */
export async function isAvailable(): Promise<boolean> {
  try {
    const headers: Record<string, string> = {};
    if (USE_CLOUD && OLLAMA_API_KEY) {
      headers["Authorization"] = `Bearer ${OLLAMA_API_KEY}`;
    }

    const response = await fetch(`${OLLAMA_BASE_URL}/tags`, {
      method: "GET",
      headers,
      signal: AbortSignal.timeout(10000),
    });
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Get recommended model for task
 */
export function getModelForTask(task: 'article' | 'code' | 'seo' | 'image-prompt'): string {
  return selectModel(task);
}

/**
 * List available models
 * @returns Promise with array of model names
 */
export async function listModels(): Promise<string[]> {
  try {
    const response = await fetch(`${OLLAMA_BASE_URL}/api/tags`);
    if (!response.ok) {
      throw new Error(`Failed to fetch models: ${response.status}`);
    }
    const data = await response.json();
    return (data.models || []).map((m: { name: string }) => m.name);
  } catch (error) {
    console.error("Failed to list Ollama models:", error);
    return [];
  }
}
