import {
  DEFAULT_SLIDER_LAYOUT,
  type DeviceMode,
  type LayerType,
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

export function clampContentMaxWidth(px: number): number {
  if (!Number.isFinite(px)) return DEFAULT_SLIDER_LAYOUT.contentMaxWidth;
  return Math.round(clamp(px, 640, 1920));
}

export function resolveSliderLayout(
  project: Pick<SliderProject, 'layout' | 'width'>
): SliderLayoutConfig {
  const raw = project.layout;
  return {
    mode: raw?.mode === 'fullwidth' ? 'fullwidth' : 'boxed',
    contentWidthMode: raw?.contentWidthMode === 'custom' ? 'custom' : 'theme',
    contentMaxWidth: clampContentMaxWidth(
      raw?.contentMaxWidth ?? project.width ?? DEFAULT_SLIDER_LAYOUT.contentMaxWidth
    ),
    showSafeAreaGuides: raw?.showSafeAreaGuides ?? DEFAULT_SLIDER_LAYOUT.showSafeAreaGuides,
  };
}

export function createDefaultLayer(type: LayerType, existingCount: number): SlideLayer {
  const id = createId('layer');
  const baseZ = existingCount + 1;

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
        y: 26,
        width: 52,
        zIndex: baseZ,
        locked: false,
        visible: true,
        style: commonStyle,
        animation: baseAnimation,
        responsive: {
          tablet: { fontSize: 34, width: 65 },
          mobile: { fontSize: 26, width: 84, x: 8, y: 20 },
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
        width: 46,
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
          tablet: { fontSize: 15, width: 62 },
          mobile: { fontSize: 14, width: 84, x: 8, y: 44 },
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
        width: 22,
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
          tablet: { width: 28 },
          mobile: { width: 52, x: 8, y: 70 },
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
        width: 24,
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
          mobile: { x: 8, y: 74, width: 64, fontSize: 26 },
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
        width: 36,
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
          mobile: { width: 82, x: 8 },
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
        width: 34,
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
          mobile: { hidden: true },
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
        width: 36,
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
          mobile: { x: 8, y: 58, width: 84 },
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
        y: 21,
        width: 8,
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
          mobile: { x: 8, y: 15, width: 16 },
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
    width: 30,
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
      tablet: { width: 38 },
      mobile: { x: 6, y: 6, width: 58, fontSize: 11 },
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
    width: 20,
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
      tablet: { x: 68, width: 26 },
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
  width: number;
  fontSize: number;
  hidden: boolean;
}

export function resolveLayerForDevice(
  layer: SlideLayer,
  device: DeviceMode
): ResolvedLayerGeometry {
  const override =
    device === 'tablet'
      ? layer.responsive.tablet
      : device === 'mobile'
      ? layer.responsive.mobile
      : undefined;

  return {
    x: override?.x ?? layer.x,
    y: override?.y ?? layer.y,
    width: override?.width ?? layer.width,
    fontSize: override?.fontSize ?? layer.style.fontSize,
    hidden: !layer.visible || Boolean(override?.hidden),
  };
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
  const clampedW = Math.round(clamp(nextWidth, 6, 96) * 10) / 10;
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
