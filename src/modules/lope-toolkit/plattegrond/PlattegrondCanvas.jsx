import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ItemGlyphSVG } from './svgGlyphs';
import { getVenueFloorFill, getDefaultActiveLineModes, getVenueViewBox } from './venueLines';
import {
  clampMaterialPlacementToVenue,
  MAX_MATERIAL_SCALE,
  MIN_MATERIAL_SCALE,
  getMaterialScale,
  getMinSymbolSize,
  getPlacementCenter,
  getPlacementDimensions,
  getSymbolPlacementSize,
  getTextLayout,
  getTextLinePositions,
  isTextPlacement,
  resetMaterialPlacement,
  resizeMaterialPlacement,
} from './plannerUtils';

/**
 * PlattegrondCanvas — pure SVG floor plan editor.
 *
 * Design principles:
 * - Single SVG with viewBox in meters (1 unit = 1 meter)
 * - All rendering (venue lines, materials) as SVG elements
 * - Direct manipulation: drag to move, handle to rotate
 * - Snap-to-grid for precise placement
 * - Symbol items have a minimum visual size so they stay visible
 *
 * Coordinate system:
 * - SVG user units = meters
 * - viewBox="0 0 {venueWidth} {venueHeight}"
 * - Y axis points down (standard SVG)
 */

const SNAP_GRID = 0.25; // meters
const ROTATE_HANDLE_RADIUS = 0.4; // meters

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
const snap = (v, grid = SNAP_GRID) => Math.round(v / grid) * grid;

// ---------------------------------------------------------------------------
// Venue line renderer
// ---------------------------------------------------------------------------

const VenueLineElements = ({ elements }) => {
  return elements.map((el, i) => {
    const key = `venue-${i}`;
    const common = {
      stroke: el.stroke,
      strokeWidth: el.strokeWidth,
      fill: el.fill,
      strokeDasharray: el.dash,
      transform: el.transform,
    };

    switch (el.type) {
      case 'rect':
        return <rect key={key} x={el.x} y={el.y} width={el.width} height={el.height} rx={el.rx} {...common} />;
      case 'line':
        return <line key={key} x1={el.x1} y1={el.y1} x2={el.x2} y2={el.y2} {...common} />;
      case 'circle':
        return <circle key={key} cx={el.cx} cy={el.cy} r={el.r} {...common} />;
      case 'ellipse':
        return <ellipse key={key} cx={el.cx} cy={el.cy} rx={el.rx} ry={el.ry} {...common} />;
      case 'path':
        return <path key={key} d={el.d} {...common} />;
      default:
        return null;
    }
  });
};

// ---------------------------------------------------------------------------
// Placement renderer
// ---------------------------------------------------------------------------

