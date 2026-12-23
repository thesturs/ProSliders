import {
  computeSha256Hex,
  normalizeGitHubRepo,
  sanitizeGitHubAssetName,
  sanitizePluginSlug,
} from './googleDrivePublisher';

export interface GitHubReleaseSummary {
  id: number;
  tagName: string;
  version: string;
  name: string;
  htmlUrl: string;
  publishedAt: string;
  draft: boolean;
  prerelease: boolean;
  assets: Array<{
    id: number;
    name: string;
    size: number;
    downloadUrl: string;
    digest?: string;
  }>;
}

export type GitHubPublishStepId =
  | 'compile-and-hash'
  | 'prepare-release'
  | 'upload-assets';

export interface PublishToGitHubResult {
  releaseId: number;
  tagName: string;
  releaseUrl: string;
  sha256: string;
  zipSizeBytes: number;
  buildId: string;
  publishedAt: string;
  uploadedAssets: string[];
  updatedExistingRelease: boolean;
  prerelease: boolean;
}

interface RawGitHubReleaseItem {
  id: number;
  tag_name?: string;
  name?: string;
  html_url?: string;
  published_at?: string;
  draft?: boolean;
  prerelease?: boolean;
  assets?: Array<{
    id: number;
    name: string;
    size: number;
    browser_download_url: string;
    digest?: string;
  }>;
}

function mapGitHubRelease(
  data: RawGitHubReleaseItem,
  fallbackReleasesUrl: string
): GitHubReleaseSummary {
  const tagName = String(data.tag_name || '').trim();
  return {
    id: data.id,
    tagName,
    version: tagName.replace(/^v/i, ''),
    name: String(data.name || tagName),
    htmlUrl: String(data.html_url || fallbackReleasesUrl),
    publishedAt: String(data.published_at || ''),
    draft: Boolean(data.draft),
    prerelease: Boolean(data.prerelease),
    assets: Array.isArray(data.assets)
      ? data.assets.map((a) => ({
          id: a.id,
          name: a.name,
          size: a.size,
          downloadUrl: a.browser_download_url,
          digest: a.digest,
        }))
      : [],
  };
}

function buildGitHubHeaders(
  token?: string,
  extra: Record<string, string> = {}
): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    ...extra,
  };
  const cleanToken = (token || '').trim();
  if (cleanToken) {
    if (/[\r\n]/.test(cleanToken)) {
      throw new Error('GitHub access token contains invalid characters.');
    }
    headers.Authorization = `Bearer ${cleanToken}`;
  }
  return headers;
}

function isTrustedGitHubUploadUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' && parsed.hostname.toLowerCase() === 'uploads.github.com';
  } catch {
    return false;
  }
}

export function resolvePrimaryGitHubAssetName(slugInput: string, customAssetName?: string): string {
  const slug = sanitizePluginSlug(slugInput);
  const custom = customAssetName ? sanitizeGitHubAssetName(customAssetName) : '';
  return custom || `${slug}.zip`;
}

export function buildGitHubReleaseBody(params: {
  pluginName: string;
  version: string;
  buildId: string;
  sha256: string;
  slug: string;
  assetName?: string;
  bundledSlidersCount: number;
  releaseNotes: string;
}): string {
  const primaryAsset = resolvePrimaryGitHubAssetName(params.slug, params.assetName);
  const notes =
    params.releaseNotes.trim() ||
    `Published ${params.pluginName.trim() || 'ProSliders'} v${params.version.trim()} (${params.bundledSlidersCount} bundled slider${params.bundledSlidersCount === 1 ? '' : 's'}).`;

  return [
    notes,
    '',
    '---',
    `Package: \`${primaryAsset}\``,
    `Build ID: ${params.buildId}`,
    `SHA-256: ${params.sha256}`,
  ].join('\n');
}

export function buildGitHubNewReleaseUrl(params: {
  repoInput: string;
  pluginName: string;
  version: string;
  buildId: string;
  sha256: string;
  slug: string;
  assetName?: string;
  prerelease?: boolean;
  bundledSlidersCount: number;
  releaseNotes: string;
}): string | null {
  const normalized = normalizeGitHubRepo(params.repoInput);
  if (!normalized.ok) return null;
  const tag = `v${params.version.trim()}`;
  const title = `${params.pluginName.trim() || 'ProSliders'} ${tag}`;
  const body = buildGitHubReleaseBody(params);
  const qs = new URLSearchParams({
    tag,
    title,
    body,
  });
  if (params.prerelease) {
    qs.set('prerelease', '1');
  }
  return `https://github.com/${normalized.repo}/releases/new?${qs.toString()}`;
}

