import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  GitBranch,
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
  sanitizePluginSlug,
  validateSemanticVersion,
  type DriveUpdaterSettings,
} from '../utils/googleDrivePublisher';
import {
  buildGitHubNewReleaseUrl,
  buildGitHubReleaseBundleZip,
  fetchLatestGitHubRelease,
  publishPluginReleaseToGitHub,
  type GitHubPublishStepId,
  type GitHubReleaseSummary,
} from '../utils/githubReleasePublisher';
import {
  buildWordPressPluginZipBytes,
  computePluginBuildId,
  type WordPressPluginConfig,
} from '../utils/wpPluginGenerator';
import { formatByteSize } from '../utils/assetMinifier';
import { EmbeddedUpdaterCard } from './EmbeddedUpdaterCard';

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
  const [repoNotice, setRepoNotice] = useState<string | null>(null);
  const [repoError, setRepoError] = useState<string | null>(null);

  const [isCheckingRelease, setIsCheckingRelease] = useState(false);
  const [latestRelease, setLatestRelease] = useState<GitHubReleaseSummary | null>(null);
  const [hasCheckedRelease, setHasCheckedRelease] = useState(false);
  const [githubError, setGithubError] = useState<string | null>(null);

  const [isBuildingBundle, setIsBuildingBundle] = useState(false);
  const [lastBundleReleaseUrl, setLastBundleReleaseUrl] = useState<string | null>(null);

  const [publishConfirmOpen, setPublishConfirmOpen] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [activeStep, setActiveStep] = useState<GitHubPublishStepId | null>(null);
  const [publishMessage, setPublishMessage] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const slug = sanitizePluginSlug(config.pluginSlug);
  const versionValid = validateSemanticVersion(config.version);
  const normalizedRepo = useMemo(
    () => (driveSettings.githubRepo ? normalizeGitHubRepo(driveSettings.githubRepo) : null),
    [driveSettings.githubRepo]
  );
  const validRepo = normalizedRepo && normalizedRepo.ok ? normalizedRepo : null;

  const previewBuildId = useMemo(
    () => computePluginBuildId(JSON.stringify(projects, null, 2), config.version),
    [projects, config.version]
  );

  useEffect(() => {
    setRepoInput(driveSettings.githubRepo || '');
  }, [driveSettings.githubRepo]);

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
        setLatestRelease(null);
        setHasCheckedRelease(false);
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

  const handleCheckLatestRelease = async () => {
    const targetRepo = validRepo?.repo || commitRepoInput(repoInput);
    if (!targetRepo) return;

    setIsCheckingRelease(true);
    setGithubError(null);
    try {
      const release = await fetchLatestGitHubRelease(targetRepo, studioGithubToken);
      setLatestRelease(release);
      setHasCheckedRelease(true);
      if (release) {
        onNotify(`Found GitHub Release ${release.tagName} on ${targetRepo}.`);
      } else {
        onNotify(`Connected to ${targetRepo}. No published GitHub releases yet.`);
      }
    } catch (err) {
      setGithubError(
        err instanceof Error ? err.message : 'Could not fetch latest release from GitHub.'
      );
    } finally {
      setIsCheckingRelease(false);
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
    };
  }, [config, driveSettings, validRepo]);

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

      if (validRepo) {
        const prefillUrl = buildGitHubNewReleaseUrl({
          repoInput: validRepo.repo,
          pluginName: buildConfig.pluginName || 'ProSliders',
          version: buildConfig.version.trim(),
          buildId,
          sha256,
          slug,
          bundledSlidersCount: projects.length,
          releaseNotes: driveSettings.releaseNotes,
        });
        setLastBundleReleaseUrl(prefillUrl);
      }

      onNotify(
        `Downloaded GitHub release bundle (${slug}.zip + SHA256SUMS.txt + RELEASE-NOTES.md).`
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
        pluginName: buildConfig.pluginName || 'ProSliders',
        version: buildConfig.version.trim(),
        bundledSlidersCount: projects.length,
        releaseNotes: driveSettings.releaseNotes,
        keepVersionedArchives: driveSettings.keepVersionedArchives,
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
        const refreshed = await fetchLatestGitHubRelease(validRepo.repo, studioGithubToken);
        setLatestRelease(refreshed);
        setHasCheckedRelease(true);
      } catch {
        // Keep publish success even if refresh check hits transient rate limit
      }

      onNotify(
        `${result.updatedExistingRelease ? 'Updated' : 'Published'} GitHub Release ${result.tagName} (${formatByteSize(result.zipSizeBytes)}) to ${validRepo.repo}.`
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
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
  };

  const versionTag = `v${config.version.trim() || WP_PLUGIN_VERSION}`;
  const versionedZipFilename = `${slug}-${versionTag}.zip`;

  return (
    <div className="space-y-6">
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Repository & Release Publisher */}
        <div className="space-y-6 lg:col-span-7">
          {/* 1. Target GitHub Repository */}
          <section
            aria-label="Target GitHub repository"
            className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-slate-900">1. Target GitHub Repository</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Public repositories work with zero authentication. Private repositories accept a
                  read-only token in WordPress Admin or an in-memory token below.
                </p>
              </div>
              {validRepo && (
                <div className="flex items-center gap-2">
                  <a
                    href={validRepo.releasesUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <span>Open Releases</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={handleCheckLatestRelease}
                    disabled={isCheckingRelease}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${isCheckingRelease ? 'animate-spin' : ''}`}
                    />
                    <span>{isCheckingRelease ? 'Checking...' : 'Check Latest'}</span>
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label
                htmlFor="github-panel-repo"
                className="block text-xs font-medium text-slate-600"
              >
                GitHub Repository (<code className="font-mono">owner/repo</code> or HTTPS URL)
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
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
                  placeholder="acme/prosliders or https://github.com/acme/prosliders"
                  className={`flex-1 rounded-lg border px-3 py-2 font-mono text-xs text-slate-900 placeholder:text-slate-400 ${
                    repoError ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white'
                  }`}
                />
                {!validRepo && (
                  <button
                    type="button"
                    onClick={handleCheckLatestRelease}
                    disabled={!repoInput.trim() || isCheckingRelease}
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap"
                  >
                    <GitBranch className="h-3.5 w-3.5" />
                    <span>Connect &amp; Check</span>
                  </button>
                )}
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
            </div>

            {validRepo && hasCheckedRelease && (
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 text-xs space-y-2">
                {latestRelease ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="h-4 w-4 text-emerald-600" />
                        <span className="font-semibold text-slate-900">
                          Latest GitHub Release: {latestRelease.tagName}
                        </span>
                      </div>
                      <a
                        href={latestRelease.htmlUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-blue-600 hover:underline"
                      >
                        <span>View on GitHub</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                    {latestRelease.publishedAt && (
                      <div className="text-[11px] text-slate-500">
                        Published {new Date(latestRelease.publishedAt).toLocaleString()} ·{' '}
                        {latestRelease.assets.filter((a) => a.name.toLowerCase().endsWith('.zip'))
                          .length}{' '}
                        ZIP asset(s)
                      </div>
                    )}
                    {latestRelease.assets.length > 0 && (
                      <ul className="divide-y divide-slate-200/80 rounded-md border border-slate-200 bg-white">
                        {latestRelease.assets
                          .filter((a) => a.name.toLowerCase().endsWith('.zip'))
                          .map((asset) => (
                            <li
                              key={asset.id}
                              className="flex items-center justify-between gap-2 px-3 py-1.5 text-[11.5px]"
                            >
                              <span className="truncate font-mono text-slate-800">
                                {asset.name}
                              </span>
                              <span className="shrink-0 font-mono tabular-nums text-slate-500">
                                {formatByteSize(asset.size)}
                              </span>
                            </li>
                          ))}
                      </ul>
                    )}
                  </>
                ) : (
                  <p className="text-slate-600">
                    No published GitHub Releases found on{' '}
                    <code className="font-mono text-slate-800">{validRepo.repo}</code> yet. Publish
                    your first release below or upload the release bundle manually.
                  </p>
                )}
              </div>
            )}
          </section>

          {/* 2. Release Composer: Bundle & Direct Publish */}
          <section
            aria-label="GitHub release composer"
            className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
          >
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                2. Export Bundle or Publish to GitHub Releases
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Compiles all {projects.length} studio slider{projects.length === 1 ? '' : 's'} with
                a cryptographic SHA-256 digest embedded in release notes so WordPress verifies every
                download before installing.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="github-release-ver"
                  className="mb-1 block text-xs font-medium text-slate-600"
                >
                  Release Version
                </label>
                <input
                  id="github-release-ver"
                  type="text"
                  value={config.version}
                  onChange={(e) =>
                    onChangeConfig((prev) => ({ ...prev, version: e.target.value }))
                  }
                  className={`w-full rounded-lg border px-3 py-2 font-mono text-xs tabular-nums text-slate-900 ${
                    versionValid ? 'border-slate-200' : 'border-red-300 bg-red-50'
                  }`}
                />
                {!versionValid && (
                  <p className="mt-1 text-[11px] text-red-600">
                    Use semantic format (e.g. {WP_PLUGIN_VERSION})
                  </p>
                )}
              </div>
              <div>
                <div className="mb-1 text-xs font-medium text-slate-600">Git Tag &amp; Build</div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs tabular-nums text-slate-700 truncate">
                  {versionTag} · {previewBuildId}
                </div>
              </div>
              <div>
                <div className="mb-1 text-xs font-medium text-slate-600">Bundled Sliders</div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs tabular-nums text-slate-700">
                  {projects.length} slider{projects.length === 1 ? '' : 's'}
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="github-release-notes"
                className="mb-1 block text-xs font-medium text-slate-600"
              >
                Release Notes (shown on GitHub &amp; WordPress “View version details”)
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
                placeholder="Summarize slider changes, theme compatibility fixes, or improvements..."
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400"
              />
            </div>

            <label className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700 cursor-pointer">
              <span>
                Also attach versioned archive (
                <code className="font-mono text-[11px] text-slate-900">
                  {versionedZipFilename}
                </code>
                ) alongside{' '}
                <code className="font-mono text-[11px] text-slate-900">{slug}.zip</code>
              </span>
              <input
                type="checkbox"
                checked={driveSettings.keepVersionedArchives}
                onChange={(e) =>
                  onChangeDriveSettings((prev) => ({
                    ...prev,
                    keepVersionedArchives: e.target.checked,
                  }))
                }
                className="h-4 w-4 rounded border-slate-300 text-blue-600"
              />
            </label>

            {/* In-Memory Publishing Token */}
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="studio-github-token"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800"
                >
                  <KeyRound className="h-3.5 w-3.5 text-slate-500" />
                  <span>GitHub Token for Direct Studio Publish (In-Memory Only)</span>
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
                  placeholder="github_pat_... (fine-grained token with Contents: Read & Write)"
                  className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={() => setShowToken((prev) => !prev)}
                  aria-label={showToken ? 'Hide GitHub token' : 'Show GitHub token'}
                  className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                >
                  {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Held strictly in browser memory for direct GitHub publishing and private release
                checks. Never saved to browser storage and never included in exported plugin ZIPs.
                Skip this field to download the manual release bundle instead.
              </p>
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

            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleDownloadReleaseBundle}
                disabled={!versionValid || isBuildingBundle || isPublishing}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
              >
                <Download className="h-4 w-4 text-slate-600" />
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
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
              >
                <UploadCloud className="h-4 w-4" />
                <span>{isPublishing ? 'Publishing...' : 'Publish to GitHub'}</span>
              </button>
            </div>

            {lastBundleReleaseUrl && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900">
                <span>
                  Bundle downloaded! Upload <code className="font-mono">{slug}.zip</code> to a
                  pre-filled GitHub Release:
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

        {/* Right Column: Embedded Updater Settings & WordPress Guide */}
        <div className="space-y-6 lg:col-span-5">
          <EmbeddedUpdaterCard
            updaterEnabled={config.includeAutoUpdater}
            driveSettings={driveSettings}
            slug={slug}
            isBusy={isPublishing}
            onToggleUpdaterEnabled={handleToggleUpdaterEnabled}
            onChangeDriveSettings={onChangeDriveSettings}
          />

          <section
            aria-label="GitHub release details and WordPress setup"
            className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
          >
            {driveSettings.lastGithubPublishedVersion && (
              <div className="space-y-2 border-b border-slate-100 pb-4 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold text-slate-900">Last GitHub Release</h3>
                  <span className="inline-flex items-center gap-1 font-mono font-semibold tabular-nums text-emerald-700">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>{driveSettings.lastGithubPublishedTag || `v${driveSettings.lastGithubPublishedVersion}`}</span>
                  </span>
                </div>
                {driveSettings.lastGithubPublishedZipSize > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Package Size</span>
                    <span className="font-mono tabular-nums text-slate-800">
                      {formatByteSize(driveSettings.lastGithubPublishedZipSize)}
                    </span>
                  </div>
                )}
                {driveSettings.lastGithubPublishedAt && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Published At</span>
                    <span className="font-mono text-[11px] tabular-nums text-slate-700">
                      {new Date(driveSettings.lastGithubPublishedAt).toLocaleString()}
                    </span>
                  </div>
                )}
                {driveSettings.lastGithubReleaseUrl && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Release Page</span>
                    <a
                      href={driveSettings.lastGithubReleaseUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-blue-600 hover:underline"
                    >
                      <span>View on GitHub</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}
                {driveSettings.lastGithubPublishedSha256 && (
                  <div className="pt-1.5">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>SHA-256 Digest</span>
                      <button
                        type="button"
                        onClick={() =>
                          copyValue('gh-sha256', driveSettings.lastGithubPublishedSha256)
                        }
                        className="inline-flex items-center gap-1 font-medium text-blue-600 hover:underline"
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
                    </div>
                    <div className="mt-1 font-mono text-[10.5px] text-slate-700 break-all">
                      {driveSettings.lastGithubPublishedSha256}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-900">
                How WordPress Updates from GitHub Releases
              </h3>
              <ol className="list-decimal space-y-1.5 pl-4 text-xs text-slate-600 leading-relaxed">
                <li>
                  Select <strong>GitHub Releases</strong> as your primary source (or enable{' '}
                  <strong>Automatic fallback</strong> alongside Google Drive) before compiling your
                  plugin ZIP.
                </li>
                <li>
                  Publish a tagged release (e.g. <code className="font-mono text-[11px]">{versionTag}</code>
                  ) with <code className="font-mono text-[11px]">{slug}.zip</code> attached—either
                  directly above or by uploading the downloaded release bundle.
                </li>
                <li>
                  For private repos, add a read-only token inside{' '}
                  <strong>WP Admin → {config.pluginName || 'ProSliders'} → Updates</strong> (or
                  define <code className="font-mono text-[11px]">PROSLIDERS_GITHUB_TOKEN</code> in{' '}
                  <code className="font-mono text-[11px]">wp-config.php</code>). WordPress verifies
                  the HTTPS GitHub host, ZIP signature, and{' '}
                  <code className="font-mono text-[11px]">SHA-256</code> digest before updating.
                </li>
              </ol>
            </div>
          </section>
        </div>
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
                This will create or update GitHub Release{' '}
                <code className="font-mono font-semibold text-slate-900">{versionTag}</code> on{' '}
                <strong className="text-slate-900">{validRepo.repo}</strong> and upload:
              </p>

              <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-slate-50">
                <li className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                  <span className="font-mono text-slate-900">{slug}.zip</span>
                  <span className="font-semibold text-blue-700">Primary plugin ZIP</span>
                </li>
                {driveSettings.keepVersionedArchives && (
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
