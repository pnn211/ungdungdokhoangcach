import React from 'react';

interface Point {
  x: number;
  y: number;
}

interface SurveyLandscapeProps {
  farBankY: number;
  nearBankY: number;
  pA: Point;
  pB: Point;
  pC: Point;
  pM: Point;
  midAC: Point;
  midBC: Point;
  labelAPos: Point;
  labelBPos: Point;
  farBankOnRight: boolean;
  nearBankPlacement: {
    x: number;
    y: number;
    anchor: 'start' | 'end';
  };
}

type FeatureKind = 'broadleaf' | 'pine' | 'bush' | 'boulders';

interface BankSlot {
  x: number;
  kind: FeatureKind;
  scale: number;
  hasRocks?: boolean;
  hasGrass?: boolean;
  yOffset: number;
}

const getBankY = (baseY: number, controlDelta: number, x: number): number => {
  const t = Math.max(0, Math.min(1, (x + 400) / 1600));
  return baseY + 2 * t * (1 - t) * controlDelta;
};

const FAR_BANK_SLOTS: BankSlot[] = [
  { x: 18, kind: 'pine', scale: 0.92, hasRocks: true, yOffset: -6 },
  { x: 64, kind: 'broadleaf', scale: 1.02, hasGrass: true, yOffset: -10 },
  { x: 112, kind: 'boulders', scale: 1.0, hasGrass: true, yOffset: -2 },
  { x: 158, kind: 'pine', scale: 0.88, hasGrass: true, yOffset: -8 },
  { x: 208, kind: 'broadleaf', scale: 0.96, hasRocks: true, yOffset: -9 },
  { x: 258, kind: 'bush', scale: 1.05, hasRocks: true, yOffset: -5 },
  { x: 308, kind: 'pine', scale: 1.04, hasGrass: true, yOffset: -11 },
  { x: 356, kind: 'boulders', scale: 0.95, hasGrass: true, yOffset: -1 },
  { x: 404, kind: 'broadleaf', scale: 0.94, hasGrass: true, yOffset: -8 },
  { x: 452, kind: 'pine', scale: 0.98, hasRocks: true, yOffset: -10 },
  { x: 502, kind: 'bush', scale: 0.95, hasGrass: true, yOffset: -5 },
  { x: 552, kind: 'broadleaf', scale: 1.05, hasRocks: true, yOffset: -9 },
  { x: 602, kind: 'boulders', scale: 1.05, hasGrass: true, yOffset: -2 },
  { x: 652, kind: 'pine', scale: 0.96, hasGrass: true, yOffset: -9 },
  { x: 702, kind: 'broadleaf', scale: 1.0, hasRocks: true, yOffset: -10 },
  { x: 754, kind: 'pine', scale: 0.9, hasGrass: true, yOffset: -7 },
  { x: 792, kind: 'bush', scale: 0.92, hasRocks: true, yOffset: -5 },
];

const NEAR_BANK_SLOTS: BankSlot[] = [
  { x: 24, kind: 'broadleaf', scale: 1.06, hasRocks: true, yOffset: 34 },
  { x: 74, kind: 'pine', scale: 0.96, hasGrass: true, yOffset: 28 },
  { x: 122, kind: 'boulders', scale: 1.08, hasGrass: true, yOffset: 10 },
  { x: 170, kind: 'broadleaf', scale: 0.95, hasGrass: true, yOffset: 30 },
  { x: 218, kind: 'bush', scale: 1.0, hasRocks: true, yOffset: 18 },
  { x: 266, kind: 'pine', scale: 0.92, hasGrass: true, yOffset: 26 },
  { x: 534, kind: 'pine', scale: 0.94, hasGrass: true, yOffset: 26 },
  { x: 584, kind: 'bush', scale: 1.02, hasRocks: true, yOffset: 18 },
  { x: 632, kind: 'broadleaf', scale: 0.98, hasGrass: true, yOffset: 32 },
  { x: 682, kind: 'boulders', scale: 1.08, hasGrass: true, yOffset: 10 },
  { x: 730, kind: 'pine', scale: 1.02, hasGrass: true, yOffset: 30 },
  { x: 778, kind: 'broadleaf', scale: 1.04, hasRocks: true, yOffset: 36 },
];

