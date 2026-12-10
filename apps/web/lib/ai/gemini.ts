import "server-only";

type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export class GeminiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "GeminiError";
  }
}

export async function generateGeminiText(prompt: string) {
  const apiKey = process.env.GOOGLE_GEMINI_API_KEY;
  if (!apiKey) {
    throw new GeminiError("Gemini is not configured on the server.", 503);
  }

  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [
            {
              text: "You are the AI assistant for a business growth platform. Use only the facts provided. Do not invent market data, claim to have visited websites, or claim to perform actions. Clearly label assumptions and give practical, verifiable recommendations.",
            },
          ],
        },
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.4, maxOutputTokens: 2048 },
      }),
      cache: "no-store",
    },
  );

  const responseBody = await response.text();
  let payload: unknown;
  try {
    payload = JSON.parse(responseBody);
  } catch {
    throw new GeminiError(
      `Gemini returned an unreadable response (HTTP ${response.status}).`,
      502,
    );
  }

  if (!response.ok) {
    const errorValue = isRecord(payload) ? payload.error : null;
    const message =
      isRecord(errorValue) && typeof errorValue.message === "string"
        ? errorValue.message
        : `Gemini request failed (HTTP ${response.status}).`;
    throw new GeminiError(message, response.status === 429 ? 429 : 502);
  }

  const candidates = isRecord(payload) ? payload.candidates : null;
  const firstCandidate = Array.isArray(candidates) ? candidates[0] : null;
  const content =
    isRecord(firstCandidate) && isRecord(firstCandidate.content)
      ? firstCandidate.content
      : null;
  const parts = content?.parts;
  const text = Array.isArray(parts)
    ? parts
        .filter(
          (part): part is JsonRecord =>
            isRecord(part) && typeof part.text === "string",
        )
          .map((part) => (typeof part.text === "string" ? part.text : ""))
        .join("")
        .trim()
    : "";

  if (!text) {
    throw new GeminiError("Gemini returned no generated text.", 502);
  }

  return text;
}
