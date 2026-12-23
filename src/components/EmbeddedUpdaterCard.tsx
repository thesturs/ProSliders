import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CloudUpload,
  Copy,
  ExternalLink,
  GitBranch,
  Link2,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import {
  normalizeDriveManifestUrl,
  normalizeGitHubRepo,
  resolveEffectiveManifestUrl,
  type DriveUpdaterSettings,
  type UpdateSource,
} from '../utils/googleDrivePublisher';

interface EmbeddedUpdaterCardProps {
  compact?: boolean;
  updaterEnabled: boolean;
  driveSettings: DriveUpdaterSettings;
  slug: string;
  canInitializeManifest?: boolean;
  isInitializingManifest?: boolean;
  isBusy?: boolean;
  onToggleUpdaterEnabled?: (enabled: boolean) => void;
  onChangeDriveSettings: (updater: (prev: DriveUpdaterSettings) => DriveUpdaterSettings) => void;
  onRequestInitializeManifest?: () => void;
  onOpenDriveTab?: () => void;
}

export const EmbeddedUpdaterCard = React.memo(function EmbeddedUpdaterCard({
  compact = false,
  updaterEnabled,
  driveSettings,
  slug,
  canInitializeManifest = false,
  isInitializingManifest = false,
  isBusy = false,
  onToggleUpdaterEnabled,
  onChangeDriveSettings,
  onRequestInitializeManifest,
  onOpenDriveTab,
}: EmbeddedUpdaterCardProps) {
  const [manualOverrideOpen, setManualOverrideOpen] = useState(false);
  const [draftUrl, setDraftUrl] = useState(
    () => driveSettings.manualManifestUrl || driveSettings.manifestUrl || ''
  );
  const [convertedNotice, setConvertedNotice] = useState<string | null>(null);
  const [validationIssue, setValidationIssue] = useState<{
    severity: 'warning' | 'error';
    message: string;
  } | null>(null);
  const [copiedKey, setCopiedKey] = useState<'drive' | 'github' | null>(null);

  const [draftGithubRepo, setDraftGithubRepo] = useState(() => driveSettings.githubRepo || '');
  const [githubNotice, setGithubNotice] = useState<string | null>(null);
  const [githubIssue, setGithubIssue] = useState<string | null>(null);

  const primarySource: UpdateSource =
    driveSettings.updateSource === 'github' ? 'github' : 'google-drive';
  const fallbackEnabled = Boolean(driveSettings.fallbackEnabled);
  const effectiveUrl = resolveEffectiveManifestUrl(driveSettings);
  const isManualActive =
    driveSettings.manualOverrideEnabled && Boolean(driveSettings.manualManifestUrl.trim());
  const isAutoFilled = !isManualActive && Boolean(driveSettings.manifestUrl.trim());
  const normalizedGithub = driveSettings.githubRepo
    ? normalizeGitHubRepo(driveSettings.githubRepo)
    : null;
  const hasValidGithubRepo = Boolean(normalizedGithub && normalizedGithub.ok);
  const hasValidDrive = Boolean(effectiveUrl);

  const showDriveSection = primarySource === 'google-drive' || fallbackEnabled;
  const showGithubSection = primarySource === 'github' || fallbackEnabled;

  useEffect(() => {
    const synced = driveSettings.manualOverrideEnabled
      ? driveSettings.manualManifestUrl || driveSettings.manifestUrl || ''
      : driveSettings.manifestUrl || '';
    setDraftUrl(synced);
  }, [
    driveSettings.manifestUrl,
    driveSettings.manualManifestUrl,
    driveSettings.manualOverrideEnabled,
  ]);

  useEffect(() => {
    setDraftGithubRepo(driveSettings.githubRepo || '');
  }, [driveSettings.githubRepo]);

  const handleCopy = (key: 'drive' | 'github', value: string) => {
    if (!value) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
  };

  const handleSelectSource = (source: UpdateSource) => {
    if (source === primarySource) return;
    onChangeDriveSettings((prev) => ({
      ...prev,
      updateSource: source,
    }));
  };

  const handleToggleFallback = (checked: boolean) => {
    onChangeDriveSettings((prev) => ({
      ...prev,
      fallbackEnabled: checked,
    }));
  };

  const commitManualUrl = (rawValue: string) => {
    const trimmed = rawValue.trim();
    if (!trimmed) {
      setDraftUrl(driveSettings.manifestUrl || '');
      setConvertedNotice(null);
      setValidationIssue(null);
      onChangeDriveSettings((prev) => ({
        ...prev,
        manualOverrideEnabled: false,
        manualManifestUrl: '',
      }));
      return;
    }

    const result = normalizeDriveManifestUrl(trimmed);
    if (!result.ok) {
      setConvertedNotice(null);
      setValidationIssue({
        severity: result.reason === 'folder-url' ? 'error' : 'warning',
        message: result.message,
      });
      return;
    }

    setDraftUrl(result.normalizedUrl);
    setValidationIssue(null);
    setConvertedNotice(
      result.wasConverted ? 'Converted Google Drive share link to direct download URL.' : null
    );
    onChangeDriveSettings((prev) => {
      const matchesAuto = Boolean(prev.manifestUrl) && prev.manifestUrl === result.normalizedUrl;
      return {
        ...prev,
        enabled: true,
        manualOverrideEnabled: !matchesAuto,
        manualManifestUrl: matchesAuto ? '' : result.normalizedUrl,
      };
    });
  };

  const commitGithubRepo = (rawValue: string) => {
    const trimmed = rawValue.trim();
    if (!trimmed) {
      setDraftGithubRepo('');
      setGithubNotice(null);
      setGithubIssue(null);
      onChangeDriveSettings((prev) => ({
        ...prev,
        githubRepo: '',
      }));
      return;
    }

    const result = normalizeGitHubRepo(trimmed);
    if (!result.ok) {
      setGithubNotice(null);
      setGithubIssue(result.message);
      return;
    }

    setDraftGithubRepo(result.repo);
    setGithubIssue(null);
    setGithubNotice(
      result.wasConverted ? `Normalized repository to ${result.repo}.` : null
    );
    onChangeDriveSettings((prev) => ({
      ...prev,
      enabled: true,
      githubRepo: result.repo,
    }));
  };

  const handleRestoreAutoManaged = () => {
    setValidationIssue(null);
    setConvertedNotice(null);
    setDraftUrl(driveSettings.manifestUrl || '');
    onChangeDriveSettings((prev) => ({
      ...prev,
      manualOverrideEnabled: false,
      manualManifestUrl: '',
    }));
  };

  const driveInputId = compact ? 'wp-manifest-url-package' : 'wp-manifest-url-drive';
  const githubInputId = compact ? 'wp-github-repo-package' : 'wp-github-repo-drive';

  const primaryReady = primarySource === 'github' ? hasValidGithubRepo : hasValidDrive;
  const secondaryReady = primarySource === 'github' ? hasValidDrive : hasValidGithubRepo;
  const secondaryLabel = primarySource === 'github' ? 'Google Drive' : 'GitHub Releases';

  const statusNode =
    primarySource === 'github' ? (
      hasValidGithubRepo ? (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 whitespace-nowrap">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
          <span>GitHub Linked</span>
        </span>
      ) : (
        <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
          Enter GitHub Repo
        </span>
      )
    ) : isManualActive ? (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 whitespace-nowrap">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
        <span>Manual Override</span>
      </span>
    ) : isAutoFilled ? (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 whitespace-nowrap">
        <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
        <span>Auto-Filled from Drive</span>
      </span>
    ) : (
      <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
        Awaiting Drive Link
      </span>
    );

  const innerContent = (
    <div className={compact ? 'space-y-3' : 'space-y-4'}>
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Link2 className="h-3.5 w-3.5 shrink-0 text-blue-600" />
          <h3
            className={
              compact
                ? 'text-xs font-semibold text-slate-800'
                : 'text-sm font-bold text-slate-900'
            }
          >
            {compact ? 'Plugin Auto-Updater Source' : 'Embedded WordPress Plugin Updater Settings'}
          </h3>
        </div>
        {statusNode}
      </div>

      {/* Full Mode: Enable Auto-Updater Switch */}
      {!compact && onToggleUpdaterEnabled && (
        <div className="flex items-center justify-between gap-3 border-y border-slate-100 py-3">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-slate-900">
              Enable Self-Hosted WordPress Auto-Updater
            </div>
            <p className="mt-0.5 text-[11.5px] text-slate-500 leading-relaxed">
              Bundles the verified Google Drive and GitHub Releases updater inside exported plugin
              ZIPs.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={updaterEnabled}
            aria-label="Enable Self-Hosted WordPress Auto-Updater"
            onClick={() => onToggleUpdaterEnabled(!updaterEnabled)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
              updaterEnabled ? 'bg-blue-600' : 'bg-slate-300'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform ${
                updaterEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      )}

      {/* Primary Update Source Selector */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11.5px] font-medium text-slate-600">Primary Update Source</span>
          {fallbackEnabled && (
            <span className="text-[11px] font-medium text-slate-500 whitespace-nowrap">
              {primaryReady && secondaryReady
                ? 'Primary + Fallback armed'
                : `Configure ${secondaryLabel} for fallback`}
            </span>
          )}
        </div>
        <div
          role="radiogroup"
          aria-label="Primary WordPress update source"
          className="grid grid-cols-2 gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1"
        >
          <button
            type="button"
            role="radio"
            aria-checked={primarySource === 'google-drive'}
            onClick={() => handleSelectSource('google-drive')}
            className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              primarySource === 'google-drive'
                ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CloudUpload className="h-3.5 w-3.5 shrink-0" />
            <span>Google Drive</span>
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={primarySource === 'github'}
            onClick={() => handleSelectSource('github')}
            className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              primarySource === 'github'
                ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <GitBranch className="h-3.5 w-3.5 shrink-0" />
            <span>GitHub Releases</span>
          </button>
        </div>

        {/* Automatic Fallback Option */}
        <label className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-[11.5px] text-slate-700 cursor-pointer">
          <span className="leading-snug">
            <strong className="font-semibold text-slate-900">Automatic fallback</strong> to{' '}
            {secondaryLabel} if {primarySource === 'github' ? 'GitHub Releases' : 'Google Drive'}{' '}
            is unreachable
          </span>
          <input
            type="checkbox"
            checked={fallbackEnabled}
            onChange={(e) => handleToggleFallback(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-blue-600"
          />
        </label>
      </div>

      {/* GitHub Releases Repository Section */}
      {showGithubSection && (
        <div
          className={`space-y-2.5 ${
            showDriveSection ? 'border-t border-slate-100 pt-3' : ''
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={githubInputId}
              className="text-[11.5px] font-semibold text-slate-700"
            >
              GitHub Repository {primarySource === 'github' ? '(Primary)' : '(Fallback)'}
            </label>
            {normalizedGithub && normalizedGithub.ok && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleCopy('github', normalizedGithub.releasesUrl)}
                  className="inline-flex min-h-[28px] items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-blue-600 hover:bg-blue-50 whitespace-nowrap"
                >
                  {copiedKey === 'github' ? (
                    <>
                      <Check className="h-3 w-3" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy Link</span>
                    </>
                  )}
                </button>
                <a
                  href={normalizedGithub.releasesUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[28px] items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-100 whitespace-nowrap"
                >
                  <span>Releases</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )}
          </div>

          <input
            id={githubInputId}
            type="text"
            value={draftGithubRepo}
            onChange={(e) => {
              setDraftGithubRepo(e.target.value);
              if (githubIssue) setGithubIssue(null);
              if (githubNotice) setGithubNotice(null);
            }}
            onPaste={(e) => {
              const pasted = e.clipboardData?.getData('text') || '';
              if (!pasted.trim()) return;
              const check = normalizeGitHubRepo(pasted);
              if (check.ok && check.wasConverted) {
                e.preventDefault();
                commitGithubRepo(pasted);
              }
            }}
            onBlur={() => commitGithubRepo(draftGithubRepo)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                commitGithubRepo(draftGithubRepo);
              }
            }}
            placeholder="owner/repo or https://github.com/owner/repo"
            className={`w-full rounded-lg border px-3 py-2 font-mono text-[11.5px] text-slate-900 placeholder:text-slate-400 ${
              githubIssue ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white'
            }`}
          />

          {githubNotice && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11.5px] text-emerald-800 leading-snug"
            >
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
              <span>{githubNotice}</span>
            </div>
          )}

          {githubIssue && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[11.5px] text-red-800 leading-snug"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-600" />
              <span>{githubIssue}</span>
            </div>
          )}

          <p className="text-[11px] text-slate-500 leading-relaxed">
            Public repos work automatically with zero credentials. For private repos, enter a
            read-only token in WordPress Admin → Updates (or{' '}
            <code className="font-mono text-slate-700">PROSLIDERS_GITHUB_TOKEN</code>)—tokens are
            never exported inside plugin ZIPs.
          </p>

          {(driveSettings.githubAssetName ||
            driveSettings.allowGithubPrereleases ||
            driveSettings.requireSha256) && (
            <div className="text-[11px] text-slate-600 leading-relaxed">
              {[
                driveSettings.githubAssetName ? `Asset: ${driveSettings.githubAssetName}` : '',
                driveSettings.allowGithubPrereleases ? 'Pre-releases tracked' : '',
                driveSettings.requireSha256 ? 'Strict SHA-256 required' : '',
              ]
                .filter(Boolean)
                .join(' · ')}
            </div>
          )}

          {compact && onOpenDriveTab && (
            <button
              type="button"
              onClick={onOpenDriveTab}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 whitespace-nowrap"
            >
              <GitBranch className="h-3.5 w-3.5" />
              <span>Publish or Export in Releases &amp; Updates</span>
            </button>
          )}
        </div>
      )}

      {/* Google Drive Manifest Section */}
      {showDriveSection && (
        <div
          className={`space-y-2.5 ${
            showGithubSection ? 'border-t border-slate-100 pt-3' : ''
          }`}
        >
          <div className="flex items-center justify-between gap-2 text-[11.5px] font-semibold text-slate-700">
            <span>
              Google Drive Manifest {primarySource === 'google-drive' ? '(Primary)' : '(Fallback)'}
            </span>
            {effectiveUrl && (
              <button
                type="button"
                onClick={() => handleCopy('drive', effectiveUrl)}
                className="inline-flex min-h-[28px] items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-blue-600 hover:bg-blue-50 whitespace-nowrap"
              >
                {copiedKey === 'drive' ? (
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

          {effectiveUrl ? (
            <div className="space-y-2">
              <div
                className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-[11px] tabular-nums text-slate-800 break-all"
                aria-label="Active Google Drive update manifest URL"
              >
                {effectiveUrl}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                <span className="truncate">
                  {isManualActive ? (
                    'Custom Drive manifest override active'
                  ) : (
                    <>
                      Linked folder:{' '}
                      <strong className="font-semibold text-slate-700">
                        {driveSettings.driveFolderName || 'Google Drive'}
                      </strong>
                    </>
                  )}
                </span>

                <div className="flex items-center gap-3 shrink-0">
                  {isManualActive && (
                    <button
                      type="button"
                      onClick={handleRestoreAutoManaged}
                      className="inline-flex items-center gap-1 font-medium text-blue-600 hover:underline whitespace-nowrap"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>
                        {driveSettings.manifestUrl ? 'Use Auto-Managed Link' : 'Clear Override'}
                      </span>
                    </button>
                  )}
                  {compact && onOpenDriveTab && (
                    <button
                      type="button"
                      onClick={onOpenDriveTab}
                      className="font-medium text-blue-600 hover:underline whitespace-nowrap"
                    >
                      Manage in Drive
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3.5">
              <p className="text-xs text-slate-600 leading-relaxed">
                Manifest link will be auto-filled automatically when you click{' '}
                <strong className="font-semibold text-slate-800">Publish to Drive</strong>
                {canInitializeManifest
                  ? ', or initialize it right away to generate the permanent HTTPS link now.'
                  : '.'}
              </p>

              {canInitializeManifest && onRequestInitializeManifest && (
                <button
                  type="button"
                  onClick={onRequestInitializeManifest}
                  disabled={isInitializingManifest || isBusy}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 disabled:opacity-50 whitespace-nowrap"
                >
                  <Link2 className="h-3.5 w-3.5 text-blue-600" />
                  <span>
                    {isInitializingManifest
                      ? 'Initializing Link...'
                      : 'Initialize Manifest Link Now'}
                  </span>
                </button>
              )}

              {compact && onOpenDriveTab && (
                <button
                  type="button"
                  onClick={onOpenDriveTab}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50 whitespace-nowrap"
                >
                  <CloudUpload className="h-3.5 w-3.5" />
                  <span>Link or Initialize in Releases &amp; Updates</span>
                </button>
              )}
            </div>
          )}

          {/* Collapsible Manual Override Disclosure */}
          <div className="border-t border-slate-100 pt-2">
            <button
              type="button"
              aria-expanded={manualOverrideOpen}
              onClick={() => {
                setManualOverrideOpen((prev) => !prev);
                setValidationIssue(null);
              }}
              className="inline-flex min-h-[38px] w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
            >
              <span className="flex items-center gap-1.5">
                <span>Manual Drive URL Override</span>
                {isManualActive && !manualOverrideOpen && (
                  <span className="text-[11px] font-medium text-amber-700">· Active</span>
                )}
              </span>
              {manualOverrideOpen ? (
                <ChevronUp className="h-4 w-4 text-slate-400" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-400" />
              )}
            </button>

            {manualOverrideOpen && (
              <div className="mt-2.5 space-y-2.5">
                <div>
                  <label
                    htmlFor={driveInputId}
                    className="mb-1 block text-[11.5px] font-medium text-slate-600"
                  >
                    Google Drive Manifest HTTPS Link
                  </label>
                  <input
                    id={driveInputId}
                    type="url"
                    value={draftUrl}
                    onChange={(e) => {
                      setDraftUrl(e.target.value);
                      if (validationIssue) setValidationIssue(null);
                      if (convertedNotice) setConvertedNotice(null);
                    }}
                    onPaste={(e) => {
                      const pasted = e.clipboardData?.getData('text') || '';
                      if (!pasted.trim()) return;
                      const check = normalizeDriveManifestUrl(pasted);
                      if (check.ok && check.wasConverted) {
                        e.preventDefault();
                        commitManualUrl(pasted);
                      }
                    }}
                    onBlur={() => commitManualUrl(draftUrl)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        commitManualUrl(draftUrl);
                      }
                    }}
                    placeholder="https://drive.google.com/file/d/.../view"
                    className={`w-full rounded-lg border px-3 py-2 font-mono text-[11px] text-slate-900 placeholder:text-slate-400 ${
                      validationIssue?.severity === 'error'
                        ? 'border-red-300 bg-red-50'
                        : validationIssue?.severity === 'warning'
                        ? 'border-amber-300 bg-amber-50'
                        : 'border-slate-200 bg-white'
                    }`}
                  />
                </div>

                {convertedNotice && (
                  <div
                    role="status"
                    className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11.5px] text-emerald-800 leading-snug"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>{convertedNotice}</span>
                  </div>
                )}

                {validationIssue && (
                  <div
                    role="alert"
                    className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-[11.5px] leading-snug ${
                      validationIssue.severity === 'error'
                        ? 'border-red-200 bg-red-50 text-red-800'
                        : 'border-amber-200 bg-amber-50 text-amber-900'
                    }`}
                  >
                    {validationIssue.severity === 'error' ? (
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-600" />
                    ) : (
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                    )}
                    <span>{validationIssue.message}</span>
                  </div>
                )}

                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Paste any standard Google Drive file share link for{' '}
                  <code className="font-mono text-slate-700">{slug}-update-manifest.json</code>
                  —Studio automatically normalizes it to{' '}
                  <code className="font-mono text-slate-700">
                    https://drive.google.com/uc?export=download&amp;id=...
                  </code>
                  .
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );

  if (compact) {
    return <div className="border-t border-slate-100 pt-3.5">{innerContent}</div>;
  }

  return (
    <section
      aria-label="Embedded WordPress plugin updater settings"
      className="rounded-xl border border-slate-200 bg-white p-5"
    >
      {innerContent}
    </section>
  );
});