const SHORELINE_PEBBLE_X = [42, 96, 146, 196, 246, 296, 346, 396, 446, 496, 546, 596, 646, 696, 746];

const BroadleafTree: React.FC<{ x: number; y: number; scale: number }> = ({ x, y, scale }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    {/* Ground shadow */}
    <ellipse cx="1" cy="2" rx="17" ry="4.5" fill="#064e3b" fillOpacity="0.2" />
    {/* Trunk & branches */}
    <path d="M -2.6 2 L -1.8 -16 L 1.8 -16 L 2.6 2 Z" fill="#7c4a2d" />
    <path d="M 0 -16 L 1.8 -16 L 2.6 2 L 0.4 2 Z" fill="#5c351e" fillOpacity="0.65" />
    <path d="M -1.2 -10 L -6 -16" stroke="#7c4a2d" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M 1.2 -12 L 6 -17" stroke="#5c351e" strokeWidth="1.6" strokeLinecap="round" />
    {/* Layer 1: Deep back canopy */}
    <circle cx="-8" cy="-21" r="10.5" fill="#15803d" />
    <circle cx="8.5" cy="-20.5" r="10" fill="#166534" />
    <circle cx="0" cy="-29" r="12" fill="#15803d" />
    {/* Layer 2: Mid vivid canopy */}
    <circle cx="-6" cy="-23.5" r="8.5" fill="#16a34a" />
    <circle cx="6.5" cy="-22.5" r="8" fill="#16a34a" />
    <circle cx="0" cy="-30.5" r="9.8" fill="#22c55e" />
    {/* Layer 3: Sunlit top foliage highlights */}
    <circle cx="-3.5" cy="-32" r="5.5" fill="#4ade80" fillOpacity="0.72" />
    <circle cx="4.5" cy="-26" r="4.5" fill="#4ade80" fillOpacity="0.52" />
  </g>
);

const PineTree: React.FC<{ x: number; y: number; scale: number }> = ({ x, y, scale }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    {/* Ground shadow */}
    <ellipse cx="0" cy="2" rx="13" ry="3.8" fill="#064e3b" fillOpacity="0.2" />
    {/* Trunk */}
    <rect x="-2.2" y="-11" width="4.4" height="13" rx="1" fill="#6b3f26" />
    {/* Bottom bough */}
    <polygon points="-14,-8 0,-27 14,-8" fill="#15803d" />
    <polygon points="0,-8 0,-27 14,-8" fill="#0f766e" fillOpacity="0.38" />
    {/* Middle bough */}
    <polygon points="-11.5,-17 0,-36 11.5,-17" fill="#16a34a" />
    <polygon points="0,-17 0,-36 11.5,-17" fill="#15803d" fillOpacity="0.55" />
    {/* Top bough */}
    <polygon points="-8.5,-26 0,-44 8.5,-26" fill="#22c55e" />
    <polygon points="0,-26 0,-44 8.5,-26" fill="#16a34a" fillOpacity="0.55" />
    {/* Subtle highlight edge */}
    <path d="M -7 -26 L 0 -42" stroke="#86efac" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.55" />
  </g>
);

const BushCluster: React.FC<{ x: number; y: number; scale: number }> = ({ x, y, scale }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <ellipse cx="0" cy="1.5" rx="15" ry="3.6" fill="#064e3b" fillOpacity="0.16" />
    <circle cx="-7.5" cy="-3.5" r="6.8" fill="#15803d" />
    <circle cx="7.5" cy="-3" r="6.2" fill="#166534" />
    <circle cx="0" cy="-6.5" r="7.8" fill="#16a34a" />
    <circle cx="-2.5" cy="-8" r="4.8" fill="#22c55e" />
    <circle cx="4" cy="-5" r="3.4" fill="#4ade80" fillOpacity="0.6" />
  </g>
);

