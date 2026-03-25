export type ShutterColor = "white" | "silver" | "anthracite";
export type DriveType = "manual" | "motorized";

/** Çmim për m² sipas ngjyrës (EUR) */
export const ROLLER_SHUTTER_RATE_EUR_M2: Record<ShutterColor, number> = {
  white: 30,
  silver: 31,
  anthracite: 32,
};

/** Shtesa fikse për motor (EUR) */
export const MOTOR_SURCHARGE_EUR = 40;

/** Nëse sipërfaqja < kjo vlerë, llogaritet si minimum */
export const MIN_BILLABLE_AREA_M2 = 1;

export const DIMENSION_LIMITS_CM = {
  width: { min: 40, max: 600 },
  height: { min: 40, max: 400 },
} as const;

export type DimensionValidation = {
  ok: boolean;
  widthError?: string;
  heightError?: string;
};

export function validateDimensionsCm(
  widthCm: number,
  heightCm: number,
): DimensionValidation {
  const wLim = DIMENSION_LIMITS_CM.width;
  const hLim = DIMENSION_LIMITS_CM.height;
  const out: DimensionValidation = { ok: true };

  if (!Number.isFinite(widthCm) || widthCm <= 0) {
    out.ok = false;
    out.widthError = "Shkruani një gjerësi të vlefshme.";
  } else if (widthCm < wLim.min) {
    out.ok = false;
    out.widthError = `Minimumi është ${wLim.min} cm.`;
  } else if (widthCm > wLim.max) {
    out.ok = false;
    out.widthError = `Maksimumi është ${wLim.max} cm.`;
  }

  if (!Number.isFinite(heightCm) || heightCm <= 0) {
    out.ok = false;
    out.heightError = "Shkruani një lartësi të vlefshme.";
  } else if (heightCm < hLim.min) {
    out.ok = false;
    out.heightError = `Minimumi është ${hLim.min} cm.`;
  } else if (heightCm > hLim.max) {
    out.ok = false;
    out.heightError = `Maksimumi është ${hLim.max} cm.`;
  }

  return out;
}

export type RollerQuote = {
  rawAreaM2: number;
  billableAreaM2: number;
  ratePerM2: number;
  basePrice: number;
  motorSurcharge: number;
  total: number;
  usesMinimumArea: boolean;
};

/**
 * Llogarit sipërfaqen: (gjerësia_cm/100) × (lartësia_cm/100).
 * Nëse sipërfaqja < 1 m², bazohet në minimum 1 m² për çmimin bazë.
 */
export function calculateRollerQuoteFromCm(
  widthCm: number,
  heightCm: number,
  color: ShutterColor,
  drive: DriveType,
): RollerQuote {
  const raw =
    Math.round(((widthCm / 100) * (heightCm / 100)) * 1000) / 1000;
  const billable = Math.max(MIN_BILLABLE_AREA_M2, raw);
  const billableRounded = Math.round(billable * 1000) / 1000;
  const rate = ROLLER_SHUTTER_RATE_EUR_M2[color];
  const basePrice = Math.round(billableRounded * rate * 100) / 100;
  const motorSurcharge = drive === "motorized" ? MOTOR_SURCHARGE_EUR : 0;
  const total = Math.round((basePrice + motorSurcharge) * 100) / 100;

  return {
    rawAreaM2: raw,
    billableAreaM2: billableRounded,
    ratePerM2: rate,
    basePrice,
    motorSurcharge,
    total,
    usesMinimumArea: raw < MIN_BILLABLE_AREA_M2 - 1e-9,
  };
}
