import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import {
  autoFitSlideLayersForDevice,
  clampContentMaxWidth,
  computeAutoResponsiveFontSize,
  computeLayerWidthCss,
  createBlankProject,
  createDefaultLayer,
  createDefaultStaticOverlay,
  duplicateLayer,
  duplicateSlide,
  formatLayerWidthLabel,
  getDefaultLayerWidthConfig,
  getTimelineTotalDurationMs,
  reorderArray,
  resetLayerDeviceOverrides,
  resolveLayerForDevice,
  resolveSliderLayout,
  sanitizeSafeUrl,
  updateLayerPositionForDevice,
  updateLayerWidthConfigForDevice,
} from './sliderReducer';
import {
  createSampleSS3ArchiveBytes,
  exportProjectToSS3Bytes,
  parseSS3Buffer,
} from './ss3Parser';
import {
  buildWordPressPluginZipBytes,
  DEFAULT_WP_PLUGIN_CONFIG,
  generateWordPressPluginFiles,
} from './wpPluginGenerator';
import {
  buildDriveDownloadUrl,
  buildDriveManifestDownloadUrl,
  buildDriveManifestPayload,
  computeSha256Hex,
  DEFAULT_DRIVE_UPDATER_SETTINGS,
  isValidDriveManifestUrl,
  normalizeDriveManifestUrl,
  resolveEffectiveManifestUrl,
  validateSemanticVersion,
} from './googleDrivePublisher';
import { minifyCss, minifyJs } from './assetMinifier';
import { createInitialProjects, TEMPLATE_LIBRARY } from '../data/templates';
import {
  getLayerShadowStyles,
  getScrimBackground,
  getSlideTransitionAnimation,
  getStaticOverlayBackdropStyle,
} from '../components/SlideVisualEffects';

test('sliderReducer resolves per-device overrides and updates positions safely', () => {
  const layer = createDefaultLayer('heading', 0);
  const desktop = resolveLayerForDevice(layer, 'desktop');
  const mobile = resolveLayerForDevice(layer, 'mobile');

  assert.equal(desktop.fontSize, 42);
  assert.equal(mobile.fontSize, 26);

  const movedMobile = updateLayerPositionForDevice(layer, 'mobile', 120, -15);
  assert.equal(movedMobile.x, layer.x); // desktop unchanged
  assert.equal(movedMobile.responsive.mobile?.x, 95); // clamped upper bound
  assert.equal(movedMobile.responsive.mobile?.y, 0); // clamped lower bound
});

test('sliderReducer provides smart default width modes per layer type and computes edge-safe CSS', () => {
  assert.equal(getDefaultLayerWidthConfig('button').widthMode, 'auto');
  assert.equal(getDefaultLayerWidthConfig('heading').widthMode, 'range');
  assert.equal(getDefaultLayerWidthConfig('text').widthMode, 'range');
  assert.equal(getDefaultLayerWidthConfig('image').widthMode, 'range');
  assert.equal(getDefaultLayerWidthConfig('video').widthMode, 'range');
  assert.equal(getDefaultLayerWidthConfig('progress').widthMode, 'range');
  assert.equal(getDefaultLayerWidthConfig('counter').widthMode, 'fixed');
  assert.equal(getDefaultLayerWidthConfig('shape').widthMode, 'fixed');

  // Legacy layer without widthMode stays backward compatible in percent mode
  const legacyHeading = createDefaultLayer('heading', 0);
  delete legacyHeading.widthMode;
  const legacyGeo = resolveLayerForDevice(legacyHeading, 'desktop');
  assert.equal(legacyGeo.widthMode, 'percent');
  const legacyCss = computeLayerWidthCss(legacyGeo);
  assert.equal(legacyCss.width, 'min(calc(100% - 7%), 56%)');
  assert.equal(legacyCss.maxWidth, 'calc(100% - 7%)');

  // Range mode with min > max self-heals max >= min
  const rangeLayer = updateLayerWidthConfigForDevice(
    createDefaultLayer('heading', 0),
    'desktop',
    { widthMode: 'range', width: 60, minWidthPx: 420, maxWidthPx: 260 }
  );
  const rangeGeo = resolveLayerForDevice(rangeLayer, 'desktop');
  assert.equal(rangeGeo.widthMode, 'range');
  assert.equal(rangeGeo.minWidthPx, 420);
  assert.equal(rangeGeo.maxWidthPx, 420);
  const rangeCss = computeLayerWidthCss(rangeGeo);
  assert.equal(rangeCss.width, 'clamp(420px, 60%, 420px)');
  assert.equal(formatLayerWidthLabel(rangeGeo), '420–420px');

  // Fixed & Auto modes
  const fixedLayer = updateLayerWidthConfigForDevice(
    createDefaultLayer('counter', 0),
    'tablet',
    { widthMode: 'fixed', fixedWidthPx: 240 }
  );
  const fixedTablet = resolveLayerForDevice(fixedLayer, 'tablet');
  assert.equal(fixedTablet.widthMode, 'fixed');
  assert.equal(fixedTablet.fixedWidthPx, 240);
  assert.equal(computeLayerWidthCss(fixedTablet).width, 'min(calc(100% - 68%), 240px)');

  const btnLayer = createDefaultLayer('button', 0);
  const btnGeo = resolveLayerForDevice(btnLayer, 'desktop');
  assert.equal(btnGeo.widthMode, 'auto');
  const btnCss = computeLayerWidthCss(btnGeo);
  assert.equal(btnCss.width, 'fit-content');
  assert.match(String(btnCss.minWidth), /min\(calc\(100% - 7%\), 140px\)/);
  assert.match(String(btnCss.maxWidth), /min\(calc\(100% - 7%\), 320px\)/);
});

