import React, { useEffect, useRef, useState } from 'react';
import { Lock } from 'lucide-react';
import type {
  DeviceMode,
  Slide,
  SlideLayer,
  SliderProject,
  StaticOverlayConfig,
} from '../types/slider';
import {
  resolveLayerForDevice,
  updateLayerPositionForDevice,
  updateLayerWidthForDevice,
} from '../utils/sliderReducer';
import {
  getInAnimationName,
  getKenBurnsAnimation,
  getLoopAnimationName,
  getScrimBackground,
  LayerVisualContent,
  ParticleOverlay,
  ShapeDividerSvg,
} from './SlideVisualEffects';

interface EditorCanvasProps {
  project: SliderProject;
  slide: Slide;
  staticOverlay?: StaticOverlayConfig;
  isEditingStaticOverlay?: boolean;
  device: DeviceMode;
  selectedLayerId: string | null;
  playKey: number;
  showGrid: boolean;
  onSelectLayer: (id: string | null) => void;
  onUpdateLayer: (updated: SlideLayer) => void;
  onDeleteLayer: (id: string) => void;
}

export function EditorCanvas({
  project,
  slide,
  staticOverlay,
  isEditingStaticOverlay = false,
  device,
  selectedLayerId,
  playKey,
  showGrid,
  onSelectLayer,
  onUpdateLayer,
  onDeleteLayer,
}: EditorCanvasProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [stageWidthPx, setStageWidthPx] = useState<number>(project.width);
  const [snapGuides, setSnapGuides] = useState<{ x: boolean; y: boolean }>({ x: false, y: false });
  const [bgImgError, setBgImgError] = useState(false);

  const editableLayers = isEditingStaticOverlay
    ? staticOverlay?.layers || []
    : slide.layers;

  useEffect(() => {
    setBgImgError(false);
  }, [slide.background.imageUrl]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) setStageWidthPx(w);
    };
    measure();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }
    return undefined;
  }, [device]);

  // Keyboard nudge & delete for selected layer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (!selectedLayerId) return;
      const layer = editableLayers.find((l) => l.id === selectedLayerId);
      if (!layer || layer.locked) return;

      const geo = resolveLayerForDevice(layer, device);
      const step = e.shiftKey ? 3 : 0.8;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onUpdateLayer(updateLayerPositionForDevice(layer, device, geo.x - step, geo.y));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onUpdateLayer(updateLayerPositionForDevice(layer, device, geo.x + step, geo.y));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        onUpdateLayer(updateLayerPositionForDevice(layer, device, geo.x, geo.y - step));
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        onUpdateLayer(updateLayerPositionForDevice(layer, device, geo.x, geo.y + step));
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        onDeleteLayer(layer.id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedLayerId, editableLayers, device, onUpdateLayer, onDeleteLayer]);

  const startDrag = (e: React.PointerEvent, layer: SlideLayer) => {
    e.stopPropagation();
    onSelectLayer(layer.id);
    if (layer.locked || !stageRef.current) return;

    const rect = stageRef.current.getBoundingClientRect();
    const startGeo = resolveLayerForDevice(layer, device);
    const startClientX = e.clientX;
    const startClientY = e.clientY;

    const handleMove = (moveEvent: PointerEvent) => {
      const dxPct = ((moveEvent.clientX - startClientX) / rect.width) * 100;
      const dyPct = ((moveEvent.clientY - startClientY) / rect.height) * 100;

      let nextX = startGeo.x + dxPct;
      let nextY = startGeo.y + dyPct;

      // Soft snap to center or 7% editorial margin
      const centerX = nextX + startGeo.width / 2;
      const snapCenterX = Math.abs(centerX - 50) < 1.5;
      const snapCenterY = Math.abs(nextY - 46) < 1.5;
      if (snapCenterX) nextX = 50 - startGeo.width / 2;
      if (Math.abs(nextX - 7) < 1.2) nextX = 7;

      setSnapGuides({ x: snapCenterX, y: snapCenterY });
      onUpdateLayer(updateLayerPositionForDevice(layer, device, nextX, nextY));
    };

    const handleUp = () => {
      setSnapGuides({ x: false, y: false });
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const startResize = (e: React.PointerEvent, layer: SlideLayer) => {
    e.stopPropagation();
    if (layer.locked || !stageRef.current) return;

    const rect = stageRef.current.getBoundingClientRect();
    const startGeo = resolveLayerForDevice(layer, device);
    const startClientX = e.clientX;

    const handleMove = (moveEvent: PointerEvent) => {
      const dxPct = ((moveEvent.clientX - startClientX) / rect.width) * 100;
      onUpdateLayer(updateLayerWidthForDevice(layer, device, startGeo.width + dxPct));
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const stageWidthStyle =
    device === 'mobile' ? '390px' : device === 'tablet' ? '768px' : '100%';
  const baselineWidth = device === 'mobile' ? 390 : device === 'tablet' ? 768 : project.width;
  const fontScaleRatio = Math.min(1, Math.max(0.68, stageWidthPx / baselineWidth));
  const stageHeightPx =
    device === 'mobile'
      ? Math.min(project.mobileHeight, 440)
      : device === 'tablet'
      ? Math.min(project.tabletHeight, 440)
      : Math.min(project.height, 455);

  const kbAnim =
    playKey > 0 && !isEditingStaticOverlay
      ? getKenBurnsAnimation(slide.background.kenBurns, slide.background.kenBurnsDurationSec)
      : undefined;

  const renderInteractiveLayer = (
    layer: SlideLayer,
    baseZIndex: number,
    accent: 'blue' | 'indigo'
  ) => {
    const geo = resolveLayerForDevice(layer, device);
    if (geo.hidden) return null;

    const isSelected = layer.id === selectedLayerId;
    const inAnimName = playKey > 0 ? getInAnimationName(layer.animation.inEffect) : 'none';
    const loopAnimName = playKey > 0 ? getLoopAnimationName(layer.animation.loopEffect) : 'none';

    const animList: string[] = [];
    if (inAnimName !== 'none') {
      animList.push(
        `${inAnimName} ${layer.animation.durationMs}ms ${layer.animation.easing} ${layer.animation.delayMs}ms both`
      );
    }
    if (loopAnimName !== 'none') {
      const loopDelay = layer.animation.delayMs + layer.animation.durationMs;
      animList.push(
        `${loopAnimName} ${layer.animation.loopDurationMs}ms ease-in-out ${loopDelay}ms infinite`
      );
    }

    const outlineClass =
      accent === 'indigo'
        ? 'outline-2 outline-indigo-500 outline-offset-2'
        : 'outline-2 outline-blue-500 outline-offset-2';
    const badgeClass = accent === 'indigo' ? 'bg-indigo-600' : 'bg-blue-600';
    const handleBorderClass = accent === 'indigo' ? 'border-indigo-600' : 'border-blue-600';

    return (
      <div
        key={`${layer.id}-${playKey}`}
        data-testid={`canvas-layer-${layer.id}`}
        onPointerDown={(e) => startDrag(e, layer)}
        onClick={(e) => {
          e.stopPropagation();
          onSelectLayer(layer.id);
        }}
        className={`group absolute select-none ${
          layer.locked ? 'cursor-not-allowed' : 'cursor-move'
        } ${
          isSelected
            ? outlineClass
            : 'hover:outline-1 hover:outline-dashed hover:outline-white/75'
        }`}
        style={{
          left: `${geo.x}%`,
          top: `${geo.y}%`,
          width: `${geo.width}%`,
          zIndex: baseZIndex + layer.zIndex,
          animation: animList.length > 0 ? animList.join(', ') : undefined,
        }}
      >
        <LayerVisualContent
          layer={layer}
          resolvedFontSize={Math.max(11, Math.round(geo.fontSize * fontScaleRatio))}
          playKey={playKey}
        />

        {isSelected && (
          <>
            <span
              className={`pointer-events-none absolute -top-6 left-0 flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium text-white whitespace-nowrap shadow-sm ${badgeClass}`}
            >
              {layer.locked && <Lock className="h-2.5 w-2.5" />}
              {layer.name} · {Math.round(geo.x)}%, {Math.round(geo.y)}%
            </span>
            {!layer.locked && (
              <button
                type="button"
                aria-label={`Resize ${layer.name} width`}
                onPointerDown={(e) => startResize(e, layer)}
                className={`absolute -right-2 top-1/2 h-6 w-2.5 -translate-y-1/2 cursor-ew-resize rounded-sm border bg-white shadow-sm ${handleBorderClass}`}
              />
            )}
          </>
        )}
      </div>
    );
  };

  const renderNonInteractiveReferenceLayer = (
    layer: SlideLayer,
    baseZIndex: number,
    opacityClass: string,
    dashedHint = false
  ) => {
    const geo = resolveLayerForDevice(layer, device);
    if (geo.hidden) return null;

    return (
      <div
        key={`ref-${layer.id}`}
        aria-hidden="true"
        className={`pointer-events-none absolute select-none ${opacityClass} ${
          dashedHint ? 'outline-1 outline-dashed outline-indigo-300/60 outline-offset-1' : ''
        }`}
        style={{
          left: `${geo.x}%`,
          top: `${geo.y}%`,
          width: `${geo.width}%`,
          zIndex: baseZIndex + layer.zIndex,
        }}
      >
        <LayerVisualContent
          layer={layer}
          resolvedFontSize={Math.max(11, Math.round(geo.fontSize * fontScaleRatio))}
          playKey={0}
        />
      </div>
    );
  };

  const showLiveOverlayPreviewOnSlide =
    !isEditingStaticOverlay &&
    Boolean(staticOverlay?.enabled) &&
    Boolean(staticOverlay?.showInEditor) &&
    (staticOverlay?.layers.length || 0) > 0;

  return (
    <div
      className="relative flex flex-1 flex-col items-center justify-center overflow-auto bg-slate-200/70 p-4 sm:p-6"
      onClick={() => onSelectLayer(null)}
    >
      <div className="mb-2.5 flex w-full max-w-[1160px] items-center justify-between gap-4 text-xs text-slate-500">
        <span className="truncate font-medium text-slate-700">
          {isEditingStaticOverlay ? (
            <>
              <span className="font-semibold text-indigo-700">Static Overlay</span>
              <span className="mx-1.5 text-slate-400">on {slide.title}</span>
            </>
          ) : (
            slide.title
          )}
          <span className="mx-2 text-slate-300">/</span>
          <span className="tabular-nums text-slate-500">
            {device === 'desktop'
              ? `${project.width} × ${project.height}px`
              : device === 'tablet'
              ? `768 × ${project.tabletHeight}px`
              : `390 × ${project.mobileHeight}px`}
          </span>
        </span>
        <span className="hidden xl:inline shrink-0 whitespace-nowrap text-slate-500">
          {isEditingStaticOverlay
            ? 'Pinned over all slides · Empty space clicks through'
            : showLiveOverlayPreviewOnSlide
            ? 'Static Overlay preview active · Drag slide layers to position'
            : 'Drag layers to reposition · Drag right handle to resize · Arrow keys to nudge'}
        </span>
      </div>

      {/* Responsive Stage Frame */}
      <div
        ref={stageRef}
        data-testid="slider-editor-canvas"
        className={`relative overflow-hidden rounded-lg border bg-slate-950 shadow-lg transition-all duration-200 ${
          isEditingStaticOverlay
            ? 'border-indigo-400 ring-2 ring-indigo-500/20'
            : 'border-slate-300'
        }`}
        style={{
          width: stageWidthStyle,
          maxWidth: device === 'desktop' ? '1160px' : stageWidthStyle,
          height: `${stageHeightPx}px`,
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelectLayer(null);
        }}
      >
        {/* Background Layer (Active slide serves as reference backdrop in Static Overlay mode) */}
        <div
          key={`bg-${slide.id}-${playKey}`}
          className={`absolute inset-0 transition-opacity ${
            isEditingStaticOverlay ? 'opacity-70' : 'opacity-100'
          }`}
          style={{
            backgroundColor: slide.background.color,
            backgroundImage:
              slide.background.type === 'gradient' ? slide.background.gradient : undefined,
            animation: kbAnim,
          }}
        >
          {slide.background.type === 'image' && slide.background.imageUrl && !bgImgError && (
            <img
              src={slide.background.imageUrl}
              alt={slide.background.imageAlt || slide.title}
              referrerPolicy="no-referrer"
              onError={() => setBgImgError(true)}
              className="h-full w-full object-cover select-none pointer-events-none"
              style={{
                objectPosition: `${slide.background.focalX}% ${slide.background.focalY}%`,
              }}
            />
          )}
        </div>

        {/* Contrast Scrim */}
        <div
          className="pointer-events-none absolute inset-0 z-[2]"
          style={{ background: getScrimBackground(slide.background) }}
        />

        {/* Particles */}
        <ParticleOverlay preset={slide.particles} />

        {/* Alignment Grid Overlay */}
        {showGrid && (
          <div
            className="pointer-events-none absolute inset-0 z-[6]"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.09) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.09) 1px, transparent 1px)',
              backgroundSize: '8.333% 10%',
            }}
          />
        )}

        {/* Snap Alignment Guides */}
        {snapGuides.x && (
          <div className="pointer-events-none absolute inset-y-0 left-1/2 z-40 w-px bg-blue-400" />
        )}
        {snapGuides.y && (
          <div className="pointer-events-none absolute inset-x-0 top-1/2 z-40 h-px bg-blue-400" />
        )}

        {/* Shape Dividers */}
        <ShapeDividerSvg config={slide.topDivider} position="top" />
        <ShapeDividerSvg config={slide.bottomDivider} position="bottom" />

        {/* Regular Slide Layers (Interactive in Slide Mode, Dimmed Reference in Static Overlay Mode) */}
        {isEditingStaticOverlay
          ? slide.layers
              .slice()
              .sort((a, b) => a.zIndex - b.zIndex)
              .map((layer) => renderNonInteractiveReferenceLayer(layer, 10, 'opacity-40'))
          : slide.layers
              .slice()
              .sort((a, b) => a.zIndex - b.zIndex)
              .map((layer) => renderInteractiveLayer(layer, 15, 'blue'))}

        {/* Static Overlay Layers (Interactive in Overlay Mode, Ghost Reference in Slide Mode if showInEditor is enabled) */}
        {isEditingStaticOverlay && staticOverlay
          ? staticOverlay.layers
              .slice()
              .sort((a, b) => a.zIndex - b.zIndex)
              .map((layer) => renderInteractiveLayer(layer, 25, 'indigo'))
          : showLiveOverlayPreviewOnSlide && staticOverlay
          ? (
              <div
                data-testid="canvas-static-overlay-preview"
                className="pointer-events-none absolute inset-0 z-[25]"
              >
                {staticOverlay.layers
                  .slice()
                  .sort((a, b) => a.zIndex - b.zIndex)
                  .map((layer) =>
                    renderNonInteractiveReferenceLayer(layer, 25, 'opacity-95', true)
                  )}
              </div>
            )
          : null}
      </div>
    </div>
  );
}
