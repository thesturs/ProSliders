import React, { useEffect, useRef, useState } from 'react';
import { Image as ImageIcon, Play } from 'lucide-react';
import type {
  InAnimationType,
  KenBurnsType,
  LoopAnimationType,
  ParticlePreset,
  ShapeDividerConfig,
  SlideBackground,
  SlideLayer,
  SlideTransitionType,
  StaticOverlayConfig,
} from '../types/slider';
import { sanitizeSafeUrl } from '../utils/sliderReducer';

export function parseHexToRgb(
  hex: string | undefined,
  fallback: { r: number; g: number; b: number } = { r: 15, g: 23, b: 42 }
): { r: number; g: number; b: number } {
  if (!hex || typeof hex !== 'string') return fallback;
  let cleaned = hex.trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(cleaned)) {
    cleaned = cleaned
      .split('')
      .map((c) => c + c)
      .join('');
  }
  if (!/^[0-9a-f]{6}$/i.test(cleaned)) return fallback;
  const num = parseInt(cleaned, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function hexToRgba(hex: string | undefined, alpha: number, fallbackHex = '#0f172a'): string {
  const { r, g, b } = parseHexToRgb(hex, parseHexToRgb(fallbackHex));
  const clamped = Math.max(0, Math.min(1, Math.round(alpha * 1000) / 1000));
  return `rgba(${r},${g},${b},${clamped})`;
}

export function getInAnimationName(effect: InAnimationType): string {
  switch (effect) {
    case 'fade':
      return 'ss-fade-in';
    case 'slideUp':
      return 'ss-slide-up';
    case 'slideDown':
      return 'ss-slide-down';
    case 'slideLeft':
      return 'ss-slide-left';
    case 'slideRight':
      return 'ss-slide-right';
    case 'zoomIn':
      return 'ss-zoom-in';
    case 'revealClip':
      return 'ss-reveal-clip';
    case 'blurIn':
      return 'ss-blur-in';
    case 'rotateIn':
      return 'ss-rotate-in';
    case 'none':
    default:
      return 'none';
  }
}

export function getLoopAnimationName(effect: LoopAnimationType): string {
  if (effect === 'float') return 'ss-loop-float';
  if (effect === 'pulse') return 'ss-loop-pulse';
  return 'none';
}

export function getKenBurnsAnimation(
  effect: KenBurnsType,
  durationSec: number
): string | undefined {
  const dur = `${Math.max(5, durationSec)}s`;
  switch (effect) {
    case 'zoomIn':
      return `ss-ken-burns-in ${dur} ease-out forwards`;
    case 'zoomOut':
      return `ss-ken-burns-out ${dur} ease-out forwards`;
    case 'panLeft':
      return `ss-ken-burns-pan-left ${dur} ease-in-out forwards`;
    case 'panRight':
      return `ss-ken-burns-pan-right ${dur} ease-in-out forwards`;
    case 'none':
    default:
      return undefined;
  }
}

export function getSlideTransitionAnimation(
  transition: SlideTransitionType,
  role: 'incoming' | 'outgoing',
  direction: 'next' | 'prev',
  durationMs: number
): string {
  const dur = `${Math.max(250, Math.min(1500, durationMs || 600))}ms`;
  const easing = transition === 'fade' ? 'ease-in-out' : 'cubic-bezier(0.22, 1, 0.36, 1)';
  if (transition === 'fade') {
    return `${role === 'incoming' ? 'ps-trans-fade-in' : 'ps-trans-fade-out'} ${dur} ${easing} both`;
  }
  if (transition === 'zoom') {
    return `${role === 'incoming' ? 'ps-trans-zoom-in' : 'ps-trans-zoom-out'} ${dur} ${easing} both`;
  }
  if (transition === 'parallax-slide') {
    const key =
      role === 'incoming'
        ? direction === 'next'
          ? 'ps-trans-parallax-in-next'
          : 'ps-trans-parallax-in-prev'
        : direction === 'next'
        ? 'ps-trans-parallax-out-next'
        : 'ps-trans-parallax-out-prev';
    return `${key} ${dur} ${easing} both`;
  }
  // default: slide
  const key =
    role === 'incoming'
      ? direction === 'next'
        ? 'ps-trans-slide-in-next'
        : 'ps-trans-slide-in-prev'
      : direction === 'next'
      ? 'ps-trans-slide-out-next'
      : 'ps-trans-slide-out-prev';
  return `${key} ${dur} ${easing} both`;
}

export function getScrimBackground(bg: SlideBackground): string {
  const opacity = Math.max(0, Math.min(0.95, Number(bg.scrimOpacity) || 0));
  if (bg.scrimDirection === 'none' || opacity <= 0) return 'none';
  const primary = bg.scrimColor || '#0f172a';
  const secondary = bg.scrimColorEnd || '#1e3a8a';
  const mid = opacity * 0.55;
  const soft = opacity * 0.08;
  switch (bg.scrimDirection) {
    case 'left':
      return `linear-gradient(90deg, ${hexToRgba(primary, opacity)} 0%, ${hexToRgba(primary, mid)} 52%, ${hexToRgba(primary, soft)} 100%)`;
    case 'right':
      return `linear-gradient(270deg, ${hexToRgba(primary, opacity)} 0%, ${hexToRgba(primary, mid)} 52%, ${hexToRgba(primary, soft)} 100%)`;
    case 'top':
      return `linear-gradient(180deg, ${hexToRgba(primary, opacity)} 0%, ${hexToRgba(primary, mid)} 48%, ${hexToRgba(primary, soft * 0.7)} 100%)`;
    case 'bottom':
      return `linear-gradient(0deg, ${hexToRgba(primary, opacity)} 0%, ${hexToRgba(primary, mid)} 48%, ${hexToRgba(primary, soft * 0.7)} 100%)`;
    case 'radial':
      return `radial-gradient(ellipse at center, ${hexToRgba(primary, opacity * 0.12)} 0%, ${hexToRgba(primary, mid)} 58%, ${hexToRgba(primary, opacity)} 100%)`;
    case 'gradient':
      return `linear-gradient(135deg, ${hexToRgba(primary, opacity)} 0%, ${hexToRgba(secondary, opacity * 0.72)} 100%)`;
    case 'full':
    default:
      return hexToRgba(primary, opacity);
  }
}

export function getStaticOverlayBackdropStyle(
  overlay: StaticOverlayConfig | undefined
): React.CSSProperties | null {
  if (!overlay) return null;
  const opacity = Math.max(0, Math.min(0.85, Number(overlay.backdropOpacity) || 0));
  const blurPx = Math.max(0, Math.min(16, Number(overlay.backdropBlurPx) || 0));
  if (opacity <= 0 && blurPx <= 0) return null;
  return {
    backgroundColor: opacity > 0 ? hexToRgba(overlay.backdropColor || '#0f172a', opacity) : undefined,
    backdropFilter: blurPx > 0 ? `blur(${blurPx}px)` : undefined,
    WebkitBackdropFilter: blurPx > 0 ? `blur(${blurPx}px)` : undefined,
  };
}

export function getLayerShadowStyles(layer: SlideLayer): {
  textShadow?: string;
  boxShadow?: string;
} {
  const preset = layer.style.shadow || 'none';
  if (preset === 'none') return {};

  const isGlow = preset === 'glow-soft' || preset === 'glow-strong';
  const defaultColor = isGlow ? '#3b82f6' : '#000000';
  const color = layer.style.shadowColor || defaultColor;
  const strengthRaw =
    typeof layer.style.shadowStrength === 'number' && !Number.isNaN(layer.style.shadowStrength)
      ? layer.style.shadowStrength
      : 60;
  const s = Math.max(0.05, Math.min(1, strengthRaw / 100));

  const bgVal = (layer.style.backgroundColor || '').trim().toLowerCase();
  const hasVisibleBg =
    bgVal !== '' &&
    bgVal !== 'transparent' &&
    bgVal !== 'rgba(0,0,0,0)' &&
    bgVal !== 'rgba(0, 0, 0, 0)';
  const isTextOnly =
    (layer.type === 'heading' || layer.type === 'text' || layer.type === 'counter') &&
    !hasVisibleBg;

  if (preset === 'soft') {
    if (isTextOnly) {
      return {
        textShadow: `0 2px ${Math.round(8 + 6 * s)}px ${hexToRgba(color, 0.35 + 0.35 * s, '#000000')}`,
      };
    }
    return {
      boxShadow: `0 ${Math.round(4 + 4 * s)}px ${Math.round(12 + 10 * s)}px -2px ${hexToRgba(color, 0.18 + 0.25 * s, '#000000')}`,
    };
  }

  if (preset === 'elevated') {
    if (isTextOnly) {
      return {
        textShadow: `0 3px ${Math.round(10 + 10 * s)}px ${hexToRgba(color, 0.45 + 0.4 * s, '#000000')}, 0 8px ${Math.round(20 + 16 * s)}px ${hexToRgba(color, 0.25 + 0.3 * s, '#000000')}`,
      };
    }
    return {
      boxShadow: `0 ${Math.round(10 + 10 * s)}px ${Math.round(24 + 20 * s)}px -6px ${hexToRgba(color, 0.28 + 0.36 * s, '#000000')}, 0 4px 10px -2px ${hexToRgba(color, 0.14 + 0.18 * s, '#000000')}`,
    };
  }

  if (preset === 'glow-soft') {
    if (isTextOnly) {
      return {
        textShadow: `0 0 ${Math.round(8 + 10 * s)}px ${hexToRgba(color, 0.45 + 0.4 * s, '#3b82f6')}, 0 0 ${Math.round(18 + 16 * s)}px ${hexToRgba(color, 0.2 + 0.3 * s, '#3b82f6')}`,
      };
    }
    return {
      boxShadow: `0 0 ${Math.round(12 + 14 * s)}px ${hexToRgba(color, 0.3 + 0.38 * s, '#3b82f6')}, 0 0 ${Math.round(24 + 18 * s)}px -2px ${hexToRgba(color, 0.16 + 0.24 * s, '#3b82f6')}`,
    };
  }

  // glow-strong
  if (isTextOnly) {
    return {
      textShadow: `0 0 ${Math.round(6 + 6 * s)}px ${hexToRgba(color, 0.7 + 0.28 * s, '#3b82f6')}, 0 0 ${Math.round(18 + 18 * s)}px ${hexToRgba(color, 0.5 + 0.35 * s, '#3b82f6')}, 0 0 ${Math.round(32 + 24 * s)}px ${hexToRgba(color, 0.28 + 0.3 * s, '#3b82f6')}`,
    };
  }
  return {
    boxShadow: `0 0 ${Math.round(10 + 10 * s)}px ${hexToRgba(color, 0.55 + 0.35 * s, '#3b82f6')}, 0 0 ${Math.round(26 + 24 * s)}px ${Math.round(1 + 3 * s)}px ${hexToRgba(color, 0.32 + 0.35 * s, '#3b82f6')}`,
  };
}

export const SlideBackdropMedia = React.memo(function SlideBackdropMedia({
  background,
  alt,
  kbAnim,
  dimmed = false,
  parallaxTransform,
  onImageError,
  imageFailed = false,
  priority = 'high',
  paused = false,
}: {
  background: SlideBackground;
  alt: string;
  kbAnim?: string;
  dimmed?: boolean;
  parallaxTransform?: string;
  onImageError?: () => void;
  imageFailed?: boolean;
  priority?: 'high' | 'low';
  paused?: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaOpacity =
    typeof background.mediaOpacity === 'number'
      ? Math.max(0, Math.min(1, background.mediaOpacity))
      : 1;
  const blurPx =
    typeof background.blurPx === 'number'
      ? Math.max(0, Math.min(24, background.blurPx))
      : 0;
  const blendMode = background.blendMode || 'normal';

  const mediaStyle: React.CSSProperties = {
    opacity: mediaOpacity,
    filter: blurPx > 0 ? `blur(${blurPx}px)` : undefined,
    mixBlendMode: blendMode !== 'normal' ? blendMode : undefined,
    transform: blurPx > 0 ? 'scale(1.06)' : undefined,
  };

  const safeImageUrl = sanitizeSafeUrl(background.imageUrl, true);
  const safeVideoUrl = sanitizeSafeUrl(background.videoUrl, false);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    const syncPlayback = () => {
      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (paused || document.hidden || reducedMotion) {
        vid.pause();
      } else {
        vid.play().catch(() => {});
      }
    };
    syncPlayback();
    document.addEventListener('visibilitychange', syncPlayback);
    return () => {
      document.removeEventListener('visibilitychange', syncPlayback);
      vid.pause();
    };
  }, [paused, safeVideoUrl]);

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity ${
        dimmed ? 'opacity-70' : 'opacity-100'
      }`}
      style={{
        backgroundColor: background.color || '#0f172a',
      }}
    >
      <div
        className="absolute inset-0 transition-transform duration-300 ease-out"
        style={{
          animation: kbAnim,
          animationPlayState: paused ? 'paused' : 'running',
          transform: parallaxTransform,
          willChange: kbAnim || parallaxTransform ? 'transform' : undefined,
        }}
      >
        {background.type === 'gradient' && (
          <div
            className="h-full w-full"
            style={{
              backgroundImage: background.gradient,
              ...mediaStyle,
            }}
          />
        )}

        {background.type === 'image' && safeImageUrl && !imageFailed && (
          <img
            src={safeImageUrl}
            alt={background.imageAlt || alt}
            referrerPolicy="no-referrer"
            loading={priority === 'low' ? 'lazy' : 'eager'}
            decoding="async"
            fetchPriority={priority === 'high' ? 'high' : 'auto'}
            onError={onImageError}
            className="h-full w-full object-cover select-none"
            style={{
              objectPosition: `${background.focalX}% ${background.focalY}%`,
              ...mediaStyle,
            }}
          />
        )}

        {background.type === 'video' && safeVideoUrl && (
          <video
            ref={videoRef}
            src={safeVideoUrl}
            autoPlay={!paused}
            muted
            loop
            playsInline
            preload={paused ? 'none' : 'metadata'}
            poster={safeImageUrl || undefined}
            className="h-full w-full object-cover select-none"
            style={{
              objectPosition: `${background.focalX}% ${background.focalY}%`,
              ...mediaStyle,
            }}
          />
        )}

        {background.type === 'video' && !safeVideoUrl && safeImageUrl && !imageFailed && (
          <img
            src={safeImageUrl}
            alt={background.imageAlt || alt}
            referrerPolicy="no-referrer"
            loading={priority === 'low' ? 'lazy' : 'eager'}
            decoding="async"
            fetchPriority={priority === 'high' ? 'high' : 'auto'}
            onError={onImageError}
            className="h-full w-full object-cover select-none"
            style={{
              objectPosition: `${background.focalX}% ${background.focalY}%`,
              ...mediaStyle,
            }}
          />
        )}
      </div>
    </div>
  );
});

export const ShapeDividerSvg = React.memo(function ShapeDividerSvg({
  config,
  position,
}: {
  config: ShapeDividerConfig;
  position: 'top' | 'bottom';
}) {
  if (!config || config.type === 'none') return null;

  const isTop = position === 'top';
  const flipX = config.flip ? -1 : 1;
  const flipY = isTop ? -1 : 1;

  const paths: Record<Exclude<ShapeDividerConfig['type'], 'none'>, string> = {
    wave: 'M0,32 C240,96 480,0 720,48 C960,96 1200,16 1440,54 L1440,100 L0,100 Z',
    curve: 'M0,100 Q720,0 1440,100 L1440,100 L0,100 Z',
    tilt: 'M0,100 L1440,12 L1440,100 Z',
    triangle: 'M0,100 L720,16 L1440,100 Z',
    mountains: 'M0,100 L260,34 L480,76 L790,14 L1090,68 L1280,28 L1440,78 L1440,100 Z',
  };

  return (
    <div
      className={`pointer-events-none absolute inset-x-0 z-10 overflow-hidden ${
        isTop ? 'top-0' : 'bottom-0'
      }`}
      style={{ height: `${config.height}px` }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 100"
        preserveAspectRatio="none"
        className="h-full w-full block"
        style={{ transform: `scale(${flipX}, ${flipY})` }}
      >
        <path d={paths[config.type]} fill={config.color} />
      </svg>
    </div>
  );
});

export function ParticleOverlay({ preset }: { preset: ParticlePreset }) {
  if (preset === 'none') return null;

  if (preset === 'polygons') {
    return (
      <svg
        className="pointer-events-none absolute inset-0 z-[5] h-full w-full opacity-35"
        viewBox="0 0 1200 600"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <g stroke="rgba(255,255,255,0.45)" strokeWidth="1" fill="none">
          <line x1="120" y1="90" x2="290" y2="170" />
          <line x1="290" y1="170" x2="460" y2="95" />
          <line x1="290" y1="170" x2="210" y2="330" />
          <line x1="880" y1="110" x2="1040" y2="210" />
          <line x1="1040" y1="210" x2="960" y2="390" />
          <line x1="880" y1="110" x2="760" y2="260" />
          <line x1="760" y1="260" x2="960" y2="390" />
        </g>
        <g fill="rgba(255,255,255,0.75)">
          <circle cx="120" cy="90" r="3" />
          <circle cx="290" cy="170" r="3.5" />
          <circle cx="460" cy="95" r="2.5" />
          <circle cx="210" cy="330" r="3" />
          <circle cx="880" cy="110" r="3" />
          <circle cx="1040" cy="210" r="4" />
          <circle cx="760" cy="260" r="3" />
          <circle cx="960" cy="390" r="3.5" />
        </g>
      </svg>
    );
  }

  if (preset === 'bokeh') {
    return (
      <svg
        className="pointer-events-none absolute inset-0 z-[5] h-full w-full opacity-30"
        viewBox="0 0 1200 600"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <circle cx="160" cy="120" r="46" fill="rgba(255,255,255,0.22)" />
        <circle cx="940" cy="140" r="64" fill="rgba(255,255,255,0.16)" />
        <circle cx="720" cy="440" r="52" fill="rgba(255,255,255,0.18)" />
        <circle cx="340" cy="480" r="38" fill="rgba(255,255,255,0.15)" />
        <circle cx="1080" cy="380" r="30" fill="rgba(255,255,255,0.2)" />
      </svg>
    );
  }

  return (
    <svg
      className="pointer-events-none absolute inset-0 z-[5] h-full w-full opacity-45"
      viewBox="0 0 1200 600"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {[
        [95, 85, 2],
        [240, 210, 2.5],
        [410, 120, 1.8],
        [590, 340, 2.2],
        [770, 150, 2.8],
        [910, 280, 2],
        [1070, 110, 2.5],
        [1130, 420, 2],
        [320, 470, 2.2],
        [680, 490, 1.8],
      ].map(([cx, cy, r], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill="rgba(255,255,255,0.72)" />
      ))}
    </svg>
  );
}

export function AnimatedCounterValue({
  target,
  suffix = '',
  playKey,
}: {
  target: number;
  suffix?: string;
  playKey: number;
}) {
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (playKey === 0 || reducedMotion) {
      setDisplay(target);
      return;
    }
    let rafId = 0;
    const durationMs = 680;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [target, playKey]);

  return (
    <span className="tabular-nums">
      {display.toLocaleString()}
      {suffix}
    </span>
  );
}

export function LayerVisualContent({
  layer,
  resolvedFontSize,
  resolvedLineHeight,
  resolvedTextAlign,
  resolvedPaddingX,
  resolvedPaddingY,
  resolvedHeight,
  playKey,
  isInteractivePreview = false,
}: {
  layer: SlideLayer;
  resolvedFontSize: number;
  resolvedLineHeight?: number;
  resolvedTextAlign?: 'left' | 'center' | 'right';
  resolvedPaddingX?: number;
  resolvedPaddingY?: number;
  resolvedHeight?: number;
  playKey: number;
  isInteractivePreview?: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [layer.subValue]);

  const fontClass =
    layer.style.fontFamily === 'display'
      ? 'font-[var(--font-display)]'
      : layer.style.fontFamily === 'mono'
      ? 'font-[var(--font-mono)] tabular-nums'
      : 'font-[var(--font-sans)]';

  const shadowStyles = getLayerShadowStyles(layer);

  const padX = resolvedPaddingX ?? layer.style.paddingX;
  const padY = resolvedPaddingY ?? layer.style.paddingY;
  const lineHeight = resolvedLineHeight ?? layer.style.lineHeight;
  const textAlign = resolvedTextAlign ?? layer.style.textAlign;
  const effectiveHeight = resolvedHeight ?? layer.height;

  const baseBoxStyle: React.CSSProperties = {
    color: layer.style.color,
    backgroundColor: layer.style.backgroundColor,
    borderColor: layer.style.borderColor,
    borderWidth: layer.style.borderWidth > 0 ? `${layer.style.borderWidth}px` : undefined,
    borderStyle: layer.style.borderWidth > 0 ? 'solid' : undefined,
    borderRadius: `${layer.style.borderRadius}px`,
    paddingLeft: `${padX}px`,
    paddingRight: `${padX}px`,
    paddingTop: `${padY}px`,
    paddingBottom: `${padY}px`,
    fontSize: `${resolvedFontSize}px`,
    fontWeight: layer.style.fontWeight,
    lineHeight,
    letterSpacing: `${layer.style.letterSpacing}em`,
    textAlign,
    opacity: layer.style.opacity,
    maxWidth: '100%',
    boxSizing: 'border-box',
    overflowWrap: 'break-word',
    ...shadowStyles,
  };

  if (layer.type === 'shape') {
    return (
      <div
        className="w-full"
        style={{
          ...baseBoxStyle,
          height: `${effectiveHeight ?? 6}px`,
        }}
      />
    );
  }

  if (layer.type === 'button') {
    const content = (
      <span className="inline-block max-w-full leading-snug">{layer.content || 'Button'}</span>
    );
    const btnStyle: React.CSSProperties = {
      ...baseBoxStyle,
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent:
        textAlign === 'left' ? 'flex-start' : textAlign === 'right' ? 'flex-end' : 'center',
      width: '100%',
      minHeight: '40px',
    };
    const safeHref = sanitizeSafeUrl(layer.subValue, false);
    if (isInteractivePreview && safeHref) {
      return (
        <a
          href={safeHref}
          onClick={(e) => {
            if (safeHref.startsWith('#') || safeHref.includes('{{')) {
              e.preventDefault();
            }
          }}
          className={`transition-transform duration-150 hover:scale-[1.02] ${fontClass}`}
          style={btnStyle}
        >
          {content}
        </a>
      );
    }
    return (
      <div className={fontClass} style={btnStyle}>
        {content}
      </div>
    );
  }

  if (layer.type === 'counter') {
    return (
      <div className={`w-full ${fontClass}`} style={baseBoxStyle}>
        <div className="leading-none">
          <AnimatedCounterValue
            target={layer.numericValue ?? 100}
            suffix={layer.subValue || ''}
            playKey={playKey}
          />
        </div>
        <div
          className="mt-1.5 font-[var(--font-sans)] text-xs font-medium opacity-80 leading-snug"
          style={{ fontSize: `${Math.max(11, Math.round(resolvedFontSize * 0.38))}px` }}
        >
          {layer.content}
        </div>
      </div>
    );
  }

  if (layer.type === 'progress') {
    const pct = Math.min(100, Math.max(0, layer.numericValue ?? 85));
    return (
      <div className="w-full" style={{ opacity: layer.style.opacity }}>
        <div
          className={`mb-1.5 flex items-center justify-between gap-2 ${fontClass}`}
          style={{
            color: layer.style.color,
            fontSize: `${Math.max(12, resolvedFontSize)}px`,
            fontWeight: layer.style.fontWeight,
            lineHeight,
            textShadow: shadowStyles.textShadow,
          }}
        >
          <span className="truncate">{layer.content}</span>
          <span className="tabular-nums shrink-0">{pct}%</span>
        </div>
        <div
          className="h-2.5 w-full overflow-hidden rounded-full bg-white/20"
          style={{ boxShadow: shadowStyles.boxShadow }}
        >
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${pct}%`,
              backgroundColor:
                layer.style.backgroundColor === 'transparent'
                  ? '#2563EB'
                  : layer.style.backgroundColor,
            }}
          />
        </div>
      </div>
    );
  }

  if (layer.type === 'image') {
    const safeLayerImg = sanitizeSafeUrl(layer.subValue, true);
    return (
      <div
        className="w-full overflow-hidden bg-slate-900/60"
        style={{
          borderRadius: `${layer.style.borderRadius}px`,
          borderColor: layer.style.borderColor,
          borderWidth: layer.style.borderWidth > 0 ? `${layer.style.borderWidth}px` : undefined,
          borderStyle: layer.style.borderWidth > 0 ? 'solid' : undefined,
          height: `${effectiveHeight ?? 200}px`,
          opacity: layer.style.opacity,
          boxShadow: shadowStyles.boxShadow,
        }}
      >
        {safeLayerImg && !imgFailed ? (
          <img
            src={safeLayerImg}
            alt={layer.content || layer.name}
            referrerPolicy="no-referrer"
            loading="lazy"
            decoding="async"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-800 to-slate-900 text-slate-300">
            <ImageIcon className="h-6 w-6 opacity-70" />
            <span className="text-xs font-medium">{layer.content || 'Image Layer'}</span>
          </div>
        )}
      </div>
    );
  }

  if (layer.type === 'video') {
    return (
      <div
        className="flex w-full flex-col items-center justify-center gap-2.5 overflow-hidden bg-slate-900/85 text-white"
        style={{
          ...baseBoxStyle,
          height: `${effectiveHeight ?? 200}px`,
        }}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15 backdrop-blur-sm">
          <Play className="h-5 w-5 fill-white text-white ml-0.5" />
        </div>
        <span className="text-xs font-medium text-slate-200 px-3 text-center truncate max-w-full">
          {layer.content || 'Embedded Video'}
        </span>
      </div>
    );
  }

  // heading or text
  return (
    <div
      className={`w-full break-words ${fontClass}`}
      style={{
        ...baseBoxStyle,
        textWrap: layer.type === 'heading' ? 'balance' : 'pretty',
      }}
    >
      {layer.content}
    </div>
  );
}
