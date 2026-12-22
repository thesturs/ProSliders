import React, { useEffect, useState } from 'react';
import { Image as ImageIcon, Play } from 'lucide-react';
import type {
  InAnimationType,
  KenBurnsType,
  LoopAnimationType,
  ParticlePreset,
  ShapeDividerConfig,
  SlideBackground,
  SlideLayer,
} from '../types/slider';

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

export function getScrimBackground(bg: SlideBackground): string {
  if (bg.scrimDirection === 'none' || bg.scrimOpacity <= 0) return 'none';
  const a = bg.scrimOpacity;
  const mid = Math.round(a * 0.55 * 100) / 100;
  switch (bg.scrimDirection) {
    case 'left':
      return `linear-gradient(90deg, rgba(15,23,42,${a}) 0%, rgba(15,23,42,${mid}) 52%, rgba(15,23,42,0.08) 100%)`;
    case 'bottom':
      return `linear-gradient(0deg, rgba(15,23,42,${a}) 0%, rgba(15,23,42,${mid}) 48%, rgba(15,23,42,0.05) 100%)`;
    case 'full':
    default:
      return `rgba(15,23,42,${a})`;
  }
}

export function ShapeDividerSvg({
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
}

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
    if (playKey === 0) {
      setDisplay(target);
      return;
    }
    let frame = 0;
    const totalFrames = 24;
    const timer = window.setInterval(() => {
      frame += 1;
      const progress = Math.min(1, frame / totalFrames);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (frame >= totalFrames) {
        window.clearInterval(timer);
      }
    }, 28);
    return () => window.clearInterval(timer);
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

  const shadowClass =
    layer.style.shadow === 'elevated'
      ? 'shadow-xl'
      : layer.style.shadow === 'soft'
      ? 'shadow-md'
      : '';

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
  };

  if (layer.type === 'shape') {
    return (
      <div
        className={`w-full ${shadowClass}`}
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
    if (isInteractivePreview && layer.subValue) {
      return (
        <a
          href={layer.subValue}
          onClick={(e) => {
            if (layer.subValue?.startsWith('#') || layer.subValue?.includes('{{')) {
              e.preventDefault();
            }
          }}
          className={`transition-transform duration-150 hover:scale-[1.02] ${fontClass} ${shadowClass}`}
          style={btnStyle}
        >
          {content}
        </a>
      );
    }
    return (
      <div className={`${fontClass} ${shadowClass}`} style={btnStyle}>
        {content}
      </div>
    );
  }

  if (layer.type === 'counter') {
    return (
      <div className={`w-full ${fontClass} ${shadowClass}`} style={baseBoxStyle}>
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
          }}
        >
          <span className="truncate">{layer.content}</span>
          <span className="tabular-nums shrink-0">{pct}%</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/20">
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
    return (
      <div
        className={`w-full overflow-hidden bg-slate-900/60 ${shadowClass}`}
        style={{
          borderRadius: `${layer.style.borderRadius}px`,
          borderColor: layer.style.borderColor,
          borderWidth: layer.style.borderWidth > 0 ? `${layer.style.borderWidth}px` : undefined,
          borderStyle: layer.style.borderWidth > 0 ? 'solid' : undefined,
          height: `${effectiveHeight ?? 200}px`,
          opacity: layer.style.opacity,
        }}
      >
        {layer.subValue && !imgFailed ? (
          <img
            src={layer.subValue}
            alt={layer.content || layer.name}
            referrerPolicy="no-referrer"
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
        className={`flex w-full flex-col items-center justify-center gap-2.5 overflow-hidden bg-slate-900/85 text-white ${shadowClass}`}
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
      className={`w-full break-words ${fontClass} ${shadowClass}`}
      style={{
        ...baseBoxStyle,
        textWrap: layer.type === 'heading' ? 'balance' : 'pretty',
      }}
    >
      {layer.content}
    </div>
  );
}
