/** Subida de evidencia al bucket publico `evidence`. Solo para codigo de servidor. */

import { createClient } from "@/lib/supabase/server";

export const MAX_EVIDENCE_BYTES = 4 * 1024 * 1024;

/** Los mismos tipos que acepta el bucket (0014). Sin SVG: puede llevar scripts. */
const EVIDENCE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
  "image/gif",
]);

const BUCKET = "evidence";

function extensionOf(file: File): string {
  const fromName = file.name.split(".").pop()?.toLowerCase();
  if (fromName && /^[a-z0-9]{1,5}$/.test(fromName) && file.name.includes(".")) {
    return fromName;
  }
  return file.type.split("/")[1]?.replace(/[^a-z0-9]/gi, "") || "jpg";
}

/** Sube una imagen a `evidence/<uuid>/<uuid>.<ext>` y devuelve su URL publica. */
export async function uploadEvidence(
  file: File,
  _userId?: string,
): Promise<string> {
  void _userId;
  if (!EVIDENCE_TYPES.has(file.type)) {
    throw new Error("La foto debe ser JPG, PNG, WebP, HEIC o GIF");
  }
  if (file.size > MAX_EVIDENCE_BYTES) {
    throw new Error("La imagen debe pesar menos de 4 MB");
  }

  const supabase = await createClient();
  // Ruta opaca: la URL publica no debe revelar el id del usuario.
  const path = `${crypto.randomUUID()}/${crypto.randomUUID()}.${extensionOf(file)}`;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { contentType: file.type });
  if (error) {
    throw new Error(`No se pudo subir la imagen: ${error.message}`);
  }

  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}