export async function fetchGitHubReleasesList(
  repoInput: string,
  options?: {
    token?: string;
    includePrereleases?: boolean;
    perPage?: number;
  }
): Promise<GitHubReleaseSummary[]> {
  const normalized = normalizeGitHubRepo(repoInput);
  if (!normalized.ok) {
    throw new Error(normalized.message);
  }

  const perPage = Math.min(20, Math.max(1, options?.perPage ?? 8));
  const endpoint = `https://api.github.com/repos/${normalized.repo}/releases?per_page=${perPage}`;
  const res = await fetch(endpoint, {
    method: 'GET',
    headers: buildGitHubHeaders(options?.token),
  });

  if (res.status === 404) {
    return [];
  }
  if (res.status === 401) {
    throw new Error(
      'GitHub rejected the access token (HTTP 401). Verify your token or clear it for public repositories.'
    );
  }
  if (res.status === 403) {
    const remaining = res.headers.get('x-ratelimit-remaining');
    if (remaining === '0') {
      throw new Error(
        'GitHub API rate limit reached for this browser IP. Enter a session GitHub token above to inspect releases immediately.'
      );
    }
    throw new Error(
      'Access denied by GitHub (HTTP 403). Confirm your token has read access to repository contents and releases.'
    );
  }
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`GitHub API error (${res.status}): ${text || res.statusText}`);
  }

  const rawList = (await res.json()) as RawGitHubReleaseItem[];
  if (!Array.isArray(rawList)) {
    return [];
  }

  const includePrereleases = Boolean(options?.includePrereleases);
  return rawList
    .filter((item) => !item.draft && (includePrereleases || !item.prerelease))
    .map((item) => mapGitHubRelease(item, normalized.releasesUrl));
}

export async function fetchLatestGitHubRelease(
  repoInput: string,
  token?: string
): Promise<GitHubReleaseSummary | null> {
  const normalized = normalizeGitHubRepo(repoInput);
  if (!normalized.ok) {
    throw new Error(normalized.message);
  }

  const res = await fetch(normalized.apiUrl, {
    method: 'GET',
    headers: buildGitHubHeaders(token),
  });

  if (res.status === 404) {
    return null;
  }
  if (res.status === 401) {
    throw new Error(
      'GitHub rejected the access token (HTTP 401). Verify your token or clear it for public repositories.'
    );
  }
  if (res.status === 403) {
    const remaining = res.headers.get('x-ratelimit-remaining');
    if (remaining === '0') {
      throw new Error(
        'GitHub API rate limit reached for this browser IP. Enter a GitHub token above to check immediately.'
      );
    }
    throw new Error(
      'Access denied by GitHub (HTTP 403). Confirm your token has read access to repository contents and releases.'
    );
  }
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`GitHub API error (${res.status}): ${text || res.statusText}`);
  }

  const data = (await res.json()) as RawGitHubReleaseItem;
  return mapGitHubRelease(data, normalized.releasesUrl);
}

export async function buildGitHubReleaseBundleZip(params: {
  slug: string;
  assetName?: string;
  pluginName: string;
  version: string;
  buildId: string;
  bundledSlidersCount: number;
  releaseNotes: string;
  pluginZipBytes: Uint8Array;
}): Promise<{ bundleBytes: Uint8Array; sha256: string; releaseBody: string }> {
  const { default: JSZip } = await import('jszip');
  const slug = sanitizePluginSlug(params.slug);
  const primaryAsset = resolvePrimaryGitHubAssetName(slug, params.assetName);
  const versionedAsset = `${slug}-v${params.version.trim()}.zip`;
  const sha256 = await computeSha256Hex(params.pluginZipBytes);
  const releaseBody = buildGitHubReleaseBody({
    pluginName: params.pluginName,
    version: params.version,
    buildId: params.buildId,
    sha256,
    slug,
    assetName: primaryAsset,
    bundledSlidersCount: params.bundledSlidersCount,
    releaseNotes: params.releaseNotes,
  });

  const bundle = new JSZip();
  bundle.file(primaryAsset, params.pluginZipBytes, { compression: 'STORE' });
  if (versionedAsset !== primaryAsset) {
    bundle.file(versionedAsset, params.pluginZipBytes, {
      compression: 'STORE',
    });
  }
  const checksumLines = [
    `${sha256}  ${primaryAsset}`,
    ...(versionedAsset !== primaryAsset ? [`${sha256}  ${versionedAsset}`] : []),
  ];
  bundle.file('SHA256SUMS.txt', `${checksumLines.join('\n')}\n`);
  bundle.file('RELEASE-NOTES.md', `${releaseBody}\n`);

  const bundleBytes = await bundle.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
  return { bundleBytes, sha256, releaseBody };
}

