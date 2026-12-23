import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  RefreshCw,
  ShieldCheck,
  UploadCloud,
  X,
} from 'lucide-react';
import { WP_PLUGIN_VERSION, type SliderProject } from '../types/slider';
import {
  normalizeGitHubRepo,
  resolveEffectiveManifestUrl,
  sanitizeGitHubAssetName,
  sanitizePluginSlug,
  validateSemanticVersion,
  type DriveUpdaterSettings,
} from '../utils/googleDrivePublisher';
import {
  buildGitHubNewReleaseUrl,
  buildGitHubReleaseBundleZip,
  fetchGitHubReleasesList,
  publishPluginReleaseToGitHub,
  resolvePrimaryGitHubAssetName,
  type GitHubPublishStepId,
  type GitHubReleaseSummary,
} from '../utils/githubReleasePublisher';
import {
  buildWordPressPluginZipBytes,
  computePluginBuildId,
  type WordPressPluginConfig,
} from '../utils/wpPluginGenerator';
import { formatByteSize } from '../utils/assetMinifier';

interface GitHubReleasesPanelProps {
  projects: SliderProject[];
  config: WordPressPluginConfig;
  driveSettings: DriveUpdaterSettings;
  onChangeConfig: (updater: (prev: WordPressPluginConfig) => WordPressPluginConfig) => void;
  onChangeDriveSettings: (updater: (prev: DriveUpdaterSettings) => DriveUpdaterSettings) => void;
  onNotify: (message: string) => void;
}

const GITHUB_PUBLISH_STEPS: Array<{ id: GitHubPublishStepId; label: string }> = [
  { id: 'compile-and-hash', label: 'Compile & SHA-256' },
  { id: 'prepare-release', label: 'Prepare release' },
  { id: 'upload-assets', label: 'Upload ZIP' },
];

