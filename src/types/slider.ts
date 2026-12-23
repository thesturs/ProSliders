export const APP_VERSION = '1.9.9';
export const WP_PLUGIN_VERSION = '1.9.8';
export const WP_TESTED_UP_TO = '6.7';
export const WP_REQUIRES_PHP = '8.0';

export type DeviceMode = 'desktop' | 'tablet' | 'mobile';

export type SliderType = 'simple' | 'carousel' | 'showcase' | 'block';

export type SliderLayoutMode = 'boxed' | 'fullwidth';

export type ContentWidthMode = 'theme' | 'custom';

export type BreakoutContainmentMode = 'contain' | 'force';

export interface SliderLayoutConfig {
  mode: SliderLayoutMode;
  contentWidthMode: ContentWidthMode;
  contentMaxWidth: number;
  showSafeAreaGuides: boolean;
  /** Opt-in measured viewport breakout for classic boxed themes (default false = safe container / native WP alignfull). */
  forceFullWidth?: boolean;
  /** Behavior when forceFullWidth is enabled inside columns, sidebars, or clipped containers. */
  breakoutContainment?: BreakoutContainmentMode;
}

export const DEFAULT_SLIDER_LAYOUT: Required<SliderLayoutConfig> = {
  mode: 'boxed',
  contentWidthMode: 'theme',
  contentMaxWidth: 1200,
  showSafeAreaGuides: true,
  forceFullWidth: false,
  breakoutContainment: 'contain',
};

export type SlideTransitionType = 'slide' | 'fade' | 'zoom' | 'parallax-slide';

export type BackgroundBlendMode =
  | 'normal'
  | 'multiply'
  | 'screen'
  | 'overlay'
  | 'darken'
  | 'lighten'
  | 'soft-light';

export type ScrimDirection =
  | 'none'
  | 'full'
  | 'left'
  | 'right'
  | 'top'
  | 'bottom'
  | 'radial'
  | 'gradient';

export type LayerShadowPreset =
  | 'none'
  | 'soft'
  | 'elevated'
  | 'glow-soft'
  | 'glow-strong';

export type LayerType =
  | 'heading'
  | 'text'
  | 'button'
  | 'image'
  | 'counter'
  | 'progress'
  | 'shape'
  | 'video';

export type LayerWidthMode = 'percent' | 'fixed' | 'range' | 'auto';

export type InAnimationType =
  | 'none'
  | 'fade'
  | 'slideUp'
  | 'slideDown'
  | 'slideLeft'
  | 'slideRight'
  | 'zoomIn'
  | 'revealClip'
  | 'blurIn'
  | 'rotateIn';

export type LoopAnimationType = 'none' | 'float' | 'pulse';

export type KenBurnsType = 'none' | 'zoomIn' | 'zoomOut' | 'panLeft' | 'panRight';

export type ShapeDividerType = 'none' | 'wave' | 'curve' | 'tilt' | 'triangle' | 'mountains';

export type ParticlePreset = 'none' | 'dust' | 'polygons' | 'bokeh';

export interface LayerAnimation {
  inEffect: InAnimationType;
  durationMs: number;
  delayMs: number;
  easing: 'ease-out' | 'cubic-bezier(0.16, 1, 0.3, 1)' | 'ease-in-out' | 'linear';
  loopEffect: LoopAnimationType;
  loopDurationMs: number;
}

export interface DeviceLayerOverride {
  x?: number; // percentage 0..100
  y?: number; // percentage 0..100
  widthMode?: LayerWidthMode;
  width?: number; // percentage 5..100
  fixedWidthPx?: number; // px 40..1600
  minWidthPx?: number; // px 40..1400
  maxWidthPx?: number; // px 60..1600
  height?: number; // px optional for shape/image/video
  fontSize?: number; // px
  lineHeight?: number; // unitless 0.9..2.2
  textAlign?: 'left' | 'center' | 'right';
  paddingX?: number; // px
  paddingY?: number; // px
  hidden?: boolean;
}

export interface LayerStyle {
  fontFamily: 'display' | 'sans' | 'mono';
  fontSize: number; // px (desktop baseline)
  fontWeight: 400 | 500 | 600 | 700 | 800;
  lineHeight: number;
  letterSpacing: number; // em
  color: string;
  backgroundColor: string;
  borderColor: string;
  borderWidth: number;
  borderRadius: number;
  paddingX: number;
  paddingY: number;
  textAlign: 'left' | 'center' | 'right';
  opacity: number; // 0..1
  shadow: LayerShadowPreset;
  shadowColor?: string; // hex color for custom shadow/glow
  shadowStrength?: number; // 0..100 intensity
}