const PlacementElement = ({
  placement,
  item,
  isSelected,
  onPointerDown,
  onSelectPlacement = () => {},
  readOnly = false,
  minSymbolSize = 0.6,
}) => {
  if (!item) return null;

  const isFootprint = item.renderMode === 'footprint';
  const color = item.color || '#9ca3af';
  const interactionProps = readOnly ? {} : {
    tabIndex: 0,
    role: 'button',
    'aria-label': `${item.nameNl} op de plattegrond`,
    'aria-pressed': isSelected,
    onFocus: () => onSelectPlacement(placement.id),
  };

  // Center point of the placement
  const centerX = placement.xM + placement.widthM / 2;
  const centerY = placement.yM + placement.heightM / 2;

  if (isFootprint) {
    // Footprint: drawn to scale, anchored at top-left with rotation around center
    return (
      <g
        {...interactionProps}
        onPointerDown={(e) => onPointerDown(e, placement)}
        style={{ cursor: 'grab' }}
      >
        {/* Selection highlight */}
        {isSelected && (
          <rect
            x={placement.xM - 0.1}
            y={placement.yM - 0.1}
            width={placement.widthM + 0.2}
            height={placement.heightM + 0.2}
            fill="none"
            stroke="#2563eb"
            strokeWidth={0.06}
            strokeDasharray="0.2 0.1"
            rx={0.1}
            transform={`rotate(${placement.rotation} ${centerX} ${centerY})`}
          />
        )}
        <ItemGlyphSVG
          item={placement.colorOverride ? { ...item, color: placement.colorOverride } : item}
          x={placement.xM}
          y={placement.yM}
          width={placement.widthM}
          height={placement.heightM}
          rotation={placement.rotation}
        />
        {/* Invisible hit area for easier grabbing */}
        <rect
          x={placement.xM}
          y={placement.yM}
          width={placement.widthM}
          height={placement.heightM}
          fill="transparent"
          transform={`rotate(${placement.rotation} ${centerX} ${centerY})`}
        />
      </g>
    );
  }

  // Symbol: fixed visual size centered on the placement point
  const symbolSize = getSymbolPlacementSize(placement, minSymbolSize);
  const halfSize = symbolSize / 2;
  const symbolX = centerX - halfSize;
  const symbolY = centerY - halfSize;

  return (
    <g
      {...interactionProps}
      onPointerDown={(e) => onPointerDown(e, placement)}
      style={{ cursor: 'grab' }}
    >
      {/* Selection ring */}
      {isSelected && (
        <circle
          cx={centerX}
          cy={centerY}
          r={halfSize + 0.15}
          fill="none"
          stroke="#2563eb"
          strokeWidth={0.05}
          strokeDasharray="0.15 0.1"
        />
      )}
      <ItemGlyphSVG
        item={placement.colorOverride ? { ...item, color: placement.colorOverride } : item}
        x={symbolX}
        y={symbolY}
        width={symbolSize}
        height={symbolSize}
        rotation={placement.rotation}
      />
      {/* Larger invisible hit circle for easier grabbing */}
      <circle cx={centerX} cy={centerY} r={halfSize + 0.1} fill="transparent" />
    </g>
  );
};

// ---------------------------------------------------------------------------
// Text placement renderer
// ---------------------------------------------------------------------------

const TextPlacementElement = ({
  placement,
  isSelected,
  onPointerDown,
  onSelectPlacement = () => {},
  readOnly = false,
}) => {
  const layout = getTextLayout(placement.text, placement.fontSize);
  const { widthM: estimatedWidth, heightM: estimatedHeight } = getPlacementDimensions(placement);
  const center = getPlacementCenter(placement);
  const centerX = center.xM;
  const centerY = center.yM;
  const color = placement.color || '#1E293B';
  const fontWeight = placement.fontWeight || 'bold';
  const rotation = placement.rotation || 0;
  const interactionProps = readOnly ? {} : {
    tabIndex: 0,
    role: 'button',
    'aria-label': `Tekstlabel: ${placement.text}`,
    'aria-pressed': isSelected,
    onFocus: () => onSelectPlacement(placement.id),
  };

  return (
    <g
      {...interactionProps}
      onPointerDown={(e) => onPointerDown(e, placement)}
      style={{ cursor: 'grab' }}
    >
      {/* Selection highlight */}
      {isSelected && (
        <rect
          x={centerX - estimatedWidth / 2 - 0.1}
          y={centerY - estimatedHeight / 2 - 0.1}
          width={estimatedWidth + 0.2}
          height={estimatedHeight + 0.2}
          fill="none"
          stroke="#2563eb"
          strokeWidth={0.06}
          strokeDasharray="0.2 0.1"
          rx={0.1}
          transform={`rotate(${rotation} ${centerX} ${centerY})`}
        />
      )}
      <text
        x={centerX}
        y={centerY}
        fontSize={layout.fontSize}
        fill={color}
        fontWeight={fontWeight}
        textAnchor="middle"
        dominantBaseline="middle"
        transform={`rotate(${rotation} ${centerX} ${centerY})`}
        style={{ pointerEvents: 'none', userSelect: 'none' }}
        xmlSpace="preserve"
      >
        {getTextLinePositions(layout, centerX, centerY).map((line, index) => (
          <tspan
            key={`${index}-${line.text}`}
            x={line.x}
            y={line.y}
            dominantBaseline="middle"
          >
            {line.text || ' '}
          </tspan>
        ))}
      </text>
      {/* Invisible hit area */}
      <rect
        x={centerX - estimatedWidth / 2}
        y={centerY - estimatedHeight / 2}
        width={estimatedWidth}
        height={estimatedHeight}
        fill="transparent"
        transform={`rotate(${rotation} ${centerX} ${centerY})`}
      />
    </g>
  );
};

