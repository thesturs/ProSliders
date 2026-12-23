export interface DriveUpdaterSettings {
  enabled: boolean;
  driveFolderId: string;
  driveFolderName: string;
  manifestFileId: string;
  manifestUrl: string;
  manualOverrideEnabled: boolean;
  manualManifestUrl: string;
  latestZipFileId: string;
  keepVersionedArchives: boolean;
  releaseNotes: string;
  lastPublishedVersion: string;
  lastPublishedBuildId: string;
  lastPublishedAt: string;
  lastPublishedSha256: string;
  lastPublishedZipSize: number;
  lastFolderWebViewLink: string;
}

export const DRIVE_UPDATER_STORAGE_KEY = 'prosliders_drive_updater_v1';

export const DEFAULT_DRIVE_UPDATER_SETTINGS: DriveUpdaterSettings = {
  enabled: true,
  driveFolderId: '',
  driveFolderName: '',
  manifestFileId: '',
  manifestUrl: '',
  manualOverrideEnabled: false,
  manualManifestUrl: '',
  latestZipFileId: '',
  keepVersionedArchives: true,
  releaseNotes: '',
  lastPublishedVersion: '',
  lastPublishedBuildId: '',
  lastPublishedAt: '',
  lastPublishedSha256: '',
  lastPublishedZipSize: 0,
  lastFolderWebViewLink: '',
};

export interface DriveReleaseManifest {
  slug: string;
  name: string;
  version: string;
  build_id: string;
  download_url: string;
  sha256: string;
  tested: string;
  requires: string;
  requires_php: string;
  bundled_sliders_count: number;
  changelog: string;
  last_updated: string;
  folder_url?: string;
}

export interface DriveFileSummary {
  id: string;
  name: string;
  modifiedTime?: string;
  size?: string;
  webViewLink?: string;
}

export interface DriveFolderInspection {
  manifestFile: DriveFileSummary | null;
  latestZipFile: DriveFileSummary | null;
  versionedZipFiles: DriveFileSummary[];
}

export class DriveAuthExpiredError extends Error {
  constructor(message = 'Your Google Drive session has expired. Please sign in again to continue.') {
    super(message);
    this.name = 'DriveAuthExpiredError';
  }
}

export function sanitizePluginSlug(slug: string): string {
  return slug.replace(/[^a-z0-9-]/gi, '-').toLowerCase() || 'prosliders';
}

export function validateSemanticVersion(version: string): boolean {
  return /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(version.trim());
}

export function buildDriveManifestDownloadUrl(fileId: string): string {
  const cleanId = encodeURIComponent(fileId.trim());
  return `https://drive.google.com/uc?export=download&id=${cleanId}`;
}

export function buildDriveDownloadUrl(fileId: string): string {
  const cleanId = encodeURIComponent(fileId.trim());
  return `https://drive.usercontent.google.com/download?id=${cleanId}&export=download&confirm=t`;
}

export function buildDriveFolderUrl(folderId: string): string {
  return `https://drive.google.com/drive/folders/${encodeURIComponent(folderId.trim())}`;
}

export type DriveUrlNormalizationResult =
  | { ok: true; normalizedUrl: string; fileId: string; wasConverted: boolean }
  | {
      ok: false;
      reason: 'empty' | 'folder-url' | 'untrusted-host' | 'invalid-url';
      message: string;
    };