export interface SlideLayer {
  id: string;
  name: string;
  type: LayerType;
  content: string;
  subValue?: string; // e.g. link URL for button, suffix for counter, image URL for image/video
  numericValue?: number; // target value for counter or percentage for progress
  positioning: 'absolute' | 'content';
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  widthMode?: LayerWidthMode; // defaults to 'percent' for legacy layers
  width: number; // percentage 5..100 (used in 'percent' and 'range' modes)
  fixedWidthPx?: number; // px 40..1600 (used in 'fixed' mode)
  minWidthPx?: number; // px 40..1400 (used in 'range' and optional in 'auto')
  maxWidthPx?: number; // px 60..1600 (used in 'range' and optional in 'auto')
  height?: number; // px optional for shape/image/video
  zIndex: number;
  locked: boolean;
  visible: boolean;
  style: LayerStyle;
  animation: LayerAnimation;
  responsive: {
    tablet?: DeviceLayerOverride;
    mobile?: DeviceLayerOverride;
  };
}

export interface SlideBackground {
  type: 'image' | 'video' | 'gradient' | 'color';
  imageUrl?: string;
  imageAlt?: string;
  videoUrl?: string;
  focalX: number; // 0..100
  focalY: number; // 0..100
  color: string;
  gradient: string;
  mediaOpacity?: number; // 0..1 image/video opacity over base color
  blurPx?: number; // 0..24 Gaussian blur on media backdrop
  blendMode?: BackgroundBlendMode; // CSS mix-blend-mode for media over base color
  scrimOpacity: number; // 0..0.95 overlay opacity for WCAG legibility & mood
  scrimDirection: ScrimDirection;
  scrimColor?: string; // hex color for scrim/vignette (default #0f172a)
  scrimColorEnd?: string; // optional secondary hex color for dual-tone gradient scrim
  kenBurns: KenBurnsType;
  kenBurnsDurationSec: number;
}

export interface ShapeDividerConfig {
  type: ShapeDividerType;
  color: string;
  height: number; // px
  flip: boolean;
}

export interface Slide {
  id: string;
  title: string;
  thumbnailLabel?: string;
  background: SlideBackground;
  layers: SlideLayer[];
  topDivider: ShapeDividerConfig;
  bottomDivider: ShapeDividerConfig;
  particles: ParticlePreset;
  parallaxStrength: number; // 0..30
  durationMs?: number; // optional slide-specific autoplay override
}

export interface StaticOverlayConfig {
  enabled: boolean;
  title: string;
  layers: SlideLayer[];
  showInEditor: boolean;
  backdropColor?: string; // hex tint color behind static overlay layers
  backdropOpacity?: number; // 0..0.85 tint opacity
  backdropBlurPx?: number; // 0..16 backdrop blur
}

export interface SliderControls {
  arrows: boolean;
  bullets: boolean;
  thumbnails: boolean;
  progressBar: boolean;
  autoplay: boolean;
  autoplayIntervalMs: number;
  pauseOnHover: boolean;
  loop: boolean;
  keyboardNavigation: boolean;
  touchSwipe: boolean;
}

export interface DynamicSourceConfig {
  enabled: boolean;
  sourceType: 'wp_posts' | 'woocommerce_products' | 'custom_post_type';
  postType: string;
  category: string;
  orderBy: 'date_desc' | 'date_asc' | 'title_asc' | 'popularity';
  maxSlides: number;
  titleTemplate: string;
  excerptTemplate: string;
  ctaTemplate: string;
}

export interface SliderProject {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: string;
  type: SliderType;
  transition: SlideTransitionType;
  transitionDurationMs?: number; // 250..1500ms default 600
  width: number; // baseline desktop px (e.g. 1200)
  height: number; // baseline desktop px (e.g. 600)
  tabletHeight: number;
  mobileHeight: number;
  layout?: SliderLayoutConfig;
  carouselSlideWidth?: number; // px for carousel/showcase
  controls: SliderControls;
  dynamicSource: DynamicSourceConfig;
  slides: Slide[];
  staticOverlay?: StaticOverlayConfig;
  updatedAt: string;
  sourceFormat?: 'native' | 'ss3-import' | 'template';
}

export interface SliderTemplate {
  id: string;
  name: string;
  category: 'Hero' | 'E-Commerce' | 'Carousel' | 'Showcase' | 'Editorial' | 'Dynamic';
  sliderType: SliderType;
  summary: string;
  slideCount: number;
  features: string[];
  previewImage: string;
  project: Omit<SliderProject, 'id' | 'updatedAt'>;
}

export interface SS3ImportResult {
  project: SliderProject;
  warnings: string[];
  stats: {
    slidesImported: number;
    layersImported: number;
    mediaEmbedded: number;
    staticOverlayImported?: boolean;
    sourceType: 'ss3-zip' | 'ss3-json' | 'prosliders-json';
  };
}
