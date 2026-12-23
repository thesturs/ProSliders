import JSZip from 'jszip';
import type {
  InAnimationType,
  KenBurnsType,
  LayerType,
  SS3ImportResult,
  Slide,
  SlideLayer,
  SliderProject,
  SliderType,
  StaticOverlayConfig,
} from '../types/slider';
import { APP_VERSION } from '../types/slider';
import {
  clamp,
  createBlankSlide,
  createDefaultLayer,
  createId,
  sanitizeSafeUrl,
  slugify,
} from './sliderReducer';

interface RawSS3Layer {
  id?: string;
  name?: string;
  type?: string;
  item?: {
    type?: string;
    values?: Record<string, unknown>;
  };
  values?: Record<string, unknown>;
  desktopportrait?: Record<string, unknown>;
  tabletportrait?: Record<string, unknown>;
  mobileportrait?: Record<string, unknown>;
  animations?: {
    in?: Array<Record<string, unknown>>;
  };
  layers?: RawSS3Layer[];
  cols?: RawSS3Layer[];
}

interface RawSS3Slide {
  id?: string | number;
  title?: string;
  type?: string;
  static_slide?: number | string | boolean;
  params?: Record<string, unknown>;
  slide?: RawSS3Layer[] | { layers?: RawSS3Layer[] };
  layers?: RawSS3Layer[];
}

function isStaticSS3Slide(rawSlide: RawSS3Slide): boolean {
  const params = rawSlide.params || {};
  const flag =
    rawSlide.static_slide ??
    params['static-slide'] ??
    params.static_slide ??
    params.staticSlide;
  if (flag === 1 || flag === '1' || flag === true || flag === 'true') return true;
  if (typeof rawSlide.type === 'string' && rawSlide.type.toLowerCase() === 'static') {
    return true;
  }
  return false;
}

interface RawSS3Payload {
  format?: string;
  version?: string;
  project?: SliderProject;
  slider?: {
    id?: string | number;
    title?: string;
    alias?: string;
    type?: string;
    params?: Record<string, unknown>;
  };
  slides?: RawSS3Slide[];
}

