export function readJsonObject(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

export function readRequiredText(
  body: Record<string, unknown>,
  field: string,
  maxLength = 2000,
): string | null {
  const value = body[field];
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed.length <= maxLength ? trimmed : null;
}

export function readOptionalText(
  body: Record<string, unknown>,
  field: string,
  maxLength = 2000,
): string | null | undefined {
  if (!(field in body)) return undefined;
  const value = body[field];
  if (value === null || value === "") return null;
  if (typeof value !== "string" || value.trim().length > maxLength) return undefined;
  return value.trim();
}

export function canManageBusinessData(role: string) {
  return role === "owner" || role === "administrator" || role === "marketing_manager";
}
