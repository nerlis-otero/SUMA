import { z } from "zod";

export const ROLE_VALUES = [
  "empresa",
  "organizacion",
  "reciclador",
  "avistador",
] as const;

export function hasValidInviteFormat(value: string): boolean {
  const cleaned = value.replace(/[\s-]+/g, "").toUpperCase();
  const body =
    cleaned.startsWith("RYG") && cleaned.length === 11
      ? cleaned.slice(3)
      : cleaned;
  return /^[A-Z0-9]{8}$/.test(body);
}

export const signInSchema = z.object({
  email: z.email("Ingresa un correo valido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
});

export const signUpSchema = z
  .object({
    email: z.email("Ingresa un correo valido"),
    password: z
      .string()
      .min(6, "La contraseña debe tener al menos 6 caracteres"),
    full_name: z.string().trim().min(1, "El nombre es obligatorio"),
    phone: z.string().trim().optional(),
    role: z.enum(ROLE_VALUES, { message: "Selecciona un rol" }),
    subrole: z.enum(["persona", "comercio", "individual", "miembro"]).optional(),
    company_name: z.string().trim().optional(),
    invite_code: z.string().trim().optional(),
  })
  .superRefine((v, ctx) => {
    const issue = (path: string, message: string) =>
      ctx.addIssue({ code: "custom", path: [path], message });

    if (v.role === "avistador") {
      if (v.subrole !== "persona" && v.subrole !== "comercio") {
        issue("subrole", "Indica si eres persona o comercio");
      }
    } else if (v.role === "reciclador") {
      if (v.subrole !== "individual" && v.subrole !== "miembro") {
        issue("subrole", "Indica si eres individual o miembro de una organizacion");
      }
    }

    if ((v.role === "empresa" || v.role === "organizacion") && !v.company_name) {
      issue(
        "company_name",
        v.role === "empresa"
          ? "El nombre de la empresa es obligatorio"
          : "El nombre de la organizacion es obligatorio",
      );
    }

    if (v.role === "reciclador" && v.subrole === "miembro") {
      if (!v.invite_code) {
        issue("invite_code", "El código de invitación es obligatorio");
      } else if (!hasValidInviteFormat(v.invite_code)) {
        issue("invite_code", "El código de invitación no es válido");
      }
    }
  });

export type SignInInput = z.infer<typeof signInSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