export function normalizeDriveManifestUrl(rawInput: string): DriveUrlNormalizationResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      ok: false,
      reason: 'empty',
      message: 'Enter a Google Drive file share link or direct manifest download URL.',
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      ok: false,
      reason: 'invalid-url',
      message: 'Enter a valid HTTPS Google Drive link.',
    };
  }

  if (parsed.protocol !== 'https:') {
    return {
      ok: false,
      reason: 'untrusted-host',
      message: 'Update Manifest URL must use HTTPS (https://drive.google.com or https://drive.usercontent.google.com).',
    };
  }

  const host = parsed.hostname.toLowerCase();
  const isTrustedHost =
    host === 'drive.google.com' ||
    host === 'drive.usercontent.google.com' ||
    host === 'docs.google.com';

  if (!isTrustedHost) {
    return {
      ok: false,
      reason: 'untrusted-host',
      message: 'Only trusted Google Drive HTTPS links (drive.google.com or drive.usercontent.google.com) are allowed.',
    };
  }

  if (
    /\/drive\/(?:u\/\d+\/)?folders\//i.test(parsed.pathname) ||
    /\/folderview/i.test(parsed.pathname)
  ) {
    return {
      ok: false,
      reason: 'folder-url',
      message:
        'That is a Google Drive folder link. Paste the share link for your prosliders-update-manifest.json file, or initialize the folder in Drive & Updates.',
    };
  }

  let fileId = '';
  const pathMatch = parsed.pathname.match(/\/(?:file\/)?d\/([a-zA-Z0-9_-]{10,128})(?:\/|$)/);
  if (pathMatch && pathMatch[1]) {
    fileId = pathMatch[1];
  } else {
    const queryId = (parsed.searchParams.get('id') || '').trim();
    if (/^[a-zA-Z0-9_-]{10,128}$/.test(queryId)) {
      fileId = queryId;
    }
  }

  if (!fileId) {
    return {
      ok: false,
      reason: 'invalid-url',
      message:
        'Could not extract a valid Google Drive file ID (10–128 characters). Paste a standard Google Drive file share link or direct download URL.',
    };
  }

  const normalizedUrl = buildDriveManifestDownloadUrl(fileId);
  return {
    ok: true,
    normalizedUrl,
    fileId,
    wasConverted: normalizedUrl !== trimmed,
  };
}

export function resolveEffectiveManifestUrl(settings: DriveUpdaterSettings): string {
  if (settings.manualOverrideEnabled) {
    return settings.manualManifestUrl.trim();
  }
  return settings.manifestUrl.trim();
}

export function isValidDriveManifestUrl(url: string): boolean {
  const result = normalizeDriveManifestUrl(url);
  return result.ok;
}

