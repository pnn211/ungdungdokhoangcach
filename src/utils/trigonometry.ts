import { TriangleInput, TriangleResult, AngleDMS } from '../types/trigonometry';

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

export function degToDms(deg: number): AngleDMS {
  const normalized = Math.max(0, deg);
  const degrees = Math.floor(normalized);
  const minRemainder = (normalized - degrees) * 60;
  const minutes = Math.floor(minRemainder);
  const seconds = Math.round((minRemainder - minutes) * 60 * 10) / 10;
  return { degrees, minutes, seconds };
}

export function dmsToDeg(dms: AngleDMS): number {
  return dms.degrees + dms.minutes / 60 + dms.seconds / 3600;
}

export function formatDmsString(deg: number): string {
  const { degrees, minutes, seconds } = degToDms(deg);
  return `${degrees}° ${minutes}' ${seconds.toFixed(1)}"`;
}

export function formatMeters(meters: number, precision: number = 3): string {
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(precision)} km (${meters.toFixed(1)} m)`;
  }
  if (meters < 0.01) {
    return `${(meters * 100).toFixed(2)} cm`;
  }
  return `${meters.toFixed(precision)} m`;
}

export function calculateTriangle(input: TriangleInput): TriangleResult {
  const { baseline, angleA, angleB } = input;

  if (baseline <= 0) {
    return createInvalidResult(input, 'Chiều dài cạnh đáy chuẩn phải lớn hơn 0 mét.');
  }

  if (angleA <= 0 || angleA >= 180) {
    return createInvalidResult(input, `Góc A (${angleA.toFixed(2)}°) phải nằm trong khoảng (0°, 180°).`);
  }

  if (angleB <= 0 || angleB >= 180) {
    return createInvalidResult(input, `Góc B (${angleB.toFixed(2)}°) phải nằm trong khoảng (0°, 180°).`);
  }

  const angleC = 180 - (angleA + angleB);
  if (angleC <= 0.001) {
    return createInvalidResult(
      input,
      `Tổng góc A + B = ${(angleA + angleB).toFixed(2)}° ≥ 180°. Hai tia ngắm song song hoặc mở rộng ra xa, không thể hội tụ để tạo thành tam giác!`
    );
  }

  const radA = degToRad(angleA);
  const radB = degToRad(angleB);
  const radC = degToRad(angleC);

  const sinA = Math.sin(radA);
  const sinB = Math.sin(radB);
  const sinC = Math.sin(radC);

  // Law of Sines: c / sin(C) = b / sin(B) = a / sin(A) = 2R
  const k = baseline / sinC;
  const distanceAC = k * sinB; // b
  const distanceBC = k * sinA; // a

  // Perpendicular distance (altitude hc from C to line AB)
  // h = b * sin(A) = a * sin(B) = (c * sin(A) * sin(B)) / sin(C)
  const perpendicularHeight = distanceAC * sinA;

  // Cartesian coordinates: A at (0, 0), B at (baseline, 0)
  // Target C coordinate:
  // Cx = b * cos(A)
  // Cy = b * sin(A) = h
  const Cx = distanceAC * Math.cos(radA);
  const Cy = perpendicularHeight;

  const coordA = { x: 0, y: 0 };
  const coordB = { x: baseline, y: 0 };
  const coordC = { x: Cx, y: Cy };
  const coordH = { x: Cx, y: 0 }; // projection on AB line

  // Midpoints and medians
  const midX = baseline / 2;
  const coordM = { x: midX, y: 0 };
  const coordNa = { x: (baseline + Cx) / 2, y: Cy / 2 }; // Midpoint of BC
  const coordNb = { x: Cx / 2, y: Cy / 2 };              // Midpoint of AC
  const coordG = { x: (0 + baseline + Cx) / 3, y: Cy / 3 };

  const mc = Math.sqrt(Math.max(0, (2 * (distanceBC ** 2 + distanceAC ** 2) - baseline ** 2) / 4));
  const ma = Math.sqrt(Math.max(0, (2 * (distanceAC ** 2 + baseline ** 2) - distanceBC ** 2) / 4));
  const mb = Math.sqrt(Math.max(0, (2 * (distanceBC ** 2 + baseline ** 2) - distanceAC ** 2) / 4));
  const midpointDistance = mc;

  // Area and perimeter
  const area = 0.5 * baseline * perpendicularHeight;
  const perimeter = baseline + distanceAC + distanceBC;
  const circumradius = k / 2;

  // Sensitivity analysis: calculate effect of +0.1 degree error in angles
  const deltaDeg = 0.1;
  const radA_plus = degToRad(angleA + deltaDeg);
  const radC_minusA = degToRad(angleC - deltaDeg);
  let dA = 0;
  if (radC_minusA > 0) {
    const dist_plusA = (baseline / Math.sin(radC_minusA)) * Math.sin(radB);
    dA = Math.abs(dist_plusA - distanceAC);
  }

  const radB_plus = degToRad(angleB + deltaDeg);
  const radC_minusB = degToRad(angleC - deltaDeg);
  let dB = 0;
  if (radC_minusB > 0) {
    const dist_plusB = (baseline / Math.sin(radC_minusB)) * Math.sin(radA);
    dB = Math.abs(dist_plusB - distanceBC);
  }

  return {
    isValid: true,
    baseline,
    angleA,
    angleB,
    angleC,
    sinA,
    sinB,
    sinC,
    distanceAC,
    distanceBC,
    perpendicularHeight,
    midpointDistance,
    area,
    perimeter,
    circumradius,
    coordA,
    coordB,
    coordC,
    coordH,
    medians: {
      mc,
      ma,
      mb,
      coordM,
      coordNa,
      coordNb,
      coordG,
    },
    sensitivity: { dA, dB }
  };
}

function createInvalidResult(input: TriangleInput, errorMessage: string): TriangleResult {
  return {
    isValid: false,
    errorMessage,
    baseline: input.baseline,
    angleA: input.angleA,
    angleB: input.angleB,
    angleC: Math.max(0, 180 - (input.angleA + input.angleB)),
    sinA: 0,
    sinB: 0,
    sinC: 0,
    distanceAC: 0,
    distanceBC: 0,
    perpendicularHeight: 0,
    midpointDistance: 0,
    area: 0,
    perimeter: 0,
    circumradius: 0,
    coordA: { x: 0, y: 0 },
    coordB: { x: input.baseline, y: 0 },
    coordC: { x: 0, y: 0 },
    coordH: { x: 0, y: 0 },
    medians: {
      mc: 0,
      ma: 0,
      mb: 0,
      coordM: { x: input.baseline / 2, y: 0 },
      coordNa: { x: 0, y: 0 },
      coordNb: { x: 0, y: 0 },
      coordG: { x: 0, y: 0 },
    },
    sensitivity: { dA: 0, dB: 0 }
  };
}