test('sliderReducer auto-scales unset tablet/mobile typography and auto-fits slides cleanly', () => {
  const heading = createDefaultLayer('heading', 0);
  heading.style.fontSize = 52;
  heading.responsive = {}; // no explicit overrides

  const tabletAuto = resolveLayerForDevice(heading, 'tablet');
  const mobileAuto = resolveLayerForDevice(heading, 'mobile');
  assert.equal(tabletAuto.isAutoFontSize, true);
  assert.equal(mobileAuto.isAutoFontSize, true);
  assert.ok(tabletAuto.fontSize < 52 && tabletAuto.fontSize >= 20);
  assert.ok(mobileAuto.fontSize <= 34 && mobileAuto.fontSize >= 20);
  assert.equal(computeAutoResponsiveFontSize(14, 'text', 'mobile'), 12);

  // Explicit override takes precedence and reset restores auto
  heading.responsive.mobile = { fontSize: 29, paddingX: 16, textAlign: 'center' };
  const overridden = resolveLayerForDevice(heading, 'mobile');
  assert.equal(overridden.isAutoFontSize, false);
  assert.equal(overridden.fontSize, 29);
  assert.equal(overridden.textAlign, 'center');
  assert.equal(overridden.hasDeviceOverrides, true);

  const reset = resetLayerDeviceOverrides(heading, 'mobile');
  assert.equal(resolveLayerForDevice(reset, 'mobile').isAutoFontSize, true);
  assert.equal(resolveLayerForDevice(reset, 'mobile').hasDeviceOverrides, false);

  // Auto-Fit Slide arranges layers cleanly for mobile without altering desktop geometry
  const project = createBlankProject('Responsive Test');
  const desktopSnapshot = structuredClone(project.slides[0].layers.map((l) => ({ x: l.x, y: l.y, w: l.width })));
  const fittedMobile = autoFitSlideLayersForDevice(project.slides[0].layers, 'mobile');
  assert.deepEqual(
    fittedMobile.map((l) => ({ x: l.x, y: l.y, w: l.width })),
    desktopSnapshot
  );
  for (const lyr of fittedMobile) {
    const mGeo = resolveLayerForDevice(lyr, 'mobile');
    assert.ok(mGeo.x >= 0 && mGeo.x <= 80);
    assert.ok(mGeo.y >= 0 && mGeo.y <= 90);
    assert.ok(mGeo.fontSize >= 12 && mGeo.fontSize <= 34);
  }
});

test('sliderReducer resolves full-width layout defaults and clamps content max width', () => {
  assert.equal(clampContentMaxWidth(300), 640);
  assert.equal(clampContentMaxWidth(1280), 1280);
  assert.equal(clampContentMaxWidth(5000), 1920);
  assert.equal(clampContentMaxWidth(Number.NaN), 1200);

  const blank = createBlankProject('Full Width Hero');
  assert.equal(resolveSliderLayout(blank).mode, 'boxed');
  assert.equal(resolveSliderLayout(blank).contentWidthMode, 'theme');
  assert.equal(resolveSliderLayout(blank).contentMaxWidth, 1200);
  assert.equal(resolveSliderLayout(blank).showSafeAreaGuides, true);

  const customFull = resolveSliderLayout({
    width: 1200,
    layout: {
      mode: 'fullwidth',
      contentWidthMode: 'custom',
      contentMaxWidth: 2400,
      showSafeAreaGuides: false,
    },
  });
  assert.equal(customFull.mode, 'fullwidth');
  assert.equal(customFull.contentWidthMode, 'custom');
  assert.equal(customFull.contentMaxWidth, 1920);
  assert.equal(customFull.showSafeAreaGuides, false);
});

test('sliderReducer duplicates slides/layers with unique IDs and creates static overlays', () => {
  const project = createBlankProject('Test Deck');
  const slideCopy = duplicateSlide(project.slides[0]);
  assert.notEqual(slideCopy.id, project.slides[0].id);
  assert.notEqual(slideCopy.layers[0].id, project.slides[0].layers[0].id);

  const layerCopy = duplicateLayer(project.slides[0].layers[0]);
  assert.notEqual(layerCopy.id, project.slides[0].layers[0].id);
  assert.equal(layerCopy.zIndex, project.slides[0].layers[0].zIndex + 1);

  assert.deepEqual(reorderArray(['a', 'b', 'c'], 0, 2), ['b', 'c', 'a']);
  assert.ok(getTimelineTotalDurationMs(project.slides[0]) >= 2000);

  const overlay = createDefaultStaticOverlay(true);
  assert.equal(overlay.enabled, true);
  assert.equal(overlay.showInEditor, true);
  assert.equal(overlay.layers.length, 2);
  assert.ok(getTimelineTotalDurationMs(overlay) >= 2000);
});

test('ss3Parser parses genuine sample .ss3 ZIP archives including static overlay slides', async () => {
  const sampleBytes = await createSampleSS3ArchiveBytes();
  const result = await parseSS3Buffer(sampleBytes, 'sample-hero.ss3');

  assert.equal(result.stats.sourceType, 'ss3-zip');
  assert.equal(result.stats.slidesImported, 2); // static slide separated from rotating slides
  assert.equal(result.stats.staticOverlayImported, true);
  assert.ok(result.stats.layersImported >= 5);
  assert.equal(result.project.name, 'Smart Slider 3 Imported Hero');
  assert.equal(result.project.slides[0].background.kenBurns, 'zoomIn');
  assert.equal(result.project.staticOverlay?.enabled, true);
  assert.equal(result.project.staticOverlay?.layers.length, 1);
  assert.match(result.project.staticOverlay!.layers[0].content, /SS3 STATIC OVERLAY/i);
});

test('ss3Parser round-trips exported .ss3 archives losslessly with Static Overlay', async () => {
  const staticTemplate = TEMPLATE_LIBRARY.find((t) => t.id === 'tpl-static-overlay-hero');
  assert.ok(staticTemplate, 'Static Overlay starter template should exist');
  assert.equal(staticTemplate.project.staticOverlay?.enabled, true);
  assert.equal(staticTemplate.project.staticOverlay?.layers.length, 3);

  const original = {
    ...structuredClone(staticTemplate.project),
    id: 'test_static_proj',
    updatedAt: new Date().toISOString(),
  };

  const archiveBytes = await exportProjectToSS3Bytes(original);
  // Also verify Smart Slider 3 `data` JSON includes static_slide flag
  const zip = await JSZip.loadAsync(archiveBytes);
  const rawData = JSON.parse(await zip.file('data')!.async('string'));
  const exportedStatic = rawData.slides.find(
    (s: { static_slide?: number; type?: string }) => s.static_slide === 1 || s.type === 'static'
  );
  assert.ok(exportedStatic, 'Exported SS3 data JSON should contain static slide entry');
  assert.equal(exportedStatic.layers.length, 3);

  const imported = await parseSS3Buffer(archiveBytes, `${original.slug}.ss3`);
  assert.equal(imported.project.name, original.name);
  assert.equal(imported.project.slides.length, original.slides.length);
  assert.equal(imported.stats.staticOverlayImported, true);
  assert.equal(imported.project.staticOverlay?.layers.length, 3);
});

test('ss3Parser rejects empty or malformed files with actionable errors', async () => {
  await assert.rejects(
    () => parseSS3Buffer(new Uint8Array(), 'empty.ss3'),
    /empty/i
  );
  await assert.rejects(
    () => parseSS3Buffer(new TextEncoder().encode('not-json-or-zip'), 'bad.txt'),
    /Unsupported file/i
  );
  await assert.rejects(
    () => parseSS3Buffer(new TextEncoder().encode('{"hello": "world"}'), 'wrong.json'),
    /Unrecognized file format/i
  );
});

