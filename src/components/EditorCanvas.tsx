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
  computeLayerWidthCss,
  formatLayerWidthLabel,
  resolveLayerForDevice,
  resolveSliderLayout,
  updateLayerPositionForDevice,
  updateLayerWidthConfigForDevice,
} from '../utils/sliderReducer';
import {
  getInAnimationName,
  getKenBurnsAnimation,
  getLoopAnimationName,
  getScrimBackground,
  getStaticOverlayBackdropStyle,
  LayerVisualContent,
  ParticleOverlay,
  ShapeDividerSvg,
  SlideBackdropMedia,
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
  onUpdateLayer: (updated: SlideLayer, options?: { skipHistory?: boolean }) => void;
  onRecordHistorySnapshot?: () => void;
  onDeleteLayer: (id: string) => void;
}

export const EditorCanvas = React.memo(function EditorCanvas({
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
  onRecordHistorySnapshot,
  onDeleteLayer,
}: EditorCanvasProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const contentBoxRef = useRef<HTMLDivElement | null>(null);
  const activePointerCleanupRef = useRef<(() => void) | null>(null);
  const [stageWidthPx, setStageWidthPx] = useState<number>(project.width);
  const [snapGuides, setSnapGuides] = useState<{ x: boolean; y: boolean }>({ x: false, y: false });
  const [bgImgError, setBgImgError] = useState(false);

  useEffect(() => {
    return () => {
      activePointerCleanupRef.current?.();
      activePointerCleanupRef.current = null;
    };
  }, []);

  const layout = resolveSliderLayout(project);
  const isFullWidthDesktop = layout.mode === 'fullwidth' && device === 'desktop';
  const fullViewportRef = Math.max(1600, layout.contentMaxWidth + 240);
  const contentBoxPct = Math.min(
    88,
    Math.max(50, Math.round((layout.contentMaxWidth / fullViewportRef) * 1000) / 10)
  );

  const editableLayers = isEditingStaticOverlay
    ? staticOverlay?.layers || []
    : slide.layers;

  useEffect(() => {
    setBgImgError(false);
  }, [slide.background.imageUrl]);

  useEffect(() => {
    const el = contentBoxRef.current || stageRef.current;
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
  }, [device, isFullWidthDesktop, contentBoxPct]);

  // Keyboard nudge & delete for selected layer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (document.querySelector('[role="dialog"]')) return;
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

  const stageWidthStyle =
    device === 'mobile'
      ? 'min(100%, 390px)'
      : device === 'tablet'
      ? 'min(100%, 768px)'
      : '100%';
  const baselineWidth =
    device === 'mobile'
      ? 390
      : device === 'tablet'
      ? 768
      : isFullWidthDesktop
      ? layout.contentMaxWidth
      : project.width;
  const fontScaleRatio = Math.min(1, Math.max(0.58, stageWidthPx / baselineWidth));
  const stageHeightPx =
    device === 'mobile'
      ? Math.min(project.mobileHeight, 440)
      : device === 'tablet'
      ? Math.min(project.tabletHeight, 440)
      : Math.min(project.height, 455);

  const startDrag = (e: React.PointerEvent, layer: SlideLayer) => {
    e.stopPropagation();
    onSelectLayer(layer.id);
    const measureEl = contentBoxRef.current || stageRef.current;
    if (layer.locked || !measureEl) return;

    activePointerCleanupRef.current?.();

    const rect = measureEl.getBoundingClientRect();
    const layerRect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const renderedWidthPct = rect.width > 0 ? (layerRect.width / rect.width) * 100 : layer.width;
    const startGeo = resolveLayerForDevice(layer, device);
    const startClientX = e.clientX;
    const startClientY = e.clientY;
    let recordedSnapshot = false;
    let rafId = 0;
    let pendingEvent: PointerEvent | null = null;
    let lastGuideX = false;
    let lastGuideY = false;

    const flushDrag = () => {
      rafId = 0;
      const moveEvent = pendingEvent;
      if (!moveEvent) return;
      pendingEvent = null;

      if (!recordedSnapshot) {
        onRecordHistorySnapshot?.();
        recordedSnapshot = true;
      }
      const dxPct = rect.width > 0 ? ((moveEvent.clientX - startClientX) / rect.width) * 100 : 0;
      const dyPct = rect.height > 0 ? ((moveEvent.clientY - startClientY) / rect.height) * 100 : 0;

      let nextX = startGeo.x + dxPct;
      let nextY = startGeo.y + dyPct;

      // Soft snap to center or 7% editorial margin
      const centerX = nextX + renderedWidthPct / 2;
      const snapCenterX = Math.abs(centerX - 50) < 1.5;
      const snapCenterY = Math.abs(nextY - 46) < 1.5;
      if (snapCenterX) nextX = 50 - renderedWidthPct / 2;
      if (Math.abs(nextX - 7) < 1.2) nextX = 7;

      if (snapCenterX !== lastGuideX || snapCenterY !== lastGuideY) {
        lastGuideX = snapCenterX;
        lastGuideY = snapCenterY;
        setSnapGuides({ x: snapCenterX, y: snapCenterY });
      }
      onUpdateLayer(updateLayerPositionForDevice(layer, device, nextX, nextY), {
        skipHistory: true,
      });
    };

    const handleMove = (moveEvent: PointerEvent) => {
      pendingEvent = moveEvent;
      if (!rafId) {
        rafId = window.requestAnimationFrame(flushDrag);
      }
    };

    const cleanup = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      pendingEvent = null;
      if (lastGuideX || lastGuideY) {
        setSnapGuides({ x: false, y: false });
      }
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', cleanup);
      window.removeEventListener('pointercancel', cleanup);
      if (activePointerCleanupRef.current === cleanup) {
        activePointerCleanupRef.current = null;
      }
    };

    activePointerCleanupRef.current = cleanup;
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', cleanup);
    window.addEventListener('pointercancel', cleanup);
  };

  const startResize = (e: React.PointerEvent, layer: SlideLayer) => {
    e.stopPropagation();
    const measureEl = contentBoxRef.current || stageRef.current;
    if (layer.locked || !measureEl) return;

    activePointerCleanupRef.current?.();

    const rect = measureEl.getBoundingClientRect();
    const parentLayerEl = (e.currentTarget as HTMLElement).parentElement;
    const startPixelWidth = parentLayerEl ? parentLayerEl.getBoundingClientRect().width : 200;
    const startGeo = resolveLayerForDevice(layer, device);
    const startClientX = e.clientX;
    let recordedSnapshot = false;
    let rafId = 0;
    let pendingEvent: PointerEvent | null = null;

    const flushResize = () => {
      rafId = 0;
      const moveEvent = pendingEvent;
      if (!moveEvent) return;
      pendingEvent = null;

      if (!recordedSnapshot) {
        onRecordHistorySnapshot?.();
        recordedSnapshot = true;
      }
      const dxPx = moveEvent.clientX - startClientX;
      const dxPct = rect.width > 0 ? (dxPx / rect.width) * 100 : 0;

      if (startGeo.widthMode === 'fixed' || startGeo.widthMode === 'auto') {
        const nextPx = Math.round((startPixelWidth + dxPx) / fontScaleRatio);
        onUpdateLayer(
          updateLayerWidthConfigForDevice(layer, device, {
            widthMode: 'fixed',
            fixedWidthPx: nextPx,
          }),
          { skipHistory: true }
        );
      } else if (startGeo.widthMode === 'range') {
        const nextPct = Math.round((startGeo.width + dxPct) * 10) / 10;
        const targetUnscaledPx = Math.round((startPixelWidth + dxPx) / fontScaleRatio);
        const patch: { width: number; minWidthPx?: number; maxWidthPx?: number } = {
          width: nextPct,
        };
        if (targetUnscaledPx > startGeo.maxWidthPx) {
          patch.maxWidthPx = targetUnscaledPx;
        } else if (targetUnscaledPx < startGeo.minWidthPx) {
          patch.minWidthPx = targetUnscaledPx;
        }
        onUpdateLayer(updateLayerWidthConfigForDevice(layer, device, patch), {
          skipHistory: true,
        });
      } else {
        onUpdateLayer(
          updateLayerWidthConfigForDevice(layer, device, {
            width: startGeo.width + dxPct,
          }),
          { skipHistory: true }
        );
      }
    };

    const handleMove = (moveEvent: PointerEvent) => {
      pendingEvent = moveEvent;
      if (!rafId) {
        rafId = window.requestAnimationFrame(flushResize);
      }
    };

    const cleanup = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      pendingEvent = null;
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', cleanup);
      window.removeEventListener('pointercancel', cleanup);
      if (activePointerCleanupRef.current === cleanup) {
        activePointerCleanupRef.current = null;
      }
    };

    activePointerCleanupRef.current = cleanup;
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', cleanup);
    window.addEventListener('pointercancel', cleanup);
  };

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

    const widthCss = computeLayerWidthCss(geo, fontScaleRatio);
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
        data-width-mode={geo.widthMode}
        onPointerDown={(e) => startDrag(e, layer)}
        onClick={(e) => {
          e.stopPropagation();
          onSelectLayer(layer.id);
        }}
        className={`group absolute select-none touch-none ${
          layer.locked ? 'cursor-not-allowed' : 'cursor-move'
        } ${
          isSelected
            ? outlineClass
            : 'hover:outline-1 hover:outline-dashed hover:outline-white/75'
        }`}
        style={{
          left: `${geo.x}%`,
          top: `${geo.y}%`,
          ...widthCss,
          zIndex: baseZIndex + layer.zIndex,
          animation: animList.length > 0 ? animList.join(', ') : undefined,
        }}
      >
        <LayerVisualContent
          layer={layer}
          resolvedFontSize={Math.max(11, Math.round(geo.fontSize * fontScaleRatio))}
          resolvedLineHeight={geo.lineHeight}
          resolvedTextAlign={geo.textAlign}
          resolvedPaddingX={Math.round(geo.paddingX * fontScaleRatio)}
          resolvedPaddingY={Math.round(geo.paddingY * fontScaleRatio)}
          resolvedHeight={
            geo.height !== undefined
              ? layer.type === 'shape' && geo.height <= 12
                ? geo.height
                : Math.max(20, Math.round(geo.height * fontScaleRatio))
              : undefined
          }
          playKey={playKey}
        />

        {isSelected && (
          <>
            <span
              className={`pointer-events-none absolute -top-6 left-0 flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium text-white whitespace-nowrap shadow-sm tabular-nums ${badgeClass}`}
            >
              {layer.locked && <Lock className="h-2.5 w-2.5" />}
              {layer.name} · {formatLayerWidthLabel(geo)} · {geo.fontSize}px
            </span>
            {!layer.locked && (
              <button
                type="button"
                aria-label={`Resize ${layer.name} width`}
                onPointerDown={(e) => startResize(e, layer)}
                className={`absolute -right-2 top-1/2 h-7 w-3 -translate-y-1/2 cursor-ew-resize touch-none rounded-sm border bg-white shadow-sm before:absolute before:-inset-2.5 before:content-[''] ${handleBorderClass}`}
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
    const widthCss = computeLayerWidthCss(geo, fontScaleRatio);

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
          ...widthCss,
          zIndex: baseZIndex + layer.zIndex,
        }}
      >
        <LayerVisualContent
          layer={layer}
          resolvedFontSize={Math.max(11, Math.round(geo.fontSize * fontScaleRatio))}
          resolvedLineHeight={geo.lineHeight}
          resolvedTextAlign={geo.textAlign}
          resolvedPaddingX={Math.round(geo.paddingX * fontScaleRatio)}
          resolvedPaddingY={Math.round(geo.paddingY * fontScaleRatio)}
          resolvedHeight={
            geo.height !== undefined
              ? layer.type === 'shape' && geo.height <= 12
                ? geo.height
                : Math.max(20, Math.round(geo.height * fontScaleRatio))
              : undefined
          }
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
      className="relative flex flex-1 min-h-0 flex-col items-center overflow-auto bg-slate-200/70 p-4 sm:p-6"
      onClick={() => onSelectLayer(null)}
    >
      <div
        className={`my-auto flex w-full shrink-0 flex-col items-center ${
          isFullWidthDesktop ? 'max-w-full' : 'max-w-[1160px]'
        }`}
      >
        <div className="mb-2.5 flex w-full shrink-0 items-center justify-between gap-4 text-xs text-slate-500">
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
                ? isFullWidthDesktop
                  ? `Full-Width · ${
                      layout.contentWidthMode === 'theme'
                        ? `Theme Width (${layout.contentMaxWidth}px)`
                        : `${layout.contentMaxWidth}px Box`
                    } × ${project.height}px`
                  : `${project.width} × ${project.height}px`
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
          data-layout-mode={layout.mode}
          className={`relative shrink-0 overflow-hidden rounded-lg border bg-slate-950 shadow-lg transition-all duration-200 ${
            isEditingStaticOverlay
              ? 'border-indigo-400 ring-2 ring-indigo-500/20'
              : 'border-slate-300'
          }`}
          style={{
            width: stageWidthStyle,
            maxWidth:
              device === 'desktop'
                ? isFullWidthDesktop
                  ? '100%'
                  : '1160px'
                : '100%',
            height: `${stageHeightPx}px`,
          }}
          onClick={(e) => {
            e.stopPropagation();
            onSelectLayer(null);
          }}
        >
        {/* Background Media Layer (separated from scrim and content layers) */}
        <SlideBackdropMedia
          key={`bg-${slide.id}-${playKey}`}
          background={slide.background}
          alt={slide.background.imageAlt || slide.title}
          kbAnim={kbAnim}
          dimmed={isEditingStaticOverlay}
          imageFailed={bgImgError}
          onImageError={() => setBgImgError(true)}
        />

        {/* Contrast Scrim / Vignette / Gradient Overlay */}
        <div
          data-testid="canvas-scrim-overlay"
          className="pointer-events-none absolute inset-0 z-[2]"
          style={{ background: getScrimBackground(slide.background) }}
        />

        {/* Static Overlay Backdrop Tint & Blur (full stage behind overlay layers) */}
        {(isEditingStaticOverlay || showLiveOverlayPreviewOnSlide) &&
          (() => {
            const overlayBackdrop = getStaticOverlayBackdropStyle(staticOverlay);
            if (!overlayBackdrop) return null;
            return (
              <div
                data-testid="canvas-static-overlay-backdrop"
                className="pointer-events-none absolute inset-0 z-[18]"
                style={overlayBackdrop}
              />
            );
          })()}

        {/* Particles */}
        <ParticleOverlay preset={slide.particles} />

        {/* Shape Dividers (Always full-bleed across the slider) */}
        <ShapeDividerSvg config={slide.topDivider} position="top" />
        <ShapeDividerSvg config={slide.bottomDivider} position="bottom" />

        {/* Centered Inner Content Box (keeps slide layers & Static Overlay inside website width) */}
        <div
          ref={contentBoxRef}
          data-testid="canvas-content-box"
          className="relative z-[10] mx-auto h-full w-full"
          style={{
            maxWidth: isFullWidthDesktop ? `${contentBoxPct}%` : '100%',
          }}
        >
          {/* Full-Width Safe-Area Guide Rails */}
          {isFullWidthDesktop && layout.showSafeAreaGuides && (
            <div
              data-testid="canvas-safe-area-guides"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[32] border-x border-dashed border-sky-300/80"
            >
              <span className="absolute right-2 top-2 rounded bg-slate-950/70 px-1.5 py-0.5 text-[10px] font-medium text-sky-200 tabular-nums backdrop-blur-xs">
                {layout.contentWidthMode === 'theme'
                  ? `Theme Safe Area (${layout.contentMaxWidth}px)`
                  : `Safe Area · ${layout.contentMaxWidth}px`}
              </span>
            </div>
          )}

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
      </div>
    </div>
  );
});
