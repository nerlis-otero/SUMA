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

/** Texto que debe contener la presentación PET del catálogo para cada clase. */
const PET_PRESENTATION: Partial<Record<WasteLabel, string[]>> = {
  pet_clear: ["cristal suelto", "cristal"],
  pet_green: ["verde"],
  pet_amber: ["ambar"],
  pet_tray: ["lamina", "bandeja"],
  pet_oil: ["aceite", "aseo"],
};

const PLASTIC: ReadonlySet<WasteLabel> = new Set(["hdpe", "pvc", "ldpe", "pp", "ps"]);

function normalize(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

function findPet(materials: MaterialType[], needles: string[]): MaterialType | undefined {
  const pet = materials.filter((m) => normalize(m.category) === "pet");
  for (const needle of needles) {
    const match = pet.find((m) => normalize(m.presentation).includes(needle));
    if (match) return match;
  }
  return undefined;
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

  const needles = PET_PRESENTATION[best.label];
  if (needles) {
    const match = findPet(materials, needles);
    return match
      ? {
          materialId: String(match.id),
          message: `Parece ${what}, ${percent(best.probability)}. Seleccionamos ${match.category} · ${match.presentation}; cámbialo si no coincide.`,
          probability: best.probability,
          detected: what,
        }
      : {
          materialId: null,
          message: `Parece ${what}, ${percent(best.probability)}, pero no hay un material equivalente en el catálogo.`,
          probability: best.probability,
          detected: what,
        };
  }

  if (PLASTIC.has(best.label)) {
    return {
      materialId: null,
      message: `Parece ${what}, ${percent(best.probability)}. Ese plástico no está en el catálogo; revisa el material a mano.`,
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