test('sanitizeSafeUrl and ss3Parser neutralize unsafe URL schemes and SVG data URIs', async () => {
  assert.equal(sanitizeSafeUrl('https://example.com/hero.jpg', true), 'https://example.com/hero.jpg');
  assert.equal(sanitizeSafeUrl('/src/assets/photo.jpg', true), '/src/assets/photo.jpg');
  assert.equal(sanitizeSafeUrl('#features', false), '#features');
  assert.equal(sanitizeSafeUrl('mailto:hello@example.com', false), 'mailto:hello@example.com');
  assert.equal(sanitizeSafeUrl('mailto:hello@example.com', true), '');
  assert.equal(sanitizeSafeUrl('data:image/png;base64,iVBORw0KGgo=', true), 'data:image/png;base64,iVBORw0KGgo=');
  assert.equal(sanitizeSafeUrl('data:image/svg+xml;base64,PHN2Zz4=', true), '');
  assert.equal(sanitizeSafeUrl('javascript:alert(1)', false), '');
  assert.equal(sanitizeSafeUrl('vbscript:msgbox(1)', false), '');
  assert.equal(sanitizeSafeUrl('//evil.example/payload.js', false), '');
  assert.equal(sanitizeSafeUrl('https://example.com/x" onclick="y', false), '');

  const maliciousJson = JSON.stringify({
    slider: { title: 'Sanitized Import', type: 'simple', params: { width: 1200, height: 500 } },
    slides: [
      {
        title: 'Slide 1',
        params: { backgroundImage: 'javascript:alert(1)' },
        layers: [
          {
            name: 'Unsafe CTA',
            item: { type: 'button', values: { label: 'Click', href: 'javascript:alert(2)' } },
          },
          {
            name: 'Unsafe Video',
            item: { type: 'video', values: { title: 'Clip', videoUrl: 'data:text/html,<script>1</script>' } },
          },
        ],
      },
    ],
  });
  const imported = await parseSS3Buffer(new TextEncoder().encode(maliciousJson), 'unsafe.json');
  assert.equal(imported.project.slides[0].background.imageUrl, undefined);
  assert.equal(imported.project.slides[0].layers[0].subValue, '#');
  assert.equal(imported.project.slides[0].layers[1].subValue, '');
  assert.ok(imported.warnings.length >= 1);
});