// ---------------------------------------------------------------------------
// Selection overlay (rotate handle, delete button)
// ---------------------------------------------------------------------------

const SelectionOverlay = ({ placement, item, venueDimensions, onRotate, onResize, onResizeKeyDown }) => {
  if (!placement) return null;

  const isText = isTextPlacement(placement);
  if (!isText && !item) return null;

  const center = getPlacementCenter(placement);
  const centerX = center.xM;
  const centerY = center.yM;
  const { widthM, heightM } = getPlacementDimensions(placement);
  const isFootprint = !isText && item?.renderMode === 'footprint';
  const scalePercentage = !isText ? Math.round(getMaterialScale(placement, item) * 100) : 0;

  // Position of the rotate handle (above the item)
  const symbolSize = !isText && !isFootprint
    ? getSymbolPlacementSize(placement, getMinSymbolSize(venueDimensions))
    : 0;
  const handleDistance = isText || isFootprint
    ? Math.max(widthM, heightM) / 2 + 0.8
    : symbolSize / 2 + 0.8;

  const rad = ((placement.rotation - 90) * Math.PI) / 180;
  const handleX = centerX + Math.cos(rad) * handleDistance;
  const handleY = centerY + Math.sin(rad) * handleDistance;

  const halfWidth = isText || isFootprint ? widthM / 2 : symbolSize / 2;
  const halfHeight = isText || isFootprint ? heightM / 2 : symbolSize / 2;
  const rotationRadians = ((placement.rotation || 0) * Math.PI) / 180;
  const resizeX = centerX + halfWidth * Math.cos(rotationRadians) - halfHeight * Math.sin(rotationRadians);
  const resizeY = centerY + halfWidth * Math.sin(rotationRadians) + halfHeight * Math.cos(rotationRadians);

  return (
    <g>
      {/* Line from center to rotate handle */}
      <line
        x1={centerX}
        y1={centerY}
        x2={handleX}
        y2={handleY}
        stroke="#2563eb"
        strokeWidth={0.03}
        strokeDasharray="0.1 0.05"
      />
      {/* Rotate handle */}
      <circle
        cx={handleX}
        cy={handleY}
        r={ROTATE_HANDLE_RADIUS}
        fill="#2563eb"
        stroke="#ffffff"
        strokeWidth={0.05}
        style={{ cursor: 'grab' }}
        onPointerDown={(e) => {
          e.stopPropagation();
          onRotate(e, placement);
        }}
      >
        <title>Slepen om te roteren</title>
      </circle>
      {/* Rotate icon inside handle */}
      <path
        d={`M ${handleX - 0.15} ${handleY} A 0.15 0.15 0 1 1 ${handleX + 0.15} ${handleY}`}
        fill="none"
        stroke="#ffffff"
        strokeWidth={0.04}
        pointerEvents="none"
      />
      <polygon
        points={`${handleX + 0.1},${handleY - 0.1} ${handleX + 0.2},${handleY} ${handleX + 0.1},${handleY + 0.05}`}
        fill="#ffffff"
        pointerEvents="none"
      />
      {!isText && (
        <g
          role="slider"
          tabIndex={0}
          aria-label="Materiaalgrootte"
          aria-valuemin={MIN_MATERIAL_SCALE * 100}
          aria-valuemax={MAX_MATERIAL_SCALE * 100}
          aria-valuenow={scalePercentage}
          aria-valuetext={`${scalePercentage} procent`}
          onKeyDown={(event) => onResizeKeyDown(event, placement)}
          onPointerDown={(event) => {
            event.stopPropagation();
            onResize(event, placement);
          }}
          style={{ cursor: 'nwse-resize' }}
        >
          <title>Slepen of gebruik de pijltjestoetsen om de grootte aan te passen; 0 reset</title>
          <rect
            x={resizeX - 0.22}
            y={resizeY - 0.22}
            width={0.44}
            height={0.44}
            rx={0.08}
            fill="#ffffff"
            stroke="#2563eb"
            strokeWidth={0.05}
          />
          <path
            d={`M ${resizeX - 0.12} ${resizeY + 0.12} L ${resizeX + 0.12} ${resizeY - 0.12} M ${resizeX - 0.12} ${resizeY - 0.02} L ${resizeX - 0.12} ${resizeY - 0.12} L ${resizeX - 0.02} ${resizeY - 0.12} M ${resizeX + 0.02} ${resizeY + 0.12} L ${resizeX + 0.12} ${resizeY + 0.12} L ${resizeX + 0.12} ${resizeY + 0.02}`}
            fill="none"
            stroke="#2563eb"
            strokeWidth={0.045}
            pointerEvents="none"
          />
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------------------
// Grid overlay
// ---------------------------------------------------------------------------

const GridOverlay = ({ width, height, gridSize = 1 }) => {
  const lines = [];
  for (let x = gridSize; x < width; x += gridSize) {
    lines.push(
      <line key={`v${x}`} x1={x} y1={0} x2={x} y2={height} stroke="rgba(0,0,0,0.06)" strokeWidth={0.02} />
    );
  }
  for (let y = gridSize; y < height; y += gridSize) {
    lines.push(
      <line key={`h${y}`} x1={0} y1={y} x2={width} y2={y} stroke="rgba(0,0,0,0.06)" strokeWidth={0.02} />
    );
  }
  return <g pointerEvents="none">{lines}</g>;
};

// ---------------------------------------------------------------------------
// Main canvas component
// ---------------------------------------------------------------------------

export const PlattegrondCanvas = ({
  venue,
  venueDimensions,
  placements,
  inventoryLookup,
  selectedPlacementId,
  onSelectPlacement,
  onUpdatePlacement,
  onDeletePlacement,
  onDuplicatePlacement,
  showGrid = true,
  snapToGrid = true,
  readOnly = false,
  activeLineModes = null,
  floorColor = null,
  className = '',
  ariaLabel = 'Plattegrond',
}) => {
  const svgRef = useRef(null);
  const dragRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const { width, height } = venueDimensions;
  const effectiveLineModes = activeLineModes || getDefaultActiveLineModes(venue, venueDimensions);
  const floorFill = getVenueFloorFill(venue, effectiveLineModes, floorColor);
  const lineElements = venue.buildLineLayers
    ? venue.buildLineLayers(venueDimensions, effectiveLineModes)
    : [];
  const viewBox = getVenueViewBox(venueDimensions, lineElements);

  // Convert screen coordinates to SVG meter coordinates
  const screenToMeters = useCallback((clientX, clientY) => {
    if (!svgRef.current) return null;
    const svg = svgRef.current;
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const transformed = pt.matrixTransform(ctm.inverse());
    return { xM: transformed.x, yM: transformed.y };
  }, []);

  // -------------------------------------------------------------------------
  // Drag handling
  // -------------------------------------------------------------------------

  const handlePlacementPointerDown = useCallback((event, placement) => {
    if (readOnly) return;
    event.stopPropagation();
    const point = screenToMeters(event.clientX, event.clientY);
    if (!point) return;

    // ALT + sleep = dupliceer het item en sleep de kopie (gymspiratie-pattern)
    let targetPlacement = placement;
    if (event.altKey && onDuplicatePlacement) {
      const copy = onDuplicatePlacement(placement);
      if (copy) {
        targetPlacement = copy;
      }
    }

    onSelectPlacement(targetPlacement.id);

    dragRef.current = {
      mode: 'move',
      placementId: targetPlacement.id,
      offsetX: point.xM - targetPlacement.xM,
      offsetY: point.yM - targetPlacement.yM,
      startX: point.xM,
      startY: point.yM,
    };
    setIsDragging(true);
    try {
      svgRef.current?.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture is optional; dragging still works inside the SVG.
    }
  }, [readOnly, screenToMeters, onSelectPlacement, onDuplicatePlacement]);

  const handleRotatePointerDown = useCallback((event, placement) => {
    if (readOnly) return;
    event.stopPropagation();
    const point = screenToMeters(event.clientX, event.clientY);
    if (!point) return;

    const center = getPlacementCenter(placement);
    const centerX = center.xM;
    const centerY = center.yM;

    dragRef.current = {
      mode: 'rotate',
      placementId: placement.id,
      centerX,
      centerY,
      startAngle: Math.atan2(point.yM - centerY, point.xM - centerX),
      startRotation: placement.rotation,
    };
    setIsDragging(true);
    try {
      svgRef.current?.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture is optional; dragging still works inside the SVG.
    }
  }, [readOnly, screenToMeters]);

  const handleResizePointerDown = useCallback((event, placement) => {
    if (readOnly) return;
    event.stopPropagation();
    const point = screenToMeters(event.clientX, event.clientY);
    const item = inventoryLookup[placement.inventoryItemId];
    if (!point || !item) return;

    const center = getPlacementCenter(placement);
    onSelectPlacement(placement.id);
    dragRef.current = {
      mode: 'resize',
      placementId: placement.id,
      centerX: center.xM,
      centerY: center.yM,
      startDistance: Math.max(0.01, Math.hypot(point.xM - center.xM, point.yM - center.yM)),
      startScale: getMaterialScale(placement, item),
      startPlacement: { ...placement },
    };
    setIsDragging(true);
    try {
      svgRef.current?.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture is optional; dragging still works inside the SVG.
    }
  }, [readOnly, screenToMeters, inventoryLookup, onSelectPlacement]);

  const handlePointerMove = useCallback((event) => {
    if (!dragRef.current || readOnly) return;
    const point = screenToMeters(event.clientX, event.clientY);
    if (!point) return;

    const drag = dragRef.current;
    const placement = placements.find((p) => p.id === drag.placementId);
    if (!placement) return;

    if (drag.mode === 'move') {
      let newX = point.xM - drag.offsetX;
      let newY = point.yM - drag.offsetY;

      // SHIFT + sleep = verplaats over een rechte lijn (horizontaal of verticaal)
      // Gymspiratie-pattern: lock naar de as met de grootste beweging
      if (event.shiftKey) {
        const itemStartX = drag.startX - drag.offsetX;
        const itemStartY = drag.startY - drag.offsetY;
        const moveDeltaX = Math.abs(newX - itemStartX);
        const moveDeltaY = Math.abs(newY - itemStartY);
        if (moveDeltaX > moveDeltaY) {
          newY = itemStartY; // lock verticaal — alleen horizontaal bewegen
        } else {
          newX = itemStartX; // lock horizontaal — alleen verticaal bewegen
        }
      }

      if (snapToGrid) {
        newX = snap(newX);
        newY = snap(newY);
      }

      // Clamp de geroteerde bounds, niet alleen de ongeroतेerde rechthoek.
      const clamped = clampMaterialPlacementToVenue(
        { ...placement, xM: newX, yM: newY },
        inventoryLookup[placement.inventoryItemId],
        venueDimensions,
      );
      onUpdatePlacement(placement.id, { xM: clamped.xM, yM: clamped.yM });
    } else if (drag.mode === 'resize') {
      const item = inventoryLookup[placement.inventoryItemId];
      if (!item) return;
      const distance = Math.hypot(point.xM - drag.centerX, point.yM - drag.centerY);
      const rawScale = drag.startScale * (distance / drag.startDistance);
      const nextScale = snapToGrid ? Math.round(rawScale * 20) / 20 : rawScale;
      const resized = resizeMaterialPlacement(drag.startPlacement, item, nextScale, venueDimensions);
      onUpdatePlacement(placement.id, {
        xM: resized.xM,
        yM: resized.yM,
        widthM: resized.widthM,
        heightM: resized.heightM,
        sizeScale: resized.sizeScale,
      });
    } else if (drag.mode === 'rotate') {
      const currentAngle = Math.atan2(point.yM - drag.centerY, point.xM - drag.centerX);
      const deltaAngle = currentAngle - drag.startAngle;
      let newRotation = drag.startRotation + (deltaAngle * 180) / Math.PI;

      // SHIFT + draai = snap naar 15° stappen (gymspiratie-pattern)
      // Of snapToGrid aan staat: ook 15° snapping
      if (event.shiftKey || snapToGrid) {
        newRotation = Math.round(newRotation / 15) * 15;
      }

      // Normalize to -180..180
      while (newRotation > 180) newRotation -= 360;
      while (newRotation < -180) newRotation += 360;

      onUpdatePlacement(placement.id, { rotation: Math.round(newRotation) });
    }
  }, [readOnly, screenToMeters, placements, inventoryLookup, venueDimensions, snapToGrid, onUpdatePlacement]);

  const handlePointerUp = useCallback((event) => {
    if (dragRef.current) {
      try {
        svgRef.current?.releasePointerCapture(event.pointerId);
      } catch {
        // Pointer may have been released already
      }
    }
    dragRef.current = null;
    setIsDragging(false);
  }, []);

  const handleCanvasPointerDown = useCallback(() => {
    if (!readOnly) {
      onSelectPlacement('');
    }
  }, [readOnly, onSelectPlacement]);

  const applyMaterialScale = useCallback((placement, scale) => {
    if (isTextPlacement(placement)) return;
    const item = inventoryLookup[placement.inventoryItemId];
    if (!item) return;
    const resized = resizeMaterialPlacement(placement, item, scale, venueDimensions);
    onUpdatePlacement(placement.id, {
      xM: resized.xM,
      yM: resized.yM,
      widthM: resized.widthM,
      heightM: resized.heightM,
      sizeScale: resized.sizeScale,
    });
  }, [inventoryLookup, venueDimensions, onUpdatePlacement]);

  const resetPlacementScale = useCallback((placement) => {
    if (isTextPlacement(placement)) return;
    const item = inventoryLookup[placement.inventoryItemId];
    if (!item) return;
    const reset = resetMaterialPlacement(placement, item, venueDimensions);
    onUpdatePlacement(placement.id, {
      xM: reset.xM,
      yM: reset.yM,
      widthM: reset.widthM,
      heightM: reset.heightM,
      sizeScale: reset.sizeScale,
    });
  }, [inventoryLookup, venueDimensions, onUpdatePlacement]);

  // -------------------------------------------------------------------------
  // Keyboard shortcuts (Gymkaart-style)
  // Delete/Backspace: remove selected · Arrows: nudge · +/-: scale · 0: reset · Escape: deselect
  // -------------------------------------------------------------------------

  const handleKeyDown = useCallback((event) => {
    if (readOnly || !selectedPlacementId) return;

    const placement = placements.find((p) => p.id === selectedPlacementId);
    if (!placement) return;
    const item = isTextPlacement(placement) ? null : inventoryLookup[placement.inventoryItemId];

    const nudgeAmount = event.shiftKey ? 1.0 : 0.05; // Shift = 1m, default = 5cm
    const nudge = (deltaX, deltaY) => {
      const clamped = clampMaterialPlacementToVenue({
        ...placement,
        xM: placement.xM + deltaX,
        yM: placement.yM + deltaY,
      }, item, venueDimensions);
      onUpdatePlacement(selectedPlacementId, { xM: clamped.xM, yM: clamped.yM });
    };

    switch (event.key) {
      case 'Delete':
      case 'Backspace':
        event.preventDefault();
        onDeletePlacement(selectedPlacementId);
        break;
      case 'ArrowLeft':
        event.preventDefault();
        nudge(-nudgeAmount, 0);
        break;
      case 'ArrowRight':
        event.preventDefault();
        nudge(nudgeAmount, 0);
        break;
      case 'ArrowUp':
        event.preventDefault();
        nudge(0, -nudgeAmount);
        break;
      case 'ArrowDown':
        event.preventDefault();
        nudge(0, nudgeAmount);
        break;
      case '+':
      case '=':
        if (item) {
          event.preventDefault();
          applyMaterialScale(placement, getMaterialScale(placement, item) + 0.1);
        }
        break;
      case '-':
      case '_':
        if (item) {
          event.preventDefault();
          applyMaterialScale(placement, getMaterialScale(placement, item) - 0.1);
        }
        break;
      case '0':
        if (item) {
          event.preventDefault();
          resetPlacementScale(placement);
        }
        break;
      case 'Escape':
        event.preventDefault();
        onSelectPlacement('');
        break;
      default:
        break;
    }
  }, [
    readOnly,
    selectedPlacementId,
    placements,
    inventoryLookup,
    venueDimensions,
    onDeletePlacement,
    onUpdatePlacement,
    onSelectPlacement,
    applyMaterialScale,
    resetPlacementScale,
  ]);

  const handleResizeKeyDown = useCallback((event, placement) => {
    if (readOnly || isTextPlacement(placement)) return;
    const item = inventoryLookup[placement.inventoryItemId];
    if (!item) return;
    const currentScale = getMaterialScale(placement, item);

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowUp':
      case '+':
      case '=':
        event.preventDefault();
        event.stopPropagation();
        applyMaterialScale(placement, currentScale + 0.1);
        break;
      case 'ArrowLeft':
      case 'ArrowDown':
      case '-':
      case '_':
        event.preventDefault();
        event.stopPropagation();
        applyMaterialScale(placement, currentScale - 0.1);
        break;
      case '0':
        event.preventDefault();
        event.stopPropagation();
        resetPlacementScale(placement);
        break;
      default:
        break;
    }
  }, [readOnly, inventoryLookup, applyMaterialScale, resetPlacementScale]);

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  const selectedPlacement = placements.find((p) => p.id === selectedPlacementId);
  const selectedIsText = isTextPlacement(selectedPlacement);
  const selectedItem = selectedPlacement && !selectedIsText
    ? inventoryLookup[selectedPlacement.inventoryItemId]
    : null;

  return (
    <svg
      ref={svgRef}
      viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.width} ${viewBox.height}`}
      role={readOnly ? 'img' : 'group'}
      aria-label={ariaLabel}
      tabIndex={readOnly ? -1 : 0}
      className={`select-none touch-none rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${className}`}
      style={{
        width: '100%',
        height: 'auto',
        aspectRatio: `${viewBox.width} / ${viewBox.height}`,
        display: 'block',
        cursor: isDragging ? 'grabbing' : 'default',
      }}
      onPointerDown={handleCanvasPointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onLostPointerCapture={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onKeyDown={handleKeyDown}
    >
      {/* Venue background dekt ook de goal-padding buiten de speelveldlijn. */}
      <rect
        x={viewBox.x}
        y={viewBox.y}
        width={viewBox.width}
        height={viewBox.height}
        fill={floorFill}
        rx={Math.min(viewBox.width, viewBox.height) * 0.02}
      />

      {/* Grid */}
      {showGrid && <GridOverlay width={width} height={height} gridSize={1} />}

      {/* Venue lines */}
      <VenueLineElements elements={lineElements} />

      {/* Placements (sorted by zIndex) */}
      {[...placements]
        .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
        .map((placement) => {
          if (isTextPlacement(placement)) {
            return (
              <TextPlacementElement
                key={placement.id}
                placement={placement}
                isSelected={placement.id === selectedPlacementId}
                onPointerDown={handlePlacementPointerDown}
                onSelectPlacement={onSelectPlacement}
                readOnly={readOnly}
              />
            );
          }
          return (
            <PlacementElement
              key={placement.id}
              placement={placement}
              item={inventoryLookup[placement.inventoryItemId]}
              isSelected={placement.id === selectedPlacementId}
              onPointerDown={handlePlacementPointerDown}
              onSelectPlacement={onSelectPlacement}
              readOnly={readOnly}
              minSymbolSize={getMinSymbolSize(venueDimensions)}
            />
          );
        })}

      {/* Selection overlay with rotate handle */}
      {!readOnly && selectedPlacement && (selectedItem || selectedIsText) && (
        <SelectionOverlay
          placement={selectedPlacement}
          item={selectedItem}
          venueDimensions={venueDimensions}
          onRotate={handleRotatePointerDown}
          onResize={handleResizePointerDown}
          onResizeKeyDown={handleResizeKeyDown}
        />
      )}
    </svg>
  );
};

export default PlattegrondCanvas;
