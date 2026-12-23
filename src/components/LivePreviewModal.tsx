import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Monitor,
  Pause,
  Play,
  Smartphone,
  Tablet,
  X,
} from 'lucide-react';
import type { DeviceMode, Slide, SliderProject } from '../types/slider';
import {
  computeLayerWidthCss,
  resolveLayerForDevice,
  resolveSliderLayout,
} from '../utils/sliderReducer';
import {
  getInAnimationName,
  getKenBurnsAnimation,
  getLoopAnimationName,
  getScrimBackground,
  getSlideTransitionAnimation,
  getStaticOverlayBackdropStyle,
  LayerVisualContent,
  ParticleOverlay,
  ShapeDividerSvg,
  SlideBackdropMedia,
} from './SlideVisualEffects';

interface LivePreviewModalProps {
  project: SliderProject | null;
  onClose: () => void;
}

export function LivePreviewModal({ project, onClose }: LivePreviewModalProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState<number | null>(null);
  const [transitionDir, setTransitionDir] = useState<'next' | 'prev'>('next');
  const [device, setDevice] = useState<DeviceMode>('desktop');
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [tabHidden, setTabHidden] = useState(
    () => typeof document !== 'undefined' && document.hidden
  );
  const [renderedStageWidth, setRenderedStageWidth] = useState<number>(1200);
  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const transitionTimerRef = useRef<number | null>(null);
  const parallaxRafRef = useRef<number>(0);

  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      if (parallaxRafRef.current) {
        window.cancelAnimationFrame(parallaxRafRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!project) return;
    setActiveIndex(0);
    setPrevIndex(null);
    setTransitionDir('next');
    setIsPlaying(project.controls.autoplay && project.slides.length > 1);
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, [project]);

  useEffect(() => {
    const el = stageContainerRef.current;
    if (!el || !project) return;
    const measure = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) setRenderedStageWidth(w);
    };
    measure();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }
    return undefined;
  }, [project, device]);

  const totalSlides = project?.slides.length || 0;

  const transitionDurationMs = Math.max(
    250,
    Math.min(1500, project?.transitionDurationMs || 600)
  );

  const goTo = useCallback(
    (nextIndex: number, explicitDir?: 'next' | 'prev') => {
      if (!project || totalSlides === 0) return;
      const target = project.controls.loop
        ? ((nextIndex % totalSlides) + totalSlides) % totalSlides
        : Math.min(totalSlides - 1, Math.max(0, nextIndex));
      if (target === activeIndex) return;

      const dir = explicitDir ?? (nextIndex >= activeIndex ? 'next' : 'prev');
      setTransitionDir(dir);
      setPrevIndex(activeIndex);
      setActiveIndex(target);

      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
      transitionTimerRef.current = window.setTimeout(() => {
        setPrevIndex(null);
      }, transitionDurationMs + 60);
    },
    [project, totalSlides, activeIndex, transitionDurationMs]
  );

  // Keyboard navigation
  useEffect(() => {
    if (!project) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (!project.controls.keyboardNavigation) return;
      if (e.key === 'ArrowRight') goTo(activeIndex + 1, 'next');
      if (e.key === 'ArrowLeft') goTo(activeIndex - 1, 'prev');
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [project, activeIndex, goTo, onClose]);

  // Autoplay interval (pauses automatically when tab is hidden or hovered)
  useEffect(() => {
    if (!project || !isPlaying || tabHidden || totalSlides <= 1) return;
    if (project.controls.pauseOnHover && isHovered) return;

    const intervalMs = project.controls.autoplayIntervalMs || 5500;
    const timer = window.setInterval(() => {
      goTo(activeIndex + 1, 'next');
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [project, isPlaying, isHovered, tabHidden, totalSlides, activeIndex, goTo]);

  // Idle next-slide image prefetch for instant transitions without loading all slides upfront
  useEffect(() => {
    if (!project || totalSlides <= 1) return;
    const nextSlide = project.slides[(activeIndex + 1) % totalSlides];
    const nextUrl = nextSlide?.background?.imageUrl;
    if (!nextUrl || nextSlide.background.type === 'color' || nextSlide.background.type === 'gradient') {
      return;
    }
    const prefetch = () => {
      const img = new Image();
      img.decoding = 'async';
      img.src = nextUrl;
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof w.requestIdleCallback === 'function') {
      const idleId = w.requestIdleCallback(prefetch, { timeout: 1200 });
      return () => w.cancelIdleCallback?.(idleId);
    }
    const t = window.setTimeout(prefetch, 250);
    return () => window.clearTimeout(t);
  }, [project, activeIndex, totalSlides]);

  if (!project) return null;

  const currentSlide = project.slides[activeIndex] || project.slides[0];
  if (!currentSlide) return null;

  const layout = resolveSliderLayout(project);
  const isFullWidthDesktop = layout.mode === 'fullwidth' && device === 'desktop';

  const stageWidthStyle =
    device === 'mobile'
      ? 'min(100%, 390px)'
      : device === 'tablet'
      ? 'min(100%, 768px)'
      : '100%';
  const baselineStageWidth =
    device === 'mobile'
      ? 390
      : device === 'tablet'
      ? 768
      : isFullWidthDesktop
      ? layout.contentMaxWidth
      : project.width;
  const effectiveContentWidth = isFullWidthDesktop
    ? Math.min(renderedStageWidth, layout.contentMaxWidth)
    : renderedStageWidth;
  const fluidScale = Math.min(1, Math.max(0.68, effectiveContentWidth / baselineStageWidth));
  const stageHeightPx =
    device === 'mobile'
      ? project.mobileHeight
      : device === 'tablet'
      ? project.tabletHeight
      : Math.min(project.height, 560);

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!currentSlide.parallaxStrength || reducedMotion) return;
    const target = stageContainerRef.current;
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    const px = -nx * currentSlide.parallaxStrength;
    const py = -ny * currentSlide.parallaxStrength;
    if (parallaxRafRef.current) window.cancelAnimationFrame(parallaxRafRef.current);
    parallaxRafRef.current = window.requestAnimationFrame(() => {
      parallaxRafRef.current = 0;
      target.style.setProperty('--ps-px', `${px.toFixed(2)}px`);
      target.style.setProperty('--ps-py', `${py.toFixed(2)}px`);
    });
  };

  const renderSlideFrame = (
    slide: Slide,
    isFocused: boolean,
    keySuffix: string,
    interactive = true
  ) => {
    const kbAnim =
      isFocused && !reducedMotion
        ? getKenBurnsAnimation(slide.background.kenBurns, slide.background.kenBurnsDurationSec)
        : undefined;
    const parallaxTransform =
      isFocused && slide.parallaxStrength > 0 && !reducedMotion
        ? 'scale(1.06) translate3d(var(--ps-px, 0px), var(--ps-py, 0px), 0)'
        : undefined;

    return (
      <div
        key={`${slide.id}-${keySuffix}`}
        className="relative h-full w-full overflow-hidden bg-slate-950"
      >
        {/* Separated Background Media Layer */}
        <SlideBackdropMedia
          background={slide.background}
          alt={slide.background.imageAlt || slide.title}
          kbAnim={kbAnim}
          parallaxTransform={parallaxTransform}
          priority={isFocused ? 'high' : 'low'}
          paused={!isFocused || tabHidden}
        />

        {/* Contrast Scrim / Vignette / Gradient Overlay */}
        <div
          data-testid="preview-scrim-overlay"
          className="pointer-events-none absolute inset-0 z-[2]"
          style={{ background: getScrimBackground(slide.background) }}
        />

        {/* Particles */}
        <ParticleOverlay preset={slide.particles} />

        {/* Shape Dividers */}
        <ShapeDividerSvg config={slide.topDivider} position="top" />
        <ShapeDividerSvg config={slide.bottomDivider} position="bottom" />

        {/* Animated Layers (Boxed inside website content width when full-width) */}
        <div
          data-testid="preview-content-box"
          className="relative z-[10] mx-auto h-full w-full"
          style={{
            maxWidth: isFullWidthDesktop ? `${layout.contentMaxWidth}px` : undefined,
          }}
        >
          {slide.layers
            .slice()
            .sort((a, b) => a.zIndex - b.zIndex)
            .map((layer) => {
              const geo = resolveLayerForDevice(layer, device);
              if (geo.hidden) return null;
              const widthCss = computeLayerWidthCss(geo, fluidScale);

              const inAnim = isFocused ? getInAnimationName(layer.animation.inEffect) : 'none';
              const loopAnim = isFocused ? getLoopAnimationName(layer.animation.loopEffect) : 'none';

              const animList: string[] = [];
              if (inAnim !== 'none') {
                animList.push(
                  `${inAnim} ${layer.animation.durationMs}ms ${layer.animation.easing} ${layer.animation.delayMs}ms both`
                );
              }
              if (loopAnim !== 'none') {
                animList.push(
                  `${loopAnim} ${layer.animation.loopDurationMs}ms ease-in-out ${
                    layer.animation.delayMs + layer.animation.durationMs
                  }ms infinite`
                );
              }

              return (
                <div
                  key={`${layer.id}-${keySuffix}`}
                  data-width-mode={geo.widthMode}
                  className="absolute"
                  style={{
                    left: `${geo.x}%`,
                    top: `${geo.y}%`,
                    ...widthCss,
                    zIndex: 15 + layer.zIndex,
                    animation: animList.length > 0 ? animList.join(', ') : undefined,
                  }}
                >
                  <LayerVisualContent
                    layer={layer}
                    resolvedFontSize={Math.max(11, Math.round(geo.fontSize * fluidScale))}
                    resolvedLineHeight={geo.lineHeight}
                    resolvedTextAlign={geo.textAlign}
                    resolvedPaddingX={Math.round(geo.paddingX * fluidScale)}
                    resolvedPaddingY={Math.round(geo.paddingY * fluidScale)}
                    resolvedHeight={
                      geo.height !== undefined
                        ? layer.type === 'shape' && geo.height <= 12
                          ? geo.height
                          : Math.max(20, Math.round(geo.height * fluidScale))
                        : undefined
                    }
                    playKey={isFocused ? activeIndex + 1 : 0}
                    isInteractivePreview={interactive}
                  />
                </div>
              );
            })}
        </div>
      </div>
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Live preview: ${project.name}`}
      className="fixed inset-0 z-50 flex flex-col bg-slate-950/95"
    >
      {/* Preview Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-4 py-3 text-white sm:px-6">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-bold">{project.name}</h2>
          <p className="text-xs text-slate-400">
            <span className="capitalize">{project.type} mode</span> · Slide {activeIndex + 1} of{' '}
            {totalSlides} · <span className="capitalize">{project.transition} transition</span>
            {layout.mode === 'fullwidth' && (
              <>
                {' '}
                · Full-width (
                {layout.contentWidthMode === 'theme'
                  ? `Theme width · ${layout.contentMaxWidth}px`
                  : `${layout.contentMaxWidth}px content`}
                )
              </>
            )}
            {project.staticOverlay?.enabled && project.staticOverlay.layers.length > 0 && (
              <> · Static overlay</>
            )}
          </p>
        </div>

        {/* Device Switcher */}
        <div className="flex items-center gap-1 rounded-lg bg-slate-800 p-1">
          {(
            [
              ['desktop', 'Desktop', <Monitor className="h-3.5 w-3.5" key="d" />],
              ['tablet', 'Tablet', <Tablet className="h-3.5 w-3.5" key="t" />],
              ['mobile', 'Mobile', <Smartphone className="h-3.5 w-3.5" key="m" />],
            ] as const
          ).map(([mode, label, icon]) => (
            <button
              key={mode}
              type="button"
              onClick={() => {
                setPrevIndex(null);
                setDevice(mode);
              }}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                device === mode
                  ? 'bg-white text-slate-900'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {icon}
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {totalSlides > 1 && (
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{isPlaying ? 'Pause' : 'Autoplay'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close live preview"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 text-slate-200 hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Interactive Slider Viewport */}
      <div
        className={`flex flex-1 min-h-0 flex-col items-center overflow-auto ${
          isFullWidthDesktop ? 'px-0 py-6' : 'p-4 sm:p-8'
        }`}
      >
        <div className="my-auto flex w-full shrink-0 flex-col items-center">
        <div
          ref={stageContainerRef}
          data-testid="live-preview-stage"
          data-layout-mode={layout.mode}
          className={`relative shrink-0 overflow-hidden bg-slate-950 shadow-2xl transition-all duration-200 ${
            isFullWidthDesktop
              ? 'border-y border-slate-800 rounded-none'
              : 'rounded-xl border border-slate-800'
          }`}
          style={{
            width: stageWidthStyle,
            maxWidth:
              device === 'desktop'
                ? isFullWidthDesktop
                  ? '100%'
                  : '1200px'
                : '100%',
            height: `${stageHeightPx}px`,
            touchAction: 'pan-y',
          }}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => {
            setIsHovered(false);
            stageContainerRef.current?.style.setProperty('--ps-px', '0px');
            stageContainerRef.current?.style.setProperty('--ps-py', '0px');
          }}
          onPointerMove={handlePointerMove}
          onTouchStart={(e) => {
            touchStartRef.current = {
              x: e.touches[0].clientX,
              y: e.touches[0].clientY,
            };
          }}
          onTouchEnd={(e) => {
            if (!touchStartRef.current || !project.controls.touchSwipe) return;
            const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
            const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
            if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
              goTo(dx < 0 ? activeIndex + 1 : activeIndex - 1);
            }
            touchStartRef.current = null;
          }}
        >
          {/* Carousel Multi-Card Layout */}
          {project.type === 'carousel' && device !== 'mobile' ? (
            <div className="flex h-full w-full gap-4 bg-slate-900 p-4">
              {project.slides.slice(0, 3).map((_, offset) => {
                const slideIdx = (activeIndex + offset) % totalSlides;
                const s = project.slides[slideIdx];
                return (
                  <div
                    key={`${s.id}-${offset}`}
                    className="h-full flex-1 overflow-hidden rounded-lg border border-slate-800"
                  >
                    {renderSlideFrame(s, offset === 0, `car-${activeIndex}-${offset}`)}
                  </div>
                );
              })}
            </div>
          ) : project.type === 'showcase' && device === 'desktop' && totalSlides > 1 ? (
            <div className="flex h-full w-full items-center justify-center gap-4 bg-slate-950 px-6 py-4">
              {[-1, 0, 1].map((rel) => {
                const idx = ((activeIndex + rel) % totalSlides + totalSlides) % totalSlides;
                const s = project.slides[idx];
                const isCenter = rel === 0;
                if (isCenter) {
                  return (
                    <div
                      key={`${s.id}-${rel}`}
                      className="relative h-full w-[68%] scale-100 overflow-hidden rounded-xl text-left opacity-100 ring-1 ring-white/20 transition-all duration-300"
                    >
                      {renderSlideFrame(s, true, `show-${activeIndex}-${rel}`, true)}
                    </div>
                  );
                }
                return (
                  <div
                    key={`${s.id}-${rel}`}
                    role="button"
                    tabIndex={0}
                    onClick={() => goTo(idx)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        goTo(idx);
                      }
                    }}
                    aria-label={`Switch to ${s.title}`}
                    className="relative h-full w-[16%] scale-95 cursor-pointer overflow-hidden rounded-xl text-left opacity-55 transition-all duration-300 hover:opacity-80 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  >
                    <div className="pointer-events-none h-full w-full">
                      {renderSlideFrame(s, false, `show-${activeIndex}-${rel}`, false)}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="relative h-full w-full overflow-hidden bg-slate-950">
              {prevIndex !== null && project.slides[prevIndex] && prevIndex !== activeIndex && (
                <div
                  key={`out-${project.slides[prevIndex].id}-${prevIndex}-${activeIndex}`}
                  className="pointer-events-none absolute inset-0 z-[1]"
                  style={{
                    animation: getSlideTransitionAnimation(
                      project.transition,
                      'outgoing',
                      transitionDir,
                      transitionDurationMs
                    ),
                  }}
                >
                  {renderSlideFrame(project.slides[prevIndex], false, `out-${prevIndex}`)}
                </div>
              )}
              <div
                key={`in-${currentSlide.id}-${activeIndex}`}
                className="relative h-full w-full z-[2]"
                style={{
                  animation:
                    prevIndex !== null && prevIndex !== activeIndex
                      ? getSlideTransitionAnimation(
                          project.transition,
                          'incoming',
                          transitionDir,
                          transitionDurationMs
                        )
                      : undefined,
                }}
              >
                {renderSlideFrame(currentSlide, true, `single-${activeIndex}`)}
              </div>
            </div>
          )}

          {/* Persistent Static Overlay (Mounted once; boxed inside content width; click-through empty space) */}
          {project.staticOverlay?.enabled && (project.staticOverlay.layers.length > 0 || (project.staticOverlay.backdropOpacity ?? 0) > 0 || (project.staticOverlay.backdropBlurPx ?? 0) > 0) && (
            <div
              data-testid="live-preview-static-overlay"
              className="pointer-events-none absolute inset-0 z-[25] overflow-hidden"
            >
              {(() => {
                const backdropStyle = getStaticOverlayBackdropStyle(project.staticOverlay);
                if (!backdropStyle) return null;
                return (
                  <div
                    data-testid="live-preview-static-overlay-backdrop"
                    className="pointer-events-none absolute inset-0"
                    style={backdropStyle}
                  />
                );
              })()}
              <div
                className="pointer-events-none relative mx-auto h-full w-full"
                style={{
                  maxWidth: isFullWidthDesktop ? `${layout.contentMaxWidth}px` : undefined,
                }}
              >
                {project.staticOverlay.layers
                  .slice()
                  .sort((a, b) => a.zIndex - b.zIndex)
                  .map((layer) => {
                    const geo = resolveLayerForDevice(layer, device);
                    if (geo.hidden) return null;
                    const widthCss = computeLayerWidthCss(geo, fluidScale);

                    const inAnim = getInAnimationName(layer.animation.inEffect);
                    const loopAnim = getLoopAnimationName(layer.animation.loopEffect);

                    const animList: string[] = [];
                    if (inAnim !== 'none') {
                      animList.push(
                        `${inAnim} ${layer.animation.durationMs}ms ${layer.animation.easing} ${layer.animation.delayMs}ms both`
                      );
                    }
                    if (loopAnim !== 'none') {
                      animList.push(
                        `${loopAnim} ${layer.animation.loopDurationMs}ms ease-in-out ${
                          layer.animation.delayMs + layer.animation.durationMs
                        }ms infinite`
                      );
                    }

                    return (
                      <div
                        key={`static-${layer.id}`}
                        data-width-mode={geo.widthMode}
                        className="pointer-events-auto absolute"
                        style={{
                          left: `${geo.x}%`,
                          top: `${geo.y}%`,
                          ...widthCss,
                          zIndex: 1 + layer.zIndex,
                          animation: animList.length > 0 ? animList.join(', ') : undefined,
                        }}
                      >
                        <LayerVisualContent
                          layer={layer}
                          resolvedFontSize={Math.max(11, Math.round(geo.fontSize * fluidScale))}
                          resolvedLineHeight={geo.lineHeight}
                          resolvedTextAlign={geo.textAlign}
                          resolvedPaddingX={Math.round(geo.paddingX * fluidScale)}
                          resolvedPaddingY={Math.round(geo.paddingY * fluidScale)}
                          resolvedHeight={
                            geo.height !== undefined
                              ? layer.type === 'shape' && geo.height <= 12
                                ? geo.height
                                : Math.max(20, Math.round(geo.height * fluidScale))
                              : undefined
                          }
                          playKey={1}
                          isInteractivePreview
                        />
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* Arrows */}
          {project.controls.arrows && totalSlides > 1 && (
            <>
              <button
                type="button"
                onClick={() => goTo(activeIndex - 1)}
                aria-label="Previous slide"
                className={`absolute left-3 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-slate-950/65 text-white backdrop-blur-xs transition-colors hover:bg-slate-950/85 ${
                  device === 'mobile'
                    ? 'bottom-3'
                    : 'top-1/2 -translate-y-1/2'
                }`}
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => goTo(activeIndex + 1)}
                aria-label="Next slide"
                className={`absolute right-3 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-slate-950/65 text-white backdrop-blur-xs transition-colors hover:bg-slate-950/85 ${
                  device === 'mobile'
                    ? 'bottom-3'
                    : 'top-1/2 -translate-y-1/2'
                }`}
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          {/* Pagination Bullets */}
          {project.controls.bullets && totalSlides > 1 && (
            <div
              className="absolute bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full bg-slate-950/50 px-3 py-1.5 backdrop-blur-xs"
              role="tablist"
              aria-label="Slide pagination"
            >
              {project.slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  aria-label={`Go to slide ${idx + 1}: ${s.title}`}
                  onClick={() => goTo(idx)}
                  className={`h-2.5 rounded-full transition-all ${
                    idx === activeIndex ? 'w-7 bg-white' : 'w-2.5 bg-white/45 hover:bg-white/75'
                  }`}
                />
              ))}
            </div>
          )}

          {/* Autoplay Progress Bar (CSS compositor-only) */}
          {project.controls.progressBar && isPlaying && totalSlides > 1 && (
            <div className="absolute inset-x-0 top-0 z-30 h-1 bg-white/15 overflow-hidden">
              <div
                key={`prog-${activeIndex}-${isHovered ? 'paused' : 'run'}`}
                className="h-full w-full origin-left bg-blue-500"
                style={{
                  animation:
                    project.controls.pauseOnHover && isHovered
                      ? 'none'
                      : `ss-progress-fill ${project.controls.autoplayIntervalMs || 5500}ms linear forwards`,
                }}
              />
            </div>
          )}
        </div>

        {/* Optional Thumbnail Bar */}
        {project.controls.thumbnails && totalSlides > 1 && (
          <div className="mt-4 flex max-w-full items-center gap-2.5 overflow-x-auto pb-1">
            {project.slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => goTo(idx)}
                className={`flex shrink-0 items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  idx === activeIndex
                    ? 'border-blue-500 bg-slate-800 text-white'
                    : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                }`}
              >
                <span className="tabular-nums opacity-70">{idx + 1}</span>
                <span>{s.thumbnailLabel || s.title}</span>
              </button>
            ))}
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