const RockCluster: React.FC<{ x: number; y: number; scale: number }> = ({ x, y, scale }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    {/* Shadow */}
    <ellipse cx="0" cy="2" rx="16" ry="3.5" fill="#1e293b" fillOpacity="0.2" />
    {/* Main large faceted boulder */}
    <polygon
      points="-13,1 -10,-7 -3,-10 5,-8 9,1"
      fill="#64748b"
      stroke="#334155"
      strokeWidth="0.7"
      strokeOpacity="0.5"
    />
    {/* Sunlit top-left facet */}
    <polygon points="-10,-7 -3,-10 1,-4 -8,-2" fill="#cbd5e1" fillOpacity="0.55" />
    {/* Shaded right facet */}
    <polygon points="1,-4 5,-8 9,1 0,1" fill="#334155" fillOpacity="0.45" />
    {/* Secondary rock on right */}
    <polygon
      points="6,2 8,-4 14,-5 17,1"
      fill="#78716c"
      stroke="#44403c"
      strokeWidth="0.6"
      strokeOpacity="0.5"
    />
    <polygon points="8,-4 14,-5 12,-1 7,-1" fill="#d6d3d1" fillOpacity="0.45" />
    {/* Foreground small pebble */}
    <ellipse cx="-14" cy="1.8" rx="3.5" ry="2.1" fill="#94a3b8" />
    <ellipse cx="3" cy="2.4" rx="2.6" ry="1.5" fill="#78716c" />
  </g>
);

const GrassTuft: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <path
      d="M -4 0 Q -6 -6 -8 -9 M -1 0 Q -1.5 -7 -3 -11 M 1.5 0 Q 2.5 -7 5 -10 M 4 0 Q 6 -5 8 -7"
      fill="none"
      stroke="#16a34a"
      strokeWidth="1.4"
      strokeLinecap="round"
      opacity="0.8"
    />
  </g>
);

