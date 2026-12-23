import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Archive,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  CloudUpload,
  Copy,
  ExternalLink,
  FolderOpen,
  FolderPlus,
  Link2,
  Loader2,
  LogOut,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { WP_PLUGIN_VERSION, type SliderProject } from '../types/slider';
import {
  clearCachedAccessToken,
  googleSignIn,
  initAuth,
  logout,
  type GoogleAuthUser,
} from '../utils/googleAuth';
import {
  ARCHIVED_SUBFOLDER_NAME,
  buildDriveFolderUrl,
  buildDriveManifestDownloadUrl,
  createDriveReleaseFolder,
  DriveAuthExpiredError,
  initializeDriveManifestFile,
  inspectDriveFolderReleases,
  normalizeDriveManifestUrl,
  openGoogleDriveFolderPicker,
  publishPluginReleaseToDrive,
  resolveEffectiveManifestUrl,
  sanitizePluginSlug,
  selectOlderVersionedZipFiles,
  validateSemanticVersion,
  type DriveFolderInspection,
  type DriveUpdaterSettings,
  type PublishStepId,
} from '../utils/googleDrivePublisher';
import {
  buildWordPressPluginZipBytes,
  computePluginBuildId,
  type WordPressPluginConfig,
} from '../utils/wpPluginGenerator';
import { formatByteSize } from '../utils/assetMinifier';

interface DriveReleasesPanelProps {
  projects: SliderProject[];
  config: WordPressPluginConfig;
  driveSettings: DriveUpdaterSettings;
  onChangeConfig: (updater: (prev: WordPressPluginConfig) => WordPressPluginConfig) => void;
  onChangeDriveSettings: (updater: (prev: DriveUpdaterSettings) => DriveUpdaterSettings) => void;
  onNotify: (message: string) => void;
}

const PUBLISH_STEPS: Array<{ id: PublishStepId; label: string }> = [
  { id: 'reserve-manifest', label: 'Reserve manifest' },
  { id: 'compile-and-hash', label: 'Compile & SHA-256' },
  { id: 'upload-zip', label: 'Upload ZIP' },
  { id: 'publish-manifest', label: 'Publish feed' },
  { id: 'archive-old', label: 'Archive old' },
];

