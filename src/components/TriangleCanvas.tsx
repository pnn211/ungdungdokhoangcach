import React, { useRef, useState, useEffect, useMemo } from 'react';
import { TriangleResult, ViewMode } from '../types/trigonometry';
import { formatMeters, radToDeg } from '../utils/trigonometry';
import { ZoomIn, ZoomOut, Maximize2, Move, Layers } from 'lucide-react';
import { SurveyLandscape } from './SurveyLandscape';
import { LiquidSegmentedControl, LiquidToggleButton } from './LiquidControls';

interface TriangleCanvasProps {
  result: TriangleResult;
  onChangeAngles?: (angleA: number, angleB: number) => void;
  viewMode: ViewMode;
  onToggleViewMode: (mode: ViewMode) => void;
}

export const TriangleCanvas: React.FC<TriangleCanvasProps> = ({
  result,
  onChangeAngles,
  viewMode,
  onToggleViewMode,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState<{
    clientX: number;
    clientY: number;
    panX: number;
    panY: number;
    meetScale: number;
  }>({ clientX: 0, clientY: 0, panX: 0, panY: 0, meetScale: 1 });
  const [isDraggingTarget, setIsDraggingTarget] = useState(false);
  const [frozenViewport, setFrozenViewport] = useState<{
    scale: number;
    originX: number;
    originY: number;
  } | null>(null);
  const [showAltitude, setShowAltitude] = useState(true);
  const [showMedians, setShowMedians] = useState(true);
  const [viewSwitchCount, setViewSwitchCount] = useState(0);

  const handleSelectViewMode = (nextMode: ViewMode) => {
    if (nextMode === viewMode) return;
    setViewSwitchCount((c) => c + 1);
    onToggleViewMode(nextMode);
  };

  // Reset zoom & pan when angles change substantially
  const handleResetFit = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  // Viewport calculation based on triangle vertices
  const autoViewport = useMemo(() => {
    const svgWidth = 800;
    const svgHeight = 520;

    if (!result.isValid) {
      return {
        viewBox: `0 0 ${svgWidth} ${svgHeight}`,
        scale: 120,
        originX: svgWidth / 2,
        originY: svgHeight - 72,
        width: svgWidth,
        height: svgHeight,
      };
    }

    const { baseline, coordC } = result;
    const minX = Math.min(0, baseline, coordC.x);
    const maxX = Math.max(0, baseline, coordC.x);
    const maxY = Math.max(0.15, coordC.y);

    // Tighter world span without artificial inflation so the triangle fills ~80-85% of the frame
    const spanX = Math.max(0.45, (maxX - minX) * 1.05);
    const spanY = Math.max(0.35, maxY * 1.05);

    const horizontalMargin = 180; // 90px left/right for outward angle & side badges
    const topMargin = 80;         // Space for target C drag tooltip & top toolbar clearance
    const bottomMargin = 72;      // Space for station labels & baseline dimension bracket
    const availW = svgWidth - horizontalMargin;
    const availH = svgHeight - topMargin - bottomMargin;

    const scaleX = availW / spanX;
    const scaleY = availH / spanY;
    const computedScale = Math.min(scaleX, scaleY);

    // Center horizontally and balance vertically for both tall and shallow triangles
    const midWorldX = (minX + maxX) / 2;
    const originX = svgWidth / 2 - midWorldX * computedScale;
    const pixelHeight = maxY * computedScale;
    const verticalSlack = Math.max(0, availH - pixelHeight);
    const originY = svgHeight - bottomMargin - verticalSlack * 0.25;

    return {
      viewBox: `0 0 ${svgWidth} ${svgHeight}`,
      scale: computedScale,
      originX,
      originY,
      width: svgWidth,
      height: svgHeight,
    };
  }, [result]);

  const { viewBox, width, height } = autoViewport;
  const scale = frozenViewport ? frozenViewport.scale : autoViewport.scale;
  const originX = frozenViewport ? frozenViewport.originX : autoViewport.originX;
  const originY = frozenViewport ? frozenViewport.originY : autoViewport.originY;

  // Convert mathematical coordinates (m) to SVG pixel coordinates
  const toSvgX = (x: number) => originX + x * scale;
  const toSvgY = (y: number) => originY - y * scale;

  // Convert SVG pixel coordinates back to mathematical coordinates (m)
  const toWorld = (svgX: number, svgY: number) => {
    const worldX = (svgX - originX) / scale;
    const worldY = (originY - svgY) / scale;
    return { x: worldX, y: Math.max(0.05, worldY) };
  };

  // Convert client (mouse/touch) coordinates accurately into SVG viewBox coordinates
  const getSvgPoint = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const meetScale = Math.min(rect.width / width, rect.height / height);
    const offsetX = (rect.width - width * meetScale) / 2;
    const offsetY = (rect.height - height * meetScale) / 2;
    return {
      x: (clientX - rect.left - offsetX) / meetScale,
      y: (clientY - rect.top - offsetY) / meetScale,
      meetScale,
    };
  };

  // Pointer handlers for dragging target point C (supports both mouse and touch)
  const handlePointerDownTarget = (e: React.PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (svgRef.current) {
      try {
        svgRef.current.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable
      }
    }
    setFrozenViewport({
      scale: autoViewport.scale,
      originX: autoViewport.originX,
      originY: autoViewport.originY,
    });
    setIsDraggingTarget(true);
    setIsPanning(false);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (isDraggingTarget && onChangeAngles) {
      const pt = getSvgPoint(e.clientX, e.clientY);
      if (!pt) return;

      // Account for pan and zoom
      const transformedX = (pt.x - width / 2 - pan.x) / zoom + width / 2;
      const transformedY = (pt.y - height / 2 - pan.y) / zoom + height / 2;

      const world = toWorld(transformedX, transformedY);
      const baseline = result.baseline;

      // Compute angles from coordinates
      const angleARad = Math.atan2(world.y, world.x);
      const angleBRad = Math.atan2(world.y, baseline - world.x);

      let newAngleA = radToDeg(angleARad);
      let newAngleB = radToDeg(angleBRad);

      // Clamp angles to safe ranges
      newAngleA = Math.max(5, Math.min(170, newAngleA));
      newAngleB = Math.max(5, Math.min(170, newAngleB));

      if (newAngleA + newAngleB >= 179) {
        const factor = 178 / (newAngleA + newAngleB);
        newAngleA *= factor;
        newAngleB *= factor;
      }

      onChangeAngles(Math.round(newAngleA * 10) / 10, Math.round(newAngleB * 10) / 10);
    } else if (isPanning) {
      setPan({
        x: panStart.panX + (e.clientX - panStart.clientX) / panStart.meetScale,
        y: panStart.panY + (e.clientY - panStart.clientY) / panStart.meetScale,
      });
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (svgRef.current) {
      try {
        if (svgRef.current.hasPointerCapture(e.pointerId)) {
          svgRef.current.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }
    }
    setIsDraggingTarget(false);
    setIsPanning(false);
    setFrozenViewport(null);
  };

  const handleStartPan = (e: React.PointerEvent) => {
    if ((e.button === 0 || e.pointerType === 'touch') && !isDraggingTarget) {
      const pt = getSvgPoint(e.clientX, e.clientY);
      const meetScale = pt?.meetScale || 1;
      if (svgRef.current) {
        try {
          svgRef.current.setPointerCapture(e.pointerId);
        } catch {
          // Ignore
        }
      }
      setIsPanning(true);
      setPanStart({
        clientX: e.clientX,
        clientY: e.clientY,
        panX: pan.x,
        panY: pan.y,
        meetScale,
      });
    }
  };

  // Coordinated SVG points
  const pA = { x: toSvgX(result.coordA.x), y: toSvgY(result.coordA.y) };
  const pB = { x: toSvgX(result.coordB.x), y: toSvgY(result.coordB.y) };
  const pC = { x: toSvgX(result.coordC.x), y: toSvgY(result.coordC.y) };
  const pH = { x: toSvgX(result.coordH.x), y: toSvgY(result.coordH.y) };
  const pM = { x: toSvgX(result.medians.coordM.x), y: toSvgY(result.medians.coordM.y) };

  const pixelAB = Math.abs(pB.x - pA.x);
  const pixelHeight = Math.max(0, pA.y - pC.y);

  // Compact angle arc radius (smaller symbols while preserving label font size)
  const rawArcRadius = Math.max(12, Math.min(22, scale * 0.12));
  const arcRadius = Math.max(10, Math.min(rawArcRadius, pixelAB * 0.24));

  // Arc & wedge for Angle A (from direction (1, 0) upwards to vector AC)
  const angleARad = (result.angleA * Math.PI) / 180;
  const arcA_EndX = pA.x + arcRadius * Math.cos(angleARad);
  const arcA_EndY = pA.y - arcRadius * Math.sin(angleARad);
  const arcAPath = `M ${pA.x + arcRadius} ${pA.y} A ${arcRadius} ${arcRadius} 0 0 0 ${arcA_EndX} ${arcA_EndY}`;
  const wedgeAPath = `M ${pA.x} ${pA.y} L ${pA.x + arcRadius} ${pA.y} A ${arcRadius} ${arcRadius} 0 0 0 ${arcA_EndX} ${arcA_EndY} Z`;

  // Arc & wedge for Angle B (from direction (-1, 0) upwards to vector BC)
  const angleBRad = (result.angleB * Math.PI) / 180;
  const arcB_EndX = pB.x - arcRadius * Math.cos(angleBRad);
  const arcB_EndY = pB.y - arcRadius * Math.sin(angleBRad);
  const arcBPath = `M ${pB.x - arcRadius} ${pB.y} A ${arcRadius} ${arcRadius} 0 0 1 ${arcB_EndX} ${arcB_EndY}`;
  const wedgeBPath = `M ${pB.x} ${pB.y} L ${pB.x - arcRadius} ${pB.y} A ${arcRadius} ${arcRadius} 0 0 1 ${arcB_EndX} ${arcB_EndY} Z`;

  // Collision-free Angle Label positions (keeping font sizes unchanged)
  const isNarrowBase = pixelAB < 260;

  const labelAPos = (() => {
    if (result.angleA > 95) {
      const dist = arcRadius + 18;
      return {
        x: pA.x + dist * Math.cos(angleARad / 2),
        y: pA.y - dist * Math.sin(angleARad / 2),
        anchor: 'middle' as const,
      };
    }
    if (isNarrowBase || result.angleB > 95) {
      return {
        x: pA.x - 14,
        y: pA.y - 12,
        anchor: 'end' as const,
      };
    }
    return {
      x: pA.x + arcRadius + 10,
      y: pA.y - Math.max(12, arcRadius * 0.6),
      anchor: 'start' as const,
    };
  })();

  const labelBPos = (() => {
    if (result.angleB > 95) {
      const dist = arcRadius + 18;
      return {
        x: pB.x - dist * Math.cos(angleBRad / 2),
        y: pB.y - dist * Math.sin(angleBRad / 2),
        anchor: 'middle' as const,
      };
    }
    if (isNarrowBase || result.angleA > 95) {
      return {
        x: pB.x + 14,
        y: pB.y - 12,
        anchor: 'start' as const,
      };
    }
    return {
      x: pB.x - arcRadius - 10,
      y: pB.y - Math.max(12, arcRadius * 0.6),
      anchor: 'end' as const,
    };
  })();

  // Separate Angle C badge from Target C drag tooltip
  const labelCPos = (() => {
    if (pixelHeight >= 120) {
      const vCAx = pA.x - pC.x;
      const vCAy = pA.y - pC.y;
      const lenCA = Math.hypot(vCAx, vCAy) || 1;
      const vCBx = pB.x - pC.x;
      const vCBy = pB.y - pC.y;
      const lenCB = Math.hypot(vCBx, vCBy) || 1;
      const bisX = vCAx / lenCA + vCBx / lenCB;
      const bisY = vCAy / lenCA + vCBy / lenCB;
      const bisLen = Math.hypot(bisX, bisY) || 1;
      const offset = Math.min(44, Math.max(32, pixelHeight * 0.15));
      return {
        x: pC.x + (bisX / bisLen) * offset,
        y: pC.y + (bisY / bisLen) * offset,
      };
    }
    // Shallow triangle: stack cleanly above drag tooltip
    return {
      x: pC.x,
      y: pC.y - 52,
    };
  })();

  // Outward-offset midpoints for side distance badges so they don't overlap angle/height labels
  const midAB = { x: (pA.x + pB.x) / 2, y: pA.y };
  const midAC = (() => {
    const dx = pC.x - pA.x;
    const dy = pC.y - pA.y;
    const len = Math.hypot(dx, dy) || 1;
    // Leftward normal of A->C (in SVG coords where y is down, (dy, -dx) points left of upward vector)
    const nx = dy / len;
    const ny = -dx / len;
    const shift = Math.abs(nx) > 0.35 ? 58 : 62;
    return {
      x: (pA.x + pC.x) / 2 + nx * shift,
      y: (pA.y + pC.y) / 2 + ny * 22,
    };
  })();
  const midBC = (() => {
    const dx = pC.x - pB.x;
    const dy = pC.y - pB.y;
    const len = Math.hypot(dx, dy) || 1;
    // Rightward normal of B->C (-dy, dx)
    const nx = -dy / len;
    const ny = dx / len;
    const shift = Math.abs(nx) > 0.35 ? 58 : 62;
    return {
      x: (pB.x + pC.x) / 2 + nx * shift,
      y: (pB.y + pC.y) / 2 + ny * 22,
    };
  })();

  const riverOffset = Math.min(36, Math.max(12, pixelHeight * 0.16));
  const nearBankY = pA.y - riverOffset;
  const farBankY = pC.y + riverOffset;
  const riverMidY = (nearBankY + farBankY) / 2;
  const riverSpanY = Math.max(20, nearBankY - farBankY);

  // Collision-free coordinates for Survey Mode river & bank annotations
  const minTriX = Math.min(pA.x, pC.x);
  const maxTriX = Math.max(pB.x, pC.x);
  const riverLabelOnLeft = minTriX > 195 || maxTriX >= 605;
  const farBankOnRight = pC.x < 540;
  const nearBankPlacement = (() => {
    if (pB.x < 575) return { x: 778, y: nearBankY + 18, anchor: 'end' as const };
    if (pA.x > 225) return { x: 22, y: nearBankY + 18, anchor: 'start' as const };
    return { x: 778, y: Math.min(500, pA.y + 46), anchor: 'end' as const };
  })();

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 shadow-sm transition-colors">
      {/* Top Toolbar overlay */}
      <div className="absolute top-3 sm:top-4 left-3 sm:left-4 right-3 sm:right-4 z-10 flex flex-wrap items-center justify-between gap-2.5 pointer-events-none">
        {/* View Mode Liquid Glass Segmented Control */}
        <div className="pointer-events-auto w-full sm:w-auto max-w-full">
          <LiquidSegmentedControl
            ariaLabel="Chế độ hiển thị mô hình"
            value={viewMode}
            onChange={handleSelectViewMode}
            className="w-full sm:w-auto"
            options={[
              {
                value: 'cad',
                label: 'Sơ đồ CAD Kỹ thuật',
                icon: <Layers className="w-3.5 h-3.5 shrink-0" />,
              },
              {
                value: 'survey',
                label: 'Mô phỏng Thực địa',
              },
            ]}
          />
        </div>

        {/* View Controls Cluster */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 p-1 bg-white/60 dark:bg-slate-900/55 backdrop-blur-xl rounded-xl border border-white/75 dark:border-white/15 shadow-[0_8px_28px_rgba(14,165,233,0.08),inset_0_1px_1px_rgba(255,255,255,0.85)] dark:shadow-[0_8px_28px_rgba(0,0,0,0.4),inset_0_1px_1px_rgba(255,255,255,0.1)] text-xs max-w-full">
          <LiquidToggleButton
            active={showAltitude}
            onClick={() => setShowAltitude(!showAltitude)}
            tone="sky"
            title="Bật/Tắt đường cao vuông góc h"
          >
            <span>Đường cao h: {showAltitude ? 'Bật' : 'Tắt'}</span>
          </LiquidToggleButton>
          <LiquidToggleButton
            active={showMedians}
            onClick={() => setShowMedians(!showMedians)}
            tone="teal"
            title="Bật/Tắt đường trung tuyến từ C"
          >
            <span>Trung tuyến CM: {showMedians ? 'Bật' : 'Tắt'}</span>
          </LiquidToggleButton>
          <div className="w-px h-4 bg-slate-200/80 dark:bg-slate-700/80" />
          <button
            onClick={() => setZoom((z) => Math.min(2.5, z + 0.2))}
            className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
            title="Phóng to"
            aria-label="Phóng to"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoom((z) => Math.max(0.5, z - 0.2))}
            className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
            title="Thu nhỏ"
            aria-label="Thu nhỏ"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={handleResetFit}
            className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
            title="Đặt lại khung nhìn vừa vặn"
            aria-label="Vừa vặn khung nhìn"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main SVG Area */}
      <div
        className="w-full h-[480px] md:h-[540px] cursor-grab active:cursor-grabbing select-none relative touch-none overflow-hidden"
        onPointerDown={handleStartPan}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {viewSwitchCount > 0 && (
          <div
            key={`canvas-glass-sweep-${viewSwitchCount}`}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
          >
            <div className="w-1/2 h-full bg-gradient-to-r from-transparent via-white/38 dark:via-sky-300/18 to-transparent backdrop-blur-[2px] animate-liquid-sweep" />
          </div>
        )}
        <svg
          ref={svgRef}
          viewBox={viewBox}
          className="w-full h-full block touch-none"
          style={{
            touchAction: 'none',
          }}
        >
          <defs>
            {/* Blueprint Grid Pattern */}
            <pattern id="grid-pattern" width="40" height="40" patternUnits="userSpaceOnUse">
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.5"
                className="text-slate-200/80 dark:text-slate-800/80"
              />
            </pattern>

            {/* Rich Gradient for River in Survey mode */}
            <linearGradient id="river-gradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.34" />
              <stop offset="35%" stopColor="#0284c7" stopOpacity="0.24" />
              <stop offset="65%" stopColor="#0284c7" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.36" />
            </linearGradient>

            {/* Shore ground gradient */}
            <linearGradient id="shore-gradient-far" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#16a34a" stopOpacity="0.04" />
              <stop offset="100%" stopColor="#16a34a" stopOpacity="0.14" />
            </linearGradient>
            <linearGradient id="shore-gradient-near" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#16a34a" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#16a34a" stopOpacity="0.04" />
            </linearGradient>

            {/* Earth / alluvial soil bank gradients */}
            <linearGradient id="earth-bank-far" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#a16207" stopOpacity="0.34" />
              <stop offset="65%" stopColor="#b45309" stopOpacity="0.52" />
              <stop offset="100%" stopColor="#d97706" stopOpacity="0.58" />
            </linearGradient>
            <linearGradient id="earth-bank-near" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#d97706" stopOpacity="0.58" />
              <stop offset="40%" stopColor="#b45309" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#a16207" stopOpacity="0.32" />
            </linearGradient>

            {/* Laser Sight Gradients */}
            <linearGradient id="laser-a" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0284c7" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.6" />
            </linearGradient>
            <linearGradient id="laser-b" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.6" />
            </linearGradient>

            {/* River flow arrow marker */}
            <marker id="river-flow-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <polygon points="0 0.5, 7 3.5, 0 6.5" fill="#0284c7" />
            </marker>

            {/* Crosshair Marker */}
            <marker id="arrowhead" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <polygon points="0 0, 6 3, 0 6" fill="currentColor" className="text-slate-400" />
            </marker>
          </defs>

          {/* Zoom/Pan Group Container */}
          <g transform={`translate(${width / 2 + pan.x}, ${height / 2 + pan.y}) scale(${zoom}) translate(${-width / 2}, ${-height / 2})`}>
            {/* Background Layer */}
            {viewMode === 'cad' ? (
              <rect
                key={`bg-cad-${viewSwitchCount}`}
                x="-2000"
                y="-2000"
                width="4000"
                height="4000"
                fill="url(#grid-pattern)"
                className={`pointer-events-none ${viewSwitchCount > 0 ? 'animate-liquid-layer' : ''}`}
              />
            ) : (
              <g
                key={`bg-survey-${viewSwitchCount}`}
                className={`survey-environment pointer-events-none ${viewSwitchCount > 0 ? 'animate-liquid-layer' : ''}`}
              >
                {/* Far shore ground tint (above river) */}
                <path
                  d={`M -400 -400 L 1200 -400 L 1200 ${farBankY} Q 400 ${farBankY - 18} -400 ${farBankY} Z`}
                  fill="url(#shore-gradient-far)"
                />

                {/* Near shore ground tint (below river) */}
                <path
                  d={`M -400 ${nearBankY} Q 400 ${nearBankY - 22} 1200 ${nearBankY} L 1200 1000 L -400 1000 Z`}
                  fill="url(#shore-gradient-near)"
                />

                {/* River water body separating near bank from far bank */}
                <path
                  d={`M -400 ${nearBankY} Q 400 ${nearBankY - 22} 1200 ${nearBankY} L 1200 ${farBankY} Q 400 ${farBankY - 18} -400 ${farBankY} Z`}
                  fill="url(#river-gradient)"
                />

                {/* Primary shoreline contours */}
                <path
                  d={`M -400 ${nearBankY} Q 400 ${nearBankY - 22} 1200 ${nearBankY}`}
                  stroke="#0284c7"
                  strokeWidth="2.2"
                  fill="none"
                  opacity="0.72"
                />
                <path
                  d={`M -400 ${farBankY} Q 400 ${farBankY - 18} 1200 ${farBankY}`}
                  stroke="#0284c7"
                  strokeWidth="2.2"
                  fill="none"
                  opacity="0.72"
                />

                {/* Secondary inner shoreline ripple lines */}
                <path
                  d={`M -400 ${nearBankY - Math.min(6, riverSpanY * 0.12)} Q 400 ${nearBankY - Math.min(6, riverSpanY * 0.12) - 22} 1200 ${nearBankY - Math.min(6, riverSpanY * 0.12)}`}
                  stroke="#38bdf8"
                  strokeWidth="1.2"
                  strokeDasharray="8 6"
                  fill="none"
                  opacity="0.55"
                />
                <path
                  d={`M -400 ${farBankY + Math.min(6, riverSpanY * 0.12)} Q 400 ${farBankY + Math.min(6, riverSpanY * 0.12) - 18} 1200 ${farBankY + Math.min(6, riverSpanY * 0.12)}`}
                  stroke="#38bdf8"
                  strokeWidth="1.2"
                  strokeDasharray="8 6"
                  fill="none"
                  opacity="0.55"
                />

                {/* Flowing water waves & current streamlines */}
                <path
                  d={`M 60 ${riverMidY - riverSpanY * 0.22} q 22 -6 44 0 q 22 6 44 0 q 22 -6 44 0`}
                  stroke="#0284c7"
                  strokeWidth="1.4"
                  fill="none"
                  opacity="0.45"
                />
                <path
                  d={`M 340 ${riverMidY + riverSpanY * 0.14} q 24 -6 48 0 q 24 6 48 0`}
                  stroke="#38bdf8"
                  strokeWidth="1.4"
                  fill="none"
                  opacity="0.48"
                />
                <path
                  d={`M 590 ${riverMidY - riverSpanY * 0.18} q 22 -6 44 0 q 22 6 44 0`}
                  stroke="#0284c7"
                  strokeWidth="1.4"
                  fill="none"
                  opacity="0.45"
                />

                {/* Directional flow arrows across the river */}
                <line
                  x1="60"
                  y1={riverMidY + riverSpanY * 0.24}
                  x2="148"
                  y2={riverMidY + riverSpanY * 0.24}
                  stroke="#0284c7"
                  strokeWidth="1.75"
                  opacity="0.72"
                  markerEnd="url(#river-flow-arrow)"
                />
                <line
                  x1="635"
                  y1={riverMidY + riverSpanY * 0.18}
                  x2="725"
                  y2={riverMidY + riverSpanY * 0.18}
                  stroke="#0284c7"
                  strokeWidth="1.75"
                  opacity="0.72"
                  markerEnd="url(#river-flow-arrow)"
                />

                {/* Vivid riverbank soil, rocks, grass & multi-layered trees */}
                <SurveyLandscape
                  farBankY={farBankY}
                  nearBankY={nearBankY}
                  pA={pA}
                  pB={pB}
                  pC={pC}
                  pM={pM}
                  midAC={midAC}
                  midBC={midBC}
                  labelAPos={labelAPos}
                  labelBPos={labelBPos}
                  farBankOnRight={farBankOnRight}
                  nearBankPlacement={nearBankPlacement}
                />

                {/* Annotation 1: River & Flow Direction */}
                <g transform={`translate(${riverLabelOnLeft ? 22 : 778}, ${riverMidY - 8})`}>
                  <rect
                    x={riverLabelOnLeft ? 0 : -154}
                    y="-19"
                    width="154"
                    height="38"
                    rx="7"
                    strokeWidth="1"
                    className="fill-white/90 dark:fill-slate-900/90 stroke-sky-300 dark:stroke-sky-700"
                  />
                  <text
                    x={riverLabelOnLeft ? 10 : -10}
                    y="-5"
                    textAnchor={riverLabelOnLeft ? 'start' : 'end'}
                    className="text-[11px] font-bold fill-sky-700 dark:fill-sky-300"
                  >
                    Dòng sông (Vật cản)
                  </text>
                  <text
                    x={riverLabelOnLeft ? 10 : -10}
                    y="10"
                    textAnchor={riverLabelOnLeft ? 'start' : 'end'}
                    className="text-[10px] font-medium fill-sky-600 dark:fill-sky-400"
                  >
                    Chiều dòng chảy →
                  </text>
                </g>

                {/* Annotation 2: Far Bank (Target / Rescue Zone) */}
                <g transform={`translate(${farBankOnRight ? 778 : 22}, ${Math.max(66, farBankY - 22)})`}>
                  <rect
                    x={farBankOnRight ? -174 : 0}
                    y="-12"
                    width="174"
                    height="24"
                    rx="6"
                    strokeWidth="1"
                    className="fill-white/90 dark:fill-slate-900/90 stroke-emerald-300 dark:stroke-emerald-800"
                  />
                  <text
                    x={farBankOnRight ? -10 : 10}
                    y="0"
                    textAnchor={farBankOnRight ? 'end' : 'start'}
                    dominantBaseline="central"
                    className="text-[10.5px] font-semibold fill-emerald-700 dark:fill-emerald-300"
                  >
                    Bờ đối diện (Vùng cứu hộ)
                  </text>
                </g>

                {/* Annotation 3: Near Bank (Measurement Ends Side) */}
                <g transform={`translate(${nearBankPlacement.x}, ${nearBankPlacement.y})`}>
                  <rect
                    x={nearBankPlacement.anchor === 'end' ? -184 : 0}
                    y="-12"
                    width="184"
                    height="24"
                    rx="6"
                    strokeWidth="1"
                    className="fill-white/90 dark:fill-slate-900/90 stroke-emerald-300 dark:stroke-emerald-800"
                  />
                  <text
                    x={nearBankPlacement.anchor === 'end' ? -10 : 10}
                    y="0"
                    textAnchor={nearBankPlacement.anchor}
                    dominantBaseline="central"
                    className="text-[10.5px] font-semibold fill-emerald-700 dark:fill-emerald-300"
                  >
                    Bờ gần (Vị trí đặt hai đầu đo)
                  </text>
                </g>
              </g>
            )}

            {/* Ground / Baseline Reference line extending infinitely */}
            <line
              x1={pA.x - 200}
              y1={pA.y}
              x2={pB.x + 200}
              y2={pB.y}
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="5 5"
              className="text-slate-300 dark:text-slate-700"
            />

            {result.isValid && (
              <>
                {/* Altitude Line (Perpendicular distance h) */}
                {showAltitude && (
                  <g className="altitude-group animate-liquid-layer pointer-events-none">
                    <line
                      x1={pC.x}
                      y1={pC.y}
                      x2={pH.x}
                      y2={pH.y}
                      stroke="#8b5cf6"
                      strokeWidth="2"
                      strokeDasharray="6 4"
                      className="opacity-90"
                    />
                    {/* Right angle symbol at H (compact 8px) */}
                    <path
                      d={`M ${pH.x + (pC.x > pH.x ? 8 : -8)} ${pH.y} L ${pH.x + (pC.x > pH.x ? 8 : -8)} ${pH.y - 8} L ${pH.x} ${pH.y - 8}`}
                      fill="none"
                      stroke="#8b5cf6"
                      strokeWidth="1.4"
                    />
                    {/* Height label (positioned higher when medians are shown to avoid collision) */}
                    <g transform={`translate(${pC.x}, ${pC.y + (pH.y - pC.y) * (showMedians ? 0.34 : 0.58)})`}>
                      <rect
                        x="-48"
                        y="-12"
                        width="96"
                        height="24"
                        rx="6"
                        strokeWidth="1"
                        className="fill-white dark:fill-slate-900 stroke-purple-200 dark:stroke-purple-800"
                      />
                      <text
                        textAnchor="middle"
                        dominantBaseline="central"
                        className="text-[11px] font-mono font-bold fill-purple-600 dark:fill-purple-400 tabular-nums"
                      >
                        h = {formatMeters(result.perpendicularHeight, 2)}
                      </text>
                    </g>
                  </g>
                )}

                {/* Median from C to midpoint M of baseline AB */}
                {showMedians && (
                  <g className="medians-group animate-liquid-layer pointer-events-none">
                    <line
                      x1={pC.x}
                      y1={pC.y}
                      x2={pM.x}
                      y2={pM.y}
                      stroke="#0d9488"
                      strokeWidth="2.1"
                      strokeDasharray="7 3 2 3"
                    />
                    {/* Midpoint M on baseline AB */}
                    <circle cx={pM.x} cy={pM.y} r="4.2" fill="#0d9488" stroke="white" strokeWidth="1.5" />
                    <text
                      x={pM.x}
                      y={pM.y - 10}
                      textAnchor="middle"
                      className="text-[10.5px] font-bold font-mono fill-teal-700 dark:fill-teal-300"
                    >
                      M
                    </text>
                    {/* Median mc badge along lower segment of CM */}
                    <g transform={`translate(${pC.x + (pM.x - pC.x) * 0.72}, ${pC.y + (pM.y - pC.y) * 0.72})`}>
                      <rect
                        x="-54"
                        y="-12"
                        width="108"
                        height="24"
                        rx="6"
                        strokeWidth="1"
                        className="fill-white dark:fill-slate-900 stroke-teal-200 dark:stroke-teal-800"
                      />
                      <text
                        textAnchor="middle"
                        dominantBaseline="central"
                        className="text-[11px] font-mono font-bold fill-teal-700 dark:fill-teal-300 tabular-nums"
                      >
                        M<tspan dy="3" fontSize="8.5">c</tspan><tspan dy="-3"> = {formatMeters(result.medians.mc, 2)}</tspan>
                      </text>
                    </g>
                  </g>
                )}

                {/* Triangle Fill with subtle gradient */}
                <polygon
                  points={`${pA.x},${pA.y} ${pB.x},${pB.y} ${pC.x},${pC.y}`}
                  fill="#0ea5e9"
                  fillOpacity="0.06"
                />

                {/* Triangle Sides */}
                {/* Side AC (b) */}
                <line
                  x1={pA.x}
                  y1={pA.y}
                  x2={pC.x}
                  y2={pC.y}
                  stroke="#0284c7"
                  strokeWidth="2.5"
                  className="transition-colors hover:stroke-sky-400"
                />
                {/* Side BC (a) */}
                <line
                  x1={pB.x}
                  y1={pB.y}
                  x2={pC.x}
                  y2={pC.y}
                  stroke="#f59e0b"
                  strokeWidth="2.5"
                  className="transition-colors hover:stroke-amber-400"
                />
                {/* Side AB (c = 1m Baseline) */}
                <line
                  x1={pA.x}
                  y1={pA.y}
                  x2={pB.x}
                  y2={pB.y}
                  stroke="#10b981"
                  strokeWidth="4"
                  strokeLinecap="round"
                />

                {/* Baseline Dimension Bracket below AB (cleared below station labels) */}
                <g transform={`translate(0, 36)`}>
                  <line x1={pA.x} y1={pA.y} x2={pA.x} y2={pA.y + 14} stroke="#10b981" strokeWidth="1.5" />
                  <line x1={pB.x} y1={pB.y} x2={pB.x} y2={pB.y + 14} stroke="#10b981" strokeWidth="1.5" />
                  <line x1={pA.x} y1={pA.y + 10} x2={pB.x} y2={pB.y + 10} stroke="#10b981" strokeWidth="1.5" />
                  <rect
                    x={midAB.x - 73}
                    y={pA.y}
                    width="146"
                    height="20"
                    rx="4"
                    className="fill-white dark:fill-slate-900"
                  />
                  <text
                    x={midAB.x}
                    y={pA.y + 10}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className="text-[11px] font-mono font-bold fill-emerald-600 dark:fill-emerald-400 tabular-nums"
                  >
                    c = {Number(result.baseline.toFixed(3))}m (Chuẩn)
                  </text>
                </g>

                {/* Side AC (b) Distance Badge */}
                <g transform={`translate(${midAC.x}, ${midAC.y})`}>
                  <rect
                    x="-55"
                    y="-12"
                    width="110"
                    height="24"
                    rx="6"
                    strokeWidth="1"
                    className="fill-white dark:fill-slate-900 stroke-sky-200 dark:stroke-sky-800"
                  />
                  <text
                    textAnchor="middle"
                    dominantBaseline="central"
                    className="text-[11px] font-mono font-semibold fill-sky-600 dark:fill-sky-400 tabular-nums"
                  >
                    b = {formatMeters(result.distanceAC, 2)}
                  </text>
                </g>

                {/* Side BC (a) Distance Badge */}
                <g transform={`translate(${midBC.x}, ${midBC.y})`}>
                  <rect
                    x="-55"
                    y="-12"
                    width="110"
                    height="24"
                    rx="6"
                    strokeWidth="1"
                    className="fill-white dark:fill-slate-900 stroke-amber-200 dark:stroke-amber-800"
                  />
                  <text
                    textAnchor="middle"
                    dominantBaseline="central"
                    className="text-[11px] font-mono font-semibold fill-amber-600 dark:fill-amber-400 tabular-nums"
                  >
                    a = {formatMeters(result.distanceBC, 2)}
                  </text>
                </g>

                {/* Compact Angle Arcs (font size preserved, labels separated) */}
                {/* Angle A Arc & Wedge */}
                <path d={wedgeAPath} fill="#0284c7" fillOpacity="0.14" stroke="none" />
                <path
                  d={arcAPath}
                  fill="none"
                  stroke="#0284c7"
                  strokeWidth="1.75"
                />
                <text
                  x={labelAPos.x}
                  y={labelAPos.y}
                  textAnchor={labelAPos.anchor}
                  className="text-[12px] font-bold fill-sky-700 dark:fill-sky-300 font-mono tabular-nums"
                >
                  ∠A: {result.angleA.toFixed(1)}°
                </text>

                {/* Angle B Arc & Wedge */}
                <path d={wedgeBPath} fill="#f59e0b" fillOpacity="0.14" stroke="none" />
                <path
                  d={arcBPath}
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="1.75"
                />
                <text
                  x={labelBPos.x}
                  y={labelBPos.y}
                  textAnchor={labelBPos.anchor}
                  className="text-[12px] font-bold fill-amber-700 dark:fill-amber-300 font-mono tabular-nums"
                >
                  ∠B: {result.angleB.toFixed(1)}°
                </text>

                {/* Angle C Label separated from Target C drag badge */}
                <g transform={`translate(${labelCPos.x}, ${labelCPos.y})`}>
                  <rect
                    x="-42"
                    y="-11"
                    width="84"
                    height="22"
                    rx="5"
                    strokeWidth="1"
                    className="fill-white dark:fill-slate-800 stroke-slate-200 dark:stroke-slate-700"
                  />
                  <text
                    textAnchor="middle"
                    dominantBaseline="central"
                    className="text-[11px] font-bold font-mono fill-slate-700 dark:fill-slate-300 tabular-nums"
                  >
                    ∠C: {result.angleC.toFixed(1)}°
                  </text>
                </g>
              </>
            )}

            {/* End A (Đầu A) */}
            <g transform={`translate(${pA.x}, ${pA.y})`}>
              <circle r="7.5" fill="#0284c7" stroke="white" strokeWidth="2.5" />
              <circle r="2.8" fill="white" />
              <text
                x={isNarrowBase ? -6 : 0}
                y="22"
                textAnchor={isNarrowBase ? 'end' : 'middle'}
                className="text-xs font-bold fill-slate-800 dark:fill-slate-200"
              >
                Đầu A (0m)
              </text>
            </g>

            {/* End B (Đầu B) */}
            <g transform={`translate(${pB.x}, ${pB.y})`}>
              <circle r="7.5" fill="#f59e0b" stroke="white" strokeWidth="2.5" />
              <circle r="2.8" fill="white" />
              <text
                x={isNarrowBase ? 6 : 0}
                y="22"
                textAnchor={isNarrowBase ? 'start' : 'middle'}
                className="text-xs font-bold fill-slate-800 dark:fill-slate-200"
              >
                Đầu B ({Number(result.baseline.toFixed(3))}m)
              </text>
            </g>

            {/* Target C (Mục tiêu C - Có thể kéo thả trực quan bằng chuột hoặc cảm ứng) */}
            {result.isValid && (
              <g
                transform={`translate(${pC.x}, ${pC.y})`}
                onPointerDown={handlePointerDownTarget}
                className="cursor-move group"
                style={{ touchAction: 'none' }}
              >
                {/* Generous invisible hit area for effortless touch & mouse dragging */}
                <circle r="30" fill="transparent" />
                {/* Pulsing ring affordance */}
                <circle
                  r="17"
                  fill="#ef4444"
                  fillOpacity="0.15"
                  className="animate-ping group-hover:scale-125 transition-transform pointer-events-none"
                />
                <circle r="11" fill="#ef4444" stroke="white" strokeWidth="2.5" />
                {/* Crosshair inside target */}
                <line x1="-6" y1="0" x2="6" y2="0" stroke="white" strokeWidth="2" className="pointer-events-none" />
                <line x1="0" y1="-6" x2="0" y2="6" stroke="white" strokeWidth="2" className="pointer-events-none" />

                {/* Floating drag tooltip */}
                <g transform="translate(0, -25)" className="opacity-90 group-hover:opacity-100 transition-opacity">
                  <rect
                    x="-45"
                    y="-10"
                    width="90"
                    height="20"
                    rx="4"
                    fill="#1e293b"
                    fillOpacity="0.9"
                  />
                  <text
                    textAnchor="middle"
                    dominantBaseline="central"
                    className="text-[10px] font-medium fill-white pointer-events-none"
                  >
                    Mục tiêu C (Kéo)
                  </text>
                </g>
              </g>
            )}
          </g>
        </svg>

        {/* Drag Hint on canvas */}
        <div className="pointer-events-none absolute bottom-3 left-3 right-3 sm:right-auto sm:left-4 flex items-center gap-2 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 bg-white/80 dark:bg-slate-800/80 backdrop-blur-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700">
          <Move className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
          <span className="truncate">Kéo điểm mục tiêu C để thay đổi vị trí &amp; góc ngắm</span>
        </div>
      </div>

      {showMedians && result.isValid && (
        <div className="px-4 py-2.5 border-t border-teal-200/80 dark:border-teal-900/60 bg-teal-50/70 dark:bg-teal-950/30 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-teal-800 dark:text-teal-200 min-w-0">
            <span className="w-5 border-t-2 border-dashed border-teal-600 dark:border-teal-400 shrink-0" />
            <span className="font-semibold">
              Trung tuyến CM (M<sub className="text-[0.75em]">c</sub>):
            </span>
            <span className="text-teal-700 dark:text-teal-300">
              Khoảng cách từ giao điểm 2 tia laser đến trung điểm thanh ngang
            </span>
          </div>
          <span className="font-mono font-bold text-teal-700 dark:text-teal-300 tabular-nums shrink-0">
            M<sub className="text-[0.75em]">c</sub> = {formatMeters(result.medians.mc, 3)}
          </span>
        </div>
      )}
    </div>
  );
};
