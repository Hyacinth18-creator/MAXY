export type AiAction =
  | "assistant"
  | "business-analysis"
  | "icp-recommendations"
  | "content-generation";

export async function requestAi(
  action: AiAction,
  input?: Record<string, string>,
) {
  const response = await fetch("/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, input }),
  });
  const result: unknown = await response.json();

  if (!response.ok) {
    const message =
      typeof result === "object" &&
      result !== null &&
      "error" in result &&
      typeof result.error === "string"
        ? result.error
        : `AI request failed (${response.status}).`;
    throw new Error(message);
  }

  if (
    typeof result !== "object" ||
    result === null ||
    !("text" in result) ||
    typeof result.text !== "string"
  ) {
    throw new Error("The AI service returned an invalid response.");
  }

  return result.text;
}
