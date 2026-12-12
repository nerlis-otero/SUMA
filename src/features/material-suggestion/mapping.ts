import type { MaterialType } from "@/features/offers/queries";

import type { WasteLabel, WasteScore } from "./classify";

/** Con esta probabilidad o menos no se sugiere nada. */
export const MIN_PROBABILITY = 0.4;

export type MaterialSuggestion = {
  /** id de material_types a preseleccionar, o null si no hay equivalente. */
  materialId: string | null;
  message: string;
  /** Confianza de la mejor clase (0..1) y su texto visible. */
  probability: number;
  detected: string;
};

const LABEL_TEXT: Record<WasteLabel, string> = {
  pet_clear: "botella PET transparente (código 1)",
  pet_green: "botella PET verde (código 1)",
  pet_amber: "botella PET ámbar (código 1)",
  pet_tray: "bandeja o empaque PET (código 1)",
  pet_oil: "envase PET de aceite o aseo (código 1)",
  hdpe: "envase de PEAD/HDPE (código 2)",
  pvc: "PVC (código 3)",
  ldpe: "bolsa o película de PEBD/LDPE (código 4)",
  pp: "tapa o envase de PP (código 5)",
  ps: "icopor o PS (código 6)",
  can: "una lata",
  glass: "vidrio",
  paper: "papel o cartón",
  organic: "residuo orgánico",
  other: "otro tipo de residuo",
};

/**
 * Material del catálogo para cada clase plástica del modelo: código de resina
 * (material_types.resin_code, migración 0015) y textos preferidos de la
 * presentación, en orden. Si ninguno coincide se usa la primera presentación
 * de esa resina.
 */
const CATALOG_TARGET: Partial<Record<WasteLabel, { resin: number; needles: string[] }>> = {
  pet_clear: { resin: 1, needles: ["cristal suelto", "cristal"] },
  pet_green: { resin: 1, needles: ["verde"] },
  pet_amber: { resin: 1, needles: ["ambar"] },
  pet_tray: { resin: 1, needles: ["lamina", "bandeja"] },
  pet_oil: { resin: 1, needles: ["aceite", "aseo"] },
  hdpe: { resin: 2, needles: ["soplado blanco", "soplado"] },
  pvc: { resin: 3, needles: ["tuberia"] },
  ldpe: { resin: 4, needles: ["plastico color", "retal limpio"] },
  pp: { resin: 5, needles: ["monomaterial"] },
  ps: { resin: 6, needles: ["envases", "icopor"] },
};

/** Categoría de cada código, por si la base aún no tiene resin_code (antes de 0015). */
const RESIN_CATEGORY: Record<number, string> = {
  1: "pet",
  2: "pead",
  3: "pvc",
  4: "pebd",
  5: "pp",
  6: "ps",
};

function normalize(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

function findMaterial(
  materials: MaterialType[],
  { resin, needles }: { resin: number; needles: string[] },
): MaterialType | undefined {
  const sameResin = materials.filter((m) =>
    m.resin_code != null ? m.resin_code === resin : normalize(m.category) === RESIN_CATEGORY[resin],
  );
  for (const needle of needles) {
    const match = sameResin.find((m) => normalize(m.presentation).includes(needle));
    if (match) return match;
  }
  return sameResin[0];
}

const percent = (p: number) => `${Math.round(p * 100)}%`;

export function suggestMaterial(scores: WasteScore[], materials: MaterialType[]): MaterialSuggestion {
  const [best, second] = scores;
  const what = LABEL_TEXT[best.label];

  if (best.probability <= MIN_PROBABILITY) {
    const alt = second ? ` o ${LABEL_TEXT[second.label]} (${percent(second.probability)})` : "";
    return {
      materialId: null,
      message: `No estoy seguro: puede ser ${what} (${percent(best.probability)})${alt}. Elige el material a mano.`,
      probability: best.probability,
      detected: what,
    };
  }

  const target = CATALOG_TARGET[best.label];
  if (target) {
    const match = findMaterial(materials, target);
    return match
      ? {
          materialId: String(match.id),
          message: `Parece ${what}, ${percent(best.probability)}. Seleccionamos ${match.category} · ${match.presentation}; cámbialo si no coincide.`,
          probability: best.probability,
          detected: what,
        }
      : {
          materialId: null,
          message: `Parece ${what}, ${percent(best.probability)}, pero ese plástico no está en el catálogo; revisa el material a mano.`,
          probability: best.probability,
          detected: what,
        };
  }

  return {
    materialId: null,
    message: `No parece plástico: parece ${what}, ${percent(best.probability)}.`,
    probability: best.probability,
    detected: what,
  };
}
