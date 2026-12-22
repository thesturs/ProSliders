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

test('wpPluginGenerator creates valid WordPress 6.7+ v1.8.1 plugin with scrims, overlays, shadow/glow, full animations, and zero-jump workspace', async () => {
  const projects = createInitialProjects();
  const files = generateWordPressPluginFiles(projects, DEFAULT_WP_PLUGIN_CONFIG);
  const paths = files.map((f) => f.path);

  assert.ok(paths.includes('prosliders/prosliders.php'));
  assert.ok(paths.includes('prosliders/includes/class-ss3-importer.php'));
  assert.ok(paths.includes('prosliders/includes/class-dynamic-generator.php'));
  assert.ok(paths.includes('prosliders/assets/js/prosliders-block.js'));
  assert.ok(paths.includes('prosliders/assets/css/prosliders-block-editor.css'));
  assert.ok(paths.includes('prosliders/assets/js/prosliders-frontend.js'));
  assert.ok(paths.includes('prosliders/assets/css/prosliders-frontend.css'));
  assert.ok(paths.includes('prosliders/assets/js/prosliders-admin-editor.js'));
  assert.ok(paths.includes('prosliders/assets/css/prosliders-admin-editor.css'));
  assert.ok(paths.includes('prosliders/data/bundled-sliders.json'));

  const mainPhp = files.find((f) => f.path.endsWith('prosliders.php'))!;
  assert.match(mainPhp.content, /Plugin Name:\s+ProSliders/);
  assert.match(mainPhp.content, /Version:\s+1\.8\.1/);
  assert.match(mainPhp.content, /Tested up to:\s+6\.7/);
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
  assert.match(adminCss.content, /256px minmax\(0, 1fr\) 310px/);

  const frontendJs = files.find((f) => f.path.endsWith('prosliders-frontend.js'))!;
  assert.match(frontendJs.content, /renderStaticOverlay/);
  assert.match(frontendJs.content, /ss-static-overlay/);
  assert.match(frontendJs.content, /ss-content-box/);
  assert.match(frontendJs.content, /--ss-content-max-width/);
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
  assert.match(frontendCss.content, /\.ss-static-overlay\s*\{[\s\S]*pointer-events:\s*none;/);
  assert.match(frontendCss.content, /\.ss-static-overlay\s+\.ss-layer\s*\{[\s\S]*pointer-events:\s*auto;/);
  assert.match(frontendCss.content, /\.prosliders-root\.alignwide/);
  assert.match(frontendCss.content, /\.prosliders-root\.ss-layout-fullwidth/);
  assert.match(frontendCss.content, /margin-left:\s*-50vw;/);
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

  // Toggling includeAdminEditor off cleanly omits admin editor assets
  const minimalFiles = generateWordPressPluginFiles(projects, {
    ...DEFAULT_WP_PLUGIN_CONFIG,
    includeAdminEditor: false,
    includeGutenbergBlock: false,
  });
  assert.equal(
    minimalFiles.some((f) => f.path.endsWith('prosliders-admin-editor.js')),
    false
  );
  assert.equal(
    minimalFiles.some((f) => f.path.endsWith('prosliders-block-editor.css')),
    false
  );

  // Verify every generated JS bundle has valid syntax
  for (const jsFile of files.filter((f) => f.language === 'javascript')) {
    assert.doesNotThrow(
      () => new Function(jsFile.content),
      `Generated JS syntax error in ${jsFile.path}`
    );
  }

  const zipBytes = await buildWordPressPluginZipBytes(projects, DEFAULT_WP_PLUGIN_CONFIG);
  // ZIP PK header check
  assert.equal(zipBytes[0], 0x50);
  assert.equal(zipBytes[1], 0x4b);
  assert.ok(zipBytes.byteLength > 5000);
});
