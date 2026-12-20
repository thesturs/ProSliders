import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import {
  createBlankProject,
  createDefaultLayer,
  createDefaultStaticOverlay,
  duplicateLayer,
  duplicateSlide,
  getTimelineTotalDurationMs,
  reorderArray,
  resolveLayerForDevice,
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

test('wpPluginGenerator creates valid WordPress 6.7+ v1.2.0 plugin with Static Overlay support', async () => {
  const projects = createInitialProjects();
  const files = generateWordPressPluginFiles(projects, DEFAULT_WP_PLUGIN_CONFIG);
  const paths = files.map((f) => f.path);

  assert.ok(paths.includes('prosliders/prosliders.php'));
  assert.ok(paths.includes('prosliders/includes/class-ss3-importer.php'));
  assert.ok(paths.includes('prosliders/includes/class-dynamic-generator.php'));
  assert.ok(paths.includes('prosliders/assets/js/prosliders-block.js'));
  assert.ok(paths.includes('prosliders/assets/js/prosliders-frontend.js'));
  assert.ok(paths.includes('prosliders/assets/css/prosliders-frontend.css'));
  assert.ok(paths.includes('prosliders/data/bundled-sliders.json'));

  const mainPhp = files.find((f) => f.path.endsWith('prosliders.php'))!;
  assert.match(mainPhp.content, /Plugin Name:\s+ProSliders/);
  assert.match(mainPhp.content, /Version:\s+1\.2\.0/);
  assert.match(mainPhp.content, /Tested up to:\s+6\.7/);
  assert.match(mainPhp.content, /add_shortcode\(\s*'prosliders'/);
  assert.match(mainPhp.content, /add_shortcode\(\s*'smartslider3'/);

  const frontendJs = files.find((f) => f.path.endsWith('prosliders-frontend.js'))!;
  assert.match(frontendJs.content, /renderStaticOverlay/);
  assert.match(frontendJs.content, /ss-static-overlay/);

  const frontendCss = files.find((f) => f.path.endsWith('prosliders-frontend.css'))!;
  assert.match(frontendCss.content, /\.ss-static-overlay\s*\{[\s\S]*pointer-events:\s*none;/);
  assert.match(frontendCss.content, /\.ss-static-overlay\s+\.ss-layer\s*\{[\s\S]*pointer-events:\s*auto;/);

  const ss3Php = files.find((f) => f.path.endsWith('class-ss3-importer.php'))!;
  assert.match(ss3Php.content, /static-slide/);
  assert.match(ss3Php.content, /staticOverlay/);

  const zipBytes = await buildWordPressPluginZipBytes(projects, DEFAULT_WP_PLUGIN_CONFIG);
  // ZIP PK header check
  assert.equal(zipBytes[0], 0x50);
  assert.equal(zipBytes[1], 0x4b);
  assert.ok(zipBytes.byteLength > 2000);
});
