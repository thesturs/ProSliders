import type { CSSProperties } from 'react';
import {
  DEFAULT_SLIDER_LAYOUT,
  type DeviceLayerOverride,
  type DeviceMode,
  type LayerType,
  type LayerWidthMode,
  type Slide,
  type SlideLayer,
  type SliderLayoutConfig,
  type SliderProject,
  type StaticOverlayConfig,
} from '../types/slider';

export function createId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

export function slugify(input: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'slider';
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function sanitizeSafeUrl(
  raw: string | undefined | null,
  allowImageData = false
): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  // Reject control chars, whitespace injection, and CSS-breaking characters
  if (/[\u0000-\u001F\u007F"'<>()`]/.test(trimmed)) return '';
  // Allow safe relative paths (block protocol-relative //evil.com)
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  // Allow same-page anchors and dynamic template placeholders
  if (trimmed.startsWith('#') || trimmed.startsWith('{{')) return trimmed;
  // Allow safe raster image data URIs when explicitly requested (exclude SVG)
  if (allowImageData && /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }
  const colonIdx = trimmed.indexOf(':');
  if (colonIdx !== -1) {
    const scheme = trimmed.slice(0, colonIdx).toLowerCase();
    if (scheme === 'http' || scheme === 'https') return trimmed;
    if (!allowImageData && (scheme === 'mailto' || scheme === 'tel')) return trimmed;
    return '';
  }
  return '';
}

export function clampLayerPx(value: number | undefined, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.round(clamp(value, min, max));
}

export function clampContentMaxWidth(px: number): number {
  if (!Number.isFinite(px)) return DEFAULT_SLIDER_LAYOUT.contentMaxWidth;
  return Math.round(clamp(px, 640, 1920));
}

export function resolveSliderLayout(
  project: Pick<SliderProject, 'layout' | 'width'>
): Required<SliderLayoutConfig> {
  const raw = project.layout;
  return {
    mode: raw?.mode === 'fullwidth' ? 'fullwidth' : 'boxed',
    contentWidthMode: raw?.contentWidthMode === 'custom' ? 'custom' : 'theme',
    contentMaxWidth: clampContentMaxWidth(
      raw?.contentMaxWidth ?? project.width ?? DEFAULT_SLIDER_LAYOUT.contentMaxWidth
    ),
    showSafeAreaGuides: raw?.showSafeAreaGuides ?? DEFAULT_SLIDER_LAYOUT.showSafeAreaGuides,
    forceFullWidth: Boolean(raw?.forceFullWidth),
    breakoutContainment: raw?.breakoutContainment === 'force' ? 'force' : 'contain',
  };
}

export interface DefaultLayerWidthConfig {
  widthMode: LayerWidthMode;
  width: number;
  fixedWidthPx: number;
  minWidthPx: number;
  maxWidthPx: number;
}

export function getDefaultLayerWidthConfig(type: LayerType): DefaultLayerWidthConfig {
  switch (type) {
    case 'button':
      return {
        widthMode: 'auto',
        width: 22,
        fixedWidthPx: 200,
        minWidthPx: 140,
        maxWidthPx: 320,
      };
    case 'heading':
      return {
        widthMode: 'range',
        width: 56,
        fixedWidthPx: 540,
        minWidthPx: 260,
        maxWidthPx: 680,
      };
    case 'text':
      return {
        widthMode: 'range',
        width: 48,
        fixedWidthPx: 460,
        minWidthPx: 240,
        maxWidthPx: 560,
      };
    case 'counter':
      return {
        widthMode: 'fixed',
        width: 24,
        fixedWidthPx: 240,
        minWidthPx: 180,
        maxWidthPx: 340,
      };
    case 'progress':
      return {
        widthMode: 'range',
        width: 38,
        fixedWidthPx: 360,
        minWidthPx: 220,
        maxWidthPx: 420,
      };
    case 'image':
      return {
        widthMode: 'range',
        width: 36,
        fixedWidthPx: 380,
        minWidthPx: 240,
        maxWidthPx: 480,
      };
    case 'video':
      return {
        widthMode: 'range',
        width: 36,
        fixedWidthPx: 400,
        minWidthPx: 240,
        maxWidthPx: 480,
      };
    case 'shape':
    default:
      return {
        widthMode: 'fixed',
        width: 8,
        fixedWidthPx: 88,
        minWidthPx: 40,
        maxWidthPx: 240,
      };
  }
}

export function computeAutoResponsiveFontSize(
  desktopFontSize: number,
  layerType: LayerType,
  device: DeviceMode
): number {
  const base = Number.isFinite(desktopFontSize) ? desktopFontSize : 16;
  if (device === 'desktop') return Math.round(clamp(base, 10, 120));

  if (device === 'tablet') {
    const ratio = base >= 34 ? 0.82 : base >= 22 ? 0.88 : 0.94;
    const minFloor =
      layerType === 'heading' ? 20 : layerType === 'counter' ? 20 : layerType === 'button' ? 13 : 12;
    return Math.round(clamp(Math.max(minFloor, base * ratio), 11, 96));
  }

  // mobile
  const ratio = base >= 40 ? 0.6 : base >= 28 ? 0.68 : base >= 20 ? 0.78 : 0.88;
  const minFloor =
    layerType === 'heading' ? 20 : layerType === 'counter' ? 18 : layerType === 'button' ? 13 : 12;
  const maxCeiling = layerType === 'heading' ? 34 : layerType === 'counter' ? 30 : 28;
  return Math.round(clamp(Math.min(maxCeiling, Math.max(minFloor, base * ratio)), 11, 72));
}

export function computeAutoResponsivePadding(
  desktopPx: number,
  axis: 'x' | 'y',
  layerType: LayerType,
  device: DeviceMode
): number {
  const base = Number.isFinite(desktopPx) ? Math.max(0, desktopPx) : 0;
  if (device === 'desktop' || base === 0) return Math.round(base);
  const ratio = device === 'tablet' ? 0.9 : 0.78;
  const scaled = Math.round(base * ratio);
  if (layerType === 'button') {
    if (axis === 'y' && base >= 10) return Math.max(10, scaled);
    if (axis === 'x' && base >= 14) return Math.max(14, scaled);
  }
  return Math.max(0, scaled);
}

export function computeAutoResponsiveHeight(
  desktopHeight: number | undefined,
  layerType: LayerType,
  device: DeviceMode
): number | undefined {
  if (typeof desktopHeight !== 'number' || !Number.isFinite(desktopHeight)) return undefined;
  if (device === 'desktop') return Math.round(desktopHeight);
  if (layerType === 'shape') {
    if (desktopHeight <= 12) return Math.round(desktopHeight);
    return Math.max(8, Math.round(desktopHeight * (device === 'tablet' ? 0.86 : 0.74)));
  }
  if (layerType === 'image' || layerType === 'video') {
    const ratio = device === 'tablet' ? 0.84 : 0.68;
    const minH = device === 'tablet' ? 140 : 120;
    return Math.max(minH, Math.round(desktopHeight * ratio));
  }
  return Math.round(desktopHeight);
}

export function createDefaultLayer(type: LayerType, existingCount: number): SlideLayer {
  const id = createId('layer');
  const baseZ = existingCount + 1;
  const wDefaults = getDefaultLayerWidthConfig(type);

  const commonStyle = {
    fontFamily: 'display' as const,
    fontSize: 42,
    fontWeight: 700 as const,
    lineHeight: 1.15,
    letterSpacing: -0.02,
    color: '#FFFFFF',
    backgroundColor: 'transparent',
    borderColor: 'transparent',
    borderWidth: 0,
    borderRadius: 6,
    paddingX: 0,
    paddingY: 0,
    textAlign: 'left' as const,
    opacity: 1,
    shadow: 'none' as const,
  };

  const baseAnimation = {
    inEffect: 'slideUp' as const,
    durationMs: 700,
    delayMs: Math.min(existingCount * 180, 1200),
    easing: 'cubic-bezier(0.16, 1, 0.3, 1)' as const,
    loopEffect: 'none' as const,
    loopDurationMs: 2400,
  };

  switch (type) {
    case 'heading':
      return {
        id,
        name: `Heading ${baseZ}`,
        type,
        content: 'Crafted for Modern WordPress Sites',
        positioning: 'absolute',
        x: 7,
        y: 24,
        widthMode: wDefaults.widthMode,
        width: wDefaults.width,
        fixedWidthPx: wDefaults.fixedWidthPx,
        minWidthPx: wDefaults.minWidthPx,
        maxWidthPx: wDefaults.maxWidthPx,
        zIndex: baseZ,
        locked: false,
        visible: true,
        style: commonStyle,
        animation: baseAnimation,
        responsive: {
          tablet: { fontSize: 34, widthMode: 'range', width: 68, minWidthPx: 240, maxWidthPx: 540 },
          mobile: {
            fontSize: 26,
            widthMode: 'range',
            width: 84,
            minWidthPx: 220,
            maxWidthPx: 340,
            x: 8,
            y: 18,
          },
        },
      };
    case 'text':
      return {
        id,
        name: `Text ${baseZ}`,
        type,
        content:
          'Responsive multi-layer slides with keyframe motion, Ken Burns backdrops, and clean shortcode embedding.',
        positioning: 'absolute',
        x: 7,
        y: 48,
        widthMode: wDefaults.widthMode,
        width: wDefaults.width,
        fixedWidthPx: wDefaults.fixedWidthPx,
        minWidthPx: wDefaults.minWidthPx,
        maxWidthPx: wDefaults.maxWidthPx,
        zIndex: baseZ,
        locked: false,
        visible: true,
        style: {
          ...commonStyle,
          fontFamily: 'sans',
          fontSize: 16,
          fontWeight: 400,
          lineHeight: 1.6,
          letterSpacing: 0,
          color: '#E2E8F0',
        },
        animation: { ...baseAnimation, inEffect: 'fade', delayMs: 260 },
        responsive: {
          tablet: { fontSize: 15, widthMode: 'range', width: 62, minWidthPx: 220, maxWidthPx: 480 },
          mobile: {
            fontSize: 14,
            widthMode: 'range',
            width: 84,
            minWidthPx: 220,
            maxWidthPx: 340,
            x: 8,
            y: 44,
          },
        },
      };
    case 'button':
      return {
        id,
        name: `Button ${baseZ}`,
        type,
        content: 'Explore Collection',
        subValue: '#explore',
        positioning: 'absolute',
        x: 7,
        y: 68,
        widthMode: wDefaults.widthMode,
        width: wDefaults.width,
        fixedWidthPx: wDefaults.fixedWidthPx,
        minWidthPx: wDefaults.minWidthPx,
        maxWidthPx: wDefaults.maxWidthPx,
        zIndex: baseZ,
        locked: false,
        visible: true,
        style: {
          ...commonStyle,
          fontFamily: 'display',
          fontSize: 14,
          fontWeight: 600,
          lineHeight: 1.2,
          letterSpacing: 0.01,
          color: '#FFFFFF',
          backgroundColor: '#2563EB',
          borderRadius: 8,
          paddingX: 22,
          paddingY: 12,
          textAlign: 'center',
          shadow: 'soft',
        },
        animation: { ...baseAnimation, inEffect: 'zoomIn', delayMs: 420 },
        responsive: {
          tablet: { widthMode: 'auto', minWidthPx: 140, maxWidthPx: 300 },
          mobile: { widthMode: 'auto', minWidthPx: 140, maxWidthPx: 280, x: 8, y: 72 },
        },
      };
    case 'counter':
      return {
        id,
        name: `Counter ${baseZ}`,
        type,
        content: 'Active Installations',
        subValue: '+',
        numericValue: 240,
        positioning: 'absolute',
        x: 68,
        y: 66,
        widthMode: wDefaults.widthMode,
        width: wDefaults.width,
        fixedWidthPx: wDefaults.fixedWidthPx,
        minWidthPx: wDefaults.minWidthPx,
        maxWidthPx: wDefaults.maxWidthPx,
        zIndex: baseZ,
        locked: false,
        visible: true,
        style: {
          ...commonStyle,
          fontFamily: 'mono',
          fontSize: 34,
          fontWeight: 700,
          color: '#FFFFFF',
          backgroundColor: 'rgba(15, 23, 42, 0.72)',
          borderColor: 'rgba(255, 255, 255, 0.16)',
          borderWidth: 1,
          borderRadius: 10,
          paddingX: 18,
          paddingY: 14,
        },
        animation: { ...baseAnimation, inEffect: 'slideUp', delayMs: 520 },
        responsive: {
          tablet: { widthMode: 'fixed', fixedWidthPx: 220, fontSize: 30 },
          mobile: { x: 8, y: 74, widthMode: 'fixed', fixedWidthPx: 210, fontSize: 24 },
        },
      };
    case 'progress':
      return {
        id,
        name: `Progress Bar ${baseZ}`,
        type,
        content: 'Core Web Vitals Score',
        numericValue: 98,
        positioning: 'absolute',
        x: 7,
        y: 78,
        widthMode: wDefaults.widthMode,
        width: wDefaults.width,
        fixedWidthPx: wDefaults.fixedWidthPx,
        minWidthPx: wDefaults.minWidthPx,
        maxWidthPx: wDefaults.maxWidthPx,
        zIndex: baseZ,
        locked: false,
        visible: true,
        style: {
          ...commonStyle,
          fontFamily: 'sans',
          fontSize: 13,
          fontWeight: 600,
          color: '#F8FAFC',
          backgroundColor: '#2563EB',
          borderRadius: 6,
          paddingX: 12,
          paddingY: 10,
        },
        animation: { ...baseAnimation, inEffect: 'revealClip', delayMs: 480 },
        responsive: {
          mobile: { widthMode: 'range', width: 84, minWidthPx: 200, maxWidthPx: 340, x: 8 },
        },
      };
    case 'image':
      return {
        id,
        name: `Image ${baseZ}`,
        type,
        content: 'Featured inset visual',
        subValue: '/src/assets/images/slide_studio_watch_1797805816740.jpg',
        positioning: 'absolute',
        x: 58,
        y: 20,
        widthMode: wDefaults.widthMode,
        width: wDefaults.width,
        fixedWidthPx: wDefaults.fixedWidthPx,
        minWidthPx: wDefaults.minWidthPx,
        maxWidthPx: wDefaults.maxWidthPx,
        height: 240,
        zIndex: baseZ,
        locked: false,
        visible: true,
        style: {
          ...commonStyle,
          borderRadius: 10,
          borderColor: 'rgba(255,255,255,0.2)',
          borderWidth: 1,
          shadow: 'elevated',
        },
        animation: { ...baseAnimation, inEffect: 'zoomIn', delayMs: 300 },
        responsive: {
          tablet: { height: 200 },
          mobile: { hidden: true, height: 160 },
        },
      };
    case 'video':
      return {
        id,
        name: `Video ${baseZ}`,
        type,
        content: 'Product Walkthrough (01:45)',
        subValue: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        positioning: 'absolute',
        x: 56,
        y: 22,
        widthMode: wDefaults.widthMode,
        width: wDefaults.width,
        fixedWidthPx: wDefaults.fixedWidthPx,
        minWidthPx: wDefaults.minWidthPx,
        maxWidthPx: wDefaults.maxWidthPx,
        height: 220,
        zIndex: baseZ,
        locked: false,
        visible: true,
        style: {
          ...commonStyle,
          fontSize: 14,
          backgroundColor: 'rgba(15, 23, 42, 0.85)',
          borderColor: 'rgba(255, 255, 255, 0.2)',
          borderWidth: 1,
          borderRadius: 12,
          shadow: 'elevated',
        },
        animation: { ...baseAnimation, inEffect: 'fade', delayMs: 360 },
        responsive: {
          tablet: { height: 190 },
          mobile: { x: 8, y: 58, widthMode: 'range', width: 84, minWidthPx: 220, maxWidthPx: 340, height: 150 },
        },
      };
    case 'shape':
    default:
      return {
        id,
        name: `Shape ${baseZ}`,
        type: 'shape',
        content: '',
        positioning: 'absolute',
        x: 7,
        y: 20,
        widthMode: wDefaults.widthMode,
        width: wDefaults.width,
        fixedWidthPx: wDefaults.fixedWidthPx,
        minWidthPx: wDefaults.minWidthPx,
        maxWidthPx: wDefaults.maxWidthPx,
        height: 4,
        zIndex: baseZ,
        locked: false,
        visible: true,
        style: {
          ...commonStyle,
          backgroundColor: '#3B82F6',
          borderRadius: 2,
        },
        animation: { ...baseAnimation, inEffect: 'revealClip', delayMs: 100 },
        responsive: {
          mobile: { x: 8, y: 14, widthMode: 'fixed', fixedWidthPx: 64 },
        },
      };
  }
}

export function createBlankSlide(index: number, imageUrl?: string): Slide {
  return {
    id: createId('slide'),
    title: `Slide ${index + 1}`,
    thumbnailLabel: `Slide ${index + 1}`,
    background: {
      type: imageUrl ? 'image' : 'gradient',
      imageUrl,
      imageAlt: `Slide ${index + 1} background`,
      focalX: 50,
      focalY: 50,
      color: '#0F172A',
      gradient: 'linear-gradient(135deg, #0F172A 0%, #1E293B 55%, #334155 100%)',
      scrimOpacity: imageUrl ? 0.52 : 0,
      scrimDirection: 'left',
      kenBurns: 'none',
      kenBurnsDurationSec: 12,
    },
    layers: [
      createDefaultLayer('heading', 0),
      createDefaultLayer('text', 1),
      createDefaultLayer('button', 2),
    ],
    topDivider: { type: 'none', color: '#FFFFFF', height: 48, flip: false },
    bottomDivider: { type: 'none', color: '#FFFFFF', height: 56, flip: false },
    particles: 'none',
    parallaxStrength: 0,
  };
}

export function createDefaultStaticOverlay(withStarterLayers = true): StaticOverlayConfig {
  if (!withStarterLayers) {
    return {
      enabled: true,
      title: 'Static Overlay',
      layers: [],
      showInEditor: true,
    };
  }

  const brandMark: SlideLayer = {
    ...createDefaultLayer('text', 0),
    id: createId('layer'),
    name: 'Persistent Brand Mark',
    content: 'ATELIER NORD · 2026',
    x: 7,
    y: 7,
    widthMode: 'auto',
    width: 30,
    fixedWidthPx: 220,
    minWidthPx: 140,
    maxWidthPx: 300,
    zIndex: 1,
    style: {
      fontFamily: 'display',
      fontSize: 13,
      fontWeight: 700,
      lineHeight: 1.2,
      letterSpacing: 0.14,
      color: '#FFFFFF',
      backgroundColor: 'rgba(15, 23, 42, 0.58)',
      borderColor: 'rgba(255, 255, 255, 0.2)',
      borderWidth: 1,
      borderRadius: 6,
      paddingX: 14,
      paddingY: 8,
      textAlign: 'left',
      opacity: 1,
      shadow: 'soft',
    },
    animation: {
      inEffect: 'fade',
      durationMs: 600,
      delayMs: 100,
      easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
      loopEffect: 'none',
      loopDurationMs: 2400,
    },
    responsive: {
      tablet: { widthMode: 'auto', maxWidthPx: 280 },
      mobile: { x: 6, y: 6, widthMode: 'auto', maxWidthPx: 240, fontSize: 11 },
    },
  };

  const fixedCta: SlideLayer = {
    ...createDefaultLayer('button', 1),
    id: createId('layer'),
    name: 'Persistent Action CTA',
    content: 'Book Studio Tour',
    subValue: '#book-tour',
    x: 73,
    y: 7,
    widthMode: 'auto',
    width: 20,
    fixedWidthPx: 180,
    minWidthPx: 140,
    maxWidthPx: 240,
    zIndex: 2,
    style: {
      fontFamily: 'display',
      fontSize: 13,
      fontWeight: 600,
      lineHeight: 1.2,
      letterSpacing: 0.01,
      color: '#0F172A',
      backgroundColor: '#FFFFFF',
      borderColor: 'transparent',
      borderWidth: 0,
      borderRadius: 8,
      paddingX: 16,
      paddingY: 9,
      textAlign: 'center',
      opacity: 1,
      shadow: 'soft',
    },
    animation: {
      inEffect: 'slideDown',
      durationMs: 600,
      delayMs: 220,
      easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
      loopEffect: 'none',
      loopDurationMs: 2400,
    },
    responsive: {
      tablet: { x: 68, widthMode: 'auto', maxWidthPx: 220 },
      mobile: { hidden: true },
    },
  };

  return {
    enabled: true,
    title: 'Static Overlay',
    layers: [brandMark, fixedCta],
    showInEditor: true,
  };
}

export function createBlankProject(name = 'Untitled Slider'): SliderProject {
  return {
    id: createId('slider'),
    slug: slugify(name),
    name,
    description: 'Custom responsive WordPress slider project.',
    category: 'Hero',
    type: 'simple',
    transition: 'slide',
    width: 1200,
    height: 580,
    tabletHeight: 500,
    mobileHeight: 460,
    layout: { ...DEFAULT_SLIDER_LAYOUT },
    controls: {
      arrows: true,
      bullets: true,
      thumbnails: false,
      progressBar: true,
      autoplay: true,
      autoplayIntervalMs: 5500,
      pauseOnHover: true,
      loop: true,
      keyboardNavigation: true,
      touchSwipe: true,
    },
    dynamicSource: {
      enabled: false,
      sourceType: 'wp_posts',
      postType: 'post',
      category: 'all',
      orderBy: 'date_desc',
      maxSlides: 5,
      titleTemplate: '{{title}}',
      excerptTemplate: '{{excerpt}}',
      ctaTemplate: 'Read Article',
    },
    slides: [createBlankSlide(0)],
    updatedAt: new Date().toISOString(),
    sourceFormat: 'native',
  };
}

export interface ResolvedLayerGeometry {
  x: number;
  y: number;
  widthMode: LayerWidthMode;
  width: number;
  fixedWidthPx: number;
  minWidthPx: number;
  maxWidthPx: number;
  height?: number;
  fontSize: number;
  isAutoFontSize: boolean;
  lineHeight: number;
  textAlign: 'left' | 'center' | 'right';
  paddingX: number;
  paddingY: number;
  hidden: boolean;
  hasDeviceOverrides: boolean;
}

const VALID_WIDTH_MODES: LayerWidthMode[] = ['percent', 'fixed', 'range', 'auto'];

export function normalizeWidthMode(raw: unknown, fallback: LayerWidthMode = 'percent'): LayerWidthMode {
  if (typeof raw === 'string' && (VALID_WIDTH_MODES as string[]).includes(raw)) {
    return raw as LayerWidthMode;
  }
  return fallback;
}

export function resolveLayerForDevice(
  layer: SlideLayer,
  device: DeviceMode
): ResolvedLayerGeometry {
  const override =
    device === 'tablet'
      ? layer.responsive?.tablet
      : device === 'mobile'
      ? layer.responsive?.mobile
      : undefined;

  const typeDefaults = getDefaultLayerWidthConfig(layer.type);
  const desktopMode = normalizeWidthMode(layer.widthMode, 'percent');
  const widthMode = normalizeWidthMode(override?.widthMode, desktopMode);

  const width = clamp(
    typeof override?.width === 'number' ? override.width : layer.width,
    5,
    100
  );

  const rawFixed = override?.fixedWidthPx ?? layer.fixedWidthPx ?? typeDefaults.fixedWidthPx;
  const fixedWidthPx = clampLayerPx(rawFixed, 40, 1600, typeDefaults.fixedWidthPx);

  const rawMin = override?.minWidthPx ?? layer.minWidthPx ?? typeDefaults.minWidthPx;
  const rawMax = override?.maxWidthPx ?? layer.maxWidthPx ?? typeDefaults.maxWidthPx;
  const minWidthPx = clampLayerPx(rawMin, 40, 1400, typeDefaults.minWidthPx);
  const maxWidthPx = Math.max(
    minWidthPx,
    clampLayerPx(rawMax, 60, 1600, Math.max(minWidthPx, typeDefaults.maxWidthPx))
  );

  const hasManualFontSize = device !== 'desktop' && typeof override?.fontSize === 'number';
  const fontSize =
    device === 'desktop'
      ? clampLayerPx(layer.style.fontSize, 10, 120, 16)
      : hasManualFontSize
      ? clampLayerPx(override!.fontSize, 10, 120, layer.style.fontSize)
      : computeAutoResponsiveFontSize(layer.style.fontSize, layer.type, device);

  const lineHeight =
    typeof override?.lineHeight === 'number' && Number.isFinite(override.lineHeight)
      ? clamp(override.lineHeight, 0.9, 2.2)
      : layer.style.lineHeight;

  const textAlign =
    override?.textAlign === 'left' ||
    override?.textAlign === 'center' ||
    override?.textAlign === 'right'
      ? override.textAlign
      : layer.style.textAlign;

  const paddingX =
    typeof override?.paddingX === 'number'
      ? clampLayerPx(override.paddingX, 0, 96, layer.style.paddingX)
      : computeAutoResponsivePadding(layer.style.paddingX, 'x', layer.type, device);

  const paddingY =
    typeof override?.paddingY === 'number'
      ? clampLayerPx(override.paddingY, 0, 64, layer.style.paddingY)
      : computeAutoResponsivePadding(layer.style.paddingY, 'y', layer.type, device);

  const height =
    typeof override?.height === 'number'
      ? clampLayerPx(override.height, 2, 900, layer.height ?? 160)
      : computeAutoResponsiveHeight(layer.height, layer.type, device);

  const hasDeviceOverrides =
    device !== 'desktop' &&
    Boolean(
      override &&
        Object.values(override).some((val) => val !== undefined)
    );

  return {
    x: clamp(override?.x ?? layer.x, 0, 95),
    y: clamp(override?.y ?? layer.y, 0, 92),
    widthMode,
    width,
    fixedWidthPx,
    minWidthPx,
    maxWidthPx,
    height,
    fontSize,
    isAutoFontSize: device !== 'desktop' && !hasManualFontSize,
    lineHeight,
    textAlign,
    paddingX,
    paddingY,
    hidden: !layer.visible || Boolean(override?.hidden),
    hasDeviceOverrides,
  };
}

export function computeLayerWidthCss(
  geo: Pick<ResolvedLayerGeometry, 'x' | 'widthMode' | 'width' | 'fixedWidthPx' | 'minWidthPx' | 'maxWidthPx'>,
  scaleRatio = 1
): Pick<CSSProperties, 'width' | 'minWidth' | 'maxWidth' | 'boxSizing'> {
  const safeRatio = Number.isFinite(scaleRatio) ? clamp(scaleRatio, 0.35, 1.5) : 1;
  const safeLeft = Math.round(clamp(geo.x, 0, 92) * 10) / 10;
  const availableMax = safeLeft > 0 ? `calc(100% - ${safeLeft}%)` : '100%';

  if (geo.widthMode === 'auto') {
    const minPx = Math.round(geo.minWidthPx * safeRatio);
    const maxPx = Math.max(minPx, Math.round(geo.maxWidthPx * safeRatio));
    return {
      width: 'fit-content',
      minWidth: geo.minWidthPx > 0 ? `min(${availableMax}, ${minPx}px)` : undefined,
      maxWidth: geo.maxWidthPx > 0 ? `min(${availableMax}, ${maxPx}px)` : availableMax,
      boxSizing: 'border-box',
    };
  }

  if (geo.widthMode === 'fixed') {
    const px = Math.max(24, Math.round(geo.fixedWidthPx * safeRatio));
    return {
      width: `min(${availableMax}, ${px}px)`,
      maxWidth: availableMax,
      boxSizing: 'border-box',
    };
  }

  if (geo.widthMode === 'range') {
    const minPx = Math.max(24, Math.round(geo.minWidthPx * safeRatio));
    const maxPx = Math.max(minPx, Math.round(geo.maxWidthPx * safeRatio));
    const pct = Math.round(clamp(geo.width, 5, 100) * 10) / 10;
    return {
      width: `clamp(${minPx}px, ${pct}%, ${maxPx}px)`,
      maxWidth: availableMax,
      boxSizing: 'border-box',
    };
  }

  // 'percent' (legacy & explicit percentage)
  const pct = Math.round(clamp(geo.width, 5, 100) * 10) / 10;
  return {
    width: `min(${availableMax}, ${pct}%)`,
    maxWidth: availableMax,
    boxSizing: 'border-box',
  };
}

export function formatLayerWidthLabel(
  geo: Pick<ResolvedLayerGeometry, 'widthMode' | 'width' | 'fixedWidthPx' | 'minWidthPx' | 'maxWidthPx'>
): string {
  switch (geo.widthMode) {
    case 'auto':
      return 'Auto';
    case 'fixed':
      return `${Math.round(geo.fixedWidthPx)}px`;
    case 'range':
      return `${Math.round(geo.minWidthPx)}–${Math.round(geo.maxWidthPx)}px`;
    case 'percent':
    default:
      return `${Math.round(geo.width)}%`;
  }
}

export function updateLayerPositionForDevice(
  layer: SlideLayer,
  device: DeviceMode,
  nextX: number,
  nextY: number
): SlideLayer {
  const clampedX = Math.round(clamp(nextX, 0, 95) * 10) / 10;
  const clampedY = Math.round(clamp(nextY, 0, 92) * 10) / 10;

  if (device === 'desktop') {
    return { ...layer, x: clampedX, y: clampedY };
  }

  return {
    ...layer,
    responsive: {
      ...layer.responsive,
      [device]: {
        ...layer.responsive[device],
        x: clampedX,
        y: clampedY,
      },
    },
  };
}

export function updateLayerWidthForDevice(
  layer: SlideLayer,
  device: DeviceMode,
  nextWidth: number
): SlideLayer {
  const clampedW = Math.round(clamp(nextWidth, 5, 100) * 10) / 10;
  if (device === 'desktop') {
    return { ...layer, width: clampedW };
  }
  return {
    ...layer,
    responsive: {
      ...layer.responsive,
      [device]: {
        ...layer.responsive[device],
        width: clampedW,
      },
    },
  };
}

export interface LayerWidthPatch {
  widthMode?: LayerWidthMode;
  width?: number;
  fixedWidthPx?: number;
  minWidthPx?: number;
  maxWidthPx?: number;
}

export function updateLayerWidthConfigForDevice(
  layer: SlideLayer,
  device: DeviceMode,
  patch: LayerWidthPatch
): SlideLayer {
  const current = resolveLayerForDevice(layer, device);
  const nextMode = patch.widthMode ?? current.widthMode;
  const nextWidth =
    patch.width !== undefined
      ? Math.round(clamp(patch.width, 5, 100) * 10) / 10
      : current.width;
  const nextFixed =
    patch.fixedWidthPx !== undefined
      ? clampLayerPx(patch.fixedWidthPx, 40, 1600, current.fixedWidthPx)
      : current.fixedWidthPx;

  let nextMin =
    patch.minWidthPx !== undefined
      ? clampLayerPx(patch.minWidthPx, 40, 1400, current.minWidthPx)
      : current.minWidthPx;
  let nextMax =
    patch.maxWidthPx !== undefined
      ? clampLayerPx(patch.maxWidthPx, 60, 1600, current.maxWidthPx)
      : current.maxWidthPx;

  if (patch.minWidthPx !== undefined && nextMin > nextMax) {
    nextMax = Math.min(1600, nextMin);
  } else if (patch.maxWidthPx !== undefined && nextMax < nextMin) {
    nextMin = Math.max(40, nextMax);
  }

  if (device === 'desktop') {
    return {
      ...layer,
      widthMode: nextMode,
      width: nextWidth,
      fixedWidthPx: nextFixed,
      minWidthPx: nextMin,
      maxWidthPx: nextMax,
    };
  }

  const nextOverride: DeviceLayerOverride = {
    ...layer.responsive[device],
  };
  if (patch.widthMode !== undefined) {
    nextOverride.widthMode = nextMode;
    if (nextMode === 'fixed' && nextOverride.fixedWidthPx === undefined) {
      nextOverride.fixedWidthPx = nextFixed;
    }
    if ((nextMode === 'range' || nextMode === 'auto') && nextOverride.minWidthPx === undefined) {
      nextOverride.minWidthPx = nextMin;
      nextOverride.maxWidthPx = nextMax;
    }
  }
  if (patch.width !== undefined) nextOverride.width = nextWidth;
  if (patch.fixedWidthPx !== undefined) nextOverride.fixedWidthPx = nextFixed;
  if (patch.minWidthPx !== undefined || patch.maxWidthPx !== undefined) {
    nextOverride.minWidthPx = nextMin;
    nextOverride.maxWidthPx = nextMax;
  }

  return {
    ...layer,
    responsive: {
      ...layer.responsive,
      [device]: nextOverride,
    },
  };
}

export function resetLayerDeviceOverrides(
  layer: SlideLayer,
  device: DeviceMode
): SlideLayer {
  if (device === 'desktop') return layer;
  const nextResponsive = { ...layer.responsive };
  delete nextResponsive[device];
  return {
    ...layer,
    responsive: nextResponsive,
  };
}

export function autoFitSlideLayersForDevice(
  layers: SlideLayer[],
  device: 'tablet' | 'mobile'
): SlideLayer[] {
  const isMobile = device === 'mobile';
  const sorted = layers
    .slice()
    .sort((a, b) => a.y - b.y || a.zIndex - b.zIndex);

  let cursorY = isMobile ? 12 : 16;
  const updates = new Map<string, DeviceLayerOverride>();

  for (const layer of sorted) {
    const existing = layer.responsive?.[device];
    if (!layer.visible || existing?.hidden) continue;

    const autoFont = computeAutoResponsiveFontSize(layer.style.fontSize, layer.type, device);
    const padX = computeAutoResponsivePadding(layer.style.paddingX, 'x', layer.type, device);
    const padY = computeAutoResponsivePadding(layer.style.paddingY, 'y', layer.type, device);

    let override: DeviceLayerOverride = {
      ...existing,
      x: isMobile ? 7 : Math.min(layer.x, 10),
      y: Math.min(84, Math.round(cursorY)),
      fontSize: autoFont,
      paddingX: padX,
      paddingY: padY,
    };

    if (layer.type === 'button') {
      override = {
        ...override,
        widthMode: 'auto',
        minWidthPx: 140,
        maxWidthPx: isMobile ? 280 : 320,
      };
      cursorY += isMobile ? 15 : 13;
    } else if (layer.type === 'heading') {
      override = {
        ...override,
        widthMode: 'range',
        width: isMobile ? 86 : 74,
        minWidthPx: isMobile ? 220 : 260,
        maxWidthPx: isMobile ? 340 : 560,
        lineHeight: Math.min(1.22, layer.style.lineHeight),
      };
      cursorY += isMobile ? 22 : 19;
    } else if (layer.type === 'text') {
      override = {
        ...override,
        widthMode: 'range',
        width: isMobile ? 86 : 68,
        minWidthPx: isMobile ? 220 : 240,
        maxWidthPx: isMobile ? 340 : 500,
      };
      cursorY += isMobile ? 20 : 17;
    } else if (layer.type === 'shape') {
      override = {
        ...override,
        widthMode: 'fixed',
        fixedWidthPx: isMobile ? 64 : 80,
      };
      cursorY += 7;
    } else if (layer.type === 'counter') {
      override = {
        ...override,
        widthMode: 'fixed',
        fixedWidthPx: isMobile ? 200 : 220,
      };
      cursorY += isMobile ? 18 : 16;
    } else if (layer.type === 'progress') {
      override = {
        ...override,
        widthMode: 'range',
        width: isMobile ? 86 : 64,
        minWidthPx: isMobile ? 200 : 240,
        maxWidthPx: isMobile ? 340 : 440,
      };
      cursorY += 14;
    } else {
      override = {
        ...override,
        widthMode: 'range',
        width: isMobile ? 86 : 48,
        minWidthPx: isMobile ? 220 : 240,
        maxWidthPx: isMobile ? 340 : 420,
        height: computeAutoResponsiveHeight(layer.height, layer.type, device),
      };
      cursorY += 24;
    }

    updates.set(layer.id, override);
  }

  return layers.map((layer) => {
    const nextOverride = updates.get(layer.id);
    if (!nextOverride) return layer;
    return {
      ...layer,
      responsive: {
        ...layer.responsive,
        [device]: nextOverride,
      },
    };
  });
}

export function reorderArray<T>(list: T[], fromIndex: number, toIndex: number): T[] {
  if (
    fromIndex < 0 ||
    fromIndex >= list.length ||
    toIndex < 0 ||
    toIndex >= list.length ||
    fromIndex === toIndex
  ) {
    return list;
  }
  const copy = [...list];
  const [moved] = copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, moved);
  return copy;
}

export function duplicateSlide(slide: Slide): Slide {
  return {
    ...structuredClone(slide),
    id: createId('slide'),
    title: `${slide.title} (Copy)`,
    layers: slide.layers.map((layer) => ({
      ...structuredClone(layer),
      id: createId('layer'),
    })),
  };
}

export function duplicateLayer(layer: SlideLayer): SlideLayer {
  return {
    ...structuredClone(layer),
    id: createId('layer'),
    name: `${layer.name} Copy`,
    x: clamp(layer.x + 3, 0, 90),
    y: clamp(layer.y + 4, 0, 88),
    zIndex: layer.zIndex + 1,
  };
}

export function getTimelineTotalDurationMs(target: { layers: SlideLayer[] }): number {
  const maxEnd = target.layers.reduce((max, layer) => {
    const end = layer.animation.delayMs + layer.animation.durationMs;
    return Math.max(max, end);
  }, 1500);
  return Math.max(2000, Math.ceil(maxEnd / 500) * 500 + 500);
}
