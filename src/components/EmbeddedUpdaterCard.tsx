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
  Link2,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import {
  normalizeDriveManifestUrl,
  resolveEffectiveManifestUrl,
  type DriveUpdaterSettings,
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
  const [copied, setCopied] = useState(false);

  const effectiveUrl = resolveEffectiveManifestUrl(driveSettings);
  const isManualActive = driveSettings.manualOverrideEnabled && Boolean(driveSettings.manualManifestUrl.trim());
  const isAutoFilled = !isManualActive && Boolean(driveSettings.manifestUrl.trim());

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

  const handleCopy = () => {
    if (!effectiveUrl) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(effectiveUrl).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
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
      result.wasConverted
        ? 'Converted Google Drive share link to direct download URL.'
        : null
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

  const inputId = compact ? 'wp-manifest-url-package' : 'wp-manifest-url-drive';

  const statusNode = isManualActive ? (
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
      Auto-Managed · Awaiting publish
    </span>
  );

  const innerContent = (
    <div className={compact ? 'space-y-2.5' : 'space-y-4'}>
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Link2 className="h-3.5 w-3.5 shrink-0 text-blue-600" />
          <h3 className={compact ? 'text-xs font-semibold text-slate-800' : 'text-sm font-bold text-slate-900'}>
            {compact ? 'Update Manifest URL' : 'Embedded WordPress Plugin Updater Settings'}
          </h3>
        </div>
        {statusNode}
      </div>

      {/* Full Mode: Enable Self-Hosted Drive Updater Switch */}
      {!compact && onToggleUpdaterEnabled && (
        <div className="flex items-center justify-between gap-3 border-y border-slate-100 py-3">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-slate-900">
              Enable Self-Hosted Drive Updater
            </div>
            <p className="mt-0.5 text-[11.5px] text-slate-500 leading-relaxed">
              Bundles the SHA-256 verified Google Drive updater inside exported plugin ZIPs.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={updaterEnabled}
            aria-label="Enable Self-Hosted Drive Updater"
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

      {/* Auto-Managed Status & Active Link Preview */}
      {effectiveUrl ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-[11.5px] text-slate-600">
            <span>
              {isManualActive
                ? 'Active Manual Override URL (baked into plugin)'
                : 'Auto-Managed by Google Drive (baked into plugin)'}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[30px] items-center gap-1 rounded px-2 py-0.5 text-xs font-medium text-blue-600 hover:bg-blue-50 whitespace-nowrap"
            >
              {copied ? (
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
                {isInitializingManifest ? 'Initializing Link...' : 'Initialize Manifest Link Now'}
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
              <span>Link or Initialize in Drive &amp; Updates</span>
            </button>
          )}
        </div>
      )}

      {/* Collapsible Manual Override Disclosure */}
      <div className="border-t border-slate-100 pt-2.5">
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
            <span>Manual Override</span>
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
                htmlFor={inputId}
                className="mb-1 block text-[11.5px] font-medium text-slate-600"
              >
                Google Drive Manifest HTTPS Link
              </label>
              <input
                id={inputId}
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
              <code className="font-mono text-slate-700">{slug}-update-manifest.json</code>—Studio
              automatically normalizes it to{' '}
              <code className="font-mono text-slate-700">
                https://drive.google.com/uc?export=download&amp;id=...
              </code>
              .
            </p>
          </div>
        )}
      </div>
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
