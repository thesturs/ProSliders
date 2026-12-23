import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CloudUpload,
  Code2,
  Copy,
  Download,
  FileCode2,
  GitBranch,
  Package,
} from 'lucide-react';
import type { SliderProject } from '../types/slider';
import {
  buildWordPressPluginZipBytes,
  DEFAULT_WP_PLUGIN_CONFIG,
  generateWordPressPluginFiles,
  type WordPressPluginConfig,
} from '../utils/wpPluginGenerator';
import { formatByteSize } from '../utils/assetMinifier';
import {
  loadDriveUpdaterSettings,
  resolveEffectiveManifestUrl,
  sanitizePluginSlug,
  saveDriveUpdaterSettings,
  type DriveUpdaterSettings,
  type UpdateSource,
} from '../utils/googleDrivePublisher';
import { DriveReleasesPanel } from './DriveReleasesPanel';
import { GitHubReleasesPanel } from './GitHubReleasesPanel';
import { EmbeddedUpdaterCard } from './EmbeddedUpdaterCard';

interface WordPressPluginViewProps {
  projects: SliderProject[];
  onExportSS3: (project: SliderProject) => void;
  onNotify: (message: string) => void;
}

export function WordPressPluginView({
  projects,
  onExportSS3,
  onNotify,
}: WordPressPluginViewProps) {
  const [driveSettings, setDriveSettings] = useState<DriveUpdaterSettings>(() =>
    loadDriveUpdaterSettings()
  );
  const [config, setConfig] = useState<WordPressPluginConfig>(() => {
    const saved = loadDriveUpdaterSettings();
    return {
      ...DEFAULT_WP_PLUGIN_CONFIG,
      includeAutoUpdater: saved.enabled,
      updateSource: saved.updateSource === 'github' ? 'github' : 'google-drive',
      updateFallbackEnabled: Boolean(saved.fallbackEnabled),
      updateManifestUrl: resolveEffectiveManifestUrl(saved),
      githubRepo: saved.githubRepo || '',
    };
  });
  const [activeTab, setActiveTab] = useState<'package' | 'drive'>('package');
  const [releaseChannel, setReleaseChannel] = useState<UpdateSource>(() =>
    driveSettings.updateSource === 'github' ? 'github' : 'google-drive'
  );
  const [selectedFilePath, setSelectedFilePath] = useState<string>(
    `${DEFAULT_WP_PLUGIN_CONFIG.pluginSlug}/${DEFAULT_WP_PLUGIN_CONFIG.pluginSlug}.php`
  );
  const [buildingZip, setBuildingZip] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState<string | null>(null);

  useEffect(() => {
    saveDriveUpdaterSettings(driveSettings);
  }, [driveSettings]);

  const effectiveManifestUrl = useMemo(
    () => resolveEffectiveManifestUrl(driveSettings),
    [driveSettings]
  );

  useEffect(() => {
    const nextSource: UpdateSource =
      driveSettings.updateSource === 'github' ? 'github' : 'google-drive';
    const nextFallback = Boolean(driveSettings.fallbackEnabled);
    const nextGithubRepo = driveSettings.githubRepo || '';
    setConfig((prev) =>
      prev.updateManifestUrl === effectiveManifestUrl &&
      prev.updateSource === nextSource &&
      Boolean(prev.updateFallbackEnabled) === nextFallback &&
      (prev.githubRepo || '') === nextGithubRepo
        ? prev
        : {
            ...prev,
            updateManifestUrl: effectiveManifestUrl,
            updateSource: nextSource,
            updateFallbackEnabled: nextFallback,
            githubRepo: nextGithubRepo,
          }
    );
  }, [
    effectiveManifestUrl,
    driveSettings.updateSource,
    driveSettings.fallbackEnabled,
    driveSettings.githubRepo,
  ]);

  const generatedFiles = useMemo(
    () => generateWordPressPluginFiles(projects, config),
    [projects, config]
  );

  const packageSizeStats = useMemo(() => {
    const packedBytes = generatedFiles.reduce((sum, f) => sum + f.content.length, 0);
    const rawBytes = generatedFiles.reduce(
      (sum, f) => sum + (f.rawSizeBytes ?? f.content.length),
      0
    );
    return {
      packedBytes,
      rawBytes,
      savedBytes: Math.max(0, rawBytes - packedBytes),
    };
  }, [generatedFiles]);

  const activeFile =
    generatedFiles.find((f) => f.path === selectedFilePath) || generatedFiles[0];

  const primarySlider = projects[0];

  const copyText = (key: string, text: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedSnippet(key);
    window.setTimeout(() => setCopiedSnippet((prev) => (prev === key ? null : prev)), 1800);
  };

  const handleDownloadPluginZip = async () => {
    setBuildingZip(true);
    try {
      const zipBytes = await buildWordPressPluginZipBytes(projects, config);
      const copy = new Uint8Array(zipBytes.byteLength);
      copy.set(zipBytes);
      const blob = new Blob([copy.buffer], { type: 'application/zip' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${config.pluginSlug || 'prosliders'}-v${config.version}.zip`;
      a.click();
      URL.revokeObjectURL(url);
      onNotify(
        `Downloaded ${config.pluginSlug}-v${config.version}.zip with ${projects.length} bundled slider(s).`
      );
    } catch {
      onNotify('Could not package the WordPress plugin ZIP. Please retry.');
    } finally {
      setBuildingZip(false);
    }
  };

  const shortcodeExample = `[prosliders alias="${primarySlider?.slug || 'architectural-studio-hero'}"]`;
  const ss3AliasExample = `[smartslider3 alias="${primarySlider?.slug || 'architectural-studio-hero'}"]`;
  const phpTemplateExample = `<?php echo do_shortcode('[prosliders alias="${primarySlider?.slug || 'architectural-studio-hero'}"]'); ?>`;

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:py-10">
      {/* Header */}
      <section className="flex flex-col gap-5 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            WordPress Plugin Packager
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            Package all {projects.length} studio slider{projects.length === 1 ? '' : 's'} into an
            installable WordPress {config.testedUpTo}+ plugin archive (v{config.version}) with a
            Studio-matched WP Admin visual editor, Google Drive and GitHub Releases auto-updates
            with optional automatic fallback, full scrim/vignette and media opacity controls,
            animated slide transitions, responsive scaling, an interactive Gutenberg block, and{' '}
            <code className="font-mono text-xs">.ss3</code> import.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadPluginZip}
            disabled={buildingZip}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap"
          >
            <Package className="h-4 w-4" />
            <span>
              {buildingZip
                ? 'Packaging Plugin...'
                : `Download WordPress Plugin (.zip)`}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('drive')}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap ${
              activeTab === 'drive'
                ? 'border-blue-600 bg-blue-50 text-blue-700'
                : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
            }`}
          >
            <CloudUpload className="h-4 w-4 text-blue-600" />
            <span>Releases &amp; Updates</span>
          </button>

          {primarySlider && (
            <button
              type="button"
              onClick={() => onExportSS3(primarySlider)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
            >
              <Download className="h-4 w-4 text-slate-600" />
              <span>Export Active .ss3</span>
            </button>
          )}
        </div>
      </section>

      {/* Sub-Navigation Tabs */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="WordPress plugin packager views"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'package'}
            onClick={() => setActiveTab('package')}
            className={`inline-flex min-h-[38px] items-center gap-2 rounded-md px-4 py-1.5 text-xs font-semibold transition-colors ${
              activeTab === 'package'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>Package &amp; Code</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'drive'}
            onClick={() => setActiveTab('drive')}
            className={`inline-flex min-h-[38px] items-center gap-2 rounded-md px-4 py-1.5 text-xs font-semibold transition-colors ${
              activeTab === 'drive'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <CloudUpload className="h-3.5 w-3.5" />
            <span>Releases &amp; Updates</span>
          </button>
        </div>

        {activeTab === 'drive' && (
          <div
            role="tablist"
            aria-label="Release publishing channel"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={releaseChannel === 'google-drive'}
              onClick={() => setReleaseChannel('google-drive')}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                releaseChannel === 'google-drive'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <CloudUpload className="h-3.5 w-3.5" />
              <span>Google Drive</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={releaseChannel === 'github'}
              onClick={() => setReleaseChannel('github')}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                releaseChannel === 'github'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <GitBranch className="h-3.5 w-3.5" />
              <span>GitHub Releases</span>
            </button>
          </div>
        )}
      </div>

      {activeTab === 'drive' ? (
        releaseChannel === 'github' ? (
          <div className="mt-6">
            <GitHubReleasesPanel
              projects={projects}
              config={config}
              driveSettings={driveSettings}
              onChangeConfig={setConfig}
              onChangeDriveSettings={setDriveSettings}
              onNotify={onNotify}
            />
          </div>
        ) : (
          <DriveReleasesPanel
            projects={projects}
            config={config}
            driveSettings={driveSettings}
            onChangeConfig={setConfig}
            onChangeDriveSettings={setDriveSettings}
            onNotify={onNotify}
          />
        )
      ) : (
      /* Configuration & Embed Snippets Grid */
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Column: Plugin Configuration */}
        <section
          aria-label="Plugin manifest configuration"
          className="min-w-0 space-y-6 lg:col-span-4"
        >
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-sm font-bold text-slate-900">Plugin Metadata</h2>

            <div>
              <label htmlFor="wp-name" className="mb-1 block text-xs font-medium text-slate-600">
                Plugin Name
              </label>
              <input
                id="wp-name"
                type="text"
                value={config.pluginName}
                onChange={(e) => setConfig({ ...config, pluginName: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="wp-slug" className="mb-1 block text-xs font-medium text-slate-600">
                  Plugin Slug
                </label>
                <input
                  id="wp-slug"
                  type="text"
                  value={config.pluginSlug}
                  onChange={(e) => setConfig({ ...config, pluginSlug: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono text-slate-900"
                />
              </div>
              <div>
                <label htmlFor="wp-ver" className="mb-1 block text-xs font-medium text-slate-600">
                  Plugin Version
                </label>
                <input
                  id="wp-ver"
                  type="text"
                  value={config.version}
                  onChange={(e) => setConfig({ ...config, version: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono tabular-nums text-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="wp-tested" className="mb-1 block text-xs font-medium text-slate-600">
                  WordPress Tested
                </label>
                <input
                  id="wp-tested"
                  type="text"
                  value={config.testedUpTo}
                  onChange={(e) => setConfig({ ...config, testedUpTo: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono tabular-nums text-slate-900"
                />
              </div>
              <div>
                <label htmlFor="wp-php" className="mb-1 block text-xs font-medium text-slate-600">
                  Requires PHP
                </label>
                <input
                  id="wp-php"
                  type="text"
                  value={config.requiresPhp}
                  onChange={(e) => setConfig({ ...config, requiresPhp: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono tabular-nums text-slate-900"
                />
              </div>
            </div>

            <div className="space-y-2.5 border-t border-slate-100 pt-3">
              <h3 className="text-xs font-semibold text-slate-800">Bundled Modules</h3>
              {(
                [
                  ['includeAdminEditor', 'Built-In WP Admin Visual Editor'],
                  ['includeGutenbergBlock', 'Gutenberg Block with Live Preview (prosliders/slider)'],
                  ['includeSS3Importer', 'Native PHP Smart Slider 3 (.ss3) Importer'],
                  ['includeDynamicGenerator', 'WP_Query & WooCommerce Dynamic Slides'],
                  ['includeAutoUpdater', 'Auto-Updater (Google Drive & GitHub Releases)'],
                  ['lazyLoadImages', 'Native Image Lazy-Loading (LCP-First Slide 1)'],
                  ['minifyAssets', 'Minify CSS, JS & Bundled JSON Assets'],
                ] as const
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="flex items-center justify-between gap-2 text-xs text-slate-700 cursor-pointer"
                >
                  <span>{label}</span>
                  <input
                    type="checkbox"
                    checked={config[key]}
                    onChange={(e) => {
                      const nextChecked = e.target.checked;
                      setConfig({ ...config, [key]: nextChecked });
                      if (key === 'includeAutoUpdater') {
                        setDriveSettings((prev) =>
                          prev.enabled === nextChecked ? prev : { ...prev, enabled: nextChecked }
                        );
                      }
                    }}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600"
                  />
                </label>
              ))}
            </div>

            {config.includeAutoUpdater && (
              <EmbeddedUpdaterCard
                compact
                updaterEnabled={config.includeAutoUpdater}
                driveSettings={driveSettings}
                slug={sanitizePluginSlug(config.pluginSlug)}
                onChangeDriveSettings={setDriveSettings}
                onOpenDriveTab={() => {
                  setReleaseChannel(
                    driveSettings.updateSource === 'github' ? 'github' : 'google-drive'
                  );
                  setActiveTab('drive');
                }}
              />
            )}
          </div>

          {/* Installing & Upgrading in WordPress */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Installing &amp; Upgrading in WordPress</h2>
            <ol className="list-decimal space-y-2 pl-4 text-xs text-slate-600 leading-relaxed">
              <li>
                Upload{' '}
                <code className="font-mono text-[11px] text-slate-800">
                  {config.pluginSlug || 'prosliders'}-v{config.version}.zip
                </code>{' '}
                under <strong>Plugins → Add New → Upload Plugin</strong>. If replacing an older
                version, choose <strong>Replace current with uploaded</strong>—ProSliders v
                {config.version} automatically merges new settings and Studio slider updates on
                upgrade and cache-busts all scripts.
              </li>
              <li>
                Open <strong>{config.pluginName || 'ProSliders'}</strong> in the WordPress Admin
                sidebar (verify <strong>v{config.version}</strong> appears in the header) and click{' '}
                <strong>Sync Studio Bundle</strong> anytime to merge or replace bundled sliders, or
                click <strong>Open Builder</strong> to edit.
              </li>
              <li>
                In any post or page, insert or select the{' '}
                <strong>{config.pluginName || 'ProSliders'}</strong> Gutenberg block to access the
                open-by-default <strong>Layout &amp; Content Width</strong> panel (including
                theme-independent Full Width mode) and responsive height overrides.
              </li>
            </ol>
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11.5px] text-amber-900 leading-relaxed">
              <strong>Upgrading tip:</strong> Confirm only one <em>{config.pluginName || 'ProSliders'}</em>{' '}
              entry exists under <strong>WordPress → Plugins</strong> (duplicate folders can keep an
              older version active), and purge any WordPress page/CDN cache after replacing the ZIP.
            </p>
          </div>

          {/* Embed Snippets */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3.5">
            <h2 className="text-sm font-bold text-slate-900">WordPress Embed Reference</h2>

            {[
              { key: 'sc', label: 'Standard Shortcode', code: shortcodeExample },
              { key: 'ss3', label: 'Smart Slider 3 Migration Alias', code: ss3AliasExample },
              { key: 'php', label: 'Theme PHP Template Tag', code: phpTemplateExample },
            ].map((item) => (
              <div key={item.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span>{item.label}</span>
                  <button
                    type="button"
                    onClick={() => copyText(item.key, item.code)}
                    className="inline-flex items-center gap-1 rounded px-1.5 py-1 font-medium text-blue-600 hover:bg-blue-50 hover:text-blue-700"
                  >
                    {copiedSnippet === item.key ? (
                      <>
                        <Check className="h-3 w-3" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-[11px] text-slate-800">
                  {item.code}
                </pre>
              </div>
            ))}
          </div>
        </section>

        {/* Right Column: Live Plugin Source Package Inspector */}
        <section
          aria-label="Generated WordPress plugin files"
          className="min-w-0 flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
              <Code2 className="h-4 w-4 text-blue-600" />
              <span>Generated Plugin Archive Contents</span>
              <span className="text-slate-400">·</span>
              <span className="tabular-nums font-normal text-slate-500">
                {generatedFiles.length} files · {formatByteSize(packageSizeStats.packedBytes)}
                {packageSizeStats.savedBytes > 0
                  ? ` (${formatByteSize(packageSizeStats.savedBytes)} saved)`
                  : ''}
              </span>
            </div>
            {activeFile && (
              <button
                type="button"
                onClick={() => copyText('active-file', activeFile.content)}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                {copiedSnippet === 'active-file' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Copied File</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Source</span>
                  </>
                )}
              </button>
            )}
          </div>

          <div className="flex flex-1 flex-col md:flex-row min-h-[520px]">
            {/* File Tree */}
            <div className="w-full md:w-64 shrink-0 border-b md:border-b-0 md:border-r border-slate-200 bg-slate-50/50 p-2.5 space-y-1 overflow-y-auto">
              {generatedFiles.map((file) => {
                const isSelected = file.path === activeFile?.path;
                const shortName = file.path.replace(`${config.pluginSlug}/`, '');
                return (
                  <button
                    key={file.path}
                    type="button"
                    onClick={() => setSelectedFilePath(file.path)}
                    className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                      isSelected
                        ? 'bg-blue-50 font-semibold text-blue-800'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <FileCode2 className="h-3.5 w-3.5 shrink-0 opacity-70" />
                    <span className="truncate font-mono text-[11px]">{shortName}</span>
                  </button>
                );
              })}
            </div>

            {/* Source Viewer */}
            {activeFile && (
              <div className="flex flex-1 flex-col min-w-0 bg-slate-950 text-slate-100">
                <div className="flex items-center justify-between gap-4 border-b border-slate-800 px-4 py-2.5 text-xs text-slate-400">
                  <span className="font-mono shrink-0 text-slate-200">{activeFile.path}</span>
                  <span className="hidden sm:inline truncate text-right">{activeFile.description}</span>
                </div>
                <pre className="flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed text-slate-200 max-h-[540px]">
                  <code>{activeFile.content}</code>
                </pre>
              </div>
            )}
          </div>
        </section>
      </div>
      )}
    </main>
  );
}
