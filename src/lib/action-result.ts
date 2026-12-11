import { z } from "zod";

export type ActionResult = { ok: boolean; error?: string; message?: string };
export const initialActionResult: ActionResult = { ok: false };

export function toActionError(e: unknown): ActionResult {
  return { ok: false, error: e instanceof Error ? e.message : "No se pudo completar la operación" };
}

export function parseForm<T>(schema: z.ZodType<T>, form: FormData): T {
  const fields: Record<string, FormDataEntryValue> = Object.create(null);
  for (const [key, value] of form) {
    const field = typeof value === "string" ? value.trim() : value;
    if (field !== "" && !(field instanceof File && field.size === 0)) fields[key] = field;
  }
  const parsed = schema.safeParse(fields, { error: z.locales.es().localeError });
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    throw new Error(`${issue.path.join(".")}: ${issue.message}`);
  }
  return parsed.data;
}