async function uploadGitHubReleaseAsset(params: {
  uploadBaseUrl: string;
  assetName: string;
  token: string;
  data: Uint8Array;
  contentType: string;
}): Promise<void> {
  const cleanBase = params.uploadBaseUrl.replace(/\{[^}]*\}/g, '');
  if (!isTrustedGitHubUploadUrl(cleanBase)) {
    throw new Error('Blocked asset upload: GitHub returned an untrusted upload URL host.');
  }

  const endpoint = `${cleanBase}?name=${encodeURIComponent(params.assetName)}`;
  const bodyCopy = new Uint8Array(params.data.byteLength);
  bodyCopy.set(params.data);

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: buildGitHubHeaders(params.token, {
      'Content-Type': params.contentType,
    }),
    body: bodyCopy,
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(
      `Could not upload "${params.assetName}" to GitHub Release (${res.status}): ${errText || res.statusText}`
    );
  }
}

export async function publishPluginReleaseToGitHub(params: {
  repoInput: string;
  token: string;
  slug: string;
  assetName?: string;
  pluginName: string;
  version: string;
  bundledSlidersCount: number;
  releaseNotes: string;
  keepVersionedArchives: boolean;
  prerelease?: boolean;
  compilePluginZip: () => Promise<{ zipBytes: Uint8Array; buildId: string }>;
  onStep?: (step: GitHubPublishStepId, message: string) => void;
}): Promise<PublishToGitHubResult> {
  const normalized = normalizeGitHubRepo(params.repoInput);
  if (!normalized.ok) {
    throw new Error(normalized.message);
  }
  const cleanToken = params.token.trim();
  if (!cleanToken) {
    throw new Error(
      'Enter an in-memory GitHub personal access token with Contents (Read & Write) permission to publish directly from Studio.'
    );
  }

  const slug = sanitizePluginSlug(params.slug);
  const version = params.version.trim();
  const tagName = `v${version}`;
  const latestZipName = resolvePrimaryGitHubAssetName(slug, params.assetName);
  const versionedZipName = `${slug}-v${version}.zip`;
  const isPrerelease = Boolean(params.prerelease);

  params.onStep?.('compile-and-hash', 'Compiling plugin ZIP and computing SHA-256 digest...');
  const { zipBytes, buildId } = await params.compilePluginZip();
  const sha256 = await computeSha256Hex(zipBytes);
  const releaseBody = buildGitHubReleaseBody({
    pluginName: params.pluginName,
    version,
    buildId,
    sha256,
    slug,
    assetName: latestZipName,
    bundledSlidersCount: params.bundledSlidersCount,
    releaseNotes: params.releaseNotes,
  });

  params.onStep?.('prepare-release', `Creating or updating GitHub Release ${tagName}...`);
  const repoApiBase = `https://api.github.com/repos/${normalized.repo}`;

  interface GitHubReleaseApiResponse {
    id: number;
    html_url: string;
    upload_url: string;
    published_at?: string;
    prerelease?: boolean;
    assets?: Array<{ id: number; name: string }>;
  }

  let releaseData: GitHubReleaseApiResponse | null = null;
  let updatedExistingRelease = false;

  const existingRes = await fetch(
    `${repoApiBase}/releases/tags/${encodeURIComponent(tagName)}`,
    {
      method: 'GET',
      headers: buildGitHubHeaders(cleanToken),
    }
  );

  if (existingRes.ok) {
    const existing = (await existingRes.json()) as GitHubReleaseApiResponse;
    updatedExistingRelease = true;
    const patchRes = await fetch(`${repoApiBase}/releases/${existing.id}`, {
      method: 'PATCH',
      headers: buildGitHubHeaders(cleanToken, {
        'Content-Type': 'application/json; charset=UTF-8',
      }),
      body: JSON.stringify({
        name: `${params.pluginName.trim() || 'ProSliders'} ${tagName}`,
        body: releaseBody,
        draft: false,
        prerelease: isPrerelease,
      }),
    });
    if (!patchRes.ok) {
      const errText = await patchRes.text().catch(() => '');
      throw new Error(
        `Could not update GitHub Release ${tagName} (${patchRes.status}): ${errText || patchRes.statusText}`
      );
    }
    releaseData = (await patchRes.json()) as GitHubReleaseApiResponse;
    if (releaseData && !releaseData.assets && existing.assets) {
      releaseData.assets = existing.assets;
    }
  } else if (existingRes.status === 404) {
    const createRes = await fetch(`${repoApiBase}/releases`, {
      method: 'POST',
      headers: buildGitHubHeaders(cleanToken, {
        'Content-Type': 'application/json; charset=UTF-8',
      }),
      body: JSON.stringify({
        tag_name: tagName,
        name: `${params.pluginName.trim() || 'ProSliders'} ${tagName}`,
        body: releaseBody,
        draft: false,
        prerelease: isPrerelease,
      }),
    });
    if (!createRes.ok) {
      const errText = await createRes.text().catch(() => '');
      if (createRes.status === 401 || createRes.status === 403) {
        throw new Error(
          `GitHub denied release creation (${createRes.status}). Confirm your token has Contents (Read and Write) permission on ${normalized.repo}.`
        );
      }
      throw new Error(
        `Could not create GitHub Release ${tagName} (${createRes.status}): ${errText || createRes.statusText}`
      );
    }
    releaseData = (await createRes.json()) as GitHubReleaseApiResponse;
  } else if (existingRes.status === 401 || existingRes.status === 403) {
    throw new Error(
      `GitHub denied access to ${normalized.repo} (${existingRes.status}). Verify your personal access token has Contents (Read and Write) scope.`
    );
  } else {
    const errText = await existingRes.text().catch(() => '');
    throw new Error(
      `Could not inspect GitHub releases (${existingRes.status}): ${errText || existingRes.statusText}`
    );
  }

  if (!releaseData || !releaseData.id || !releaseData.upload_url) {
    throw new Error('GitHub returned an incomplete release response.');
  }

  const targetNames = new Set<string>([latestZipName]);
  if (params.keepVersionedArchives && versionedZipName !== latestZipName) {
    targetNames.add(versionedZipName);
  }

  const existingAssets = Array.isArray(releaseData.assets) ? releaseData.assets : [];
  for (const existingAsset of existingAssets) {
    if (targetNames.has(existingAsset.name)) {
      const delRes = await fetch(`${repoApiBase}/releases/assets/${existingAsset.id}`, {
        method: 'DELETE',
        headers: buildGitHubHeaders(cleanToken),
      });
      if (!delRes.ok && delRes.status !== 404) {
        throw new Error(
          `Could not replace existing asset "${existingAsset.name}" (${delRes.status}).`
        );
      }
    }
  }

  const uploadedAssets: string[] = [];
  params.onStep?.('upload-assets', `Uploading ${latestZipName} to GitHub Release ${tagName}...`);
  await uploadGitHubReleaseAsset({
    uploadBaseUrl: releaseData.upload_url,
    assetName: latestZipName,
    token: cleanToken,
    data: zipBytes,
    contentType: 'application/zip',
  });
  uploadedAssets.push(latestZipName);

  if (params.keepVersionedArchives && versionedZipName !== latestZipName) {
    params.onStep?.(
      'upload-assets',
      `Uploading ${versionedZipName} to GitHub Release ${tagName}...`
    );
    await uploadGitHubReleaseAsset({
      uploadBaseUrl: releaseData.upload_url,
      assetName: versionedZipName,
      token: cleanToken,
      data: zipBytes,
      contentType: 'application/zip',
    });
    uploadedAssets.push(versionedZipName);
  }

  return {
    releaseId: releaseData.id,
    tagName,
    releaseUrl: releaseData.html_url || normalized.releasesUrl,
    sha256,
    zipSizeBytes: zipBytes.byteLength,
    buildId,
    publishedAt: releaseData.published_at || new Date().toISOString(),
    uploadedAssets,
    updatedExistingRelease,
    prerelease: isPrerelease,
  };
}