function escapePhpSingleQuote(val: string): string {
  return val.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

export const DriveReleasesPanel = React.memo(function DriveReleasesPanel({
  projects,
  config,
  driveSettings,
  onChangeConfig,
  onChangeDriveSettings,
  onNotify,
}: DriveReleasesPanelProps) {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<GoogleAuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [isInspectingFolder, setIsInspectingFolder] = useState(false);
  const [folderInspection, setFolderInspection] = useState<DriveFolderInspection | null>(null);
  const [driveError, setDriveError] = useState<string | null>(null);

  const [isOpeningPicker, setIsOpeningPicker] = useState(false);
  const [createFolderModalOpen, setCreateFolderModalOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('ProSliders Releases');
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);

  const [initManifestModalOpen, setInitManifestModalOpen] = useState(false);
  const [isInitializingManifest, setIsInitializingManifest] = useState(false);

  const [publishConfirmOpen, setPublishConfirmOpen] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [activePublishStep, setActivePublishStep] = useState<PublishStepId | null>(null);
  const [publishStatusMessage, setPublishStatusMessage] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Manual Drive URL override inside Embedded Google Drive Updater card
  const [manualOverrideOpen, setManualOverrideOpen] = useState(false);
  const [draftUrl, setDraftUrl] = useState(
    () => driveSettings.manualManifestUrl || driveSettings.manifestUrl || ''
  );
  const [convertedNotice, setConvertedNotice] = useState<string | null>(null);
  const [validationIssue, setValidationIssue] = useState<{
    severity: 'warning' | 'error';
    message: string;
  } | null>(null);

  const slug = sanitizePluginSlug(config.pluginSlug);
  const versionValid = validateSemanticVersion(config.version);
  const primarySource = driveSettings.updateSource === 'github' ? 'github' : 'google-drive';
  const effectiveManifestUrl = useMemo(
    () => resolveEffectiveManifestUrl(driveSettings),
    [driveSettings]
  );
  const isManualActive =
    driveSettings.manualOverrideEnabled && Boolean(driveSettings.manualManifestUrl.trim());

  const previewBuildId = useMemo(
    () => computePluginBuildId(JSON.stringify(projects, null, 2), config.version),
    [projects, config.version]
  );

  const olderRootVersionedZips = useMemo(
    () =>
      selectOlderVersionedZipFiles(
        folderInspection?.versionedZipFiles || [],
        slug,
        config.version
      ),
    [folderInspection, slug, config.version]
  );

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
    const unsubscribe = initAuth(
      (signedInUser, accessToken) => {
        setUser(signedInUser);
        setToken(accessToken);
        setNeedsAuth(false);
        setIsCheckingAuth(false);
      },
      () => {
        setUser(null);
        setToken(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
      }
    );
    return unsubscribe;
  }, []);

  const handleAuthExpired = useCallback((message?: string) => {
    clearCachedAccessToken();
    setToken(null);
    setUser(null);
    setNeedsAuth(true);
    setFolderInspection(null);
    setPublishConfirmOpen(false);
    setCreateFolderModalOpen(false);
    setInitManifestModalOpen(false);
    setAuthNotice(
      message ||
        'Your Google Drive session expired. Sign in again to browse folders or publish updates.'
    );
  }, []);

  const refreshFolderInspection = useCallback(
    async (accessToken: string, folderId: string) => {
      if (!folderId) {
        setFolderInspection(null);
        return;
      }
      setIsInspectingFolder(true);
      setDriveError(null);
      try {
        const result = await inspectDriveFolderReleases(accessToken, folderId, slug);
        setFolderInspection(result);
        onChangeDriveSettings((prev) => {
          const nextManifestId = result.manifestFile?.id || prev.manifestFileId;
          const nextManifestUrl = nextManifestId
            ? buildDriveManifestDownloadUrl(nextManifestId)
            : prev.manifestUrl;
          const nextLatestZipId = result.latestZipFile?.id || prev.latestZipFileId;
          const nextEnabled = result.manifestFile?.id ? true : prev.enabled;
          if (
            nextManifestId === prev.manifestFileId &&
            nextManifestUrl === prev.manifestUrl &&
            nextLatestZipId === prev.latestZipFileId &&
            nextEnabled === prev.enabled
          ) {
            return prev;
          }
          return {
            ...prev,
            enabled: nextEnabled,
            manifestFileId: nextManifestId,
            manifestUrl: nextManifestUrl,
            latestZipFileId: nextLatestZipId,
          };
        });
        if (result.manifestFile?.id) {
          onChangeConfig((prev) =>
            prev.includeAutoUpdater ? prev : { ...prev, includeAutoUpdater: true }
          );
        }
      } catch (err) {
        if (err instanceof DriveAuthExpiredError) {
          handleAuthExpired(err.message);
        } else {
          setDriveError(
            err instanceof Error
              ? err.message
              : 'Could not read the selected Google Drive folder. Check your permissions and try again.'
          );
        }
      } finally {
        setIsInspectingFolder(false);
      }
    },
    [slug, onChangeDriveSettings, onChangeConfig, handleAuthExpired]
  );

  useEffect(() => {
    if (!needsAuth && token && driveSettings.driveFolderId) {
      void refreshFolderInspection(token, driveSettings.driveFolderId);
    }
  }, [needsAuth, token, driveSettings.driveFolderId, refreshFolderInspection]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (publishConfirmOpen && !isPublishing) {
          setPublishConfirmOpen(false);
        } else if (initManifestModalOpen && !isInitializingManifest) {
          setInitManifestModalOpen(false);
        } else if (createFolderModalOpen && !isCreatingFolder) {
          setCreateFolderModalOpen(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    publishConfirmOpen,
    isPublishing,
    initManifestModalOpen,
    isInitializingManifest,
    createFolderModalOpen,
    isCreatingFolder,
  ]);

  const handleGoogleSignIn = async () => {
    setIsSigningIn(true);
    setAuthNotice(null);
    setDriveError(null);
    try {
      const result = await googleSignIn();
      setUser(result.user);
      setToken(result.accessToken);
      setNeedsAuth(false);
      onNotify(
        `Connected Google Drive as ${result.user.email || result.user.displayName || 'Google User'}.`
      );
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : 'Sign-in was cancelled or blocked. Please allow pop-ups and try again.';
      setAuthNotice(message);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    setUser(null);
    setToken(null);
    setNeedsAuth(true);
    setFolderInspection(null);
    setAuthNotice(null);
    setDriveError(null);
    onNotify('Disconnected Google Drive session.');
  };

  const handleBrowseFolders = async () => {
    if (!token) {
      handleAuthExpired();
      return;
    }
    setIsOpeningPicker(true);
    setDriveError(null);
    try {
      const picked = await openGoogleDriveFolderPicker(token);
      if (picked) {
        onChangeDriveSettings((prev) => ({
          ...prev,
          driveFolderId: picked.id,
          driveFolderName: picked.name,
          manifestFileId: prev.driveFolderId === picked.id ? prev.manifestFileId : '',
          manifestUrl: prev.driveFolderId === picked.id ? prev.manifestUrl : '',
          latestZipFileId: prev.driveFolderId === picked.id ? prev.latestZipFileId : '',
          lastFolderWebViewLink: buildDriveFolderUrl(picked.id),
        }));
        onNotify(`Selected Google Drive folder "${picked.name}".`);
      }
    } catch (err) {
      if (err instanceof DriveAuthExpiredError) {
        handleAuthExpired(err.message);
      } else {
        setDriveError(
          err instanceof Error
            ? err.message
            : 'Could not open Google Drive Folder Picker. Please retry.'
        );
      }
    } finally {
      setIsOpeningPicker(false);
    }
  };

  const handleConfirmCreateFolder = async () => {
    if (!token) {
      handleAuthExpired();
      return;
    }
    const cleanName = newFolderName.trim() || 'ProSliders Releases';
    setIsCreatingFolder(true);
    setDriveError(null);
    try {
      const created = await createDriveReleaseFolder(token, cleanName);
      onChangeDriveSettings((prev) => ({
        ...prev,
        driveFolderId: created.id,
        driveFolderName: created.name,
        manifestFileId: '',
        manifestUrl: '',
        latestZipFileId: '',
        lastFolderWebViewLink: created.webViewLink,
      }));
      setCreateFolderModalOpen(false);
      onNotify(`Created Google Drive folder "${created.name}".`);
    } catch (err) {
      if (err instanceof DriveAuthExpiredError) {
        handleAuthExpired(err.message);
      } else {
        setDriveError(
          err instanceof Error ? err.message : 'Could not create the Google Drive folder.'
        );
      }
    } finally {
      setIsCreatingFolder(false);
    }
  };

  const handleConfirmInitializeManifest = async () => {
    if (!token || !driveSettings.driveFolderId) {
      handleAuthExpired();
      return;
    }
    setIsInitializingManifest(true);
    setDriveError(null);
    try {
      const initialized = await initializeDriveManifestFile({
        accessToken: token,
        folderId: driveSettings.driveFolderId,
        slug,
        pluginName: config.pluginName || 'ProSliders',
        version: config.version.trim() || WP_PLUGIN_VERSION,
        testedUpTo: config.testedUpTo,
        requiresPhp: config.requiresPhp,
        bundledSlidersCount: projects.length,
      });
      onChangeConfig((prev) => ({
        ...prev,
        includeAutoUpdater: true,
        updateManifestUrl: initialized.manifestUrl,
      }));
      onChangeDriveSettings((prev) => ({
        ...prev,
        enabled: true,
        manifestFileId: initialized.manifestFileId,
        manifestUrl: initialized.manifestUrl,
        manualOverrideEnabled: false,
      }));
      setInitManifestModalOpen(false);
      await refreshFolderInspection(token, driveSettings.driveFolderId);
      onNotify(
        `Initialized ${slug}-update-manifest.json and auto-filled the Update Manifest URL.`
      );
    } catch (err) {
      if (err instanceof DriveAuthExpiredError) {
        handleAuthExpired(err.message);
      } else {
        setDriveError(
          err instanceof Error
            ? err.message
            : 'Could not initialize the update manifest in Google Drive.'
        );
      }
    } finally {
      setIsInitializingManifest(false);
    }
  };

  const handleConfirmPublish = async () => {
    if (!token || !driveSettings.driveFolderId) {
      handleAuthExpired();
      return;
    }
    setPublishConfirmOpen(false);
    setIsPublishing(true);
    setDriveError(null);
    setActivePublishStep('reserve-manifest');
    setPublishStatusMessage('Preparing release...');

    try {
      const versionedName = `${slug}-v${config.version.trim()}.zip`;
      const existingVersioned = folderInspection?.versionedZipFiles.find(
        (f) => f.name === versionedName
      );

      const result = await publishPluginReleaseToDrive({
        accessToken: token,
        folderId: driveSettings.driveFolderId,
        slug,
        pluginName: config.pluginName || 'ProSliders',
        version: config.version.trim(),
        testedUpTo: config.testedUpTo,
        requiresPhp: config.requiresPhp,
        bundledSlidersCount: projects.length,
        releaseNotes: driveSettings.releaseNotes,
        keepVersionedArchives: driveSettings.keepVersionedArchives,
        existingManifestFileId:
          folderInspection?.manifestFile?.id || driveSettings.manifestFileId || undefined,
        existingLatestZipFileId:
          folderInspection?.latestZipFile?.id || driveSettings.latestZipFileId || undefined,
        existingVersionedZipFileId: existingVersioned?.id,
        existingArchivedFolderId: folderInspection?.archivedFolder?.id,
        olderVersionedZipFiles: folderInspection ? olderRootVersionedZips : undefined,
        compilePluginZip: async (manifestUrl: string) => {
          const buildConfig: WordPressPluginConfig = {
            ...config,
            includeAutoUpdater: true,
            updateManifestUrl: manifestUrl,
            requireSha256: Boolean(driveSettings.requireSha256),
          };
          const zipBytes = await buildWordPressPluginZipBytes(projects, buildConfig);
          const buildId = computePluginBuildId(
            JSON.stringify(projects, null, 2),
            buildConfig.version
          );
          return { zipBytes, buildId };
        },
        onStep: (step, message) => {
          setActivePublishStep(step);
          setPublishStatusMessage(message);
        },
      });

      onChangeConfig((prev) => ({
        ...prev,
        includeAutoUpdater: true,
        updateManifestUrl: result.manifestUrl,
      }));
      onChangeDriveSettings((prev) => ({
        ...prev,
        enabled: true,
        manifestFileId: result.manifestFileId,
        manifestUrl: result.manifestUrl,
        manualOverrideEnabled: false,
        latestZipFileId: result.latestZipFileId,
        lastPublishedVersion: config.version.trim(),
        lastPublishedBuildId: result.buildId,
        lastPublishedAt: result.publishedAt,
        lastPublishedSha256: result.sha256,
        lastPublishedZipSize: result.zipSizeBytes,
        lastFolderWebViewLink: result.folderUrl,
      }));

      await refreshFolderInspection(token, driveSettings.driveFolderId);
      if (result.archiveWarnings.length > 0) {
        setDriveError(result.archiveWarnings.join(' '));
      }
      const archivedSuffix =
        result.archivedFilesMoved.length > 0
          ? ` Moved ${result.archivedFilesMoved.length} older version${
              result.archivedFilesMoved.length === 1 ? '' : 's'
            } to ${ARCHIVED_SUBFOLDER_NAME}/.`
          : '';
      onNotify(
        `Published ${config.pluginName || 'ProSliders'} v${config.version.trim()} to Google Drive (${formatByteSize(result.zipSizeBytes)}).${archivedSuffix}`
      );
    } catch (err) {
      if (err instanceof DriveAuthExpiredError) {
        handleAuthExpired(err.message);
      } else {
        setDriveError(
          err instanceof Error
            ? err.message
            : 'Publishing to Google Drive failed. Please verify folder access and retry.'
        );
      }
    } finally {
      setIsPublishing(false);
      setActivePublishStep(null);
      setPublishStatusMessage('');
    }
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

  const copyValue = (key: string, text: string) => {
    if (!text) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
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

  const existingManifestId = folderInspection?.manifestFile?.id || driveSettings.manifestFileId;
  const existingLatestZipId = folderInspection?.latestZipFile?.id || driveSettings.latestZipFileId;
  const cleanVersion = config.version.trim() || WP_PLUGIN_VERSION;
  const versionedZipFilename = `${slug}-v${cleanVersion}.zip`;
  const existingVersionedZip = folderInspection?.versionedZipFiles.find(
    (f) => f.name === versionedZipFilename
  );

  const canInitializeManifest = Boolean(
    !needsAuth &&
      driveSettings.driveFolderId &&
      !isInspectingFolder &&
      folderInspection &&
      !existingManifestId
  );

  const wpConfigSnippet = useMemo(() => {
    const manifestDisplay =
      effectiveManifestUrl || 'https://drive.google.com/uc?export=download&id=YOUR_MANIFEST_ID';
    const lines = [
      `define( 'PROSLIDERS_UPDATE_SOURCE', '${primarySource}' );`,
      `define( 'PROSLIDERS_UPDATE_URL', '${escapePhpSingleQuote(manifestDisplay)}' );`,
    ];
    if (driveSettings.fallbackEnabled) {
      lines.push(`define( 'PROSLIDERS_UPDATE_FALLBACK', true );`);
    }
    if (driveSettings.requireSha256) {
      lines.push(`define( 'PROSLIDERS_REQUIRE_SHA256', true );`);
    }
    return lines.join('\n');
  }, [
    effectiveManifestUrl,
    primarySource,
    driveSettings.fallbackEnabled,
    driveSettings.requireSha256,
  ]);

  const activeSha256 =
    driveSettings.lastPublishedSha256 || driveSettings.lastGithubPublishedSha256 || '';

  if (isCheckingAuth) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <Loader2 className="mx-auto h-6 w-6 animate-spin text-blue-600" />
        <p className="mt-3 text-sm font-medium text-slate-700">
          Checking Google Drive connection...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {driveError && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <span>{driveError}</span>
          </div>
          <button
            type="button"
            onClick={() => setDriveError(null)}
            className="rounded p-1 text-red-600 hover:bg-red-100"
            aria-label="Dismiss error"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Main 7/5 Split Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left Column (7 cols): Connect Screen OR Connected Folder + Composer */}
        <div className="min-w-0 space-y-6 lg:col-span-7">
          {needsAuth ? (
            <section
              aria-label="Connect Google Drive"
              className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
            >
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-700">
                  <CloudUpload className="h-4 w-4" />
                  <span>Google Drive Release Distribution</span>
                </div>

                <h2 className="text-lg font-bold tracking-tight text-slate-900">
                  Connect Google Drive to publish plugin updates automatically
                </h2>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Sign in with Google to browse your <strong>Google Drive</strong> folders using
                  Google Picker and publish compiled{' '}
                  <strong>{config.pluginName || 'ProSliders'}</strong> plugin ZIP archives alongside
                  a cryptographically hashed{' '}
                  <code className="font-mono text-xs">{slug}-update-manifest.json</code> feed.
                  Installed WordPress {config.testedUpTo}+ sites check that Drive feed natively and
                  support one-click and automatic updates right from{' '}
                  <strong>Plugins → Installed Plugins</strong>.
                </p>
              </div>

              <ul className="grid grid-cols-1 gap-2.5 pt-1 text-xs text-slate-600 sm:grid-cols-3">
                <li className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
                  <span className="block font-semibold text-slate-900">Least-Privilege Picker</span>
                  Selects only the release folder and files managed by Studio.
                </li>
                <li className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
                  <span className="block font-semibold text-slate-900">SHA-256 Verified</span>
                  WordPress validates every ZIP digest before installing.
                </li>
                <li className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
                  <span className="block font-semibold text-slate-900">In-Memory Session</span>
                  Access tokens never touch browser storage or plugin files.
                </li>
              </ul>

              {authNotice && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <span>{authNotice}</span>
                </div>
              )}

              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isSigningIn}
                  className="inline-flex min-h-[44px] items-center gap-3 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 shadow-xs transition-colors hover:border-slate-400 hover:bg-slate-50 disabled:opacity-60"
                >
                  <svg className="h-5 w-5 shrink-0" viewBox="0 0 48 48" aria-hidden="true">
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                    />
                    <path fill="none" d="M0 0h48v48H0z" />
                  </svg>
                  <span>{isSigningIn ? 'Connecting to Google...' : 'Sign in with Google'}</span>
                </button>
              </div>
            </section>
          ) : (
            <>
              {/* Connected Account Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      Google Drive Connected
                      {user?.displayName ? ` · ${user.displayName}` : ''}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {user?.email || 'Authenticated session active in memory'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>

              {/* Step 1: Target Google Drive Folder & Archived Releases */}
              <section
                aria-label="Target Google Drive folder and archived releases"
                className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">
                      1. Target Google Drive Folder &amp; Archived Releases
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Choose any existing folder or create a dedicated release folder in Google
                      Drive.
                    </p>
                  </div>
                  {driveSettings.driveFolderId && (
                    <button
                      type="button"
                      onClick={() =>
                        token && refreshFolderInspection(token, driveSettings.driveFolderId)
                      }
                      disabled={isInspectingFolder}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                      <RefreshCw
                        className={`h-3.5 w-3.5 ${isInspectingFolder ? 'animate-spin' : ''}`}
                      />
                      <span>Refresh</span>
                    </button>
                  )}
                </div>

                {!driveSettings.driveFolderId ? (
                  <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-5 text-center space-y-3">
                    <FolderOpen className="mx-auto h-7 w-7 text-slate-400" />
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-slate-800">
                        No Google Drive folder selected yet
                      </p>
                      <p className="text-xs text-slate-500">
                        Pick an existing folder via Google Drive Folder Picker, or create a new
                        release folder.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={handleBrowseFolders}
                        disabled={isOpeningPicker}
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                      >
                        <FolderOpen className="h-4 w-4" />
                        <span>
                          {isOpeningPicker ? 'Opening Picker...' : 'Browse Drive Folders'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setCreateFolderModalOpen(true)}
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <FolderPlus className="h-4 w-4 text-slate-500" />
                        <span>Create Release Folder</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <FolderOpen className="h-4 w-4 shrink-0 text-blue-600" />
                          <span className="truncate text-sm font-semibold text-slate-900">
                            {driveSettings.driveFolderName || 'Selected Drive Folder'}
                          </span>
                        </div>
                        <div className="mt-1 font-mono text-[11px] text-slate-500 truncate">
                          Folder ID: {driveSettings.driveFolderId}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={
                            driveSettings.lastFolderWebViewLink ||
                            buildDriveFolderUrl(driveSettings.driveFolderId)
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          <span>Open in Drive</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={handleBrowseFolders}
                          disabled={isOpeningPicker}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                        >
                          <span>Change Folder</span>
                        </button>
                      </div>
                    </div>

                    {isInspectingFolder ? (
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        {[0, 1, 2].map((i) => (
                          <div
                            key={i}
                            className="h-14 animate-pulse rounded-lg border border-slate-200 bg-slate-100"
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 text-xs">
                        <div className="rounded-lg border border-slate-200 px-3 py-2.5">
                          <div className="text-[11px] text-slate-500">Update Manifest</div>
                          <div className="mt-0.5 font-mono font-semibold text-slate-900 truncate">
                            {existingManifestId ? `${slug}-update-manifest.json` : 'Will be created'}
                          </div>
                        </div>
                        <div className="rounded-lg border border-slate-200 px-3 py-2.5">
                          <div className="text-[11px] text-slate-500">Stable Latest ZIP</div>
                          <div className="mt-0.5 font-mono font-semibold text-slate-900 truncate">
                            {existingLatestZipId ? `${slug}.zip` : 'Will be created'}
                          </div>
                        </div>
                        <div className="rounded-lg border border-slate-200 px-3 py-2.5">
                          <div className="text-[11px] text-slate-500">Archived Releases</div>
                          <div className="mt-0.5 font-mono font-semibold tabular-nums text-slate-900">
                            {folderInspection
                              ? `${folderInspection.archivedZipFiles.length} in ${ARCHIVED_SUBFOLDER_NAME}`
                              : 'Ready'}
                          </div>
                        </div>
                      </div>
                    )}

                    {!isInspectingFolder && folderInspection && (
                      <div className="space-y-2.5 border-t border-slate-100 pt-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs">
                            <Archive className="h-3.5 w-3.5 text-slate-500" />
                            <span className="font-semibold text-slate-900">Archived Releases</span>
                            <span className="font-mono text-[11px] tabular-nums text-slate-500">
                              · {folderInspection.archivedZipFiles.length}{' '}
                              {folderInspection.archivedZipFiles.length === 1 ? 'file' : 'files'}
                            </span>
                          </div>
                          {folderInspection.archivedFolder && (
                            <a
                              href={
                                folderInspection.archivedFolder.webViewLink ||
                                buildDriveFolderUrl(folderInspection.archivedFolder.id)
                              }
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                            >
                              <span>Open {ARCHIVED_SUBFOLDER_NAME}</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>

                        {folderInspection.archivedZipFiles.length > 0 ? (
                          <ul
                            aria-label="Archived plugin releases in Google Drive"
                            className="max-h-48 divide-y divide-slate-200/75 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50/70"
                          >
                            {folderInspection.archivedZipFiles.map((file) => {
                              const parsedSize = file.size ? Number(file.size) : NaN;
                              const formattedSize =
                                Number.isFinite(parsedSize) && parsedSize > 0
                                  ? formatByteSize(parsedSize)
                                  : null;
                              const formattedDate = file.modifiedTime
                                ? new Date(file.modifiedTime).toLocaleDateString()
                                : null;
                              const fileUrl =
                                file.webViewLink ||
                                (folderInspection.archivedFolder
                                  ? buildDriveFolderUrl(folderInspection.archivedFolder.id)
                                  : buildDriveFolderUrl(driveSettings.driveFolderId));

                              return (
                                <li
                                  key={file.id}
                                  className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs"
                                >
                                  <span className="min-w-0 truncate font-mono font-medium text-slate-800">
                                    {file.name}
                                  </span>
                                  <div className="flex shrink-0 items-center gap-3 text-[11px] text-slate-500">
                                    {formattedSize && (
                                      <span className="font-mono tabular-nums">{formattedSize}</span>
                                    )}
                                    {formattedDate && (
                                      <span className="font-mono tabular-nums">{formattedDate}</span>
                                    )}
                                    <a
                                      href={fileUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 font-medium text-blue-600 hover:underline"
                                      aria-label={`Open ${file.name} in Google Drive`}
                                    >
                                      <span>Open</span>
                                      <ExternalLink className="h-3 w-3" />
                                    </a>
                                  </div>
                                </li>
                              );
                            })}
                          </ul>
                        ) : (
                          <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs text-slate-500 leading-relaxed">
                            No archived releases yet. Older{' '}
                            <code className="font-mono text-[11px] text-slate-700">
                              {slug}-v*.zip
                            </code>{' '}
                            packages in this folder will automatically move into{' '}
                            <code className="font-mono text-[11px] text-slate-700">
                              {ARCHIVED_SUBFOLDER_NAME}/
                            </code>{' '}
                            on your next publish.
                          </p>
                        )}
                      </div>
                    )}

                    {canInitializeManifest && (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-950">
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="font-semibold text-amber-950">
                            No manifest file found in this folder yet
                          </div>
                          <p className="text-[11.5px] text-amber-900 leading-relaxed">
                            Initialize{' '}
                            <code className="font-mono text-[11px]">
                              {slug}-update-manifest.json
                            </code>{' '}
                            now to auto-fill your permanent HTTPS manifest link right away, or
                            publish a release below.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setInitManifestModalOpen(true)}
                          disabled={isInitializingManifest || isPublishing}
                          className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg bg-amber-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-800 disabled:opacity-50"
                        >
                          <span>Initialize Manifest Link Now</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </section>

              {/* Step 2: Compose & Publish Drive Release */}
              <section
                aria-label="Compose and publish Google Drive release"
                className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4"
              >
                <div className="space-y-1">
                  <h2 className="text-sm font-bold text-slate-900">
                    2. Compose &amp; Publish Google Drive Release
                  </h2>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Compile all {projects.length} studio slider{projects.length === 1 ? '' : 's'},
                    compute a SHA-256 digest, and update your Drive manifest so installed WordPress
                    sites detect the new release automatically.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="drive-release-ver"
                      className="mb-1.5 block text-xs font-medium text-slate-700"
                    >
                      Release Version (SemVer)
                    </label>
                    <input
                      id="drive-release-ver"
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
                      Build ID &amp; Primary Asset
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs tabular-nums text-slate-700 truncate">
                      {previewBuildId} · {slug}.zip
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="drive-release-notes"
                    className="mb-1.5 block text-xs font-medium text-slate-700"
                  >
                    Release Notes (displayed in WordPress “View details”)
                  </label>
                  <textarea
                    id="drive-release-notes"
                    rows={3}
                    value={driveSettings.releaseNotes}
                    onChange={(e) =>
                      onChangeDriveSettings((prev) => ({
                        ...prev,
                        releaseNotes: e.target.value,
                      }))
                    }
                    placeholder="Summarize slider changes, WordPress compatibility fixes, or improvements..."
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
                      Also keep versioned archive{' '}
                      <code className="font-mono text-[11px] text-slate-900">
                        {versionedZipFilename}
                      </code>{' '}
                      (older versioned ZIPs move automatically into{' '}
                      <code className="font-mono text-[11px] text-slate-900">
                        {ARCHIVED_SUBFOLDER_NAME}/
                      </code>{' '}
                      on future publishes)
                    </span>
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
                      <span>{publishStatusMessage || 'Publishing release...'}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                      {PUBLISH_STEPS.map((step, idx) => {
                        const activeIdx = PUBLISH_STEPS.findIndex(
                          (s) => s.id === activePublishStep
                        );
                        const isDone = activeIdx > idx;
                        const isCurrent = activeIdx === idx;
                        return (
                          <div
                            key={step.id}
                            className={`rounded-md border px-2 py-1.5 text-[11px] font-medium ${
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
                  <span className="text-[11.5px] text-slate-500">
                    Nothing is written to Drive until you confirm in the next step.
                  </span>
                  <button
                    type="button"
                    onClick={() => setPublishConfirmOpen(true)}
                    disabled={!driveSettings.driveFolderId || !versionValid || isPublishing}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-slate-900 px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:bg-slate-400 disabled:cursor-not-allowed"
                  >
                    <CloudUpload className="h-4 w-4" />
                    <span>{isPublishing ? 'Publishing...' : 'Publish to Google Drive'}</span>
                  </button>
                </div>
              </section>
            </>
          )}
        </div>

        {/* Right Column (5 cols): Embedded Google Drive Updater */}
        <aside aria-label="Embedded Google Drive updater" className="min-w-0 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            {/* Header */}
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
              <h2 className="text-sm font-bold text-slate-900">Embedded Google Drive Updater</h2>
            </div>

            {/* Feed Status & Manifest Endpoint Box */}
            <div className="rounded-lg border border-slate-200 p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-900">
                  {primarySource === 'google-drive'
                    ? 'Primary WordPress Update Feed'
                    : 'Fallback WordPress Update Feed'}
                </span>
                {isManualActive ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 whitespace-nowrap">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    <span>Manual Override</span>
                  </span>
                ) : effectiveManifestUrl ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 whitespace-nowrap">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    <span>Ready</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 whitespace-nowrap">
                    <Clock className="h-3.5 w-3.5 shrink-0" />
                    <span>Manifest Needed</span>
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[11.5px] font-medium text-slate-600">
                  Google Drive Manifest URL (HTTPS)
                </span>
                {effectiveManifestUrl && (
                  <button
                    type="button"
                    onClick={() => copyValue('drive-manifest-url', effectiveManifestUrl)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 hover:underline whitespace-nowrap"
                  >
                    {copiedKey === 'drive-manifest-url' ? (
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

              {effectiveManifestUrl ? (
                <div className="space-y-2">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-[11px] text-slate-800 break-all">
                    {effectiveManifestUrl}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span className="truncate">
                      {isManualActive
                        ? 'Custom Drive manifest override active'
                        : `Linked folder: ${driveSettings.driveFolderName || 'Google Drive'}`}
                    </span>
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
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 px-3.5 py-3 text-xs text-slate-500 leading-relaxed">
                  <p>
                    Sign in with Google and select a Drive folder on the left to auto-fill{' '}
                    <code className="font-mono text-slate-700">{slug}-update-manifest.json</code>{' '}
                    inside your exported WordPress plugin, or expand Manual Override below.
                  </p>
                  {canInitializeManifest && (
                    <button
                      type="button"
                      onClick={() => setInitManifestModalOpen(true)}
                      disabled={isInitializingManifest || isPublishing}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-50"
                    >
                      <Link2 className="h-3.5 w-3.5 text-blue-600" />
                      <span>
                        {isInitializingManifest
                          ? 'Initializing Link...'
                          : 'Initialize Manifest Link Now'}
                      </span>
                    </button>
                  )}
                </div>
              )}

              {/* Collapsible Manual Drive URL Override */}
              <div className="border-t border-slate-100 pt-2">
                <button
                  type="button"
                  aria-expanded={manualOverrideOpen}
                  onClick={() => {
                    setManualOverrideOpen((prev) => !prev);
                    setValidationIssue(null);
                  }}
                  className="inline-flex min-h-[36px] w-full items-center justify-between gap-2 rounded-lg px-2 py-1 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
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
                  <div className="mt-2 space-y-2">
                    <label
                      htmlFor="drive-manual-manifest-url"
                      className="block text-[11px] font-medium text-slate-600"
                    >
                      Google Drive Manifest HTTPS Link
                    </label>
                    <input
                      id="drive-manual-manifest-url"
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

                    {convertedNotice && (
                      <div
                        role="status"
                        className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] text-emerald-800"
                      >
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span>{convertedNotice}</span>
                      </div>
                    )}

                    {validationIssue && (
                      <div
                        role="alert"
                        className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-[11px] ${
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
                  </div>
                )}
              </div>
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
                  onClick={() => copyValue('drive-wp-config', wpConfigSnippet)}
                  className="inline-flex min-h-[28px] items-center gap-1 rounded px-2 py-0.5 text-xs font-medium text-blue-600 hover:bg-blue-50 whitespace-nowrap"
                >
                  {copiedKey === 'drive-wp-config' ? (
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
                You can also manage the manifest URL anytime inside{' '}
                <strong className="font-semibold text-slate-700">
                  WP Admin → {config.pluginName || 'ProSliders'} → Updates
                </strong>
                . WordPress only downloads packages from verified HTTPS Google Drive hosts and
                validates the <code className="font-mono text-slate-700">SHA-256</code> checksum
                prior to installation.
              </p>
            </div>

            {/* Last SHA-256 Digest */}
            <div className="space-y-1.5 border-t border-slate-100 pt-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-600">Last SHA-256 Digest</span>
                {activeSha256 && (
                  <button
                    type="button"
                    onClick={() => copyValue('drive-sha256', activeSha256)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline whitespace-nowrap"
                  >
                    {copiedKey === 'drive-sha256' ? (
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
                {activeSha256 || 'Computed automatically when you publish a release.'}
              </div>

              {driveSettings.lastPublishedVersion && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-500">
                  <span className="font-mono tabular-nums">
                    Last Drive publish:{' '}
                    <strong className="text-slate-700">
                      v{driveSettings.lastPublishedVersion}
                    </strong>
                    {driveSettings.lastPublishedZipSize > 0
                      ? ` · ${formatByteSize(driveSettings.lastPublishedZipSize)}`
                      : ''}
                  </span>
                  {driveSettings.lastPublishedAt && (
                    <span className="font-mono tabular-nums">
                      {new Date(driveSettings.lastPublishedAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* Explicit Confirmation Modal: Create Release Folder */}
      {createFolderModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm creating Google Drive folder"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h3 className="text-sm font-bold text-slate-900">Create Google Drive Folder?</h3>
              <button
                type="button"
                onClick={() => !isCreatingFolder && setCreateFolderModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                aria-label="Close dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4 p-5">
              <p className="text-xs text-slate-600 leading-relaxed">
                This will create a new folder in your Google Drive root directory to store{' '}
                <strong>{config.pluginName || 'ProSliders'}</strong> plugin packages and update
                manifests.
              </p>
              <div>
                <label
                  htmlFor="new-drive-folder-name"
                  className="mb-1 block text-xs font-medium text-slate-700"
                >
                  Folder Name
                </label>
                <input
                  id="new-drive-folder-name"
                  type="text"
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateFolderModalOpen(false)}
                  disabled={isCreatingFolder}
                  className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmCreateFolder}
                  disabled={isCreatingFolder || !newFolderName.trim()}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {isCreatingFolder && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{isCreatingFolder ? 'Creating...' : 'Confirm & Create Folder'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Explicit Confirmation Modal: Initialize Manifest Link */}
      {initManifestModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm initializing Google Drive update manifest"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h3 className="text-sm font-bold text-slate-900">
                Initialize Update Manifest in Drive?
              </h3>
              <button
                type="button"
                onClick={() => !isInitializingManifest && setInitManifestModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                aria-label="Close dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4 p-5 text-xs text-slate-600">
              <p className="leading-relaxed">
                This will create{' '}
                <code className="font-mono text-slate-900">{slug}-update-manifest.json</code> inside{' '}
                <strong className="text-slate-900">
                  {driveSettings.driveFolderName || driveSettings.driveFolderId}
                </strong>
                , enable unlisted read-only link sharing, and immediately auto-fill the permanent
                Google Drive HTTPS link across Studio and your exported plugin ZIP.
              </p>
              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setInitManifestModalOpen(false)}
                  disabled={isInitializingManifest}
                  className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmInitializeManifest}
                  disabled={isInitializingManifest}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {isInitializingManifest && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>
                    {isInitializingManifest ? 'Initializing...' : 'Confirm & Initialize Link'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Explicit Confirmation Modal: Publish Release to Google Drive */}
      {publishConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm publishing plugin to Google Drive"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h3 className="text-sm font-bold text-slate-900">
                Publish {config.pluginName || 'ProSliders'} v{config.version.trim()} to Google
                Drive?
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
                Review the exact files that will be created or updated in your Google Drive folder{' '}
                <strong className="text-slate-900">
                  {driveSettings.driveFolderName || driveSettings.driveFolderId}
                </strong>
                :
              </p>

              <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-slate-50">
                <li className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                  <span className="font-mono text-slate-900">{slug}.zip</span>
                  <span className="font-semibold text-blue-700">
                    {existingLatestZipId ? 'Update existing file' : 'Create new file'}
                  </span>
                </li>
                {driveSettings.keepVersionedArchives && (
                  <li className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                    <span className="font-mono text-slate-900">{versionedZipFilename}</span>
                    <span className="font-semibold text-blue-700">
                      {existingVersionedZip ? 'Overwrite archive' : 'Create archive copy'}
                    </span>
                  </li>
                )}
                <li className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                  <span className="font-mono text-slate-900">{slug}-update-manifest.json</span>
                  <span className="font-semibold text-blue-700">
                    {existingManifestId ? 'Update in place' : 'Create new manifest'}
                  </span>
                </li>
                {olderRootVersionedZips.length > 0 && !folderInspection?.archivedFolder && (
                  <li className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                    <span className="font-mono text-slate-900">{ARCHIVED_SUBFOLDER_NAME}/</span>
                    <span className="font-semibold text-blue-700">Create subfolder</span>
                  </li>
                )}
                {olderRootVersionedZips.length > 0 && (
                  <li className="flex items-start justify-between gap-3 px-3.5 py-2.5">
                    <div className="min-w-0 space-y-0.5">
                      <div className="font-medium text-slate-900">
                        {olderRootVersionedZips.length} older version
                        {olderRootVersionedZips.length === 1 ? '' : 's'}
                      </div>
                      <div className="font-mono text-[11px] text-slate-600 break-all">
                        {olderRootVersionedZips.map((f) => f.name).join(', ')}
                      </div>
                    </div>
                    <span className="shrink-0 font-semibold text-amber-700">
                      Move to {ARCHIVED_SUBFOLDER_NAME}/
                    </span>
                  </li>
                )}
              </ul>

              <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[11.5px] text-amber-900 leading-relaxed">
                <strong>Sharing &amp; Integrity:</strong> Published files are set to unlisted
                read-only link sharing so your WordPress servers can fetch updates without Drive
                credentials. Each ZIP includes a signed <code className="font-mono">SHA-256</code>{' '}
                digest verified by WordPress prior to installation.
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
                  onClick={handleConfirmPublish}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <CloudUpload className="h-4 w-4" />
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