test('SlideVisualEffects computes scrims, vignettes, gradients, overlay backdrop, shadow/glow, and slide transitions', () => {
  const baseBg = {
    type: 'image' as const,
    color: '#0f172a',
    gradient: '',
    imageUrl: '',
    imageAlt: '',
    focalX: 50,
    focalY: 50,
    scrimOpacity: 0.6,
    scrimDirection: 'full' as const,
    scrimColor: '#1e293b',
    scrimColorEnd: '#7c3aed',
    kenBurns: 'none' as const,
    kenBurnsDurationSec: 12,
  };

  assert.equal(getScrimBackground({ ...baseBg, scrimOpacity: 0 }), 'none');
  assert.equal(getScrimBackground({ ...baseBg, scrimDirection: 'none' }), 'none');
  assert.match(getScrimBackground(baseBg), /^rgba\(30,41,59,0\.6\)$/);
  assert.match(getScrimBackground({ ...baseBg, scrimDirection: 'left' }), /^linear-gradient\(90deg,/);
  assert.match(getScrimBackground({ ...baseBg, scrimDirection: 'right' }), /^linear-gradient\(270deg,/);
  assert.match(getScrimBackground({ ...baseBg, scrimDirection: 'top' }), /^linear-gradient\(180deg,/);
  assert.match(getScrimBackground({ ...baseBg, scrimDirection: 'bottom' }), /^linear-gradient\(0deg,/);
  assert.match(getScrimBackground({ ...baseBg, scrimDirection: 'radial' }), /^radial-gradient\(ellipse at center,/);
  assert.match(
    getScrimBackground({ ...baseBg, scrimDirection: 'gradient' }),
    /^linear-gradient\(135deg, rgba\(30,41,59,0\.6\) 0%, rgba\(124,58,237,/
  );

  // Static overlay backdrop style
  assert.equal(getStaticOverlayBackdropStyle(undefined), null);
  assert.equal(
    getStaticOverlayBackdropStyle({ ...createDefaultStaticOverlay(true), backdropOpacity: 0, backdropBlurPx: 0 }),
    null
  );
  const backdrop = getStaticOverlayBackdropStyle({
    ...createDefaultStaticOverlay(true),
    backdropColor: '#0b1120',
    backdropOpacity: 0.4,
    backdropBlurPx: 8,
  });
  assert.ok(backdrop);
  assert.match(String(backdrop.backgroundColor), /^rgba\(11,17,32,0\.4\)$/);
  assert.equal(backdrop.backdropFilter, 'blur(8px)');

  // Text-only heading gets textShadow; filled button gets boxShadow
  const heading = createDefaultLayer('heading', 0);
  heading.style.backgroundColor = 'transparent';
  heading.style.shadow = 'glow-strong';
  heading.style.shadowColor = '#ec4899';
  heading.style.shadowStrength = 80;
  const hShadow = getLayerShadowStyles(heading);
  assert.match(String(hShadow.textShadow), /rgba\(236,72,153,/);
  assert.equal(hShadow.boxShadow, undefined);

  const btn = createDefaultLayer('button', 1);
  btn.style.backgroundColor = '#2563eb';
  btn.style.shadow = 'elevated';
  btn.style.shadowColor = '#000000';
  btn.style.shadowStrength = 70;
  const bShadow = getLayerShadowStyles(btn);
  assert.match(String(bShadow.boxShadow), /rgba\(0,0,0,/);
  assert.equal(bShadow.textShadow, undefined);

  // Dual-frame slide transitions
  assert.match(getSlideTransitionAnimation('slide', 'incoming', 'next', 600), /ps-trans-slide-in-next 600ms/);
  assert.match(getSlideTransitionAnimation('slide', 'outgoing', 'prev', 500), /ps-trans-slide-out-prev 500ms/);
  assert.match(getSlideTransitionAnimation('fade', 'incoming', 'next', 400), /ps-trans-fade-in 400ms/);
  assert.match(getSlideTransitionAnimation('zoom', 'outgoing', 'next', 800), /ps-trans-zoom-out 800ms/);
  assert.match(getSlideTransitionAnimation('parallax-slide', 'incoming', 'prev', 1000), /ps-trans-parallax-in-prev 1000ms/);
});

test('wpPluginGenerator creates valid WordPress 6.7+ v1.9.2 plugin with Drive auto-updater, PHP syntax safety, performance optimizations, and full animations', async () => {
  const projects = createInitialProjects();
  const sampleManifestUrl = buildDriveManifestDownloadUrl('1AbCdEfGhIjKlMnOpQrStUvWxYz');
  const files = generateWordPressPluginFiles(projects, {
    ...DEFAULT_WP_PLUGIN_CONFIG,
    updateManifestUrl: sampleManifestUrl,
  });
  const paths = files.map((f) => f.path);

  assert.ok(paths.includes('prosliders/prosliders.php'));
  assert.ok(paths.includes('prosliders/includes/class-ss3-importer.php'));
  assert.ok(paths.includes('prosliders/includes/class-dynamic-generator.php'));
  assert.ok(paths.includes('prosliders/includes/class-plugin-updater.php'));
  assert.ok(paths.includes('prosliders/assets/js/prosliders-block.js'));
  assert.ok(paths.includes('prosliders/assets/css/prosliders-block-editor.css'));
  assert.ok(paths.includes('prosliders/assets/js/prosliders-frontend.js'));
  assert.ok(paths.includes('prosliders/assets/css/prosliders-frontend.css'));
  assert.ok(paths.includes('prosliders/assets/js/prosliders-admin-editor.js'));
  assert.ok(paths.includes('prosliders/assets/css/prosliders-admin-editor.css'));
  assert.ok(paths.includes('prosliders/data/bundled-sliders.json'));

  const mainPhp = files.find((f) => f.path.endsWith('prosliders.php'))!;
  assert.match(mainPhp.content, /Plugin Name:\s+ProSliders/);
  assert.match(mainPhp.content, /Update URI:\s+https:\/\/drive\.google\.com\/prosliders/);
  assert.match(mainPhp.content, /Version:\s+1\.9\.4/);
  assert.match(mainPhp.content, /Tested up to:\s+6\.7/);
  assert.match(mainPhp.content, /PROSLIDERS_DEFAULT_UPDATE_URL',\s*'https:\/\/drive\.google\.com\/uc\?export=download&id=1AbCdEfGhIjKlMnOpQrStUvWxYz/);
  assert.match(mainPhp.content, /private function ensure_updater_loaded/);
  assert.match(mainPhp.content, /if\s*\(\s*!\s*\$this->ensure_updater_loaded\(\)\s*\)/);
  assert.match(mainPhp.content, /function add_admin_action_link/);
  assert.match(mainPhp.content, /Open ProSliders/);
  assert.match(mainPhp.content, /is_admin\(\) \|\| wp_doing_cron\(\)/);
  assert.match(mainPhp.content, /\/updater\/check/);
  assert.match(mainPhp.content, /current_user_can\(\s*'update_plugins'\s*\)/);
  assert.match(mainPhp.content, /define\(\s*'PROSLIDERS_BUILD_ID',\s*'[a-f0-9]{8}'\s*\)/);
  assert.match(mainPhp.content, /PROSLIDERS_DB_VERSION_KEY/);
  assert.match(mainPhp.content, /PROSLIDERS_BUNDLE_HASH_KEY/);
  assert.match(mainPhp.content, /maybe_upgrade/);
  assert.match(mainPhp.content, /upgrader_process_complete/);
  assert.match(mainPhp.content, /sync_bundled_sliders/);
  assert.match(mainPhp.content, /get_asset_version/);
  assert.match(mainPhp.content, /filemtime/);
  assert.match(mainPhp.content, /wp_cache_delete/);
  assert.match(mainPhp.content, /\/sync-bundled/);
  assert.match(mainPhp.content, /Cache-Control/);
  assert.match(mainPhp.content, /add_shortcode\(\s*'prosliders'/);
  assert.match(mainPhp.content, /add_shortcode\(\s*'smartslider3'/);
  assert.match(mainPhp.content, /wp_enqueue_media\(\)/);
  assert.match(mainPhp.content, /wp_localize_script\(\s*'prosliders-admin-editor',\s*'ProSlidersAdmin'/);
  assert.match(mainPhp.content, /wp_localize_script\(\s*'prosliders-block-editor',\s*'ProSlidersBlock'/);
  assert.match(mainPhp.content, /'bundledCount'/);
  assert.match(mainPhp.content, /'syncMeta'/);
  assert.match(mainPhp.content, /'editor_style'\s*=>\s*'prosliders-block-editor'/);
  assert.match(mainPhp.content, /'align'\s*=>\s*array\(\s*'wide',\s*'full'\s*\)/);
  assert.match(mainPhp.content, /'layoutMode'/);
  assert.match(mainPhp.content, /'desktopHeight'/);
  assert.match(mainPhp.content, /'contentWidthMode'/);
  assert.match(mainPhp.content, /'contentMaxWidth'/);
  assert.match(mainPhp.content, /get_theme_content_width/);
  assert.match(mainPhp.content, /wp_get_global_settings/);
  assert.match(mainPhp.content, /data-theme-width=/);
  assert.match(mainPhp.content, /data-layout-mode=/);
  assert.match(mainPhp.content, /ss-layout-fullwidth/);
  assert.match(mainPhp.content, /id="prosliders-admin-root"/);
  assert.match(mainPhp.content, /'methods'\s*=>\s*'PUT'/);
  assert.match(mainPhp.content, /'methods'\s*=>\s*'DELETE'/);
  assert.match(mainPhp.content, /\/import-ss3/);
  assert.match(mainPhp.content, /current_user_can\(\s*'manage_options'\s*\)/);
  assert.match(mainPhp.content, /current_user_can\(\s*'edit_posts'\s*\)/);
  // v1.7.0 PHP sanitization of widthMode and per-device responsive typography fields
  assert.match(mainPhp.content, /\$allowed_width_modes\s*=\s*array\(\s*'percent',\s*'fixed',\s*'range',\s*'auto'\s*\)/);
  assert.match(mainPhp.content, /\$clean_ov\['widthMode'\]/);
  assert.match(mainPhp.content, /\$clean_ov\['fixedWidthPx'\]/);
  assert.match(mainPhp.content, /\$clean_ov\['minWidthPx'\]/);
  assert.match(mainPhp.content, /\$clean_ov\['maxWidthPx'\]/);
  assert.match(mainPhp.content, /\$clean_ov\['lineHeight'\]/);
  assert.match(mainPhp.content, /\$clean_ov\['textAlign'\]/);
  assert.match(mainPhp.content, /\$clean_ov\['paddingX'\]/);
  assert.match(mainPhp.content, /\$clean_ov\['paddingY'\]/);
  // v1.8.0 PHP sanitization for scrims, overlays, blend modes, media opacity/blur, shadow/glow, and transitions
  assert.match(mainPhp.content, /function sanitize_safe_hex/);
  assert.match(mainPhp.content, /'glow-soft'/);
  assert.match(mainPhp.content, /'glow-strong'/);
  assert.match(mainPhp.content, /'parallax-slide'/);
  assert.match(mainPhp.content, /'scrimColorEnd'/);
  assert.match(mainPhp.content, /'mediaOpacity'/);
  assert.match(mainPhp.content, /'blurPx'/);
  assert.match(mainPhp.content, /'blendMode'/);
  assert.match(mainPhp.content, /'shadowColor'/);
  assert.match(mainPhp.content, /'shadowStrength'/);
  assert.match(mainPhp.content, /'transitionDurationMs'/);
  assert.match(mainPhp.content, /'backdropOpacity'/);
  assert.match(mainPhp.content, /'backdropBlurPx'/);
  // v1.8.2 PHP hardening: strict CSS color/gradient/divider/controls/dynamicSource sanitizers
  assert.match(mainPhp.content, /function sanitize_safe_css_color/);
  assert.match(mainPhp.content, /function sanitize_safe_gradient/);
  assert.match(mainPhp.content, /\$allowed_dividers/);
  assert.match(mainPhp.content, /'keyboardNavigation'/);
  assert.match(mainPhp.content, /\$allowed_sources/);
  // v1.8.3 WordPress performance: conditional head enqueueing, LCP preload hint, zero-CLS inline height reserve
  assert.match(mainPhp.content, /has_block\(\s*'prosliders\/slider'/);
  assert.match(mainPhp.content, /has_shortcode\(\s*\$content,\s*'prosliders'/);
  assert.match(mainPhp.content, /output_lcp_preload_hint/);
  assert.match(mainPhp.content, /rel="preload" as="image"/);
  assert.match(mainPhp.content, /fetchpriority="high"/);
  assert.match(mainPhp.content, /--ss-height-desktop:%dpx;--ss-height-tablet:%dpx;--ss-height-mobile:%dpx;/);

  // Modifying a slider changes the embedded PROSLIDERS_BUILD_ID so re-exports trigger auto-merge
  const modifiedProjects = structuredClone(projects);
  modifiedProjects[0].name = 'Updated Studio Hero';
  const modifiedPhp = generateWordPressPluginFiles(modifiedProjects, DEFAULT_WP_PLUGIN_CONFIG).find((f) =>
    f.path.endsWith('prosliders.php')
  )!;
  const origBuildMatch = mainPhp.content.match(/PROSLIDERS_BUILD_ID',\s*'([a-f0-9]{8})'/);
  const modBuildMatch = modifiedPhp.content.match(/PROSLIDERS_BUILD_ID',\s*'([a-f0-9]{8})'/);
  assert.ok(origBuildMatch && modBuildMatch);
  assert.notEqual(origBuildMatch[1], modBuildMatch[1]);

  const blockJs = files.find((f) => f.path.endsWith('prosliders-block.js'))!;
  assert.match(blockJs.content, /BlockControls/);
  assert.match(blockJs.content, /InspectorControls/);
  assert.match(blockJs.content, /isPreviewExample/);
  assert.match(blockJs.content, /align:\s*\['wide',\s*'full'\]/);
  assert.match(blockJs.content, /layoutMode:\s*\{\s*type:\s*'string'/);
  assert.match(blockJs.content, /Block Layout Mode/);
  assert.match(blockJs.content, /title:\s*'Layout & Content Width',\s*initialOpen:\s*true/);
  assert.match(blockJs.content, /\/prosliders\/v1\/sliders\?_ts=/);
  assert.match(blockJs.content, /ps-gutenberg-static-overlay/);
  assert.match(blockJs.content, /ps-gutenberg-content-box/);
  assert.match(blockJs.content, /Responsive Height Override/);
  assert.match(blockJs.content, /computePreviewWidthCss/);
  assert.match(blockJs.content, /computeAutoFontSize/);
  assert.match(blockJs.content, /ResizeObserver/);
  assert.match(blockJs.content, /ps-gutenberg-overlay-backdrop/);
  assert.match(blockJs.content, /getPreviewShadowStyle/);
  assert.match(blockJs.content, /renderSlideBackdrop/);
  assert.match(blockJs.content, /edit=/);
  assert.doesNotMatch(blockJs.content, /dangerouslySetInnerHTML|\.innerHTML\s*=/);

  const blockCss = files.find((f) => f.path.endsWith('prosliders-block-editor.css'))!;
  assert.match(blockCss.content, /\.ps-gutenberg-static-overlay/);
  assert.match(blockCss.content, /\.ps-gutenberg-content-box/);
  assert.match(blockCss.content, /\.ps-gutenberg-overlay-backdrop/);
  assert.match(blockCss.content, /overflow-wrap:\s*break-word/);

  const adminJs = files.find((f) => f.path.endsWith('prosliders-admin-editor.js'))!;
  assert.match(adminJs.content, /window\.wp\.media/);
  assert.match(adminJs.content, /is-fullscreen/);
  assert.match(adminJs.content, /Static Overlay/);
  assert.match(adminJs.content, /Sync Studio Bundle/);
  assert.match(adminJs.content, /sync-bundled/);
  assert.match(adminJs.content, /Merge Updates \(Recommended\)/);
  assert.match(adminJs.content, /Replace All with Bundle/);
  assert.match(adminJs.content, /Full Width/);
  assert.match(adminJs.content, /ps-content-box/);
  assert.match(adminJs.content, /ps-safe-guides/);
  assert.match(adminJs.content, /Layout Width Mode/);
  assert.match(adminJs.content, /ps-segmented/);
  assert.match(adminJs.content, /ps-layer-badge/);
  assert.match(adminJs.content, /Auto-Fit Slide/);
  assert.match(adminJs.content, /widthMode/);
  assert.match(adminJs.content, /previewGoTo/);
  assert.match(adminJs.content, /buildPreviewSlideSlot/);
  assert.match(adminJs.content, /getScrimCss/);
  assert.match(adminJs.content, /getLayerShadowCss/);
  assert.match(adminJs.content, /getSlideTransitionAnimCss/);
  assert.match(adminJs.content, /getKenBurnsAnimCss/);
  assert.match(adminJs.content, /ps-overlay-backdrop/);
  assert.match(adminJs.content, /savedScrollTops/);
  assert.match(adminJs.content, /preventScroll:\s*true/);
  assert.match(adminJs.content, /ps-layers-scroll/);
  assert.match(adminJs.content, /X-WP-Nonce/);
  assert.match(adminJs.content, /params\.get\('edit'\)/);
  assert.doesNotMatch(adminJs.content, /\.innerHTML\s*=/);

  const adminCss = files.find((f) => f.path.endsWith('prosliders-admin-editor.css'))!;
  assert.match(adminCss.content, /\.prosliders-admin-app\.is-fullscreen/);
  assert.match(adminCss.content, /height:\s*clamp\(680px,\s*calc\(100vh - 96px\),\s*980px\)/);
  assert.match(adminCss.content, /\.ps-safe-guides/);
  assert.match(adminCss.content, /\.ps-segmented/);
  assert.match(adminCss.content, /psAdminTransSlideInNext/);
  assert.match(adminCss.content, /psAdminKbIn/);
  assert.match(adminCss.content, /prefers-reduced-motion/);
  assert.match(adminCss.content, /256px minmax\(0,\s*1fr\) 310px/);

  const frontendJs = files.find((f) => f.path.endsWith('prosliders-frontend.js'))!;
  assert.match(frontendJs.content, /renderStaticOverlay/);
  assert.match(frontendJs.content, /ss-static-overlay/);
  assert.match(frontendJs.content, /ss-content-box/);
  assert.match(frontendJs.content, /--ss-content-max-width/);
  assert.match(frontendJs.content, /--ps-vw/);
  assert.match(frontendJs.content, /visibilitychange/);
  assert.match(frontendJs.content, /IntersectionObserver/);
  assert.match(frontendJs.content, /ps-offscreen/);
  assert.match(frontendJs.content, /prefetchNextSlideImage/);
  assert.match(frontendJs.content, /fetchpriority/);
  assert.match(frontendJs.content, /touchStartY/);
  assert.match(frontendJs.content, /keyboardNavigation/);
  assert.match(frontendJs.content, /document\.readyState === 'loading'/);
  assert.match(frontendJs.content, /data-ps-initialized/);
  assert.match(frontendJs.content, /data-layout-mode/);
  assert.match(frontendJs.content, /resolveLayerForViewport/);
  assert.match(frontendJs.content, /applyResponsiveStylesToElement/);
  assert.match(frontendJs.content, /getScrimBackground/);
  assert.match(frontendJs.content, /getLayerShadowStyles/);
  assert.match(frontendJs.content, /getSlideTransitionAnimation/);
  assert.match(frontendJs.content, /ResizeObserver/);
  assert.doesNotMatch(frontendJs.content, /\.innerHTML\s*=/);

  const frontendCss = files.find((f) => f.path.endsWith('prosliders-frontend.css'))!;
  assert.match(frontendCss.content, /\.ss-static-overlay\s*\{[\s\S]*pointer-events:\s*none/);
  assert.match(frontendCss.content, /\.ss-static-overlay\s+\.ss-layer\s*\{[\s\S]*pointer-events:\s*auto/);
  assert.match(frontendCss.content, /\.prosliders-root\.alignwide/);
  assert.match(frontendCss.content, /\.prosliders-root\.ss-layout-fullwidth/);
  assert.match(frontendCss.content, /margin-left:\s*-50vw/);
  assert.match(frontendCss.content, /var\(--ps-vw,\s*100vw\)/);
  assert.match(frontendCss.content, /contain:\s*layout style paint/);
  assert.match(frontendCss.content, /\.prosliders-root\.ps-offscreen/);
  assert.match(frontendCss.content, /animation-play-state:\s*paused/);
  assert.match(frontendCss.content, /touch-action:\s*pan-y/);
  assert.match(frontendCss.content, /orientation:\s*landscape/);
  assert.match(frontendCss.content, /\.ss-content-box/);
  assert.match(frontendCss.content, /\.prosliders-root \.ss-layer/);
  assert.match(frontendCss.content, /min-height:\s*40px/);
  assert.match(frontendCss.content, /ssTransSlideInNext/);
  assert.match(frontendCss.content, /ssKbIn/);
  assert.match(frontendCss.content, /ssLoopFloat/);
  assert.match(frontendCss.content, /ssRevealClip/);
  assert.match(frontendCss.content, /ssRotateIn/);
  assert.match(frontendCss.content, /prefers-reduced-motion/);

  const ss3Php = files.find((f) => f.path.endsWith('class-ss3-importer.php'))!;
  assert.match(ss3Php.content, /static-slide/);
  assert.match(ss3Php.content, /staticOverlay/);
  assert.match(ss3Php.content, /import_from_upload/);
  assert.match(ss3Php.content, /ss3_unsafe_archive/);
  assert.match(ss3Php.content, /ss3_zip_too_many_files/);
  assert.match(ss3Php.content, /ss3_zip_too_large/);

  const dynPhp = files.find((f) => f.path.endsWith('class-dynamic-generator.php'))!;
  assert.match(dynPhp.content, /unset\(\s*\$layer\s*\)/);
  assert.match(dynPhp.content, /'title_asc'/);

  const updaterPhp = files.find((f) => f.path.endsWith('class-plugin-updater.php'))!;
  assert.match(updaterPhp.content, /pre_set_site_transient_update_plugins/);
  assert.match(updaterPhp.content, /\$transient->no_update\[/);
  assert.match(updaterPhp.content, /plugins_api/);
  assert.match(updaterPhp.content, /upgrader_pre_download/);
  assert.match(updaterPhp.content, /upgrader_source_selection/);
  assert.match(updaterPhp.content, /hash_file\(\s*'sha256'/);
  assert.match(updaterPhp.content, /hash_equals\(/);
  assert.match(updaterPhp.content, /prosliders_sha256_mismatch/);
  assert.match(updaterPhp.content, /drive\.usercontent\.google\.com/);
  assert.match(updaterPhp.content, /normalize_drive_manifest_url/);
  assert.match(updaterPhp.content, /https:\/\/drive\.google\.com\/uc\?export=download&id=/);
  assert.match(updaterPhp.content, /\{10,128\}/);
  assert.match(updaterPhp.content, /invalid_manifest_folder_url/);
  assert.match(updaterPhp.content, /wp-admin\/includes\/plugin\.php/);
  assert.match(updaterPhp.content, /plugin_action_links_/);
  assert.match(updaterPhp.content, /network_admin_plugin_action_links_/);
  assert.match(updaterPhp.content, /plugin_row_meta/);
  assert.match(updaterPhp.content, /admin_post_/);
  assert.match(updaterPhp.content, /handle_manual_check_request/);
  assert.match(updaterPhp.content, /render_manual_check_notice/);
  assert.match(updaterPhp.content, /check_admin_referer/);
  assert.match(updaterPhp.content, /wp_safe_redirect/);
  assert.match(updaterPhp.content, /Check for updates/);
  assert.match(updaterPhp.content, /'defaultManifestUrl'/);
  assert.match(updaterPhp.content, /'lastDefaultUrl'/);
  assert.match(adminJs.content, /Google Drive Updates & Auto-Updater/);
  assert.match(adminJs.content, /Check for Updates Now/);
  assert.match(adminJs.content, /Use Bundled Drive URL/);
  assert.match(adminJs.content, /normalizeDriveManifestUrl/);
  assert.match(adminJs.content, /updater\/check/);

  // Toggling includeAdminEditor / includeAutoUpdater off cleanly omits those modules
  const minimalFiles = generateWordPressPluginFiles(projects, {
    ...DEFAULT_WP_PLUGIN_CONFIG,
    includeAdminEditor: false,
    includeGutenbergBlock: false,
    includeAutoUpdater: false,
  });
  assert.equal(
    minimalFiles.some((f) => f.path.endsWith('class-plugin-updater.php')),
    false
  );
  assert.equal(
    minimalFiles.some((f) => f.path.endsWith('prosliders-admin-editor.js')),
    false
  );
  assert.equal(
    minimalFiles.some((f) => f.path.endsWith('prosliders-block-editor.css')),
    false
  );

  // Verify asset minification measurably shrinks generated CSS, JS, and JSON
  const unminifiedFiles = generateWordPressPluginFiles(projects, {
    ...DEFAULT_WP_PLUGIN_CONFIG,
    minifyAssets: false,
  });
  const minifiedTotal = files.reduce((s, f) => s + f.content.length, 0);
  const unminifiedTotal = unminifiedFiles.reduce((s, f) => s + f.content.length, 0);
  assert.ok(
    minifiedTotal < unminifiedTotal,
    `Expected minified bundle (${minifiedTotal}) to be smaller than unminified (${unminifiedTotal})`
  );

  // Verify every generated JS bundle (both minified and unminified) has valid syntax
  for (const jsFile of files.filter((f) => f.language === 'javascript')) {
    assert.doesNotThrow(
      () => new Function(jsFile.content),
      `Minified JS syntax error in ${jsFile.path}`
    );
  }
  for (const jsFile of unminifiedFiles.filter((f) => f.language === 'javascript')) {
    assert.doesNotThrow(
      () => new Function(jsFile.content),
      `Unminified JS syntax error in ${jsFile.path}`
    );
  }

  // Verify every generated PHP file (full and minimal configs) has balanced strings and delimiters
  const validatePhpSyntax = (phpPath: string, code: string) => {
    let i = 0;
    let line = 1;
    let inPhp = false;
    let inSingle = false;
    let inDouble = false;
    let inLineComment = false;
    let inBlockComment = false;
    let parens = 0;
    let braces = 0;
    let brackets = 0;
    while (i < code.length) {
      const ch = code[i];
      const next = code[i + 1] || '';
      if (ch === '\n') {
        inLineComment = false;
        line++;
        i++;
        continue;
      }
      if (!inPhp) {
        if (code.slice(i, i + 5) === '<?php') {
          inPhp = true;
          i += 5;
          continue;
        }
        i++;
        continue;
      }
      if (inLineComment) { i++; continue; }
      if (inBlockComment) {
        if (ch === '*' && next === '/') { inBlockComment = false; i += 2; continue; }
        i++; continue;
      }
      if (inSingle) {
        if (ch === '\\' && (next === "'" || next === '\\')) { i += 2; continue; }
        if (ch === "'") { inSingle = false; i++; continue; }
        i++; continue;
      }
      if (inDouble) {
        if (ch === '\\') { i += 2; continue; }
        if (ch === '"') { inDouble = false; i++; continue; }
        i++; continue;
      }
      if (ch === '/' && next === '/') { inLineComment = true; i += 2; continue; }
      if (ch === '/' && next === '*') { inBlockComment = true; i += 2; continue; }
      if (ch === '#') { inLineComment = true; i++; continue; }
      if (ch === "'") { inSingle = true; i++; continue; }
      if (ch === '"') { inDouble = true; i++; continue; }
      if (ch === '(') parens++;
      else if (ch === ')') {
        parens--;
        assert.ok(parens >= 0, `PHP unexpected ')' in ${phpPath} at line ${line}`);
      } else if (ch === '{') braces++;
      else if (ch === '}') {
        braces--;
        assert.ok(braces >= 0, `PHP unexpected '}' in ${phpPath} at line ${line}`);
      } else if (ch === '[') brackets++;
      else if (ch === ']') {
        brackets--;
        assert.ok(brackets >= 0, `PHP unexpected ']' in ${phpPath} at line ${line}`);
      }
      i++;
    }
    assert.equal(inSingle, false, `Unclosed PHP single-quoted string in ${phpPath}`);
    assert.equal(inDouble, false, `Unclosed PHP double-quoted string in ${phpPath}`);
    assert.equal(parens, 0, `Unbalanced PHP parentheses (${parens}) in ${phpPath}`);
    assert.equal(braces, 0, `Unbalanced PHP braces (${braces}) in ${phpPath}`);
    assert.equal(brackets, 0, `Unbalanced PHP brackets (${brackets}) in ${phpPath}`);
  };

  for (const phpFile of files.filter((f) => f.language === 'php')) {
    validatePhpSyntax(phpFile.path, phpFile.content);
  }
  for (const phpFile of minimalFiles.filter((f) => f.language === 'php')) {
    validatePhpSyntax(phpFile.path, phpFile.content);
  }
  assert.match(mainPhp.content, /preg_match\(\s*'\/\[\\x00-\\x1F\\x7F\\x60"\\x27<>\(\)\]\//);

  const zipBytes = await buildWordPressPluginZipBytes(projects, DEFAULT_WP_PLUGIN_CONFIG);
  // ZIP PK header check
  assert.equal(zipBytes[0], 0x50);
  assert.equal(zipBytes[1], 0x4b);
  assert.ok(zipBytes.byteLength > 5000);
});

test('assetMinifier preserves strings, regex literals, calc() spacing, and license banners while compressing output', () => {
  const sampleCss = `/*! ProSliders v1.8.3 */
/* normal comment to strip */
.hero {
  width: calc(100% - 24px);
  content: "keep /* comment */ & spaces";
  margin-left: -50vw;
}
@media screen and (max-width: 768px) {
  .hero { padding: 12px 16px; }
}`;
  const minCss = minifyCss(sampleCss);
  assert.match(minCss, /^\/\*! ProSliders v1\.8\.3 \*\//);
  assert.doesNotMatch(minCss, /normal comment to strip/);
  assert.match(minCss, /calc\(100% - 24px\)/);
  assert.match(minCss, /"keep \/\* comment \*\/ & spaces"/);
  assert.match(minCss, /and \(max-width:768px\)/);
  assert.ok(minCss.length < sampleCss.length);

  const sampleJs = `/*! Runtime v1.8.3 */
// comment line
function testUrl(u) {
  var rx = /^https?:\\/\\/[^\\s]+$/i;
  var msg = "http://example.com // keep";
  /* block comment */
  return rx.test(u) ? msg : "";
}`;
  const minJs = minifyJs(sampleJs);
  assert.match(minJs, /^\/\*! Runtime v1\.8\.3 \*\//);
  assert.doesNotMatch(minJs, /comment line/);
  assert.doesNotMatch(minJs, /block comment/);
  assert.match(minJs, /"http:\/\/example\.com \/\/ keep"/);
  assert.doesNotThrow(() => new Function(minJs));
  assert.ok(minJs.length < sampleJs.length);
});

test('googleDrivePublisher builds verified Drive URLs, SHA-256 digests, and manifest JSON safely', async () => {
  const bytes = new TextEncoder().encode('ProSliders v1.9.0 release archive');
  const digest = await computeSha256Hex(bytes);
  assert.match(digest, /^[a-f0-9]{64}$/);
  assert.equal(digest, await computeSha256Hex(bytes));

  const manifestUrl = buildDriveManifestDownloadUrl('1AbCdEfGhIjKlMnOpQrSt');
  assert.equal(
    manifestUrl,
    'https://drive.google.com/uc?export=download&id=1AbCdEfGhIjKlMnOpQrSt'
  );
  const zipDownloadUrl = buildDriveDownloadUrl('1AbCdEfGhIjKlMnOpQrSt');
  assert.equal(
    zipDownloadUrl,
    'https://drive.usercontent.google.com/download?id=1AbCdEfGhIjKlMnOpQrSt&export=download&confirm=t'
  );
  assert.equal(isValidDriveManifestUrl(manifestUrl), true);
  assert.equal(isValidDriveManifestUrl(zipDownloadUrl), true);
  assert.equal(isValidDriveManifestUrl('http://drive.google.com/uc?id=1AbCdEfGhIjKlMnOpQrSt'), false);
  assert.equal(isValidDriveManifestUrl('https://evil.example.com/manifest.json'), false);

  // Automatic Google Drive share-link normalization to canonical uc?export=download&id=<ID>
  const fromShare = normalizeDriveManifestUrl(
    'https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrSt/view?usp=sharing'
  );
  assert.equal(fromShare.ok, true);
  if (fromShare.ok) {
    assert.equal(fromShare.normalizedUrl, manifestUrl);
    assert.equal(fromShare.fileId, '1AbCdEfGhIjKlMnOpQrSt');
    assert.equal(fromShare.wasConverted, true);
  }

  const fromEdit = normalizeDriveManifestUrl(
    'https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrSt/edit'
  );
  assert.equal(fromEdit.ok, true);
  if (fromEdit.ok) {
    assert.equal(fromEdit.normalizedUrl, manifestUrl);
    assert.equal(fromEdit.wasConverted, true);
  }

  const fromOpen = normalizeDriveManifestUrl(
    'https://drive.google.com/open?id=1AbCdEfGhIjKlMnOpQrSt'
  );
  assert.equal(fromOpen.ok, true);
  if (fromOpen.ok) {
    assert.equal(fromOpen.normalizedUrl, manifestUrl);
    assert.equal(fromOpen.wasConverted, true);
  }

  const fromUsercontent = normalizeDriveManifestUrl(zipDownloadUrl);
  assert.equal(fromUsercontent.ok, true);
  if (fromUsercontent.ok) {
    assert.equal(fromUsercontent.normalizedUrl, manifestUrl);
    assert.equal(fromUsercontent.wasConverted, true);
  }

  const fromCanonical = normalizeDriveManifestUrl(manifestUrl);
  assert.equal(fromCanonical.ok, true);
  if (fromCanonical.ok) {
    assert.equal(fromCanonical.normalizedUrl, manifestUrl);
    assert.equal(fromCanonical.wasConverted, false);
  }

  // Strict 10-128 character file ID bounds
  const shortIdReject = normalizeDriveManifestUrl('https://drive.google.com/file/d/short1234/view');
  assert.equal(shortIdReject.ok, false);
  const longIdReject = normalizeDriveManifestUrl(
    `https://drive.google.com/file/d/${'a'.repeat(129)}/view`
  );
  assert.equal(longIdReject.ok, false);

  const folderReject = normalizeDriveManifestUrl(
    'https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOpQrSt'
  );
  assert.equal(folderReject.ok, false);
  if (!folderReject.ok) {
    assert.equal(folderReject.reason, 'folder-url');
    assert.match(folderReject.message, /folder link/i);
  }

  const untrustedReject = normalizeDriveManifestUrl('https://evil.example.com/file/d/1AbCdEfGhIjKlMnOpQrSt/view');
  assert.equal(untrustedReject.ok, false);
  if (!untrustedReject.ok) {
    assert.equal(untrustedReject.reason, 'untrusted-host');
  }

  // Auto-Managed vs Manual Override resolver
  const autoSettings = {
    ...DEFAULT_DRIVE_UPDATER_SETTINGS,
    manifestUrl,
    manualOverrideEnabled: false,
    manualManifestUrl: buildDriveManifestDownloadUrl('9ZyXwVuTsRqPoNmLkJiHg'),
  };
  assert.equal(resolveEffectiveManifestUrl(autoSettings), manifestUrl);
  assert.equal(
    resolveEffectiveManifestUrl({ ...autoSettings, manualOverrideEnabled: true }),
    buildDriveManifestDownloadUrl('9ZyXwVuTsRqPoNmLkJiHg')
  );

  assert.equal(validateSemanticVersion('1.9.2'), true);
  assert.equal(validateSemanticVersion('2.0.1-beta.1'), true);
  assert.equal(validateSemanticVersion('v1.9'), false);

  const manifest = buildDriveManifestPayload({
    slug: 'prosliders',
    name: 'ProSliders',
    version: '1.9.2',
    buildId: 'a1b2c3d4',
    downloadUrl: zipDownloadUrl,
    sha256: digest,
    testedUpTo: '6.7',
    requiresPhp: '8.0',
    bundledSlidersCount: 3,
    releaseNotes: 'Standardized Drive manifest URLs and unified Auto-Managed updater settings.',
  });
  assert.equal(manifest.slug, 'prosliders');
  assert.equal(manifest.version, '1.9.2');
  assert.equal(manifest.download_url, zipDownloadUrl);
  assert.equal(manifest.sha256, digest);
  assert.equal(manifest.bundled_sliders_count, 3);
  assert.equal(
    manifest.changelog,
    'Standardized Drive manifest URLs and unified Auto-Managed updater settings.'
  );
});
