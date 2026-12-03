export interface AngleDMS {
  degrees: number;
  minutes: number;
  seconds: number;
}

export interface TriangleInput {
  baseline: number; // Length of c (AB) in meters, defaults to 0.885
  angleA: number;   // In degrees
  angleB: number;   // In degrees
}

export interface TriangleResult {
  isValid: boolean;
  errorMessage?: string;
  baseline: number; // c = AB (m)
  angleA: number;   // A in degrees
  angleB: number;   // B in degrees
  angleC: number;   // C = 180 - (A + B) in degrees
  sinA: number;
  sinB: number;
  sinC: number;
  distanceAC: number; // b (m)
  distanceBC: number; // a (m)
  perpendicularHeight: number; // h (m) from C to baseline AB line
  midpointDistance: number;    // distance from (A+B)/2 to C (m)
  area: number;                // S = 0.5 * c * h (m²)
  perimeter: number;           // 2p = a + b + c (m)
  circumradius: number;        // R = c / (2 * sin C) (m)
  // Coordinates in meters relative to A(0,0) and B(c,0)
  coordA: { x: number; y: number };
  coordB: { x: number; y: number };
  coordC: { x: number; y: number };
  coordH: { x: number; y: number }; // Projection of C onto line AB
  medians: {
    mc: number; // Median from C to midpoint M of AB
    ma: number; // Median from A to midpoint of BC
    mb: number; // Median from B to midpoint of AC
    coordM: { x: number; y: number };  // Midpoint of AB
    coordNa: { x: number; y: number }; // Midpoint of BC
    coordNb: { x: number; y: number }; // Midpoint of AC
    coordG: { x: number; y: number };  // Centroid G
  };
  sensitivity: {
    dA: number; // distance change for +0.1 degree in A
    dB: number; // distance change for +0.1 degree in B
  };
}

export interface MeasurementRecord {
  id: string;
  name: string;
  timestamp: number;
  angleA: number;
  angleB: number;
  baseline: number;
  distanceAC: number;
  distanceBC: number;
  perpendicularHeight: number;
  medianMC?: number;
  note?: string;
}

export type ViewMode = 'survey' | 'cad';