function escapePhpSingleQuote(val: string): string {
  return val.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

export const GitHubReleasesPanel = React.memo(function GitHubReleasesPanel({
  projects,
  config,
  driveSettings,
  onChangeConfig,
  onChangeDriveSettings,
  onNotify,
}: GitHubReleasesPanelProps) {
  // Strictly in-memory token for Studio API operations; never written to localStorage or ZIPs.
  const [studioGithubToken, setStudioGithubToken] = useState('');
  const [showToken, setShowToken] = useState(false);

  const [repoInput, setRepoInput] = useState(() => driveSettings.githubRepo || '');
  const [assetNameInput, setAssetNameInput] = useState(() => driveSettings.githubAssetName || '');
  const [repoNotice, setRepoNotice] = useState<string | null>(null);
  const [repoError, setRepoError] = useState<string | null>(null);

  const [isCheckingReleases, setIsCheckingReleases] = useState(false);
  const [releasesList, setReleasesList] = useState<GitHubReleaseSummary[]>([]);
  const [hasCheckedReleases, setHasCheckedReleases] = useState(false);
  const [githubError, setGithubError] = useState<string | null>(null);

  const [isBuildingBundle, setIsBuildingBundle] = useState(false);
  const [lastBundleReleaseUrl, setLastBundleReleaseUrl] = useState<string | null>(null);

  const [publishConfirmOpen, setPublishConfirmOpen] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [activeStep, setActiveStep] = useState<GitHubPublishStepId | null>(null);
  const [publishMessage, setPublishMessage] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const slug = sanitizePluginSlug(config.pluginSlug);
  const cleanAssetName = sanitizeGitHubAssetName(driveSettings.githubAssetName || '');
  const primaryAssetName = resolvePrimaryGitHubAssetName(slug, cleanAssetName);
  const versionValid = validateSemanticVersion(config.version);
  const normalizedRepo = useMemo(
    () => (driveSettings.githubRepo ? normalizeGitHubRepo(driveSettings.githubRepo) : null),
    [driveSettings.githubRepo]
  );
  const validRepo = normalizedRepo && normalizedRepo.ok ? normalizedRepo : null;
  const primarySource = driveSettings.updateSource === 'github' ? 'github' : 'google-drive';

  useEffect(() => {
    setRepoInput(driveSettings.githubRepo || '');
  }, [driveSettings.githubRepo]);

  useEffect(() => {
    setAssetNameInput(driveSettings.githubAssetName || '');
  }, [driveSettings.githubAssetName]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && publishConfirmOpen && !isPublishing) {
        setPublishConfirmOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [publishConfirmOpen, isPublishing]);

  const commitRepoInput = useCallback(
    (rawValue: string): string | null => {
      const trimmed = rawValue.trim();
      if (!trimmed) {
        setRepoInput('');
        setRepoNotice(null);
        setRepoError(null);
        setReleasesList([]);
        setHasCheckedReleases(false);
        onChangeDriveSettings((prev) => ({ ...prev, githubRepo: '' }));
        return null;
      }
      const norm = normalizeGitHubRepo(trimmed);
      if (!norm.ok) {
        setRepoNotice(null);
        setRepoError(norm.message);
        return null;
      }
      setRepoInput(norm.repo);
      setRepoError(null);
      setRepoNotice(norm.wasConverted ? `Normalized repository to ${norm.repo}.` : null);
      onChangeDriveSettings((prev) => ({
        ...prev,
        enabled: true,
        githubRepo: norm.repo,
      }));
      return norm.repo;
    },
    [onChangeDriveSettings]
  );

  const commitAssetNameInput = useCallback(
    (rawValue: string) => {
      const cleaned = sanitizeGitHubAssetName(rawValue);
      setAssetNameInput(cleaned);
      onChangeDriveSettings((prev) =>
        prev.githubAssetName === cleaned ? prev : { ...prev, githubAssetName: cleaned }
      );
    },
    [onChangeDriveSettings]
  );

  const handleCheckReleases = async () => {
    const targetRepo = validRepo?.repo || commitRepoInput(repoInput);
    if (!targetRepo) return;

    setIsCheckingReleases(true);
    setGithubError(null);
    try {
      const items = await fetchGitHubReleasesList(targetRepo, {
        token: studioGithubToken,
        includePrereleases: Boolean(driveSettings.allowGithubPrereleases),
        perPage: 8,
      });
      setReleasesList(items);
      setHasCheckedReleases(true);
      if (items.length > 0) {
        onNotify(
          `Found ${items.length} GitHub release${items.length === 1 ? '' : 's'} on ${targetRepo} (latest: ${items[0].tagName}).`
        );
      } else {
        onNotify(
          `Connected to ${targetRepo}. No published${driveSettings.allowGithubPrereleases ? '' : ' stable'} GitHub releases found yet.`
        );
      }
    } catch (err) {
      setGithubError(
        err instanceof Error ? err.message : 'Could not fetch releases from GitHub.'
      );
    } finally {
      setIsCheckingReleases(false);
    }
  };

  const buildCompileConfig = useCallback((): WordPressPluginConfig => {
    const effectiveManifestUrl = resolveEffectiveManifestUrl(driveSettings);
    return {
      ...config,
      includeAutoUpdater: true,
      updateSource: driveSettings.updateSource === 'github' ? 'github' : 'google-drive',
      updateFallbackEnabled: Boolean(driveSettings.fallbackEnabled),
      updateManifestUrl: effectiveManifestUrl,
      githubRepo: validRepo?.repo || driveSettings.githubRepo,
      githubAssetName: cleanAssetName,
      allowGithubPrereleases: Boolean(driveSettings.allowGithubPrereleases),
      requireSha256: Boolean(driveSettings.requireSha256),
    };
  }, [config, driveSettings, validRepo, cleanAssetName]);

  const handleDownloadReleaseBundle = async () => {
    if (!versionValid) return;
    setIsBuildingBundle(true);
    setGithubError(null);
    try {
      const buildConfig = buildCompileConfig();
      const pluginZipBytes = await buildWordPressPluginZipBytes(projects, buildConfig);
      const buildId = computePluginBuildId(
        JSON.stringify(projects, null, 2),
        buildConfig.version
      );
      const { bundleBytes, sha256 } = await buildGitHubReleaseBundleZip({
        slug,
        assetName: cleanAssetName || undefined,
        pluginName: buildConfig.pluginName || 'ProSliders',
        version: buildConfig.version.trim(),
        buildId,
        bundledSlidersCount: projects.length,
        releaseNotes: driveSettings.releaseNotes,
        pluginZipBytes,
      });

      const copy = new Uint8Array(bundleBytes.byteLength);
      copy.set(bundleBytes);
      const blob = new Blob([copy.buffer], { type: 'application/zip' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${slug}-github-release-v${buildConfig.version.trim()}.zip`;
      a.click();
      URL.revokeObjectURL(url);

      onChangeDriveSettings((prev) => ({
        ...prev,
        lastGithubPublishedSha256: sha256,
      }));

      if (validRepo) {
        const prefillUrl = buildGitHubNewReleaseUrl({
          repoInput: validRepo.repo,
          pluginName: buildConfig.pluginName || 'ProSliders',
          version: buildConfig.version.trim(),
          buildId,
          sha256,
          slug,
          assetName: cleanAssetName || undefined,
          prerelease: Boolean(driveSettings.markGithubPrerelease),
          bundledSlidersCount: projects.length,
          releaseNotes: driveSettings.releaseNotes,
        });
        setLastBundleReleaseUrl(prefillUrl);
      }

      onNotify(
        `Downloaded GitHub release bundle (${primaryAssetName} + SHA256SUMS.txt + RELEASE-NOTES.md).`
      );
    } catch (err) {
      setGithubError(
        err instanceof Error ? err.message : 'Could not build GitHub release bundle.'
      );
    } finally {
      setIsBuildingBundle(false);
    }
  };

  const handleConfirmPublishToGitHub = async () => {
    if (!validRepo) return;
    setPublishConfirmOpen(false);
    setIsPublishing(true);
    setGithubError(null);
    setActiveStep('compile-and-hash');
    setPublishMessage('Compiling plugin archive...');

    try {
      const buildConfig = buildCompileConfig();
      const result = await publishPluginReleaseToGitHub({
        repoInput: validRepo.repo,
        token: studioGithubToken,
        slug,
        assetName: cleanAssetName || undefined,
        pluginName: buildConfig.pluginName || 'ProSliders',
        version: buildConfig.version.trim(),
        bundledSlidersCount: projects.length,
        releaseNotes: driveSettings.releaseNotes,
        keepVersionedArchives: driveSettings.keepVersionedArchives,
        prerelease: Boolean(driveSettings.markGithubPrerelease),
        compilePluginZip: async () => {
          const zipBytes = await buildWordPressPluginZipBytes(projects, buildConfig);
          const buildId = computePluginBuildId(
            JSON.stringify(projects, null, 2),
            buildConfig.version
          );
          return { zipBytes, buildId };
        },
        onStep: (step, msg) => {
          setActiveStep(step);
          setPublishMessage(msg);
        },
      });

      onChangeConfig((prev) => ({
        ...prev,
        includeAutoUpdater: true,
        githubRepo: validRepo.repo,
        githubAssetName: cleanAssetName,
      }));
      onChangeDriveSettings((prev) => ({
        ...prev,
        enabled: true,
        githubRepo: validRepo.repo,
        lastGithubPublishedVersion: buildConfig.version.trim(),
        lastGithubPublishedTag: result.tagName,
        lastGithubPublishedAt: result.publishedAt,
        lastGithubPublishedSha256: result.sha256,
        lastGithubPublishedZipSize: result.zipSizeBytes,
        lastGithubReleaseUrl: result.releaseUrl,
      }));

      try {
        const refreshed = await fetchGitHubReleasesList(validRepo.repo, {
          token: studioGithubToken,
          includePrereleases: Boolean(
            driveSettings.allowGithubPrereleases || driveSettings.markGithubPrerelease
          ),
          perPage: 8,
        });
        setReleasesList(refreshed);
        setHasCheckedReleases(true);
      } catch {
        // Keep publish success even if refresh check hits transient rate limit
      }

      onNotify(
        `${result.updatedExistingRelease ? 'Updated' : 'Published'} GitHub ${result.prerelease ? 'Pre-Release' : 'Release'} ${result.tagName} (${formatByteSize(result.zipSizeBytes)}) to ${validRepo.repo}.`
      );
    } catch (err) {
      setGithubError(
        err instanceof Error
          ? err.message
          : 'Could not publish release to GitHub. Check repository permissions and retry.'
      );
    } finally {
      setIsPublishing(false);
      setActiveStep(null);
      setPublishMessage('');
    }
  };

  const handleToggleUpdaterEnabled = useCallback(
    (enabled: boolean) => {
      onChangeConfig((prev) =>
        prev.includeAutoUpdater === enabled ? prev : { ...prev, includeAutoUpdater: enabled }
      );
      onChangeDriveSettings((prev) => (prev.enabled === enabled ? prev : { ...prev, enabled }));
    },
    [onChangeConfig, onChangeDriveSettings]
  );

  const copyValue = (key: string, text: string) => {
    if (!text) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
  };

  const cleanVersion = config.version.trim() || WP_PLUGIN_VERSION;
  const versionTag = `v${cleanVersion}`;
  const versionedZipFilename = `${slug}-${versionTag}.zip`;

  const githubApiEndpoint = validRepo
    ? driveSettings.allowGithubPrereleases
      ? `https://api.github.com/repos/${validRepo.repo}/releases?per_page=10`
      : validRepo.apiUrl
    : '';

  const wpConfigSnippet = useMemo(() => {
    const repoDisplay = validRepo ? validRepo.repo : `your-org/${slug}`;
    const lines = [
      `define( 'PROSLIDERS_UPDATE_SOURCE', '${primarySource}' );`,
      `define( 'PROSLIDERS_GITHUB_REPO', '${escapePhpSingleQuote(repoDisplay)}' );`,
    ];
    if (cleanAssetName) {
      lines.push(
        `define( 'PROSLIDERS_GITHUB_ASSET', '${escapePhpSingleQuote(cleanAssetName)}' );`
      );
    }
    if (driveSettings.allowGithubPrereleases) {
      lines.push(`define( 'PROSLIDERS_GITHUB_PRERELEASES', true );`);
    }
    if (driveSettings.requireSha256) {
      lines.push(`define( 'PROSLIDERS_REQUIRE_SHA256', true );`);
    }
    if (driveSettings.fallbackEnabled) {
      lines.push(`define( 'PROSLIDERS_UPDATE_FALLBACK', true );`);
    }
    lines.push('// Optional: only required for private GitHub repositories');
    lines.push(`define( 'PROSLIDERS_GITHUB_TOKEN', 'github_pat_your_read_only_token' );`);
    return lines.join('\n');
  }, [
    validRepo,
    slug,
    primarySource,
    cleanAssetName,
    driveSettings.allowGithubPrereleases,
    driveSettings.requireSha256,
    driveSettings.fallbackEnabled,
  ]);

  const activeSha256 =
    driveSettings.lastGithubPublishedSha256 || driveSettings.lastPublishedSha256 || '';

  return (
    <div className="space-y-5">
      {githubError && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <span>{githubError}</span>
          </div>
          <button
            type="button"
            onClick={() => setGithubError(null)}
            className="rounded p-1 text-red-600 hover:bg-red-100"
            aria-label="Dismiss GitHub error"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left Column (7 cols): Numbered Steps */}
        <div className="min-w-0 space-y-6 lg:col-span-7">
          {/* Step 1: GitHub Repository & Releases Feed */}
          <section
            aria-label="GitHub repository and releases feed"
            className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4"
          >
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-slate-900">
                1. GitHub Repository &amp; Releases Feed
              </h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                Works out of the box with public GitHub repositories. Add an optional session token
                below to inspect or publish to private repositories.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCheckReleases}
                disabled={!repoInput.trim() || isCheckingReleases}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${isCheckingReleases ? 'animate-spin' : ''}`}
                />
                <span>{isCheckingReleases ? 'Checking Releases...' : 'Check Releases'}</span>
              </button>
              {validRepo && (
                <a
                  href={validRepo.releasesUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
                >
                  <span>Open Releases</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="github-panel-repo"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  GitHub Repository (owner/repo or URL)
                </label>
                <input
                  id="github-panel-repo"
                  type="text"
                  value={repoInput}
                  onChange={(e) => {
                    setRepoInput(e.target.value);
                    if (repoError) setRepoError(null);
                    if (repoNotice) setRepoNotice(null);
                  }}
                  onPaste={(e) => {
                    const pasted = e.clipboardData?.getData('text') || '';
                    if (!pasted.trim()) return;
                    const check = normalizeGitHubRepo(pasted);
                    if (check.ok && check.wasConverted) {
                      e.preventDefault();
                      commitRepoInput(pasted);
                    }
                  }}
                  onBlur={() => commitRepoInput(repoInput)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      commitRepoInput(repoInput);
                    }
                  }}
                  placeholder={`your-org/${slug}`}
                  className={`w-full rounded-lg border px-3 py-2 font-mono text-xs text-slate-900 placeholder:text-slate-400 ${
                    repoError ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white'
                  }`}
                />
              </div>

              <div>
                <label
                  htmlFor="github-panel-asset"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  ZIP Asset Name <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <input
                  id="github-panel-asset"
                  type="text"
                  value={assetNameInput}
                  onChange={(e) => setAssetNameInput(e.target.value)}
                  onBlur={() => commitAssetNameInput(assetNameInput)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      commitAssetNameInput(assetNameInput);
                    }
                  }}
                  placeholder={`${slug}.zip (auto)`}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 placeholder:text-slate-400"
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  Leave blank to auto-match <code className="font-mono">{slug}.zip</code>.
                </p>
              </div>
            </div>

            {repoNotice && (
              <div
                role="status"
                className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800"
              >
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span>{repoNotice}</span>
              </div>
            )}

            {repoError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0 text-red-600" />
                <span>{repoError}</span>
              </div>
            )}

            <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer pt-0.5">
              <input
                type="checkbox"
                checked={Boolean(driveSettings.allowGithubPrereleases)}
                onChange={(e) =>
                  onChangeDriveSettings((prev) => ({
                    ...prev,
                    allowGithubPrereleases: e.target.checked,
                  }))
                }
                className="h-4 w-4 rounded border-slate-300 text-blue-600"
              />
              <span>
                Allow WordPress to track GitHub{' '}
                <strong className="font-semibold text-slate-900">pre-releases</strong> (beta / RC
                tags)
              </span>
            </label>

            {/* Session GitHub Token */}
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="studio-github-token"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800"
                >
                  <KeyRound className="h-3.5 w-3.5 text-slate-500" />
                  <span>Session GitHub Token (Optional — Private Repos &amp; Direct Publish)</span>
                </label>
                {studioGithubToken && (
                  <button
                    type="button"
                    onClick={() => setStudioGithubToken('')}
                    className="text-[11px] font-medium text-red-600 hover:underline"
                  >
                    Clear Token
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2">
                <input
                  id="studio-github-token"
                  type={showToken ? 'text' : 'password'}
                  autoComplete="off"
                  spellCheck={false}
                  value={studioGithubToken}
                  onChange={(e) => setStudioGithubToken(e.target.value)}
                  placeholder="github_pat_... (Fine-grained PAT with Contents: Read & Write)"
                  className="flex-1 min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={() => setShowToken((prev) => !prev)}
                  aria-label={showToken ? 'Hide GitHub token' : 'Show GitHub token'}
                  className="inline-flex min-h-[38px] min-w-[38px] shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                >
                  {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Held strictly in browser memory for this session — never saved to browser storage or
                bundled into exported plugin ZIPs. Configure private-repo read tokens separately
                inside WordPress Admin or <code className="font-mono">wp-config.php</code>.
              </p>
            </div>

            {/* Live GitHub Release History */}
            {validRepo && hasCheckedReleases && (
              <div className="space-y-2.5 border-t border-slate-100 pt-3.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-900">Recent GitHub Releases</span>
                  <span className="font-mono text-[11px] tabular-nums text-slate-500">
                    {releasesList.length} {releasesList.length === 1 ? 'release' : 'releases'}
                  </span>
                </div>

                {releasesList.length > 0 ? (
                  <ul
                    aria-label="Recent GitHub releases"
                    className="max-h-60 divide-y divide-slate-200/80 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50/50"
                  >
                    {releasesList.map((rel) => {
                      const zipAssets = rel.assets.filter((a) =>
                        a.name.toLowerCase().endsWith('.zip')
                      );
                      return (
                        <li key={rel.id} className="space-y-1.5 px-3.5 py-2.5 text-xs">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
                              <span className="font-mono font-semibold text-slate-900">
                                {rel.tagName}
                              </span>
                              {rel.prerelease && (
                                <span className="text-[11px] font-medium text-amber-700">
                                  · Pre-release
                                </span>
                              )}
                              {rel.publishedAt && (
                                <span className="font-mono text-[11px] tabular-nums text-slate-500">
                                  · {new Date(rel.publishedAt).toLocaleDateString()}
                                </span>
                              )}
                            </div>
                            <a
                              href={rel.htmlUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-medium text-blue-600 hover:underline shrink-0"
                            >
                              <span>View</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>
                          {zipAssets.length > 0 ? (
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-600">
                              {zipAssets.map((asset) => (
                                <span
                                  key={asset.id}
                                  className="inline-flex items-center gap-1.5 font-mono"
                                >
                                  <span className="text-slate-800">{asset.name}</span>
                                  <span className="tabular-nums text-slate-400">
                                    ({formatByteSize(asset.size)})
                                  </span>
                                </span>
                              ))}
                            </div>
                          ) : (
                            <div className="text-[11px] text-slate-500">No ZIP assets attached</div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs text-slate-600 leading-relaxed">
                    No published{driveSettings.allowGithubPrereleases ? '' : ' stable'} GitHub
                    Releases found on <code className="font-mono text-slate-800">{validRepo.repo}</code>{' '}
                    yet. Publish your first release below or upload the release bundle manually.
                  </p>
                )}
              </div>
            )}
          </section>

          {/* Step 2: Compose & Publish GitHub Release */}
          <section
            aria-label="Compose and publish GitHub release"
            className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4"
          >
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-slate-900">
                2. Compose &amp; Publish GitHub Release
              </h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                Compile a WordPress-ready ZIP ({projects.length} studio slider
                {projects.length === 1 ? '' : 's'}) with embedded SHA-256 verification and either
                publish directly to GitHub Releases or download the release bundle for manual
                upload.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="github-release-ver"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  Release Version (SemVer)
                </label>
                <input
                  id="github-release-ver"
                  type="text"
                  value={config.version}
                  onChange={(e) =>
                    onChangeConfig((prev) => ({ ...prev, version: e.target.value }))
                  }
                  className={`w-full rounded-lg border px-3 py-2 font-mono text-xs tabular-nums text-slate-900 ${
                    versionValid ? 'border-slate-200 bg-white' : 'border-red-300 bg-red-50'
                  }`}
                />
                {!versionValid && (
                  <p className="mt-1 text-[11px] text-red-600">
                    Use semantic format (e.g. {WP_PLUGIN_VERSION})
                  </p>
                )}
              </div>

              <div>
                <div className="mb-1.5 text-xs font-medium text-slate-700">
                  Release Tag &amp; Primary Asset
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs tabular-nums text-slate-700 truncate">
                  {versionTag} · {primaryAssetName}
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="github-release-notes"
                className="mb-1.5 block text-xs font-medium text-slate-700"
              >
                Release Notes (displayed in GitHub Releases &amp; WordPress “View details”)
              </label>
              <textarea
                id="github-release-notes"
                rows={3}
                value={driveSettings.releaseNotes}
                onChange={(e) =>
                  onChangeDriveSettings((prev) => ({
                    ...prev,
                    releaseNotes: e.target.value,
                  }))
                }
                placeholder="Summarize slider updates, WordPress compatibility improvements, or bug fixes..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400"
              />
            </div>

            <div className="space-y-2.5 pt-0.5">
              <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={driveSettings.keepVersionedArchives}
                  onChange={(e) =>
                    onChangeDriveSettings((prev) => ({
                      ...prev,
                      keepVersionedArchives: e.target.checked,
                    }))
                  }
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-blue-600"
                />
                <span className="leading-snug">
                  Also upload versioned archive asset{' '}
                  <code className="font-mono text-[11px] text-slate-900">
                    {versionedZipFilename}
                  </code>{' '}
                  alongside{' '}
                  <code className="font-mono text-[11px] text-slate-900">{primaryAssetName}</code>
                </span>
              </label>

              <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(driveSettings.markGithubPrerelease)}
                  onChange={(e) =>
                    onChangeDriveSettings((prev) => ({
                      ...prev,
                      markGithubPrerelease: e.target.checked,
                    }))
                  }
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-blue-600"
                />
                <span className="leading-snug">Mark this GitHub Release as a pre-release</span>
              </label>

              <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(driveSettings.requireSha256)}
                  onChange={(e) =>
                    onChangeDriveSettings((prev) => ({
                      ...prev,
                      requireSha256: e.target.checked,
                    }))
                  }
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-blue-600"
                />
                <span className="leading-snug">
                  Require SHA-256 checksum verification before WordPress installs updates
                </span>
              </label>
            </div>

            {isPublishing && (
              <div className="rounded-lg border border-blue-200 bg-blue-50 p-3.5 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-blue-900">
                  <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                  <span>{publishMessage || 'Publishing GitHub release...'}</span>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {GITHUB_PUBLISH_STEPS.map((step, idx) => {
                    const activeIdx = GITHUB_PUBLISH_STEPS.findIndex((s) => s.id === activeStep);
                    const isDone = activeIdx > idx;
                    const isCurrent = activeIdx === idx;
                    return (
                      <div
                        key={step.id}
                        className={`rounded-md border px-2.5 py-1.5 text-[11px] font-medium ${
                          isDone
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                            : isCurrent
                            ? 'border-blue-300 bg-white text-blue-800'
                            : 'border-slate-200 bg-white/60 text-slate-500'
                        }`}
                      >
                        {idx + 1}. {step.label}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={handleDownloadReleaseBundle}
                disabled={!versionValid || isBuildingBundle || isPublishing}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
              >
                <Download className="h-4 w-4 text-slate-500" />
                <span>
                  {isBuildingBundle ? 'Packaging Bundle...' : 'Download Release Bundle (.zip)'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setPublishConfirmOpen(true)}
                disabled={
                  !validRepo || !studioGithubToken.trim() || !versionValid || isPublishing
                }
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-slate-900 px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:bg-slate-400 disabled:cursor-not-allowed"
              >
                <UploadCloud className="h-4 w-4" />
                <span>{isPublishing ? 'Publishing...' : 'Publish to GitHub Releases'}</span>
              </button>
            </div>

            {lastBundleReleaseUrl && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900">
                <span>
                  Bundle downloaded! Upload <code className="font-mono">{primaryAssetName}</code> to
                  a pre-filled GitHub Release:
                </span>
                <a
                  href={lastBundleReleaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-emerald-800 underline hover:text-emerald-950"
                >
                  <span>Open New GitHub Release</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )}
          </section>
        </div>

        {/* Right Column (5 cols): Embedded GitHub Releases Updater */}
        <aside
          aria-label="Embedded GitHub Releases updater"
          className="min-w-0 lg:col-span-5"
        >
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            {/* Header */}
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
              <h2 className="text-sm font-bold text-slate-900">
                Embedded GitHub Releases Updater
              </h2>
            </div>

            {/* Feed Status & Endpoint Box */}
            <div className="rounded-lg border border-slate-200 p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-900">
                  {primarySource === 'github'
                    ? 'Primary WordPress Update Feed'
                    : 'Fallback WordPress Update Feed'}
                </span>
                {validRepo ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 whitespace-nowrap">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    <span>Ready</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 whitespace-nowrap">
                    <Clock className="h-3.5 w-3.5 shrink-0" />
                    <span>Repository Needed</span>
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[11.5px] font-medium text-slate-600">
                  GitHub Releases API Endpoint (HTTPS)
                </span>
                {githubApiEndpoint && (
                  <button
                    type="button"
                    onClick={() => copyValue('gh-api-url', githubApiEndpoint)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 hover:underline whitespace-nowrap"
                  >
                    {copiedKey === 'gh-api-url' ? (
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
                )}
              </div>

              {githubApiEndpoint ? (
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-[11px] text-slate-800 break-all">
                  {githubApiEndpoint}
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50/70 px-3.5 py-3 text-xs text-slate-500 leading-relaxed">
                  Enter your GitHub repository (owner/repo) on the left to embed the GitHub Releases
                  feed inside your exported WordPress plugin.
                </div>
              )}
            </div>

            {/* Enable Self-Hosted Plugin Updater Switch Box */}
            <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-4">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-900">
                  Enable Self-Hosted Plugin Updater
                </div>
                <p className="mt-0.5 text-[11.5px] text-slate-500 leading-relaxed">
                  Embeds <code className="font-mono text-slate-700">ProSliders_Plugin_Updater</code>{' '}
                  with Google Drive &amp; GitHub Releases support.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={config.includeAutoUpdater}
                aria-label="Enable Self-Hosted Plugin Updater"
                onClick={() => handleToggleUpdaterEnabled(!config.includeAutoUpdater)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                  config.includeAutoUpdater ? 'bg-blue-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform ${
                    config.includeAutoUpdater ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* WordPress wp-config.php Constants */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-800">
                  WordPress <code className="font-mono">wp-config.php</code> Constants (Optional)
                </span>
                <button
                  type="button"
                  onClick={() => copyValue('gh-wp-config', wpConfigSnippet)}
                  className="inline-flex min-h-[28px] items-center gap-1 rounded px-2 py-0.5 text-xs font-medium text-blue-600 hover:bg-blue-50 whitespace-nowrap"
                >
                  {copiedKey === 'gh-wp-config' ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Snippet</span>
                    </>
                  )}
                </button>
              </div>

              <pre className="overflow-x-auto rounded-lg bg-slate-950 p-3.5 font-mono text-[11px] leading-relaxed text-slate-100">
                <code>{wpConfigSnippet}</code>
              </pre>

              <p className="text-[11px] text-slate-500 leading-relaxed">
                Private repositories also support entering a read-only token inside{' '}
                <strong className="font-semibold text-slate-700">
                  WP Admin → {config.pluginName || 'ProSliders'} → Updates
                </strong>
                . WordPress sends the token only to{' '}
                <code className="font-mono text-slate-700">api.github.com</code> and never forwards
                it to CDN download hosts.
              </p>
            </div>

            {/* Last SHA-256 Digest */}
            <div className="space-y-1.5 border-t border-slate-100 pt-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-600">Last SHA-256 Digest</span>
                {activeSha256 && (
                  <button
                    type="button"
                    onClick={() => copyValue('gh-sha256', activeSha256)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline whitespace-nowrap"
                  >
                    {copiedKey === 'gh-sha256' ? (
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
                )}
              </div>

              <div className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-[11px] text-slate-700">
                {activeSha256 || 'Computed automatically on bundle export or publish.'}
              </div>

              {driveSettings.lastGithubPublishedVersion && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-500">
                  <span className="font-mono tabular-nums">
                    Last GitHub publish:{' '}
                    <strong className="text-slate-700">
                      {driveSettings.lastGithubPublishedTag ||
                        `v${driveSettings.lastGithubPublishedVersion}`}
                    </strong>
                    {driveSettings.lastGithubPublishedZipSize > 0
                      ? ` · ${formatByteSize(driveSettings.lastGithubPublishedZipSize)}`
                      : ''}
                  </span>
                  {driveSettings.lastGithubReleaseUrl && (
                    <a
                      href={driveSettings.lastGithubReleaseUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-blue-600 hover:underline"
                    >
                      <span>View on GitHub</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* Explicit Confirmation Modal: Publish Release to GitHub */}
      {publishConfirmOpen && validRepo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm publishing plugin to GitHub Releases"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h3 className="text-sm font-bold text-slate-900">
                Publish {config.pluginName || 'ProSliders'} {versionTag} to GitHub?
              </h3>
              <button
                type="button"
                onClick={() => setPublishConfirmOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                aria-label="Close confirmation dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-5 text-xs text-slate-600">
              <p className="leading-relaxed">
                This will create or update GitHub{' '}
                {driveSettings.markGithubPrerelease ? 'Pre-Release' : 'Release'}{' '}
                <code className="font-mono font-semibold text-slate-900">{versionTag}</code> on{' '}
                <strong className="text-slate-900">{validRepo.repo}</strong> and upload:
              </p>

              <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-slate-50">
                <li className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                  <span className="font-mono text-slate-900">{primaryAssetName}</span>
                  <span className="font-semibold text-blue-700">Primary plugin ZIP</span>
                </li>
                {driveSettings.keepVersionedArchives &&
                  versionedZipFilename !== primaryAssetName && (
                    <li className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                      <span className="font-mono text-slate-900">{versionedZipFilename}</span>
                      <span className="font-semibold text-blue-700">Versioned archive</span>
                    </li>
                  )}
              </ul>

              <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[11.5px] text-amber-900 leading-relaxed">
                <strong>Integrity &amp; Privacy:</strong> Your GitHub token is used only for this
                API request and is never included in the compiled ZIP. The release body embeds the
                computed <code className="font-mono">SHA-256</code> checksum so WordPress verifies
                the package before installing.
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setPublishConfirmOpen(false)}
                  className="min-h-[42px] rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmPublishToGitHub}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <UploadCloud className="h-4 w-4" />
                  <span>Confirm &amp; Publish</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