export async function computeSha256Hex(bytes: Uint8Array): Promise<string> {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const hashBuffer = await globalThis.crypto.subtle.digest('SHA-256', copy.buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function buildDriveManifestPayload(params: {
  slug: string;
  name: string;
  version: string;
  buildId: string;
  downloadUrl: string;
  sha256: string;
  testedUpTo: string;
  requiresPhp: string;
  bundledSlidersCount: number;
  releaseNotes: string;
  folderUrl?: string;
  timestampIso?: string;
}): DriveReleaseManifest {
  const slug = sanitizePluginSlug(params.slug);
  const cleanedNotes = params.releaseNotes.trim();
  return {
    slug,
    name: params.name.trim() || 'ProSliders',
    version: params.version.trim(),
    build_id: params.buildId.trim(),
    download_url: params.downloadUrl.trim(),
    sha256: params.sha256.trim().toLowerCase(),
    tested: params.testedUpTo.trim() || '6.7',
    requires: '6.4',
    requires_php: params.requiresPhp.trim() || '8.0',
    bundled_sliders_count: Math.max(0, Math.floor(params.bundledSlidersCount)),
    changelog:
      cleanedNotes ||
      `Published ${params.name.trim() || 'ProSliders'} v${params.version.trim()} (${params.bundledSlidersCount} bundled slider${params.bundledSlidersCount === 1 ? '' : 's'}).`,
    last_updated: params.timestampIso || new Date().toISOString(),
    ...(params.folderUrl ? { folder_url: params.folderUrl } : {}),
  };
}

export function loadDriveUpdaterSettings(): DriveUpdaterSettings {
  try {
    const raw = window.localStorage.getItem(DRIVE_UPDATER_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_DRIVE_UPDATER_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<DriveUpdaterSettings>;
    if (!parsed || typeof parsed !== 'object') {
      return { ...DEFAULT_DRIVE_UPDATER_SETTINGS };
    }
    return {
      ...DEFAULT_DRIVE_UPDATER_SETTINGS,
      enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : true,
      driveFolderId: typeof parsed.driveFolderId === 'string' ? parsed.driveFolderId : '',
      driveFolderName: typeof parsed.driveFolderName === 'string' ? parsed.driveFolderName : '',
      manifestFileId: typeof parsed.manifestFileId === 'string' ? parsed.manifestFileId : '',
      manifestUrl: typeof parsed.manifestUrl === 'string' ? parsed.manifestUrl : '',
      manualOverrideEnabled:
        typeof parsed.manualOverrideEnabled === 'boolean' ? parsed.manualOverrideEnabled : false,
      manualManifestUrl:
        typeof parsed.manualManifestUrl === 'string' ? parsed.manualManifestUrl : '',
      latestZipFileId: typeof parsed.latestZipFileId === 'string' ? parsed.latestZipFileId : '',
      keepVersionedArchives:
        typeof parsed.keepVersionedArchives === 'boolean' ? parsed.keepVersionedArchives : true,
      releaseNotes: typeof parsed.releaseNotes === 'string' ? parsed.releaseNotes : '',
      lastPublishedVersion:
        typeof parsed.lastPublishedVersion === 'string' ? parsed.lastPublishedVersion : '',
      lastPublishedBuildId:
        typeof parsed.lastPublishedBuildId === 'string' ? parsed.lastPublishedBuildId : '',
      lastPublishedAt: typeof parsed.lastPublishedAt === 'string' ? parsed.lastPublishedAt : '',
      lastPublishedSha256:
        typeof parsed.lastPublishedSha256 === 'string' ? parsed.lastPublishedSha256 : '',
      lastPublishedZipSize:
        typeof parsed.lastPublishedZipSize === 'number' && Number.isFinite(parsed.lastPublishedZipSize)
          ? parsed.lastPublishedZipSize
          : 0,
      lastFolderWebViewLink:
        typeof parsed.lastFolderWebViewLink === 'string' ? parsed.lastFolderWebViewLink : '',
    };
  } catch {
    return { ...DEFAULT_DRIVE_UPDATER_SETTINGS };
  }
}

export function saveDriveUpdaterSettings(settings: DriveUpdaterSettings): void {
  try {
    // Only non-sensitive release metadata is persisted; access tokens are never stored.
    window.localStorage.setItem(DRIVE_UPDATER_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

async function driveFetch(
  url: string,
  accessToken: string,
  init: RequestInit = {}
): Promise<Response> {
  const headers = new Headers(init.headers || {});
  headers.set('Authorization', `Bearer ${accessToken}`);
  const response = await fetch(url, { ...init, headers });
  if (response.status === 401) {
    throw new DriveAuthExpiredError();
  }
  return response;
}

function escapeDriveQueryValue(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

export async function inspectDriveFolderReleases(
  accessToken: string,
  folderId: string,
  slugInput: string
): Promise<DriveFolderInspection> {
  const slug = sanitizePluginSlug(slugInput);
  const q = `'${escapeDriveQueryValue(folderId)}' in parents and trashed = false`;
  const url =
    `https://www.googleapis.com/drive/v3/files?` +
    new URLSearchParams({
      q,
      fields: 'files(id,name,modifiedTime,size,webViewLink)',
      orderBy: 'modifiedTime desc',
      pageSize: '50',
      supportsAllDrives: 'true',
      includeItemsFromAllDrives: 'true',
    }).toString();

  const res = await driveFetch(url, accessToken);
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Could not read Google Drive folder contents (${res.status}): ${errText || res.statusText}`);
  }
  const data = (await res.json()) as { files?: DriveFileSummary[] };
  const files = Array.isArray(data.files) ? data.files : [];

  const manifestName = `${slug}-update-manifest.json`;
  const latestZipName = `${slug}.zip`;
  const versionedPrefix = `${slug}-v`;

  const manifestFile = files.find((f) => f.name === manifestName) || null;
  const latestZipFile = files.find((f) => f.name === latestZipName) || null;
  const versionedZipFiles = files.filter(
    (f) => f.name.startsWith(versionedPrefix) && f.name.endsWith('.zip')
  );

  return { manifestFile, latestZipFile, versionedZipFiles };
}

export async function createDriveReleaseFolder(
  accessToken: string,
  folderName: string
): Promise<{ id: string; name: string; webViewLink: string }> {
  const cleanName = folderName.trim() || 'ProSliders Releases';
  const res = await driveFetch(
    'https://www.googleapis.com/drive/v3/files?fields=id,name,webViewLink&supportsAllDrives=true',
    accessToken,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=UTF-8' },
      body: JSON.stringify({
        name: cleanName,
        mimeType: 'application/vnd.google-apps.folder',
      }),
    }
  );
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Could not create Google Drive folder (${res.status}): ${errText || res.statusText}`);
  }
  const created = (await res.json()) as { id: string; name: string; webViewLink?: string };
  return {
    id: created.id,
    name: created.name,
    webViewLink: created.webViewLink || buildDriveFolderUrl(created.id),
  };
}

async function uploadMultipartToDrive(params: {
  accessToken: string;
  fileId?: string;
  folderId: string;
  fileName: string;
  mimeType: string;
  data: Uint8Array | string;
}): Promise<DriveFileSummary> {
  const boundary = `prosliders_${Date.now()}_${Math.random().toString(16).slice(2)}`;
  const metadata: Record<string, unknown> = params.fileId
    ? { name: params.fileName, mimeType: params.mimeType }
    : { name: params.fileName, mimeType: params.mimeType, parents: [params.folderId] };

  const encoder = new TextEncoder();
  const preamble = encoder.encode(
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n` +
      `${JSON.stringify(metadata)}\r\n` +
      `--${boundary}\r\nContent-Type: ${params.mimeType}\r\n\r\n`
  );
  const contentBytes =
    typeof params.data === 'string' ? encoder.encode(params.data) : params.data;
  const epilogue = encoder.encode(`\r\n--${boundary}--`);

  const body = new Uint8Array(preamble.byteLength + contentBytes.byteLength + epilogue.byteLength);
  body.set(preamble, 0);
  body.set(contentBytes, preamble.byteLength);
  body.set(epilogue, preamble.byteLength + contentBytes.byteLength);

  const isUpdate = Boolean(params.fileId);
  const endpoint = isUpdate
    ? `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(params.fileId!)}?uploadType=multipart&fields=id,name,modifiedTime,size,webViewLink&supportsAllDrives=true`
    : 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,modifiedTime,size,webViewLink&supportsAllDrives=true';

  const res = await driveFetch(endpoint, params.accessToken, {
    method: isUpdate ? 'PATCH' : 'POST',
    headers: {
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body,
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(
      `Failed to ${isUpdate ? 'update' : 'upload'} ${params.fileName} (${res.status}): ${errText || res.statusText}`
    );
  }

  return (await res.json()) as DriveFileSummary;
}

async function ensurePublicLinkReader(accessToken: string, fileId: string): Promise<void> {
  const res = await driveFetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}/permissions?supportsAllDrives=true`,
    accessToken,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=UTF-8' },
      body: JSON.stringify({
        role: 'reader',
        type: 'anyone',
      }),
    }
  );
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(
      `Could not enable read-only link sharing for WordPress downloads (${res.status}): ${errText || res.statusText}`
    );
  }
}

export async function initializeDriveManifestFile(params: {
  accessToken: string;
  folderId: string;
  slug: string;
  pluginName: string;
  version: string;
  testedUpTo: string;
  requiresPhp: string;
  bundledSlidersCount: number;
}): Promise<{ manifestFileId: string; manifestUrl: string }> {
  const slug = sanitizePluginSlug(params.slug);
  const manifestFileName = `${slug}-update-manifest.json`;
  const initialPayload = JSON.stringify(
    {
      slug,
      name: params.pluginName.trim() || 'ProSliders',
      version: params.version.trim(),
      tested: params.testedUpTo.trim() || '6.7',
      requires: '6.4',
      requires_php: params.requiresPhp.trim() || '8.0',
      bundled_sliders_count: Math.max(0, Math.floor(params.bundledSlidersCount)),
      status: 'initialized',
      last_updated: new Date().toISOString(),
      folder_url: buildDriveFolderUrl(params.folderId),
    },
    null,
    2
  );

  const created = await uploadMultipartToDrive({
    accessToken: params.accessToken,
    folderId: params.folderId,
    fileName: manifestFileName,
    mimeType: 'application/json',
    data: initialPayload,
  });
  await ensurePublicLinkReader(params.accessToken, created.id);
  return {
    manifestFileId: created.id,
    manifestUrl: buildDriveManifestDownloadUrl(created.id),
  };
}

export type PublishStepId =
  | 'reserve-manifest'
  | 'compile-and-hash'
  | 'upload-zip'
  | 'publish-manifest';

export interface PublishToDriveResult {
  manifestFileId: string;
  manifestUrl: string;
  latestZipFileId: string;
  versionedZipFileId?: string;
  sha256: string;
  zipSizeBytes: number;
  buildId: string;
  publishedAt: string;
  folderUrl: string;
  manifest: DriveReleaseManifest;
}

export async function publishPluginReleaseToDrive(params: {
  accessToken: string;
  folderId: string;
  slug: string;
  pluginName: string;
  version: string;
  testedUpTo: string;
  requiresPhp: string;
  bundledSlidersCount: number;
  releaseNotes: string;
  keepVersionedArchives: boolean;
  existingManifestFileId?: string;
  existingLatestZipFileId?: string;
  existingVersionedZipFileId?: string;
  compilePluginZip: (manifestUrl: string) => Promise<{ zipBytes: Uint8Array; buildId: string }>;
  onStep?: (step: PublishStepId, message: string) => void;
}): Promise<PublishToDriveResult> {
  const slug = sanitizePluginSlug(params.slug);
  const manifestFileName = `${slug}-update-manifest.json`;
  const latestZipName = `${slug}.zip`;
  const versionedZipName = `${slug}-v${params.version.trim()}.zip`;
  const folderUrl = buildDriveFolderUrl(params.folderId);

  // Step 1: Reserve or locate the permanent update manifest file ID so its download URL
  // is embedded directly into the compiled plugin ZIP on the very first publish.
  params.onStep?.('reserve-manifest', 'Reserving stable update manifest in Google Drive...');
  let manifestFileId = params.existingManifestFileId?.trim() || '';
  if (!manifestFileId) {
    const placeholder = JSON.stringify(
      {
        slug,
        name: params.pluginName,
        version: params.version,
        status: 'publishing',
      },
      null,
      2
    );
    const createdManifest = await uploadMultipartToDrive({
      accessToken: params.accessToken,
      folderId: params.folderId,
      fileName: manifestFileName,
      mimeType: 'application/json',
      data: placeholder,
    });
    manifestFileId = createdManifest.id;
  }
  const manifestUrl = buildDriveManifestDownloadUrl(manifestFileId);

  // Step 2: Compile the WordPress plugin ZIP with the permanent manifest URL baked in,
  // then compute its cryptographic SHA-256 checksum.
  params.onStep?.('compile-and-hash', 'Compiling plugin ZIP and computing SHA-256 digest...');
  const { zipBytes, buildId } = await params.compilePluginZip(manifestUrl);
  const sha256 = await computeSha256Hex(zipBytes);

  // Step 3: Upload/update the stable latest ZIP (+ optional versioned archive ZIP)
  // and enable unlisted read-only link sharing for WordPress servers.
  params.onStep?.('upload-zip', `Uploading ${latestZipName} to Google Drive...`);
  const uploadedLatestZip = await uploadMultipartToDrive({
    accessToken: params.accessToken,
    fileId: params.existingLatestZipFileId || undefined,
    folderId: params.folderId,
    fileName: latestZipName,
    mimeType: 'application/zip',
    data: zipBytes,
  });
  await ensurePublicLinkReader(params.accessToken, uploadedLatestZip.id);

  let versionedZipFileId: string | undefined;
  if (params.keepVersionedArchives) {
    params.onStep?.('upload-zip', `Saving archive copy ${versionedZipName}...`);
    const uploadedArchive = await uploadMultipartToDrive({
      accessToken: params.accessToken,
      fileId: params.existingVersionedZipFileId || undefined,
      folderId: params.folderId,
      fileName: versionedZipName,
      mimeType: 'application/zip',
      data: zipBytes,
    });
    await ensurePublicLinkReader(params.accessToken, uploadedArchive.id);
    versionedZipFileId = uploadedArchive.id;
  }

  // Step 4: Publish the signed JSON update manifest in place so all installed WordPress sites
  // receive the new version, build ID, download URL, and SHA-256 checksum.
  params.onStep?.('publish-manifest', 'Updating manifest and enabling WordPress update feed...');
  const publishedAt = new Date().toISOString();
  const manifest = buildDriveManifestPayload({
    slug,
    name: params.pluginName,
    version: params.version,
    buildId,
    downloadUrl: buildDriveDownloadUrl(uploadedLatestZip.id),
    sha256,
    testedUpTo: params.testedUpTo,
    requiresPhp: params.requiresPhp,
    bundledSlidersCount: params.bundledSlidersCount,
    releaseNotes: params.releaseNotes,
    folderUrl,
    timestampIso: publishedAt,
  });

  await uploadMultipartToDrive({
    accessToken: params.accessToken,
    fileId: manifestFileId,
    folderId: params.folderId,
    fileName: manifestFileName,
    mimeType: 'application/json',
    data: JSON.stringify(manifest, null, 2),
  });
  await ensurePublicLinkReader(params.accessToken, manifestFileId);

  return {
    manifestFileId,
    manifestUrl,
    latestZipFileId: uploadedLatestZip.id,
    versionedZipFileId,
    sha256,
    zipSizeBytes: zipBytes.byteLength,
    buildId,
    publishedAt,
    folderUrl,
    manifest,
  };
}

// Google Picker client-side loader (no developer key required per Google Picker Workspace integration)
let pickerScriptPromise: Promise<void> | null = null;

function loadGooglePickerApi(): Promise<void> {
  if (pickerScriptPromise) return pickerScriptPromise;
  pickerScriptPromise = new Promise<void>((resolve, reject) => {
    const win = window as unknown as {
      gapi?: {
        load: (
          name: string,
          opts: { callback: () => void; onerror?: () => void }
        ) => void;
      };
      google?: { picker?: unknown };
    };

    const loadPickerModule = () => {
      if (win.google?.picker) {
        resolve();
        return;
      }
      if (!win.gapi?.load) {
        pickerScriptPromise = null;
        reject(new Error('Google API script did not initialize properly.'));
        return;
      }
      win.gapi.load('picker', {
        callback: () => resolve(),
        onerror: () => {
          pickerScriptPromise = null;
          reject(new Error('Failed to load Google Drive Picker module.'));
        },
      });
    };

    if (win.gapi) {
      loadPickerModule();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://apis.google.com/js/api.js';
    script.async = true;
    script.defer = true;
    script.onload = loadPickerModule;
    script.onerror = () => {
      pickerScriptPromise = null;
      reject(new Error('Could not load Google Picker script. Check your network connection.'));
    };
    document.head.appendChild(script);
  });
  return pickerScriptPromise;
}

export async function openGoogleDriveFolderPicker(
  accessToken: string
): Promise<{ id: string; name: string } | null> {
  await loadGooglePickerApi();

  const win = window as unknown as {
    google?: {
      picker?: {
        PickerBuilder: new () => {
          addView: (view: unknown) => unknown;
          setOAuthToken: (token: string) => unknown;
          setCallback: (cb: (data: { action: string; docs?: Array<{ id: string; name: string }> }) => void) => unknown;
          setOrigin: (origin: string) => unknown;
          setTitle: (title: string) => unknown;
          build: () => { setVisible: (visible: boolean) => void };
        };
        DocsView: new (viewId: unknown) => {
          setIncludeFolders: (v: boolean) => unknown;
          setSelectFolderEnabled: (v: boolean) => unknown;
          setMimeTypes: (mime: string) => unknown;
        };
        ViewId: { FOLDERS: unknown };
        Action: { PICKED: string; CANCEL: string };
      };
    };
  };

  const pickerApi = win.google?.picker;
  if (!pickerApi) {
    throw new Error('Google Drive Picker is unavailable in this browser session.');
  }

  const pickerOrigin =
    window.location.ancestorOrigins && window.location.ancestorOrigins.length > 0
      ? window.location.ancestorOrigins[window.location.ancestorOrigins.length - 1]
      : window.location.origin;

  return new Promise((resolve) => {
    const foldersView = new pickerApi.DocsView(pickerApi.ViewId.FOLDERS);
    foldersView.setIncludeFolders(true);
    foldersView.setSelectFolderEnabled(true);
    foldersView.setMimeTypes('application/vnd.google-apps.folder');

    const builder = new pickerApi.PickerBuilder();
    (builder.addView(foldersView) as typeof builder);
    (builder.setTitle('Select Google Drive Folder for ProSliders Releases') as typeof builder);
    (builder.setOAuthToken(accessToken) as typeof builder);
    (builder.setOrigin(pickerOrigin) as typeof builder);
    (builder.setCallback((data) => {
      if (data.action === pickerApi.Action.PICKED && data.docs && data.docs.length > 0) {
        const picked = data.docs[0];
        resolve({ id: picked.id, name: picked.name });
      } else if (data.action === pickerApi.Action.CANCEL) {
        resolve(null);
      }
    }) as typeof builder);

    const picker = builder.build();
    picker.setVisible(true);
  });
}