function asNumber(val: unknown, fallback: number): number {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const parsed = parseFloat(val);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function asString(val: unknown, fallback = ''): string {
  return typeof val === 'string' ? val : fallback;
}

function mapSS3SliderType(rawType: unknown): SliderType {
  const normalized = asString(rawType, 'simple').toLowerCase();
  if (normalized.includes('carousel')) return 'carousel';
  if (normalized.includes('showcase')) return 'showcase';
  if (normalized.includes('block')) return 'block';
  return 'simple';
}

function mapSS3KenBurns(params: Record<string, unknown>): KenBurnsType {
  const kb = asString(params['background-animation'] || params.kenburns || '').toLowerCase();
  if (!kb || kb === 'none' || kb === '0') return 'none';
  if (kb.includes('out')) return 'zoomOut';
  if (kb.includes('left')) return 'panLeft';
  if (kb.includes('right')) return 'panRight';
  return 'zoomIn';
}

function mapSS3Animation(rawAnim?: Record<string, unknown>): {
  inEffect: InAnimationType;
  durationMs: number;
  delayMs: number;
} {
  if (!rawAnim) {
    return { inEffect: 'fade', durationMs: 650, delayMs: 150 };
  }
  const x = asNumber(rawAnim.x, 0);
  const y = asNumber(rawAnim.y, 0);
  const scaleX = asNumber(rawAnim.scaleX, 1);
  const rotationX = asNumber(rawAnim.rotationX, 0);
  const durationMs = clamp(asNumber(rawAnim.duration, 700), 150, 3000);
  const delayMs = clamp(asNumber(rawAnim.delay, 120), 0, 5000);

  let inEffect: InAnimationType = 'fade';
  if (rotationX !== 0) inEffect = 'rotateIn';
  else if (scaleX < 0.95) inEffect = 'zoomIn';
  else if (y > 8) inEffect = 'slideUp';
  else if (y < -8) inEffect = 'slideDown';
  else if (x > 8) inEffect = 'slideLeft';
  else if (x < -8) inEffect = 'slideRight';

  return { inEffect, durationMs, delayMs };
}

function flattenSS3Layers(
  nodes: RawSS3Layer[],
  sliderWidth: number,
  sliderHeight: number,
  mediaMap: Map<string, string>,
  warnings: string[]
): SlideLayer[] {
  const collected: SlideLayer[] = [];

  const visit = (list: RawSS3Layer[]) => {
    for (const node of list) {
      if (Array.isArray(node.layers) && node.layers.length > 0) {
        visit(node.layers);
      }
      if (Array.isArray(node.cols) && node.cols.length > 0) {
        visit(node.cols);
      }

      const itemType = asString(node.item?.type || node.type || '').toLowerCase();
      const values = (node.item?.values || node.values || {}) as Record<string, unknown>;

      if (!itemType || itemType === 'row' || itemType === 'col' || itemType === 'content') {
        continue;
      }

      let mappedType: LayerType = 'text';
      if (itemType.includes('heading') || itemType === 'h1' || itemType === 'h2') {
        mappedType = 'heading';
      } else if (itemType.includes('button') || itemType.includes('cta')) {
        mappedType = 'button';
      } else if (itemType.includes('image')) {
        mappedType = 'image';
      } else if (itemType.includes('counter') || itemType.includes('animated')) {
        mappedType = 'counter';
      } else if (itemType.includes('progress')) {
        mappedType = 'progress';
      } else if (itemType.includes('video') || itemType.includes('youtube') || itemType.includes('vimeo')) {
        mappedType = 'video';
      } else if (itemType.includes('shape') || itemType.includes('area')) {
        mappedType = 'shape';
      }

      const base = createDefaultLayer(mappedType, collected.length);
      const desktop = node.desktopportrait || {};
      const rawLeft = asNumber(desktop.left, Number.NaN);
      const rawTop = asNumber(desktop.top, Number.NaN);
      const rawWidth = asNumber(desktop.width, Number.NaN);

      const x = Number.isFinite(rawLeft)
        ? clamp(Math.round((rawLeft / Math.max(sliderWidth, 320)) * 1000) / 10, 2, 88)
        : clamp(8, 2, 88);
      const y = Number.isFinite(rawTop)
        ? clamp(Math.round((rawTop / Math.max(sliderHeight, 240)) * 1000) / 10, 6, 86)
        : clamp(18 + collected.length * 18, 8, 82);
      const width = Number.isFinite(rawWidth)
        ? clamp(Math.round((rawWidth / Math.max(sliderWidth, 320)) * 1000) / 10, 10, 92)
        : base.width;

      const textContent =
        asString(values.heading) ||
        asString(values.content) ||
        asString(values.label) ||
        asString(values.title) ||
        asString(values.alt) ||
        base.content;

      let subValue = base.subValue;
      if (mappedType === 'button') {
        const rawHref = asString(values.href || values.link || '#');
        const safeHref = sanitizeSafeUrl(rawHref, false);
        subValue = safeHref || '#';
        if (rawHref && !safeHref) {
          warnings.push(`Button layer "${node.name || base.name}" used an unsupported link scheme and was reset to "#".`);
        }
      } else if (mappedType === 'image') {
        const rawSrc = asString(values.image || values.src || '');
        const resolved = resolveMediaUrl(rawSrc, mediaMap);
        if (resolved) subValue = resolved;
        else if (rawSrc) warnings.push(`Image layer "${node.name || base.name}" referenced external asset "${rawSrc}".`);
      } else if (mappedType === 'video') {
        const rawVid = asString(values.videoUrl || values.youtube || values.vimeo || base.subValue || '');
        const safeVid = sanitizeSafeUrl(rawVid, false);
        subValue = safeVid;
      }

      const anim = mapSS3Animation(node.animations?.in?.[0]);

      collected.push({
        ...base,
        name: asString(node.name, base.name),
        content: stripHtmlTags(textContent),
        subValue,
        numericValue:
          mappedType === 'counter' || mappedType === 'progress'
            ? asNumber(values.value ?? values.numericValue, base.numericValue ?? 100)
            : base.numericValue,
        x,
        y,
        width,
        style: {
          ...base.style,
          color: asString(values.color, base.style.color),
          backgroundColor: asString(values.backgroundColor, base.style.backgroundColor),
          fontSize: clamp(asNumber(values.fontSize, base.style.fontSize), 12, 96),
        },
        animation: {
          ...base.animation,
          inEffect: anim.inEffect,
          durationMs: anim.durationMs,
          delayMs: anim.delayMs,
        },
      });
    }
  };

  visit(nodes);
  return collected;
}

function stripHtmlTags(input: string): string {
  return input.replace(/<[^>]*>/g, '').trim();
}

function resolveMediaUrl(raw: string, mediaMap: Map<string, string>): string | undefined {
  if (!raw) return undefined;
  const cleaned = raw.replace(/^\$ss3-frontend\$\/?/i, '').replace(/^\$upload\$\/?/i, '');
  if (mediaMap.has(cleaned)) return mediaMap.get(cleaned);
  const basename = cleaned.split('/').pop() || cleaned;
  if (mediaMap.has(basename)) return mediaMap.get(basename);
  const safe = sanitizeSafeUrl(raw, true);
  if (safe && (safe.startsWith('/src/assets/') || safe.startsWith('data:image/') || /^https?:\/\//i.test(safe))) {
    return safe;
  }
  return undefined;
}

function sanitizeImportedLayer(layer: SlideLayer): SlideLayer {
  if (layer.type === 'button') {
    return { ...layer, subValue: sanitizeSafeUrl(layer.subValue, false) || '#' };
  }
  if (layer.type === 'image') {
    return { ...layer, subValue: sanitizeSafeUrl(layer.subValue, true) };
  }
  if (layer.type === 'video') {
    return { ...layer, subValue: sanitizeSafeUrl(layer.subValue, false) };
  }
  return layer;
}

function sanitizeImportedProject(project: SliderProject): SliderProject {
  return {
    ...project,
    slides: (project.slides || []).map((slide) => ({
      ...slide,
      background: {
        ...slide.background,
        imageUrl: slide.background.imageUrl
          ? sanitizeSafeUrl(slide.background.imageUrl, true) || undefined
          : undefined,
        videoUrl: slide.background.videoUrl
          ? sanitizeSafeUrl(slide.background.videoUrl, false) || undefined
          : undefined,
      },
      layers: (slide.layers || []).map(sanitizeImportedLayer),
    })),
    staticOverlay: project.staticOverlay
      ? {
          ...project.staticOverlay,
          layers: (project.staticOverlay.layers || []).map(sanitizeImportedLayer),
        }
      : undefined,
  };
}

function parseRawSS3Payload(
  payload: RawSS3Payload,
  mediaMap: Map<string, string>,
  sourceType: SS3ImportResult['stats']['sourceType']
): SS3ImportResult {
  const warnings: string[] = [];

  // Native ProSliders export passthrough (plus legacy compatibility)
  if (
    (payload.format === 'prosliders' || payload.format === 'slidestudio-pro') &&
    payload.project
  ) {
    const cloned = sanitizeImportedProject(structuredClone(payload.project));
    cloned.id = createId('slider');
    cloned.updatedAt = new Date().toISOString();
    cloned.sourceFormat = 'ss3-import';
    const overlayLayers = cloned.staticOverlay?.layers.length || 0;
    const layerTotal =
      cloned.slides.reduce((acc, s) => acc + s.layers.length, 0) + overlayLayers;
    return {
      project: cloned,
      warnings,
      stats: {
        slidesImported: cloned.slides.length,
        layersImported: layerTotal,
        mediaEmbedded: mediaMap.size,
        staticOverlayImported: Boolean(cloned.staticOverlay?.enabled && overlayLayers > 0),
        sourceType: 'prosliders-json',
      },
    };
  }

  if (!payload.slider && !Array.isArray(payload.slides)) {
    throw new Error(
      'Unrecognized file format. Expected a Smart Slider 3 (.ss3) archive or exported slider JSON containing "slider" and "slides" definitions.'
    );
  }

  const sliderParams = payload.slider?.params || {};
  const name = asString(payload.slider?.title, 'Imported Smart Slider');
  const width = clamp(asNumber(sliderParams.width, 1200), 600, 1920);
  const height = clamp(asNumber(sliderParams.height, 600), 300, 1080);
  const sliderType = mapSS3SliderType(payload.slider?.type);

  const rawSlides = Array.isArray(payload.slides) ? payload.slides : [];
  const staticRawSlides = rawSlides.filter(isStaticSS3Slide);
  const regularRawSlides = rawSlides.filter((s) => !isStaticSS3Slide(s));

  if (regularRawSlides.length === 0) {
    warnings.push('Archive contained no regular slides; created one editable starter slide.');
  }

  let staticOverlay: StaticOverlayConfig | undefined;
  if (staticRawSlides.length > 0) {
    const mergedStaticLayers: SlideLayer[] = [];
    for (const staticSlide of staticRawSlides) {
      const rawStaticLayers = Array.isArray(staticSlide.layers)
        ? staticSlide.layers
        : Array.isArray(staticSlide.slide)
        ? staticSlide.slide
        : Array.isArray(staticSlide.slide?.layers)
        ? staticSlide.slide.layers
        : [];
      mergedStaticLayers.push(
        ...flattenSS3Layers(rawStaticLayers, width, height, mediaMap, warnings)
      );
    }
    staticOverlay = {
      enabled: true,
      title: asString(staticRawSlides[0]?.title, 'Static Overlay'),
      layers: mergedStaticLayers,
      showInEditor: true,
    };
  }

  const parsedSlides: Slide[] =
    regularRawSlides.length > 0
      ? regularRawSlides.map((rawSlide, idx) => {
          const params = rawSlide.params || {};
          const rawBgImage = asString(params.backgroundImage || params['background-image'] || '');
          const resolvedBg = resolveMediaUrl(rawBgImage, mediaMap);
          if (rawBgImage && !resolvedBg) {
            warnings.push(
              `Slide "${rawSlide.title || idx + 1}" referenced remote image "${rawBgImage}". Replaced with clean slate backdrop until media is re-linked.`
            );
          }

          const rawLayers = Array.isArray(rawSlide.layers)
            ? rawSlide.layers
            : Array.isArray(rawSlide.slide)
            ? rawSlide.slide
            : Array.isArray(rawSlide.slide?.layers)
            ? rawSlide.slide.layers
            : [];

          const layers = flattenSS3Layers(rawLayers, width, height, mediaMap, warnings);

          return {
            id: createId('slide'),
            title: asString(rawSlide.title, `Imported Slide ${idx + 1}`),
            thumbnailLabel: asString(rawSlide.title, `Slide ${idx + 1}`),
            background: {
              type: resolvedBg ? 'image' : 'gradient',
              imageUrl: resolvedBg,
              imageAlt: asString(params.backgroundAlt, `Imported slide ${idx + 1} background`),
              focalX: clamp(asNumber(params.backgroundFocusX, 50), 0, 100),
              focalY: clamp(asNumber(params.backgroundFocusY, 50), 0, 100),
              color: asString(params.backgroundColor, '#0F172A'),
              gradient: 'linear-gradient(135deg, #0F172A 0%, #1E293B 60%, #334155 100%)',
              scrimOpacity: resolvedBg ? 0.5 : 0,
              scrimDirection: 'left',
              kenBurns: mapSS3KenBurns(params),
              kenBurnsDurationSec: clamp(asNumber(params.kenBurnsDuration, 12), 5, 25),
            },
            layers:
              layers.length > 0
                ? layers
                : [createDefaultLayer('heading', 0), createDefaultLayer('text', 1)],
            topDivider: { type: 'none', color: '#FFFFFF', height: 48, flip: false },
            bottomDivider: { type: 'none', color: '#FFFFFF', height: 56, flip: false },
            particles: asString(params.particles, 'none') === 'polygons' ? 'polygons' : 'none',
            parallaxStrength: clamp(asNumber(params.parallax, 0), 0, 30),
          };
        })
      : [createBlankSlide(0)];

  const project: SliderProject = {
    id: createId('slider'),
    slug: slugify(asString(payload.slider?.alias, name)),
    name,
    description: `Imported from Smart Slider 3 (${parsedSlides.length} slide${
      parsedSlides.length === 1 ? '' : 's'
    }${staticOverlay ? ' + static overlay' : ''}).`,
    category: 'Imported',
    type: sliderType,
    transition: asString(sliderParams['main-animation'], 'slide').includes('fade') ? 'fade' : 'slide',
    width,
    height,
    tabletHeight: Math.round(height * 0.85),
    mobileHeight: Math.max(380, Math.round(height * 0.75)),
    controls: {
      arrows: sliderParams['controls-arrows'] !== 0,
      bullets: sliderParams['controls-bullets'] !== 0,
      thumbnails: Boolean(sliderParams['controls-thumbnails']),
      progressBar: Boolean(sliderParams['controls-bar']),
      autoplay: sliderParams.autoplay !== 0,
      autoplayIntervalMs: clamp(asNumber(sliderParams.autoplayDuration, 5500), 2000, 15000),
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
      ctaTemplate: 'Read More',
    },
    slides: parsedSlides,
    staticOverlay,
    updatedAt: new Date().toISOString(),
    sourceFormat: 'ss3-import',
  };

  const totalLayers =
    parsedSlides.reduce((acc, s) => acc + s.layers.length, 0) +
    (staticOverlay?.layers.length || 0);

  return {
    project,
    warnings,
    stats: {
      slidesImported: parsedSlides.length,
      layersImported: totalLayers,
      mediaEmbedded: mediaMap.size,
      staticOverlayImported: Boolean(staticOverlay && staticOverlay.layers.length > 0),
      sourceType,
    },
  };
}

function getMimeFromFilename(filename: string): string {
  const lower = filename.toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.gif')) return 'image/gif';
  return 'image/jpeg';
}

/**
 * Parses either a binary `.ss3` ZIP archive (Smart Slider 3 format) or raw JSON bytes.
 */
export async function parseSS3Buffer(
  data: Uint8Array | ArrayBuffer,
  filename = 'slider.ss3'
): Promise<SS3ImportResult> {
  const bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
  if (bytes.byteLength === 0) {
    throw new Error('The uploaded file is empty. Please choose a valid .ss3 or .json slider export.');
  }

  // Check ZIP magic header PK\x03\x04
  const isZip =
    bytes.byteLength >= 4 &&
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    bytes[2] === 0x03 &&
    bytes[3] === 0x04;

  if (isZip) {
    let zip: JSZip;
    try {
      zip = await JSZip.loadAsync(bytes);
    } catch {
      throw new Error(
        `Could not extract "${filename}". Ensure it is a valid Smart Slider 3 (.ss3) ZIP archive.`
      );
    }

    const mediaMap = new Map<string, string>();
    const imageExtensions = /\.(jpg|jpeg|png|webp|gif)$/i;

    for (const [entryPath, zipEntry] of Object.entries(zip.files)) {
      if (zipEntry.dir) continue;
      if (imageExtensions.test(entryPath)) {
        const base64 = await zipEntry.async('base64');
        const mime = getMimeFromFilename(entryPath);
        const dataUri = `data:${mime};base64,${base64}`;
        mediaMap.set(entryPath, dataUri);
        const basename = entryPath.split('/').pop() || entryPath;
        mediaMap.set(basename, dataUri);
      }
    }

    const dataEntry =
      zip.file('prosliders-project.json') ||
      zip.file('slidestudio-project.json') ||
      zip.file('data') ||
      zip.file('slider.json') ||
      Object.values(zip.files).find(
        (f) => !f.dir && (f.name.endsWith('.json') || f.name.endsWith('/data'))
      );

    if (!dataEntry) {
      throw new Error(
        'The .ss3 archive does not contain a slider definition ("data" or "slider.json").'
      );
    }

    const rawText = await dataEntry.async('string');
    let parsed: RawSS3Payload;
    try {
      parsed = JSON.parse(rawText) as RawSS3Payload;
    } catch {
      throw new Error('The slider metadata inside the .ss3 archive is not valid JSON.');
    }

    return parseRawSS3Payload(parsed, mediaMap, 'ss3-zip');
  }

  // Fallback: raw JSON text file
  const decoder = new TextDecoder('utf-8');
  const text = decoder.decode(bytes).trim();
  if (!text.startsWith('{')) {
    throw new Error(
      `Unsupported file "${filename}". Upload a Smart Slider 3 (.ss3) archive or exported .json file.`
    );
  }

  let parsed: RawSS3Payload;
  try {
    parsed = JSON.parse(text) as RawSS3Payload;
  } catch {
    throw new Error(`Invalid JSON syntax inside "${filename}".`);
  }

  return parseRawSS3Payload(parsed, new Map(), 'ss3-json');
}

/**
 * Converts a SliderProject into a genuine `.ss3`-compatible ZIP archive containing both
 * Smart Slider 3's `data` JSON structure AND ProSliders's lossless `prosliders-project.json`.
 */
export async function exportProjectToSS3Bytes(project: SliderProject): Promise<Uint8Array> {
  const zip = new JSZip();

  const mapLayersToSS3 = (layers: SlideLayer[]): RawSS3Layer[] =>
    layers.map((layer) => ({
      id: layer.id,
      name: layer.name,
      type: layer.type,
      item: {
        type: layer.type,
        values: {
          heading: layer.content,
          content: layer.content,
          label: layer.content,
          href: layer.subValue,
          image: layer.type === 'image' ? layer.subValue : undefined,
          color: layer.style.color,
          backgroundColor: layer.style.backgroundColor,
          fontSize: layer.style.fontSize,
          numericValue: layer.numericValue,
        },
      },
      desktopportrait: {
        left: Math.round((layer.x / 100) * project.width),
        top: Math.round((layer.y / 100) * project.height),
        width: Math.round((layer.width / 100) * project.width),
      },
      animations: {
        in: [
          {
            duration: layer.animation.durationMs,
            delay: layer.animation.delayMs,
            y: layer.animation.inEffect === 'slideUp' ? 30 : 0,
            x: layer.animation.inEffect === 'slideLeft' ? 30 : 0,
            scaleX: layer.animation.inEffect === 'zoomIn' ? 0.85 : 1,
          },
        ],
      },
    }));

  const exportedSlides: RawSS3Slide[] = project.slides.map((slide) => ({
    id: slide.id,
    title: slide.title,
    params: {
      backgroundImage: slide.background.imageUrl || '',
      backgroundColor: slide.background.color,
      backgroundFocusX: slide.background.focalX,
      backgroundFocusY: slide.background.focalY,
      kenburns: slide.background.kenBurns,
      kenBurnsDuration: slide.background.kenBurnsDurationSec,
      particles: slide.particles,
      parallax: slide.parallaxStrength,
    },
    layers: mapLayersToSS3(slide.layers),
  }));

  if (project.staticOverlay?.enabled && project.staticOverlay.layers.length > 0) {
    exportedSlides.push({
      id: 'static_overlay',
      title: project.staticOverlay.title || 'Static Overlay',
      type: 'static',
      static_slide: 1,
      params: {
        'static-slide': 1,
        staticSlide: true,
      },
      layers: mapLayersToSS3(project.staticOverlay.layers),
    });
  }

  const ss3CompatibleData: RawSS3Payload = {
    slider: {
      id: project.id,
      title: project.name,
      alias: project.slug,
      type: project.type,
      params: {
        width: project.width,
        height: project.height,
        'main-animation': project.transition,
        autoplay: project.controls.autoplay ? 1 : 0,
        autoplayDuration: project.controls.autoplayIntervalMs,
        'controls-arrows': project.controls.arrows ? 1 : 0,
        'controls-bullets': project.controls.bullets ? 1 : 0,
        'controls-thumbnails': project.controls.thumbnails ? 1 : 0,
        'controls-bar': project.controls.progressBar ? 1 : 0,
      },
    },
    slides: exportedSlides,
  };

  zip.file('data', JSON.stringify(ss3CompatibleData, null, 2));
  zip.file(
    'prosliders-project.json',
    JSON.stringify({ format: 'prosliders', version: APP_VERSION, project }, null, 2)
  );
  zip.file(
    'manifest.txt',
    `Exported from ProSliders v${APP_VERSION}\nSlider: ${project.name}\nSlides: ${project.slides.length}\nStatic Overlay: ${
      project.staticOverlay?.enabled ? `${project.staticOverlay.layers.length} layer(s)` : 'None'
    }\nFormat: Smart Slider 3 (.ss3) Compatible Archive\n`
  );

  return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
}

/**
 * Generates an authentic Smart Slider 3 (.ss3) sample archive for instant import testing.
 */
export async function createSampleSS3ArchiveBytes(): Promise<Uint8Array> {
  const zip = new JSZip();
  const samplePayload: RawSS3Payload = {
    slider: {
      id: 304,
      title: 'Smart Slider 3 Imported Hero',
      alias: 'ss3-imported-hero',
      type: 'simple',
      params: {
        width: 1200,
        height: 580,
        'main-animation': 'fade',
        autoplay: 1,
        autoplayDuration: 6000,
        'controls-arrows': 1,
        'controls-bullets': 1,
        'controls-bar': 1,
      },
    },
    slides: [
      {
        id: 901,
        title: 'Horizon Pavilion',
        params: {
          backgroundImage: '/src/assets/images/slide_arch_pavilion_1797805816336.jpg',
          backgroundColor: '#0F172A',
          backgroundFocusX: 55,
          backgroundFocusY: 50,
          kenburns: 'zoomIn',
          kenBurnsDuration: 14,
          parallax: 12,
        },
        layers: [
          {
            name: 'Hero Headline',
            item: {
              type: 'heading',
              values: {
                heading: 'Imported Seamlessly From Smart Slider 3',
                color: '#FFFFFF',
                fontSize: 46,
              },
            },
            desktopportrait: { left: 84, top: 145, width: 620 },
            animations: { in: [{ duration: 750, delay: 120, y: 28 }] },
          },
          {
            name: 'Subcopy',
            item: {
              type: 'text',
              values: {
                content:
                  'Your existing .ss3 slide layers, Ken Burns settings, and animation timings are preserved and ready to edit.',
                color: '#E2E8F0',
                fontSize: 17,
              },
            },
            desktopportrait: { left: 84, top: 275, width: 540 },
            animations: { in: [{ duration: 700, delay: 320, y: 18 }] },
          },
          {
            name: 'Primary CTA',
            item: {
              type: 'button',
              values: {
                label: 'Customize Slide',
                href: '#customize',
                color: '#FFFFFF',
                backgroundColor: '#2563EB',
                fontSize: 14,
              },
            },
            desktopportrait: { left: 84, top: 375, width: 220 },
            animations: { in: [{ duration: 600, delay: 500, scaleX: 0.85 }] },
          },
        ],
      },
      {
        id: 902,
        title: 'Alpine Morning Ridge',
        params: {
          backgroundImage: '/src/assets/images/slide_alpine_expedition_1797805817700.jpg',
          backgroundColor: '#0F172A',
          kenburns: 'panLeft',
          kenBurnsDuration: 15,
        },
        layers: [
          {
            name: 'Expedition Headline',
            item: {
              type: 'heading',
              values: {
                heading: 'Responsive Breakpoints Without Rebuilding',
                color: '#FFFFFF',
                fontSize: 44,
              },
            },
            desktopportrait: { left: 84, top: 155, width: 610 },
            animations: { in: [{ duration: 750, delay: 140, x: -30 }] },
          },
          {
            name: 'Counter Metric',
            item: {
              type: 'counter',
              values: {
                label: 'Compatibility Score',
                numericValue: 100,
                color: '#FFFFFF',
                fontSize: 34,
              },
            },
            desktopportrait: { left: 84, top: 320, width: 280 },
            animations: { in: [{ duration: 700, delay: 360, y: 24 }] },
          },
        ],
      },
      {
        id: 903,
        title: 'Static Overlay',
        type: 'static',
        static_slide: 1,
        params: {
          'static-slide': 1,
        },
        layers: [
          {
            name: 'Pinned Brand Header',
            item: {
              type: 'text',
              values: {
                content: 'SS3 STATIC OVERLAY · PINNED ACROSS SLIDES',
                color: '#FFFFFF',
                backgroundColor: 'rgba(15, 23, 42, 0.65)',
                fontSize: 13,
              },
            },
            desktopportrait: { left: 84, top: 36, width: 390 },
            animations: { in: [{ duration: 550, delay: 80, y: -12 }] },
          },
        ],
      },
    ],
  };

  zip.file('data', JSON.stringify(samplePayload, null, 2));
  return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
}
