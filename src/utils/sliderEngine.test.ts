import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import {
  clampContentMaxWidth,
  createBlankProject,
  createDefaultLayer,
  createDefaultStaticOverlay,
  duplicateLayer,
  duplicateSlide,
  getTimelineTotalDurationMs,
  reorderArray,
  resolveLayerForDevice,
  resolveSliderLayout,
  updateLayerPositionForDevice,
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

test('wpPluginGenerator creates valid WordPress 6.7+ v1.5.0 plugin with full-width boxed content layout', async () => {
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
  assert.match(mainPhp.content, /Version:\s+1\.5\.0/);
  assert.match(mainPhp.content, /Tested up to:\s+6\.7/);
  assert.match(mainPhp.content, /add_shortcode\(\s*'prosliders'/);
  assert.match(mainPhp.content, /add_shortcode\(\s*'smartslider3'/);
  assert.match(mainPhp.content, /wp_enqueue_media\(\)/);
  assert.match(mainPhp.content, /wp_localize_script\(\s*'prosliders-admin-editor',\s*'ProSlidersAdmin'/);
  assert.match(mainPhp.content, /wp_localize_script\(\s*'prosliders-block-editor',\s*'ProSlidersBlock'/);
  assert.match(mainPhp.content, /'editor_style'\s*=>\s*'prosliders-block-editor'/);
  assert.match(mainPhp.content, /'align'\s*=>\s*array\(\s*'wide',\s*'full'\s*\)/);
  assert.match(mainPhp.content, /'desktopHeight'/);
  assert.match(mainPhp.content, /'contentWidthMode'/);
  assert.match(mainPhp.content, /'contentMaxWidth'/);
  assert.match(mainPhp.content, /get_theme_content_width/);
  assert.match(mainPhp.content, /wp_get_global_settings/);
  assert.match(mainPhp.content, /data-theme-width=/);
  assert.match(mainPhp.content, /ss-layout-fullwidth/);
  assert.match(mainPhp.content, /id="prosliders-admin-root"/);
  assert.match(mainPhp.content, /'methods'\s*=>\s*'PUT'/);
  assert.match(mainPhp.content, /'methods'\s*=>\s*'DELETE'/);
  assert.match(mainPhp.content, /\/import-ss3/);
  assert.match(mainPhp.content, /current_user_can\(\s*'manage_options'\s*\)/);
  assert.match(mainPhp.content, /current_user_can\(\s*'edit_posts'\s*\)/);

  const blockJs = files.find((f) => f.path.endsWith('prosliders-block.js'))!;
  assert.match(blockJs.content, /BlockControls/);
  assert.match(blockJs.content, /InspectorControls/);
  assert.match(blockJs.content, /isPreviewExample/);
  assert.match(blockJs.content, /align:\s*\['wide',\s*'full'\]/);
  assert.match(blockJs.content, /ps-gutenberg-static-overlay/);
  assert.match(blockJs.content, /ps-gutenberg-content-box/);
  assert.match(blockJs.content, /Layout & Content Width/);
  assert.match(blockJs.content, /Responsive Height Override/);
  assert.match(blockJs.content, /edit=/);
  assert.doesNotMatch(blockJs.content, /dangerouslySetInnerHTML|\.innerHTML\s*=/);

  const blockCss = files.find((f) => f.path.endsWith('prosliders-block-editor.css'))!;
  assert.match(blockCss.content, /\.ps-gutenberg-static-overlay/);
  assert.match(blockCss.content, /\.ps-gutenberg-content-box/);

  const adminJs = files.find((f) => f.path.endsWith('prosliders-admin-editor.js'))!;
  assert.match(adminJs.content, /window\.wp\.media/);
  assert.match(adminJs.content, /is-fullscreen/);
  assert.match(adminJs.content, /Static Overlay/);
  assert.match(adminJs.content, /ps-content-box/);
  assert.match(adminJs.content, /ps-safe-guides/);
  assert.match(adminJs.content, /Layout Width Mode/);
  assert.match(adminJs.content, /X-WP-Nonce/);
  assert.match(adminJs.content, /params\.get\('edit'\)/);
  assert.doesNotMatch(adminJs.content, /\.innerHTML\s*=/);

  const adminCss = files.find((f) => f.path.endsWith('prosliders-admin-editor.css'))!;
  assert.match(adminCss.content, /\.prosliders-admin-app\.is-fullscreen/);
  assert.match(adminCss.content, /\.ps-safe-guides/);

  const frontendJs = files.find((f) => f.path.endsWith('prosliders-frontend.js'))!;
  assert.match(frontendJs.content, /renderStaticOverlay/);
  assert.match(frontendJs.content, /ss-static-overlay/);
  assert.match(frontendJs.content, /ss-content-box/);
  assert.match(frontendJs.content, /--ss-content-max-width/);
  assert.doesNotMatch(frontendJs.content, /\.innerHTML\s*=/);

  const frontendCss = files.find((f) => f.path.endsWith('prosliders-frontend.css'))!;
  assert.match(frontendCss.content, /\.ss-static-overlay\s*\{[\s\S]*pointer-events:\s*none;/);
  assert.match(frontendCss.content, /\.ss-static-overlay\s+\.ss-layer\s*\{[\s\S]*pointer-events:\s*auto;/);
  assert.match(frontendCss.content, /\.prosliders-root\.alignwide/);
  assert.match(frontendCss.content, /\.prosliders-root\.ss-layout-fullwidth/);
  assert.match(frontendCss.content, /\.ss-content-box/);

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