export const SurveyLandscape: React.FC<SurveyLandscapeProps> = ({
  farBankY,
  nearBankY,
  pA,
  pB,
  pC,
  pM,
  midAC,
  midBC,
  labelAPos,
  labelBPos,
  farBankOnRight,
  nearBankPlacement,
}) => {
  // Badge bounding zones to stay clear of
  const farBadgeX1 = farBankOnRight ? 596 : 16;
  const farBadgeX2 = farBankOnRight ? 784 : 204;

  const nearBadgeX1 = nearBankPlacement.anchor === 'end' ? nearBankPlacement.x - 190 : nearBankPlacement.x - 6;
  const nearBadgeX2 = nearBankPlacement.anchor === 'end' ? nearBankPlacement.x + 6 : nearBankPlacement.x + 190;

  // Laser crossing positions at nearBankY
  const dyAC = Math.max(1, pA.y - pC.y);
  const tCrossA = Math.max(0, Math.min(1, (pA.y - nearBankY) / dyAC));
  const crossAX = pA.x + (pC.x - pA.x) * tCrossA;

  const dyBC = Math.max(1, pB.y - pC.y);
  const tCrossB = Math.max(0, Math.min(1, (pB.y - nearBankY) / dyBC));
  const crossBX = pB.x + (pC.x - pB.x) * tCrossB;

  const leftTriBound = Math.min(pA.x - 64, labelAPos.x - 42, crossAX - 36, midAC.x - 64);
  const rightTriBound = Math.max(pB.x + 64, labelBPos.x + 42, crossBX + 36, midBC.x + 64);

  const farSlotElements = FAR_BANK_SLOTS.map((slot) => {
    const shoreY = getBankY(farBankY, -18, slot.x);
    // Avoid target C, tooltip, and angle C badge
    if (Math.abs(slot.x - pC.x) < 76) return null;
    // Avoid Far Bank annotation badge
    if (slot.x >= farBadgeX1 - 24 && slot.x <= farBadgeX2 + 24) return null;
    // Avoid side measurement badges if near far bank
    if (Math.abs(slot.x - midAC.x) < 68 && Math.abs(shoreY - 22 - midAC.y) < 42) return null;
    if (Math.abs(slot.x - midBC.x) < 68 && Math.abs(shoreY - 22 - midBC.y) < 42) return null;

    const anchorY = shoreY + slot.yOffset;
    // Adapt scale cleanly to top toolbar clearance (toolbar occupies roughly y = 0..58)
    const headroom = anchorY - 58;
    const isTall = slot.kind === 'broadleaf' || slot.kind === 'pine';
    if (isTall && headroom < 18) {
      return (
        <g key={`far-${slot.x}`}>
          <RockCluster x={slot.x} y={shoreY - 2} scale={0.85} />
          <GrassTuft x={slot.x + 15} y={shoreY - 3} scale={0.9} />
        </g>
      );
    }

    const adaptedScale = isTall
      ? slot.scale * Math.min(1.05, Math.max(0.58, headroom / 44))
      : slot.scale;

    return (
      <g key={`far-${slot.x}`}>
        {slot.kind === 'broadleaf' && <BroadleafTree x={slot.x} y={anchorY} scale={adaptedScale} />}
        {slot.kind === 'pine' && <PineTree x={slot.x} y={anchorY} scale={adaptedScale} />}
        {slot.kind === 'bush' && <BushCluster x={slot.x} y={anchorY} scale={adaptedScale} />}
        {slot.kind === 'boulders' && <RockCluster x={slot.x} y={shoreY - 2} scale={adaptedScale} />}
        {slot.hasRocks && slot.kind !== 'boulders' && (
          <RockCluster x={slot.x + 15} y={shoreY - 1} scale={0.72} />
        )}
        {slot.hasGrass && (
          <GrassTuft x={slot.x - 14} y={shoreY - 3} scale={0.92} />
        )}
      </g>
    );
  });

  const nearSlotElements = NEAR_BANK_SLOTS.map((slot) => {
    const shoreY = getBankY(nearBankY, -22, slot.x);
    // Stay strictly outside the triangle geometry and side badges
    if (slot.x > leftTriBound && slot.x < rightTriBound) return null;

    const anchorY = Math.min(460, shoreY + slot.yOffset);
    // Avoid Near Bank annotation badge
    if (
      slot.x >= nearBadgeX1 - 22 &&
      slot.x <= nearBadgeX2 + 22 &&
      Math.abs(anchorY - 14 - nearBankPlacement.y) < 38
    ) {
      return null;
    }

    // Avoid bottom-left drag hint bar on canvas
    if (slot.x < 395 && anchorY > 452) {
      return <RockCluster key={`near-${slot.x}`} x={slot.x} y={shoreY + 6} scale={0.85} />;
    }

    return (
      <g key={`near-${slot.x}`}>
        {slot.kind === 'broadleaf' && <BroadleafTree x={slot.x} y={anchorY} scale={slot.scale} />}
        {slot.kind === 'pine' && <PineTree x={slot.x} y={anchorY} scale={slot.scale} />}
        {slot.kind === 'bush' && <BushCluster x={slot.x} y={anchorY} scale={slot.scale} />}
        {slot.kind === 'boulders' && <RockCluster x={slot.x} y={shoreY + 6} scale={slot.scale} />}
        {slot.hasRocks && slot.kind !== 'boulders' && (
          <RockCluster x={slot.x + 14} y={shoreY + 5} scale={0.75} />
        )}
        {slot.hasGrass && (
          <GrassTuft x={slot.x - 14} y={shoreY + 9} scale={0.95} />
        )}
      </g>
    );
  });

  // Low-profile shoreline pebbles & grass accents along safe water-edge gaps
  const shoreAccents = SHORELINE_PEBBLE_X.map((px, idx) => {
    const farY = getBankY(farBankY, -18, px);
    const nearY = getBankY(nearBankY, -22, px);
    const showFarAccent =
      Math.abs(px - pC.x) > 52 &&
      !(px >= farBadgeX1 - 10 && px <= farBadgeX2 + 10);
    const showNearAccent =
      Math.abs(px - crossAX) > 26 &&
      Math.abs(px - crossBX) > 26 &&
      Math.abs(px - pM.x) > 24 &&
      Math.abs(px - pA.x) > 36 &&
      Math.abs(px - pB.x) > 36 &&
      !(
        px >= nearBadgeX1 - 10 &&
        px <= nearBadgeX2 + 10 &&
        Math.abs(nearY + 8 - nearBankPlacement.y) < 22
      );

    return (
      <g key={`shore-accent-${px}`}>
        {showFarAccent && (
          <>
            <ellipse
              cx={px}
              cy={farY - 4}
              rx={idx % 2 === 0 ? 3.2 : 2.2}
              ry={1.6}
              fill="#94a3b8"
              fillOpacity="0.65"
            />
            <ellipse
              cx={px + 7}
              cy={farY - 6}
              rx="1.8"
              ry="1.2"
              fill="#a8a29e"
              fillOpacity="0.6"
            />
            {idx % 2 === 1 && <GrassTuft x={px - 9} y={farY - 6} scale={0.75} />}
          </>
        )}
        {showNearAccent && (
          <>
            <ellipse
              cx={px}
              cy={nearY + 5}
              rx={idx % 2 === 0 ? 3.2 : 2.4}
              ry={1.7}
              fill="#78716c"
              fillOpacity="0.6"
            />
            <ellipse
              cx={px - 6}
              cy={nearY + 7}
              rx="1.9"
              ry="1.2"
              fill="#94a3b8"
              fillOpacity="0.65"
            />
            {idx % 2 === 0 && <GrassTuft x={px + 8} y={nearY + 9} scale={0.78} />}
          </>
        )}
      </g>
    );
  });

  return (
    <g className="survey-landscape pointer-events-none">
      {/* Alluvial earth & sandy soil embankment strips hugging both waterlines */}
      <path
        d={`M -400 ${farBankY - 13} Q 400 ${farBankY - 32} 1200 ${farBankY - 13} L 1200 ${farBankY} Q 400 ${farBankY - 18} -400 ${farBankY} Z`}
        fill="url(#earth-bank-far)"
      />
      <path
        d={`M -400 ${farBankY - 13} Q 400 ${farBankY - 32} 1200 ${farBankY - 13}`}
        fill="none"
        stroke="#16a34a"
        strokeWidth="1.6"
        strokeDasharray="10 6"
        opacity="0.32"
      />
      <path
        d={`M -400 ${farBankY - 3} Q 400 ${farBankY - 21} 1200 ${farBankY - 3}`}
        fill="none"
        stroke="#d97706"
        strokeWidth="1.4"
        strokeDasharray="14 8"
        opacity="0.4"
      />

      <path
        d={`M -400 ${nearBankY} Q 400 ${nearBankY - 22} 1200 ${nearBankY} L 1200 ${nearBankY + 14} Q 400 ${nearBankY - 7} -400 ${nearBankY + 14} Z`}
        fill="url(#earth-bank-near)"
      />
      <path
        d={`M -400 ${nearBankY + 3} Q 400 ${nearBankY - 19} 1200 ${nearBankY + 3}`}
        fill="none"
        stroke="#d97706"
        strokeWidth="1.4"
        strokeDasharray="12 8"
        opacity="0.4"
      />
      <path
        d={`M -400 ${nearBankY + 14} Q 400 ${nearBankY - 7} 1200 ${nearBankY + 14}`}
        fill="none"
        stroke="#16a34a"
        strokeWidth="1.6"
        strokeDasharray="10 6"
        opacity="0.32"
      />

      {/* Shoreline pebbles & subtle grass */}
      {shoreAccents}

      {/* Far bank trees, shrubs & boulders (background layer) */}
      {farSlotElements}

      {/* Near bank trees, shrubs & boulders (foreground flanks) */}
      {nearSlotElements}
    </g>
  );
};
