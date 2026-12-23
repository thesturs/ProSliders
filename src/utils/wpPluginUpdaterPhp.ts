import type { WordPressPluginConfig } from './wpPluginGenerator';

function escapePhpSingleQuote(str: string): string {
  return str.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

export function generateWordPressPluginUpdaterPhp(
  config: WordPressPluginConfig,
  slug: string
): string {
  const pluginName = escapePhpSingleQuote(config.pluginName || 'ProSliders');
  const authorName = escapePhpSingleQuote(config.authorName || 'ProSliders Team');
  const safeSlug = escapePhpSingleQuote(slug);
  const testedUpTo = escapePhpSingleQuote(config.testedUpTo || '6.7');
  const requiresPhp = escapePhpSingleQuote(config.requiresPhp || '8.0');

  return `<?php
/**
 * ProSliders Native WordPress Plugin Auto-Updater (Google Drive Manifest & GitHub Releases with Optional Automatic Fallback)
 * Loaded in Admin, WP-Cron, REST, and WP-CLI contexts only (zero frontend cost).
 */
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

final class ProSliders_Plugin_Updater {
    const TRANSIENT_KEY = 'prosliders_remote_update_cache';
    const CACHE_TTL     = 21600; // 6 hours
    const CHECK_ACTION  = 'prosliders_check_updates';

    private static $instance = null;

    public static function instance() {
        if ( null === self::$instance ) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    private function __construct() {
        add_filter( 'pre_set_site_transient_update_plugins', array( $this, 'inject_update_transient' ) );
        add_filter( 'plugins_api', array( $this, 'filter_plugins_api' ), 20, 3 );
        add_filter( 'upgrader_pre_download', array( $this, 'verify_and_download_package' ), 10, 4 );
        add_filter( 'upgrader_source_selection', array( $this, 'normalize_extracted_source' ), 10, 4 );
        add_action( 'upgrader_process_complete', array( $this, 'purge_cache_after_upgrade' ), 10, 2 );
        if ( is_admin() ) {
            add_filter( 'plugin_action_links_' . PROSLIDERS_PLUGIN_BASENAME, array( $this, 'add_plugin_action_links' ) );
            add_filter( 'network_admin_plugin_action_links_' . PROSLIDERS_PLUGIN_BASENAME, array( $this, 'add_plugin_action_links' ) );
            add_filter( 'plugin_row_meta', array( $this, 'add_plugin_row_meta' ), 10, 2 );
            add_action( 'admin_post_' . self::CHECK_ACTION, array( $this, 'handle_manual_check_request' ) );
            add_action( 'admin_notices', array( $this, 'render_manual_check_notice' ) );
            add_action( 'network_admin_notices', array( $this, 'render_manual_check_notice' ) );
        }
    }

    public static function normalize_source( $source ) {
        return 'github' === strtolower( trim( (string) $source ) ) ? 'github' : 'google-drive';
    }

    public static function get_secondary_source( $source ) {
        return 'github' === self::normalize_source( $source ) ? 'google-drive' : 'github';
    }

    public static function get_source_label( $source ) {
        return 'github' === self::normalize_source( $source ) ? 'GitHub Releases' : 'Google Drive';
    }

    public function get_manual_check_url() {
        $args = array(
            'action' => self::CHECK_ACTION,
        );
        if ( is_network_admin() ) {
            $args['network'] = '1';
        }
        return wp_nonce_url(
            add_query_arg( $args, admin_url( 'admin-post.php' ) ),
            self::CHECK_ACTION
        );
    }

    public function add_plugin_action_links( $links ) {
        if ( ! is_array( $links ) ) {
            $links = array();
        }
        if ( current_user_can( 'update_plugins' ) ) {
            $links['prosliders_check_updates'] = sprintf(
                '<a href="%s">%s</a>',
                esc_url( $this->get_manual_check_url() ),
                esc_html__( 'Check for updates', '${safeSlug}' )
            );
        }
        return $links;
    }

    public function add_plugin_row_meta( $plugin_meta, $plugin_file ) {
        if ( PROSLIDERS_PLUGIN_BASENAME !== $plugin_file || ! is_array( $plugin_meta ) ) {
            return $plugin_meta;
        }
        if ( current_user_can( 'update_plugins' ) ) {
            $plugin_meta[] = sprintf(
                '<a href="%s">%s</a>',
                esc_url( $this->get_manual_check_url() ),
                esc_html__( 'Check for updates', '${safeSlug}' )
            );
        }
        return $plugin_meta;
    }

    private function is_source_configured( $settings, $source_override = null ) {
        $source = null !== $source_override
            ? self::normalize_source( $source_override )
            : self::normalize_source( isset( $settings['source'] ) ? $settings['source'] : 'google-drive' );
        if ( 'github' === $source ) {
            return '' !== trim( (string) ( isset( $settings['githubRepo'] ) ? $settings['githubRepo'] : '' ) );
        }
        return '' !== trim( (string) ( isset( $settings['manifestUrl'] ) ? $settings['manifestUrl'] : '' ) );
    }

    private function has_any_configured_source( $settings ) {
        $primary = self::normalize_source( isset( $settings['source'] ) ? $settings['source'] : 'google-drive' );
        if ( $this->is_source_configured( $settings, $primary ) ) {
            return true;
        }
        if ( ! empty( $settings['fallbackEnabled'] ) ) {
            return $this->is_source_configured( $settings, self::get_secondary_source( $primary ) );
        }
        return false;
    }

    public function handle_manual_check_request() {
        if ( ! current_user_can( 'update_plugins' ) ) {
            wp_die( esc_html__( 'You do not have permission to check for plugin updates.', '${safeSlug}' ), 403 );
        }
        check_admin_referer( self::CHECK_ACTION );

        $is_network = ! empty( $_GET['network'] ) && is_multisite();
        $redirect_base = $is_network ? network_admin_url( 'plugins.php' ) : admin_url( 'plugins.php' );

        $settings = $this->get_settings();
        $source = self::normalize_source( $settings['source'] );

        $notice = array(
            'status'           => 'up-to-date',
            'source'           => $source,
            'usedFallback'     => false,
            'installedVersion' => PROSLIDERS_VERSION,
            'remoteVersion'    => '',
            'message'          => '',
        );

        if ( empty( $settings['enabled'] ) || ! $this->has_any_configured_source( $settings ) ) {
            $notice['status'] = 'unconfigured';
            $notice['message'] = 'github' === $source
                ? 'GitHub Releases auto-updates are not configured yet. Open ${pluginName} -> Updates to enter your GitHub repository (owner/repo).'
                : 'Google Drive auto-updates are not configured yet. Open ${pluginName} -> Updates to link your Google Drive manifest URL.';
        } else {
            $payload = $this->force_check_now();
            $active_source = ! empty( $payload['activeSource'] ) ? self::normalize_source( $payload['activeSource'] ) : $source;
            $used_fallback = ! empty( $payload['usedFallback'] );
            $notice['source'] = $active_source;
            $notice['usedFallback'] = $used_fallback;
            $source_label = self::get_source_label( $active_source ) . ( $used_fallback ? ' (automatic fallback)' : '' );

            if ( ! empty( $payload['updateAvailable'] ) ) {
                $notice['status'] = 'update-available';
                $notice['remoteVersion'] = ! empty( $payload['remoteVersion'] ) ? (string) $payload['remoteVersion'] : '';
            } elseif ( ! empty( $payload['lastError'] ) ) {
                $notice['status'] = 'error';
                $notice['message'] = (string) $payload['lastError'];
            } else {
                $notice['status'] = 'up-to-date';
                $notice['remoteVersion'] = ! empty( $payload['remoteVersion'] ) ? (string) $payload['remoteVersion'] : PROSLIDERS_VERSION;
                $notice['message'] = sprintf(
                    '${pluginName} v%s is up to date with %s.',
                    PROSLIDERS_VERSION,
                    $source_label
                );
            }
        }

        $user_id = get_current_user_id();
        if ( $user_id > 0 ) {
            set_transient( 'prosliders_check_notice_' . $user_id, $notice, 60 );
        }

        wp_safe_redirect( add_query_arg( 'prosliders_checked', '1', $redirect_base ) );
        exit;
    }

    public function render_manual_check_notice() {
        $screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
        if ( ! $screen || ! in_array( $screen->id, array( 'plugins', 'plugins-network' ), true ) ) {
            return;
        }
        $user_id = get_current_user_id();
        if ( $user_id <= 0 ) {
            return;
        }
        $transient_key = 'prosliders_check_notice_' . $user_id;
        $notice = get_transient( $transient_key );
        if ( ! is_array( $notice ) || empty( $notice['status'] ) ) {
            return;
        }
        delete_transient( $transient_key );

        $status = (string) $notice['status'];
        $used_fallback = ! empty( $notice['usedFallback'] );
        $source_label = self::get_source_label( isset( $notice['source'] ) ? $notice['source'] : 'google-drive' )
            . ( $used_fallback ? ' (automatic fallback)' : '' );
        $css_class = 'notice-info';
        $text = '';
        $show_admin_link = false;

        if ( 'update-available' === $status ) {
            $css_class = 'notice-info';
            $remote_ver = ! empty( $notice['remoteVersion'] ) ? (string) $notice['remoteVersion'] : 'a newer version';
            $text = sprintf(
                '${pluginName} v%s is available from %s. Use Update now below to install.',
                $remote_ver,
                $source_label
            );
        } elseif ( 'up-to-date' === $status ) {
            $css_class = 'notice-success';
            $text = ! empty( $notice['message'] )
                ? (string) $notice['message']
                : sprintf( '${pluginName} v%s is up to date with %s.', PROSLIDERS_VERSION, $source_label );
        } elseif ( 'unconfigured' === $status ) {
            $css_class = 'notice-warning';
            $text = ! empty( $notice['message'] )
                ? (string) $notice['message']
                : 'Auto-updates are not configured yet.';
            $show_admin_link = current_user_can( 'manage_options' );
        } else {
            $css_class = 'notice-error';
            $text = ! empty( $notice['message'] )
                ? (string) $notice['message']
                : sprintf( 'Could not check %s for updates.', $source_label );
            $show_admin_link = current_user_can( 'manage_options' );
        }

        echo '<div class="notice ' . esc_attr( $css_class ) . ' is-dismissible"><p>';
        echo '<strong>' . esc_html( '${pluginName}' ) . ':</strong> ' . esc_html( $text );
        if ( $show_admin_link ) {
            echo ' <a href="' . esc_url( admin_url( 'admin.php?page=${safeSlug}' ) ) . '">' . esc_html__( 'Open ${pluginName}', '${safeSlug}' ) . '</a>';
        }
        echo '</p></div>';
    }

    public static function is_trusted_drive_url( $url ) {
        $url = trim( (string) $url );
        if ( '' === $url ) {
            return false;
        }
        $parts = wp_parse_url( $url );
        if ( ! is_array( $parts ) || empty( $parts['scheme'] ) || empty( $parts['host'] ) ) {
            return false;
        }
        if ( 'https' !== strtolower( (string) $parts['scheme'] ) ) {
            return false;
        }
        $host = strtolower( (string) $parts['host'] );
        $allowed_hosts = array(
            'drive.google.com',
            'drive.usercontent.google.com',
            'docs.google.com',
        );
        return in_array( $host, $allowed_hosts, true );
    }

    public static function is_trusted_github_url( $url ) {
        $url = trim( (string) $url );
        if ( '' === $url ) {
            return false;
        }
        $parts = wp_parse_url( $url );
        if ( ! is_array( $parts ) || empty( $parts['scheme'] ) || empty( $parts['host'] ) ) {
            return false;
        }
        if ( 'https' !== strtolower( (string) $parts['scheme'] ) ) {
            return false;
        }
        $host = strtolower( (string) $parts['host'] );
        $allowed_hosts = array(
            'api.github.com',
            'github.com',
            'objects.githubusercontent.com',
            'release-assets.githubusercontent.com',
            'codeload.github.com',
        );
        return in_array( $host, $allowed_hosts, true );
    }

    public static function normalize_github_repo( $raw ) {
        $trimmed = trim( (string) $raw );
        if ( '' === $trimmed ) {
            return '';
        }

        $owner = '';
        $repo = '';

        if ( preg_match( '/^[a-zA-Z][a-zA-Z0-9+.-]*:\\/\\//', $trimmed ) ) {
            $parts = wp_parse_url( $trimmed );
            if ( ! is_array( $parts ) || empty( $parts['scheme'] ) || empty( $parts['host'] ) ) {
                return new WP_Error(
                    'invalid_github_repo',
                    'Enter a valid GitHub repository (owner/repo) or HTTPS github.com URL.',
                    array( 'status' => 400 )
                );
            }
            if ( 'https' !== strtolower( (string) $parts['scheme'] ) ) {
                return new WP_Error(
                    'invalid_github_repo',
                    'GitHub repository URLs must use HTTPS (https://github.com/owner/repo).',
                    array( 'status' => 400 )
                );
            }
            $host = strtolower( (string) $parts['host'] );
            if ( 'github.com' !== $host && 'www.github.com' !== $host ) {
                return new WP_Error(
                    'invalid_github_repo',
                    'Only github.com repository URLs or owner/repo identifiers are allowed.',
                    array( 'status' => 400 )
                );
            }
            $path = isset( $parts['path'] ) ? trim( (string) $parts['path'], '/' ) : '';
            $segments = '' !== $path ? explode( '/', $path ) : array();
            if ( count( $segments ) < 2 ) {
                return new WP_Error(
                    'invalid_github_repo',
                    'Include both owner and repository name (e.g. https://github.com/owner/repo).',
                    array( 'status' => 400 )
                );
            }
            $owner = (string) $segments[0];
            $repo = preg_replace( '/\\.git$/i', '', (string) $segments[1] );
        } else {
            $cleaned = trim( $trimmed, '/' );
            $cleaned = preg_replace( '/^(?:www\\.)?github\\.com\\//i', '', $cleaned );
            $segments = '' !== $cleaned ? explode( '/', $cleaned ) : array();
            if ( count( $segments ) < 2 ) {
                return new WP_Error(
                    'invalid_github_repo',
                    'Use owner/repo format (for example, acme/prosliders) or paste a github.com URL.',
                    array( 'status' => 400 )
                );
            }
            $owner = (string) $segments[0];
            $repo = preg_replace( '/\\.git$/i', '', (string) $segments[1] );
        }

        if (
            ! preg_match( '/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,38})$/', $owner ) ||
            ! preg_match( '/^[a-zA-Z0-9._-]{1,100}$/', $repo ) ||
            '.' === $repo ||
            '..' === $repo ||
            false !== strpos( $repo, '..' )
        ) {
            return new WP_Error(
                'invalid_github_repo',
                'Invalid GitHub owner or repository name. Use owner/repo format.',
                array( 'status' => 400 )
            );
        }

        return $owner . '/' . $repo;
    }

    public static function sanitize_github_asset_name( $raw ) {
        $trimmed = trim( (string) $raw );
        if ( '' === $trimmed ) {
            return '';
        }
        $base = basename( str_replace( '\\\\', '/', $trimmed ) );
        $cleaned = preg_replace( '/[^a-zA-Z0-9._-]/', '-', $base );
        $cleaned = preg_replace( '/\\.{2,}/', '.', (string) $cleaned );
        if ( '' === $cleaned || '.' === $cleaned || '.zip' === strtolower( $cleaned ) ) {
            return '';
        }
        if ( '.zip' !== strtolower( substr( $cleaned, -4 ) ) ) {
            $cleaned .= '.zip';
        }
        return $cleaned;
    }

    public static function normalize_drive_manifest_url( $url ) {
        $url = trim( (string) $url );
        if ( '' === $url ) {
            return '';
        }
        $parts = wp_parse_url( $url );
        if ( ! is_array( $parts ) || empty( $parts['scheme'] ) || empty( $parts['host'] ) ) {
            return new WP_Error(
                'invalid_manifest_url',
                'Enter a valid HTTPS Google Drive link.',
                array( 'status' => 400 )
            );
        }
        if ( 'https' !== strtolower( (string) $parts['scheme'] ) ) {
            return new WP_Error(
                'invalid_manifest_url',
                'Update Manifest URL must use HTTPS (drive.google.com or drive.usercontent.google.com).',
                array( 'status' => 400 )
            );
        }
        $host = strtolower( (string) $parts['host'] );
        $allowed_hosts = array(
            'drive.google.com',
            'drive.usercontent.google.com',
            'docs.google.com',
        );
        if ( ! in_array( $host, $allowed_hosts, true ) ) {
            return new WP_Error(
                'invalid_manifest_url',
                'Update Manifest URL must be a trusted Google Drive HTTPS link (drive.google.com or drive.usercontent.google.com).',
                array( 'status' => 400 )
            );
        }

        $path = isset( $parts['path'] ) ? (string) $parts['path'] : '';
        if ( preg_match( '/\\/drive\\/(?:u\\/\\d+\\/)?folders\\//i', $path ) || false !== stripos( $path, '/folderview' ) ) {
            return new WP_Error(
                'invalid_manifest_folder_url',
                'That looks like a Google Drive folder link. Paste the share link for prosliders-update-manifest.json instead.',
                array( 'status' => 400 )
            );
        }

        $file_id = '';
        if ( preg_match( '/\\/(?:file\\/)?d\\/([a-zA-Z0-9_-]{10,128})(?:\\/|$)/', $path, $m ) ) {
            $file_id = $m[1];
        } elseif ( ! empty( $parts['query'] ) ) {
            $query_args = array();
            parse_str( (string) $parts['query'], $query_args );
            if ( ! empty( $query_args['id'] ) && preg_match( '/^[a-zA-Z0-9_-]{10,128}$/', (string) $query_args['id'] ) ) {
                $file_id = (string) $query_args['id'];
            }
        }

        if ( '' === $file_id ) {
            return new WP_Error(
                'invalid_manifest_url',
                'Could not find a valid Google Drive file ID (10-128 characters) in that link. Paste a Google Drive file share link or direct download URL.',
                array( 'status' => 400 )
            );
        }

        return 'https://drive.google.com/uc?export=download&id=' . rawurlencode( $file_id );
    }

    private function get_github_token( $settings = null ) {
        if ( defined( 'PROSLIDERS_GITHUB_TOKEN' ) && is_string( PROSLIDERS_GITHUB_TOKEN ) ) {
            $const_token = trim( PROSLIDERS_GITHUB_TOKEN );
            if ( '' !== $const_token && ! preg_match( '/[\\r\\n]/', $const_token ) ) {
                return $const_token;
            }
        }
        if ( is_array( $settings ) && ! empty( $settings['githubToken'] ) && is_string( $settings['githubToken'] ) ) {
            $opt_token = trim( $settings['githubToken'] );
            if ( '' !== $opt_token && ! preg_match( '/[\\r\\n]/', $opt_token ) ) {
                return $opt_token;
            }
        }
        return '';
    }

    private function has_github_token_constant() {
        return defined( 'PROSLIDERS_GITHUB_TOKEN' ) && is_string( PROSLIDERS_GITHUB_TOKEN ) && '' !== trim( PROSLIDERS_GITHUB_TOKEN );
    }

    public function get_settings() {
        $baked_source = defined( 'PROSLIDERS_DEFAULT_UPDATE_SOURCE' )
            ? self::normalize_source( PROSLIDERS_DEFAULT_UPDATE_SOURCE )
            : 'google-drive';

        $baked_fallback = defined( 'PROSLIDERS_DEFAULT_UPDATE_FALLBACK' )
            ? (bool) PROSLIDERS_DEFAULT_UPDATE_FALLBACK
            : false;

        $baked_default = defined( 'PROSLIDERS_DEFAULT_UPDATE_URL' ) ? trim( (string) PROSLIDERS_DEFAULT_UPDATE_URL ) : '';
        if ( '' !== $baked_default ) {
            $normalized_default = self::normalize_drive_manifest_url( $baked_default );
            if ( is_string( $normalized_default ) ) {
                $baked_default = $normalized_default;
            }
        }

        $baked_github_repo = defined( 'PROSLIDERS_DEFAULT_GITHUB_REPO' ) ? trim( (string) PROSLIDERS_DEFAULT_GITHUB_REPO ) : '';
        if ( '' !== $baked_github_repo ) {
            $normalized_repo = self::normalize_github_repo( $baked_github_repo );
            if ( is_string( $normalized_repo ) ) {
                $baked_github_repo = $normalized_repo;
            } else {
                $baked_github_repo = '';
            }
        }

        $baked_github_asset = defined( 'PROSLIDERS_DEFAULT_GITHUB_ASSET' )
            ? self::sanitize_github_asset_name( PROSLIDERS_DEFAULT_GITHUB_ASSET )
            : '';

        $baked_github_prereleases = defined( 'PROSLIDERS_DEFAULT_GITHUB_PRERELEASES' )
            ? (bool) PROSLIDERS_DEFAULT_GITHUB_PRERELEASES
            : false;

        $baked_require_sha256 = defined( 'PROSLIDERS_DEFAULT_REQUIRE_SHA256' )
            ? (bool) PROSLIDERS_DEFAULT_REQUIRE_SHA256
            : false;

        $defaults = array(
            'enabled'                => true,
            'source'                 => $baked_source,
            'fallbackEnabled'        => $baked_fallback,
            'activeSource'           => $baked_source,
            'usedFallback'           => false,
            'manifestUrl'            => $baked_default,
            'githubRepo'             => $baked_github_repo,
            'githubAssetName'        => $baked_github_asset,
            'allowGithubPrereleases' => $baked_github_prereleases,
            'requireSha256'          => $baked_require_sha256,
            'githubToken'            => '',
            'lastDefaultSource'      => $baked_source,
            'lastDefaultUrl'         => $baked_default,
            'lastDefaultGithubRepo'  => $baked_github_repo,
            'lastCheckedAt'          => '',
            'lastStatus'             => 'idle',
            'lastError'              => '',
            'remoteVersion'          => '',
            'remoteBuildId'          => '',
            'remoteSha256'           => '',
            'remoteUpdatedAt'        => '',
            'remoteChangelog'        => '',
        );

        $stored = get_option( PROSLIDERS_UPDATER_OPTION_KEY, null );
        $merged = is_array( $stored ) ? array_merge( $defaults, $stored ) : $defaults;
        $merged['enabled'] = ! empty( $merged['enabled'] );
        $merged['source'] = self::normalize_source( isset( $merged['source'] ) ? $merged['source'] : $baked_source );
        $merged['fallbackEnabled'] = ! empty( $merged['fallbackEnabled'] );
        $merged['activeSource'] = self::normalize_source( isset( $merged['activeSource'] ) ? $merged['activeSource'] : $merged['source'] );
        $merged['usedFallback'] = ! empty( $merged['usedFallback'] );
        $merged['githubAssetName'] = self::sanitize_github_asset_name( isset( $merged['githubAssetName'] ) ? $merged['githubAssetName'] : '' );
        $merged['allowGithubPrereleases'] = ! empty( $merged['allowGithubPrereleases'] );
        $merged['requireSha256'] = ! empty( $merged['requireSha256'] );

        if ( is_array( $stored ) ) {
            $dirty = false;
            $prev_default = isset( $stored['lastDefaultUrl'] ) ? trim( (string) $stored['lastDefaultUrl'] ) : '';
            $has_new_baked_url = '' !== $baked_default && $baked_default !== $prev_default;

            // Auto-adopt the baked-in Drive URL on first setup or when upgrading from an unlinked plugin ZIP.
            if ( '' === trim( (string) $merged['manifestUrl'] ) && '' !== $baked_default ) {
                if ( empty( $stored['userClearedUrl'] ) || $has_new_baked_url ) {
                    $merged['manifestUrl'] = $baked_default;
                    $merged['lastDefaultUrl'] = $baked_default;
                    $merged['userClearedUrl'] = false;
                    $dirty = true;
                }
            } elseif ( $has_new_baked_url && trim( (string) $merged['manifestUrl'] ) === $prev_default ) {
                $merged['manifestUrl'] = $baked_default;
                $merged['lastDefaultUrl'] = $baked_default;
                $dirty = true;
            }

            $prev_default_repo = isset( $stored['lastDefaultGithubRepo'] ) ? trim( (string) $stored['lastDefaultGithubRepo'] ) : '';
            $has_new_baked_repo = '' !== $baked_github_repo && $baked_github_repo !== $prev_default_repo;

            // Auto-adopt baked-in GitHub repository when upgrading from an unlinked build.
            if ( '' === trim( (string) $merged['githubRepo'] ) && '' !== $baked_github_repo ) {
                if ( empty( $stored['userClearedGithubRepo'] ) || $has_new_baked_repo ) {
                    $merged['githubRepo'] = $baked_github_repo;
                    $merged['lastDefaultGithubRepo'] = $baked_github_repo;
                    $merged['userClearedGithubRepo'] = false;
                    $dirty = true;
                }
            } elseif ( $has_new_baked_repo && trim( (string) $merged['githubRepo'] ) === $prev_default_repo ) {
                $merged['githubRepo'] = $baked_github_repo;
                $merged['lastDefaultGithubRepo'] = $baked_github_repo;
                $dirty = true;
            }

            // If the stored option had no explicit source yet and the newly upgraded ZIP targets GitHub, adopt it.
            if ( ! isset( $stored['source'] ) && 'github' === $baked_source && '' !== $baked_github_repo && '' === trim( (string) $merged['manifestUrl'] ) ) {
                $merged['source'] = 'github';
                $merged['activeSource'] = 'github';
                $merged['lastDefaultSource'] = 'github';
                $dirty = true;
            }

            if ( $dirty ) {
                update_option( PROSLIDERS_UPDATER_OPTION_KEY, $merged, false );
            }
        }

        // Optional wp-config.php constant overrides take precedence at runtime.
        if ( defined( 'PROSLIDERS_UPDATE_SOURCE' ) && is_string( PROSLIDERS_UPDATE_SOURCE ) && '' !== trim( PROSLIDERS_UPDATE_SOURCE ) ) {
            $merged['source'] = self::normalize_source( PROSLIDERS_UPDATE_SOURCE );
        }
        if ( defined( 'PROSLIDERS_UPDATE_FALLBACK' ) ) {
            $merged['fallbackEnabled'] = (bool) PROSLIDERS_UPDATE_FALLBACK;
        }
        if ( defined( 'PROSLIDERS_UPDATE_URL' ) && is_string( PROSLIDERS_UPDATE_URL ) && '' !== trim( PROSLIDERS_UPDATE_URL ) ) {
            $const_url = self::normalize_drive_manifest_url( PROSLIDERS_UPDATE_URL );
            if ( is_string( $const_url ) ) {
                $merged['manifestUrl'] = $const_url;
            }
        }
        if ( defined( 'PROSLIDERS_GITHUB_REPO' ) && is_string( PROSLIDERS_GITHUB_REPO ) && '' !== trim( PROSLIDERS_GITHUB_REPO ) ) {
            $const_repo = self::normalize_github_repo( PROSLIDERS_GITHUB_REPO );
            if ( is_string( $const_repo ) ) {
                $merged['githubRepo'] = $const_repo;
            }
        }
        if ( defined( 'PROSLIDERS_GITHUB_ASSET' ) && is_string( PROSLIDERS_GITHUB_ASSET ) && '' !== trim( PROSLIDERS_GITHUB_ASSET ) ) {
            $merged['githubAssetName'] = self::sanitize_github_asset_name( PROSLIDERS_GITHUB_ASSET );
        }
        if ( defined( 'PROSLIDERS_GITHUB_PRERELEASES' ) ) {
            $merged['allowGithubPrereleases'] = (bool) PROSLIDERS_GITHUB_PRERELEASES;
        }
        if ( defined( 'PROSLIDERS_REQUIRE_SHA256' ) ) {
            $merged['requireSha256'] = (bool) PROSLIDERS_REQUIRE_SHA256;
        }

        return $merged;
    }

    public function save_settings( $enabled, $manifest_url, $source = null, $github_repo = null, $github_token = null, $clear_github_token = false, $fallback_enabled = null, $github_asset_name = null, $allow_github_prereleases = null, $require_sha256 = null ) {
        $settings = $this->get_settings();
        $next_source = null !== $source
            ? self::normalize_source( $source )
            : self::normalize_source( $settings['source'] );
        $next_fallback = null !== $fallback_enabled
            ? (bool) $fallback_enabled
            : ! empty( $settings['fallbackEnabled'] );

        $raw_input = trim( (string) $manifest_url );
        $normalized_url = '';
        $was_converted = false;

        if ( '' !== $raw_input ) {
            $normalized = self::normalize_drive_manifest_url( $raw_input );
            if ( is_wp_error( $normalized ) ) {
                if ( 'google-drive' === $next_source || $next_fallback ) {
                    return $normalized;
                }
                $normalized_url = (string) $settings['manifestUrl'];
            } else {
                $normalized_url = $normalized;
                $was_converted = ( $normalized_url !== $raw_input );
            }
        }

        $normalized_repo = (string) $settings['githubRepo'];
        $repo_was_converted = false;
        if ( null !== $github_repo ) {
            $raw_repo = trim( (string) $github_repo );
            if ( '' === $raw_repo ) {
                $normalized_repo = '';
            } else {
                $parsed_repo = self::normalize_github_repo( $raw_repo );
                if ( is_wp_error( $parsed_repo ) ) {
                    if ( 'github' === $next_source || $next_fallback ) {
                        return $parsed_repo;
                    }
                } else {
                    $normalized_repo = $parsed_repo;
                    $repo_was_converted = ( $normalized_repo !== $raw_repo );
                }
            }
        }

        if ( ! empty( $clear_github_token ) ) {
            $settings['githubToken'] = '';
        } elseif ( is_string( $github_token ) && '' !== trim( $github_token ) ) {
            $clean_token = trim( $github_token );
            if ( preg_match( '/[\\r\\n]/', $clean_token ) || strlen( $clean_token ) > 256 ) {
                return new WP_Error(
                    'invalid_github_token',
                    'GitHub access token format is invalid.',
                    array( 'status' => 400 )
                );
            }
            $settings['githubToken'] = $clean_token;
        }

        $next_asset_name = null !== $github_asset_name
            ? self::sanitize_github_asset_name( $github_asset_name )
            : self::sanitize_github_asset_name( isset( $settings['githubAssetName'] ) ? $settings['githubAssetName'] : '' );
        $next_prereleases = null !== $allow_github_prereleases
            ? (bool) $allow_github_prereleases
            : ! empty( $settings['allowGithubPrereleases'] );
        $next_require_sha256 = null !== $require_sha256
            ? (bool) $require_sha256
            : ! empty( $settings['requireSha256'] );

        $baked_default = defined( 'PROSLIDERS_DEFAULT_UPDATE_URL' ) ? trim( (string) PROSLIDERS_DEFAULT_UPDATE_URL ) : '';
        $baked_repo = defined( 'PROSLIDERS_DEFAULT_GITHUB_REPO' ) ? trim( (string) PROSLIDERS_DEFAULT_GITHUB_REPO ) : '';
        $baked_source = defined( 'PROSLIDERS_DEFAULT_UPDATE_SOURCE' ) ? self::normalize_source( PROSLIDERS_DEFAULT_UPDATE_SOURCE ) : 'google-drive';

        $settings['enabled'] = (bool) $enabled;
        $settings['source'] = $next_source;
        $settings['fallbackEnabled'] = $next_fallback;
        $settings['activeSource'] = $next_source;
        $settings['usedFallback'] = false;
        $settings['manifestUrl'] = $normalized_url;
        $settings['githubRepo'] = $normalized_repo;
        $settings['githubAssetName'] = $next_asset_name;
        $settings['allowGithubPrereleases'] = $next_prereleases;
        $settings['requireSha256'] = $next_require_sha256;
        $settings['lastDefaultSource'] = $baked_source;
        $settings['lastDefaultUrl'] = $baked_default;
        $settings['lastDefaultGithubRepo'] = $baked_repo;
        $settings['userClearedUrl'] = '' === $normalized_url;
        $settings['userClearedGithubRepo'] = '' === $normalized_repo;
        $settings['lastError'] = '';

        update_option( PROSLIDERS_UPDATER_OPTION_KEY, $settings, false );
        $this->clear_cache();

        $payload = $this->get_status_payload();
        $payload['wasConverted'] = ( 'github' === $next_source ) ? $repo_was_converted : $was_converted;
        return $payload;
    }

    public function clear_cache() {
        delete_site_transient( self::TRANSIENT_KEY );
    }

    public function is_update_available( $remote ) {
        if ( ! is_array( $remote ) || empty( $remote['version'] ) ) {
            return false;
        }
        $cmp = version_compare( (string) $remote['version'], PROSLIDERS_VERSION );
        if ( $cmp > 0 ) {
            return true;
        }
        if ( 0 === $cmp && ! empty( $remote['build_id'] ) && (string) $remote['build_id'] !== (string) PROSLIDERS_BUILD_ID ) {
            return true;
        }
        return false;
    }

    private function cache_matches_settings( $cached, $settings ) {
        if ( ! is_array( $cached ) || empty( $cached['version'] ) ) {
            return false;
        }
        $cached_source = ! empty( $cached['source'] ) ? self::normalize_source( $cached['source'] ) : 'google-drive';
        $primary = self::normalize_source( $settings['source'] );
        $secondary = self::get_secondary_source( $primary );

        if ( $cached_source !== $primary ) {
            if ( empty( $settings['fallbackEnabled'] ) || $cached_source !== $secondary ) {
                return false;
            }
        }

        $expected_target = ( 'github' === $cached_source )
            ? trim( (string) $settings['githubRepo'] )
            : trim( (string) $settings['manifestUrl'] );
        if ( ! empty( $cached['target'] ) && '' !== $expected_target && $expected_target !== (string) $cached['target'] ) {
            return false;
        }
        return true;
    }

    private function fetch_from_source( $source, $settings ) {
        if ( 'github' === self::normalize_source( $source ) ) {
            return $this->fetch_github_release( $settings );
        }
        return $this->fetch_drive_manifest( $settings );
    }

    public function fetch_remote_manifest( $force = false ) {
        $settings = $this->get_settings();
        if ( empty( $settings['enabled'] ) || ! $this->has_any_configured_source( $settings ) ) {
            return null;
        }

        if ( ! $force ) {
            $cached = get_site_transient( self::TRANSIENT_KEY );
            if ( $this->cache_matches_settings( $cached, $settings ) ) {
                return $cached;
            }
            if ( 'error' === $cached ) {
                return null;
            }
        }

        $primary = self::normalize_source( $settings['source'] );
        $secondary = self::get_secondary_source( $primary );
        $primary_configured = $this->is_source_configured( $settings, $primary );
        $fallback_ready = ! empty( $settings['fallbackEnabled'] ) && $this->is_source_configured( $settings, $secondary );

        $now_iso = gmdate( 'c' );
        $primary_error = null;
        $manifest = null;
        $used_fallback = false;
        $active_source = $primary;

        if ( $primary_configured ) {
            $res = $this->fetch_from_source( $primary, $settings );
            if ( is_array( $res ) ) {
                $manifest = $res;
            } elseif ( is_wp_error( $res ) ) {
                $primary_error = $res;
            }
        }

        if ( null === $manifest && $fallback_ready ) {
            $fallback_res = $this->fetch_from_source( $secondary, $settings );
            if ( is_array( $fallback_res ) ) {
                $manifest = $fallback_res;
                $used_fallback = true;
                $active_source = $secondary;
                $manifest['used_fallback'] = true;
            } elseif ( is_wp_error( $fallback_res ) ) {
                $p_msg = $primary_error instanceof WP_Error
                    ? $primary_error->get_error_message()
                    : ( self::get_source_label( $primary ) . ' is not configured.' );
                $s_msg = $fallback_res->get_error_message();
                $settings['lastCheckedAt'] = $now_iso;
                $settings['lastStatus'] = 'error';
                $settings['activeSource'] = $primary;
                $settings['usedFallback'] = false;
                $settings['lastError'] = sprintf(
                    'Primary (%s) failed: %s Fallback (%s) also failed: %s',
                    self::get_source_label( $primary ),
                    $p_msg,
                    self::get_source_label( $secondary ),
                    $s_msg
                );
                update_option( PROSLIDERS_UPDATER_OPTION_KEY, $settings, false );
                set_site_transient( self::TRANSIENT_KEY, 'error', 900 );
                return null;
            }
        }

        if ( null === $manifest ) {
            if ( $primary_error instanceof WP_Error ) {
                $is_initialized_only = 'drive_initialized_only' === $primary_error->get_error_code();
                $settings['lastCheckedAt'] = $now_iso;
                $settings['lastStatus'] = $is_initialized_only ? 'up-to-date' : 'error';
                $settings['activeSource'] = $primary;
                $settings['usedFallback'] = false;
                $settings['lastError'] = $primary_error->get_error_message();
                update_option( PROSLIDERS_UPDATER_OPTION_KEY, $settings, false );
                if ( ! $is_initialized_only ) {
                    set_site_transient( self::TRANSIENT_KEY, 'error', 900 );
                }
            }
            return null;
        }

        set_site_transient( self::TRANSIENT_KEY, $manifest, self::CACHE_TTL );

        $settings['lastCheckedAt'] = $now_iso;
        $settings['lastStatus'] = $this->is_update_available( $manifest ) ? 'update-available' : 'up-to-date';
        $settings['activeSource'] = $active_source;
        $settings['usedFallback'] = $used_fallback;
        $settings['lastError'] = '';
        $settings['remoteVersion'] = $manifest['version'];
        $settings['remoteBuildId'] = $manifest['build_id'];
        $settings['remoteSha256'] = $manifest['sha256'];
        $settings['remoteUpdatedAt'] = $manifest['last_updated'];
        $settings['remoteChangelog'] = $manifest['changelog'];
        update_option( PROSLIDERS_UPDATER_OPTION_KEY, $settings, false );

        return $manifest;
    }

    private function fetch_drive_manifest( $settings ) {
        $manifest_url = trim( (string) $settings['manifestUrl'] );
        if ( '' === $manifest_url || ! self::is_trusted_drive_url( $manifest_url ) ) {
            return new WP_Error( 'invalid_drive_url', 'Google Drive manifest URL is missing or untrusted.' );
        }

        $response = wp_remote_get(
            $manifest_url,
            array(
                'timeout'     => 15,
                'redirection' => 5,
                'headers'     => array(
                    'Accept' => 'application/json',
                ),
            )
        );

        $now_iso = gmdate( 'c' );
        if ( is_wp_error( $response ) ) {
            return $response;
        }

        $code = (int) wp_remote_retrieve_response_code( $response );
        $body = (string) wp_remote_retrieve_body( $response );
        if ( 200 !== $code || '' === trim( $body ) ) {
            return new WP_Error(
                'drive_http_error',
                'Google Drive returned HTTP ' . $code . '. Verify that link-viewer sharing is enabled on the manifest file.'
            );
        }

        $trimmed_body = ltrim( $body );
        if ( 0 === stripos( $trimmed_body, '<!doctype' ) || 0 === stripos( $trimmed_body, '<html' ) ) {
            return new WP_Error(
                'drive_html_response',
                'Google Drive returned an HTML page instead of JSON. Confirm "Anyone with the link (Viewer)" sharing is enabled on your update manifest file.'
            );
        }

        $decoded = json_decode( $body, true );
        if ( is_array( $decoded ) && isset( $decoded['status'] ) && 'initialized' === (string) $decoded['status'] && empty( $decoded['download_url'] ) ) {
            return new WP_Error(
                'drive_initialized_only',
                'Update manifest is initialized in Google Drive, but no release ZIP has been published yet. Click Publish to Drive in ProSliders Studio to publish your first release.'
            );
        }

        if (
            ! is_array( $decoded ) ||
            empty( $decoded['version'] ) ||
            empty( $decoded['download_url'] ) ||
            empty( $decoded['sha256'] ) ||
            ! self::is_trusted_drive_url( $decoded['download_url'] ) ||
            ! preg_match( '/^[a-f0-9]{64}$/i', (string) $decoded['sha256'] )
        ) {
            return new WP_Error(
                'drive_invalid_manifest',
                'Manifest JSON is invalid or missing required version, Google Drive download URL, or SHA-256 digest.'
            );
        }

        return array(
            'source'                => 'google-drive',
            'target'                => $manifest_url,
            'used_fallback'         => false,
            'slug'                  => '${safeSlug}',
            'name'                  => ! empty( $decoded['name'] ) ? sanitize_text_field( (string) $decoded['name'] ) : '${pluginName}',
            'version'               => sanitize_text_field( (string) $decoded['version'] ),
            'build_id'              => ! empty( $decoded['build_id'] ) ? preg_replace( '/[^a-f0-9]/i', '', (string) $decoded['build_id'] ) : '',
            'download_url'          => esc_url_raw( (string) $decoded['download_url'], array( 'https' ) ),
            'api_download_url'      => '',
            'sha256'                => strtolower( (string) $decoded['sha256'] ),
            'tested'                => ! empty( $decoded['tested'] ) ? sanitize_text_field( (string) $decoded['tested'] ) : '${testedUpTo}',
            'requires'              => ! empty( $decoded['requires'] ) ? sanitize_text_field( (string) $decoded['requires'] ) : '6.4',
            'requires_php'          => ! empty( $decoded['requires_php'] ) ? sanitize_text_field( (string) $decoded['requires_php'] ) : '${requiresPhp}',
            'bundled_sliders_count' => isset( $decoded['bundled_sliders_count'] ) ? max( 0, intval( $decoded['bundled_sliders_count'] ) ) : 0,
            'changelog'             => ! empty( $decoded['changelog'] ) ? sanitize_textarea_field( (string) $decoded['changelog'] ) : '',
            'last_updated'          => ! empty( $decoded['last_updated'] ) ? sanitize_text_field( (string) $decoded['last_updated'] ) : $now_iso,
            'folder_url'            => ! empty( $decoded['folder_url'] ) && self::is_trusted_drive_url( $decoded['folder_url'] )
                ? esc_url_raw( (string) $decoded['folder_url'], array( 'https' ) )
                : '',
        );
    }

    private function select_github_zip_asset( $assets, $preferred_asset = '' ) {
        if ( ! is_array( $assets ) ) {
            return null;
        }
        $preferred_lower = strtolower( self::sanitize_github_asset_name( $preferred_asset ) );
        $custom_match = null;
        $exact_match = null;
        $prefixed_match = null;
        $first_zip = null;
        $slug_lower = strtolower( '${safeSlug}' );

        foreach ( $assets as $asset ) {
            if ( ! is_array( $asset ) || empty( $asset['name'] ) || empty( $asset['browser_download_url'] ) ) {
                continue;
            }
            $name_lower = strtolower( (string) $asset['name'] );
            if ( '.zip' !== substr( $name_lower, -4 ) ) {
                continue;
            }
            if ( ! self::is_trusted_github_url( (string) $asset['browser_download_url'] ) ) {
                continue;
            }
            if ( '' !== $preferred_lower && $name_lower === $preferred_lower ) {
                $custom_match = $asset;
                break;
            }
            if ( null === $exact_match && $name_lower === $slug_lower . '.zip' ) {
                $exact_match = $asset;
            }
            if ( null === $prefixed_match && 0 === strpos( $name_lower, $slug_lower ) ) {
                $prefixed_match = $asset;
            }
            if ( null === $first_zip ) {
                $first_zip = $asset;
            }
        }

        if ( null !== $custom_match ) {
            return $custom_match;
        }
        if ( null !== $exact_match ) {
            return $exact_match;
        }
        if ( null !== $prefixed_match ) {
            return $prefixed_match;
        }
        return $first_zip;
    }

    private function extract_sha256_from_github_release( $asset, $release_body ) {
        if ( is_array( $asset ) && ! empty( $asset['digest'] ) && is_string( $asset['digest'] ) ) {
            if ( preg_match( '/^sha256:([a-f0-9]{64})$/i', trim( $asset['digest'] ), $m ) ) {
                return strtolower( $m[1] );
            }
        }
        if ( is_string( $release_body ) && '' !== $release_body ) {
            if ( preg_match( '/sha-?256\\s*[:=]\\s*([a-f0-9]{64})/i', $release_body, $m ) ) {
                return strtolower( $m[1] );
            }
        }
        return '';
    }

    private function fetch_github_release( $settings ) {
        $repo_raw = trim( (string) ( isset( $settings['githubRepo'] ) ? $settings['githubRepo'] : '' ) );
        if ( '' === $repo_raw ) {
            return new WP_Error( 'missing_github_repo', 'GitHub repository is not configured.' );
        }
        $repo = self::normalize_github_repo( $repo_raw );
        if ( is_wp_error( $repo ) || '' === $repo ) {
            return is_wp_error( $repo ) ? $repo : new WP_Error( 'invalid_github_repo', 'GitHub repository is invalid.' );
        }

        $allow_prereleases = ! empty( $settings['allowGithubPrereleases'] );
        $api_url = $allow_prereleases
            ? 'https://api.github.com/repos/' . $repo . '/releases?per_page=10'
            : 'https://api.github.com/repos/' . $repo . '/releases/latest';
        $headers = array(
            'Accept'               => 'application/vnd.github+json',
            'X-GitHub-Api-Version' => '2022-11-28',
            'User-Agent'           => 'ProSliders-WordPress-Updater/' . PROSLIDERS_VERSION,
        );
        $token = $this->get_github_token( $settings );
        if ( '' !== $token ) {
            $headers['Authorization'] = 'Bearer ' . $token;
        }

        $response = wp_remote_get(
            $api_url,
            array(
                'timeout'     => 15,
                'redirection' => 5,
                'headers'     => $headers,
            )
        );

        $now_iso = gmdate( 'c' );
        if ( is_wp_error( $response ) ) {
            return $response;
        }

        $code = (int) wp_remote_retrieve_response_code( $response );
        $body = (string) wp_remote_retrieve_body( $response );
        if ( 200 !== $code || '' === trim( $body ) ) {
            $rate_remaining = wp_remote_retrieve_header( $response, 'x-ratelimit-remaining' );
            if ( 404 === $code ) {
                $err_msg = 'No published GitHub Release found for ' . $repo . '. Verify the repository name, publish a release, or add a read-only GitHub token if the repository is private.';
            } elseif ( 401 === $code ) {
                $err_msg = 'GitHub rejected the configured access token (HTTP 401). Update or clear the token in ${pluginName} -> Updates.';
            } elseif ( 403 === $code && '0' === (string) $rate_remaining ) {
                $err_msg = 'GitHub API rate limit reached for this server IP. Wait for reset or configure a read-only GitHub token in ${pluginName} -> Updates.';
            } else {
                $err_msg = 'GitHub Releases API returned HTTP ' . $code . ' for ' . $repo . '.';
            }
            return new WP_Error( 'github_http_error', $err_msg );
        }

        $decoded = json_decode( $body, true );
        if ( $allow_prereleases && is_array( $decoded ) && array_keys( $decoded ) === range( 0, count( $decoded ) - 1 ) ) {
            $selected_release = null;
            foreach ( $decoded as $candidate ) {
                if ( is_array( $candidate ) && empty( $candidate['draft'] ) && ! empty( $candidate['tag_name'] ) ) {
                    $selected_release = $candidate;
                    break;
                }
            }
            $decoded = $selected_release;
        }
        if ( ! is_array( $decoded ) || empty( $decoded['tag_name'] ) ) {
            return new WP_Error( 'github_invalid_release', 'No published GitHub Release with a valid tag_name was found.' );
        }

        $raw_tag = trim( (string) $decoded['tag_name'] );
        $version = ltrim( $raw_tag, 'vV' );
        if ( ! preg_match( '/^[0-9]+\\.[0-9]+(?:\\.[0-9]+)?(?:-[0-9A-Za-z.-]+)?$/', $version ) ) {
            return new WP_Error(
                'github_invalid_tag',
                'GitHub Release tag "' . sanitize_text_field( $raw_tag ) . '" is not a valid version number (expected e.g. v1.9.8).'
            );
        }

        $preferred_asset = isset( $settings['githubAssetName'] ) ? (string) $settings['githubAssetName'] : '';
        $asset = $this->select_github_zip_asset( isset( $decoded['assets'] ) ? $decoded['assets'] : array(), $preferred_asset );
        $download_url = '';
        $api_download_url = '';
        $is_release_asset = false;

        if ( is_array( $asset ) ) {
            $download_url = (string) $asset['browser_download_url'];
            $api_download_url = ! empty( $asset['url'] ) && self::is_trusted_github_url( (string) $asset['url'] )
                ? (string) $asset['url']
                : '';
            $is_release_asset = true;
        } elseif ( ! empty( $decoded['zipball_url'] ) && self::is_trusted_github_url( (string) $decoded['zipball_url'] ) ) {
            $download_url = (string) $decoded['zipball_url'];
            $api_download_url = (string) $decoded['zipball_url'];
        }

        if ( '' === $download_url || ! self::is_trusted_github_url( $download_url ) ) {
            return new WP_Error( 'github_missing_zip', 'GitHub Release does not contain a trusted HTTPS plugin ZIP archive.' );
        }

        $release_body = isset( $decoded['body'] ) ? (string) $decoded['body'] : '';
        $sha256 = $this->extract_sha256_from_github_release( $asset, $release_body );
        $build_id = '';
        if ( preg_match( '/build\\s*id\\s*[:=]\\s*([a-f0-9]{6,16})/i', $release_body, $bm ) ) {
            $build_id = strtolower( $bm[1] );
        }

        $release_url = ! empty( $decoded['html_url'] ) && self::is_trusted_github_url( (string) $decoded['html_url'] )
            ? esc_url_raw( (string) $decoded['html_url'], array( 'https' ) )
            : 'https://github.com/' . $repo . '/releases';

        return array(
            'source'                => 'github',
            'target'                => $repo,
            'used_fallback'         => false,
            'repo'                  => $repo,
            'slug'                  => '${safeSlug}',
            'name'                  => '${pluginName}',
            'version'               => sanitize_text_field( $version ),
            'build_id'              => $build_id,
            'download_url'          => esc_url_raw( $download_url, array( 'https' ) ),
            'api_download_url'      => '' !== $api_download_url ? esc_url_raw( $api_download_url, array( 'https' ) ) : '',
            'is_release_asset'      => $is_release_asset,
            'sha256'                => $sha256,
            'tested'                => '${testedUpTo}',
            'requires'              => '6.4',
            'requires_php'          => '${requiresPhp}',
            'bundled_sliders_count' => 0,
            'changelog'             => '' !== trim( $release_body )
                ? sanitize_textarea_field( $release_body )
                : sprintf( 'GitHub Release %s for %s.', sanitize_text_field( $raw_tag ), $repo ),
            'last_updated'          => ! empty( $decoded['published_at'] ) ? sanitize_text_field( (string) $decoded['published_at'] ) : $now_iso,
            'folder_url'            => $release_url,
        );
    }

    public function inject_update_transient( $transient ) {
        if ( ! is_object( $transient ) || empty( $transient->checked ) ) {
            return $transient;
        }

        $settings = $this->get_settings();
        if ( empty( $settings['enabled'] ) || ! $this->has_any_configured_source( $settings ) ) {
            return $transient;
        }

        $remote = $this->fetch_remote_manifest( false );
        $active_source = is_array( $remote ) && ! empty( $remote['source'] )
            ? self::normalize_source( $remote['source'] )
            : self::normalize_source( $settings['source'] );
        $plugin_file = PROSLIDERS_PLUGIN_BASENAME;

        $default_id = 'github' === $active_source && ! empty( $settings['githubRepo'] )
            ? 'https://github.com/' . $settings['githubRepo']
            : 'https://drive.google.com/${safeSlug}';
        $default_url = 'github' === $active_source && ! empty( $settings['githubRepo'] )
            ? 'https://github.com/' . $settings['githubRepo'] . '/releases'
            : 'https://drive.google.com';

        $item = (object) array(
            'id'           => $default_id,
            'slug'         => '${safeSlug}',
            'plugin'       => $plugin_file,
            'new_version'  => is_array( $remote ) && ! empty( $remote['version'] ) ? $remote['version'] : PROSLIDERS_VERSION,
            'url'          => is_array( $remote ) && ! empty( $remote['folder_url'] ) ? $remote['folder_url'] : $default_url,
            'package'      => is_array( $remote ) && ! empty( $remote['download_url'] ) ? $remote['download_url'] : '',
            'tested'       => is_array( $remote ) && ! empty( $remote['tested'] ) ? $remote['tested'] : '${testedUpTo}',
            'requires_php' => is_array( $remote ) && ! empty( $remote['requires_php'] ) ? $remote['requires_php'] : '${requiresPhp}',
            'requires'     => is_array( $remote ) && ! empty( $remote['requires'] ) ? $remote['requires'] : '6.4',
        );

        if ( is_array( $remote ) && $this->is_update_available( $remote ) ) {
            $transient->response[ $plugin_file ] = $item;
            if ( isset( $transient->no_update[ $plugin_file ] ) ) {
                unset( $transient->no_update[ $plugin_file ] );
            }
        } else {
            // Register in no_update so WordPress 5.5+ displays the native "Enable auto-updates" toggle.
            $transient->no_update[ $plugin_file ] = $item;
            if ( isset( $transient->response[ $plugin_file ] ) ) {
                unset( $transient->response[ $plugin_file ] );
            }
        }

        return $transient;
    }

    public function filter_plugins_api( $result, $action, $args ) {
        if ( 'plugin_information' !== $action || ! is_object( $args ) || empty( $args->slug ) || '${safeSlug}' !== $args->slug ) {
            return $result;
        }

        $remote = $this->fetch_remote_manifest( false );
        if ( ! is_array( $remote ) ) {
            return $result;
        }

        $is_github = ! empty( $remote['source'] ) && 'github' === $remote['source'];
        $changelog_html = '<p>' . nl2br( esc_html( $remote['changelog'] ) ) . '</p>';
        if ( ! empty( $remote['sha256'] ) ) {
            $changelog_html .= '<p><strong>SHA-256 Checksum:</strong> <code>' . esc_html( $remote['sha256'] ) . '</code></p>';
        }
        if ( ! empty( $remote['build_id'] ) ) {
            $changelog_html .= '<p><strong>Build ID:</strong> <code>' . esc_html( $remote['build_id'] ) . '</code></p>';
        }

        $info = new stdClass();
        $info->name = $remote['name'];
        $info->slug = '${safeSlug}';
        $info->version = $remote['version'];
        $info->author = '${authorName}';
        $info->homepage = ! empty( $remote['folder_url'] )
            ? $remote['folder_url']
            : ( $is_github ? 'https://github.com' : 'https://drive.google.com' );
        $info->requires = $remote['requires'];
        $info->tested = $remote['tested'];
        $info->requires_php = $remote['requires_php'];
        $info->last_updated = $remote['last_updated'];
        $info->download_link = $remote['download_url'];
        $info->sections = array(
            'description' => $is_github
                ? '<p>Responsive WordPress drag-and-drop slider plugin distributed directly from GitHub Releases with HTTPS host allowlisting and optional SHA-256 package integrity verification.</p>'
                : '<p>Responsive WordPress drag-and-drop slider plugin distributed directly from your Google Drive release folder with automatic SHA-256 package integrity verification.</p>',
            'changelog'   => $changelog_html,
        );
        return $info;
    }

    private function download_authenticated_github_zip( $remote, $token ) {
        $api_url = ! empty( $remote['api_download_url'] ) ? (string) $remote['api_download_url'] : (string) $remote['download_url'];
        if ( ! self::is_trusted_github_url( $api_url ) ) {
            return new WP_Error(
                'prosliders_untrusted_package_host',
                'Blocked update download: package URL is not on a trusted HTTPS GitHub host.'
            );
        }

        $headers = array(
            'Authorization' => 'Bearer ' . $token,
            'User-Agent'    => 'ProSliders-WordPress-Updater/' . PROSLIDERS_VERSION,
            'Accept'        => ! empty( $remote['is_release_asset'] ) ? 'application/octet-stream' : 'application/vnd.github+json',
        );

        // Do not auto-follow redirects with the Authorization header attached so the token
        // is never forwarded to GitHub's pre-signed object storage host.
        $head_or_redirect = wp_remote_get(
            $api_url,
            array(
                'timeout'     => 60,
                'redirection' => 0,
                'headers'     => $headers,
            )
        );

        if ( is_wp_error( $head_or_redirect ) ) {
            return $head_or_redirect;
        }

        $code = (int) wp_remote_retrieve_response_code( $head_or_redirect );
        if ( in_array( $code, array( 301, 302, 303, 307, 308 ), true ) ) {
            $location = trim( (string) wp_remote_retrieve_header( $head_or_redirect, 'location' ) );
            if ( '' === $location || ! self::is_trusted_github_url( $location ) ) {
                return new WP_Error(
                    'prosliders_untrusted_redirect_host',
                    'Blocked update download: GitHub redirected to an untrusted host.'
                );
            }
            return download_url( $location, 300 );
        }

        if ( 200 !== $code ) {
            return new WP_Error(
                'prosliders_github_download_failed',
                'GitHub returned HTTP ' . $code . ' while downloading the release archive.'
            );
        }

        $tmp_file = wp_tempnam( '${safeSlug}.zip' );
        if ( ! $tmp_file ) {
            return new WP_Error( 'prosliders_tmp_failed', 'Could not create a temporary file for the plugin update.' );
        }
        $body = (string) wp_remote_retrieve_body( $head_or_redirect );
        if ( false === file_put_contents( $tmp_file, $body ) ) {
            @unlink( $tmp_file );
            return new WP_Error( 'prosliders_tmp_write_failed', 'Could not write the downloaded GitHub release ZIP.' );
        }
        return $tmp_file;
    }

    public function verify_and_download_package( $reply, $package, $upgrader, $hook_extra = array() ) {
        if ( false !== $reply || ! is_string( $package ) || '' === $package ) {
            return $reply;
        }

        $remote = $this->fetch_remote_manifest( false );
        if ( ! is_array( $remote ) || empty( $remote['download_url'] ) ) {
            return $reply;
        }

        $is_our_plugin = ( isset( $hook_extra['plugin'] ) && PROSLIDERS_PLUGIN_BASENAME === $hook_extra['plugin'] )
            || ( $package === $remote['download_url'] );

        if ( ! $is_our_plugin ) {
            return $reply;
        }

        $is_github = ! empty( $remote['source'] ) && 'github' === $remote['source'];

        if ( $is_github ) {
            if ( ! self::is_trusted_github_url( $package ) ) {
                return new WP_Error(
                    'prosliders_untrusted_package_host',
                    'Blocked update download: package URL is not on a trusted HTTPS GitHub host.'
                );
            }
        } else {
            if ( ! self::is_trusted_drive_url( $package ) ) {
                return new WP_Error(
                    'prosliders_untrusted_package_host',
                    'Blocked update download: package URL is not on a trusted HTTPS Google Drive host.'
                );
            }
        }

        if ( ! function_exists( 'download_url' ) ) {
            require_once ABSPATH . 'wp-admin/includes/file.php';
        }

        if ( $is_github ) {
            $settings = $this->get_settings();
            $token = $this->get_github_token( $settings );
            $tmp_file = '' !== $token
                ? $this->download_authenticated_github_zip( $remote, $token )
                : download_url( $package, 300 );
        } else {
            $tmp_file = download_url( $package, 300 );
        }

        if ( is_wp_error( $tmp_file ) ) {
            return $tmp_file;
        }

        // Confirm the downloaded artifact is a real ZIP archive (PK header) and not an HTML error page.
        $fh = @fopen( $tmp_file, 'rb' );
        $magic = $fh ? fread( $fh, 2 ) : '';
        if ( $fh ) {
            fclose( $fh );
        }
        if ( 'PK' !== $magic ) {
            @unlink( $tmp_file );
            return new WP_Error(
                'prosliders_invalid_zip_download',
                $is_github
                    ? 'GitHub did not return a valid ZIP archive. Confirm the release includes a valid plugin ZIP and your token has Contents read access for private repositories.'
                    : 'Google Drive did not return a valid ZIP archive. Confirm the release ZIP has unlisted read-only link sharing enabled.'
            );
        }

        $settings = $this->get_settings();
        $require_sha256 = ! empty( $settings['requireSha256'] );
        $expected_hash = isset( $remote['sha256'] ) ? strtolower( trim( (string) $remote['sha256'] ) ) : '';
        if ( ! $is_github || '' !== $expected_hash || $require_sha256 ) {
            $actual_hash = @hash_file( 'sha256', $tmp_file );
            if ( ! is_string( $actual_hash ) || ! preg_match( '/^[a-f0-9]{64}$/', $expected_hash ) || ! hash_equals( $expected_hash, strtolower( $actual_hash ) ) ) {
                @unlink( $tmp_file );
                return new WP_Error(
                    'prosliders_sha256_mismatch',
                    $is_github
                        ? ( '' === $expected_hash
                            ? 'Update aborted: strict SHA-256 verification is enabled, but this GitHub release does not provide a SHA-256 digest.'
                            : 'Update aborted: downloaded GitHub release ZIP SHA-256 checksum does not match the release digest.' )
                        : 'Update aborted: downloaded ZIP SHA-256 checksum does not match the signed Google Drive release manifest.'
                );
            }
        }

        return $tmp_file;
    }

    public function normalize_extracted_source( $source, $remote_source, $upgrader, $hook_extra = array() ) {
        global $wp_filesystem;
        if ( ! isset( $hook_extra['plugin'] ) || PROSLIDERS_PLUGIN_BASENAME !== $hook_extra['plugin'] ) {
            return $source;
        }
        if ( ! is_object( $wp_filesystem ) ) {
            return $source;
        }
        $expected_dir = trailingslashit( $remote_source ) . '${safeSlug}/';
        if ( trailingslashit( $source ) === $expected_dir ) {
            return $source;
        }
        if ( $wp_filesystem->move( $source, $expected_dir, true ) ) {
            return $expected_dir;
        }
        return $source;
    }

    public function purge_cache_after_upgrade( $upgrader, $hook_extra ) {
        if ( ! is_array( $hook_extra ) || empty( $hook_extra['type'] ) || 'plugin' !== $hook_extra['type'] ) {
            return;
        }
        $this->clear_cache();
    }

    public function force_check_now() {
        $this->clear_cache();
        $remote = $this->fetch_remote_manifest( true );
        // Trigger WordPress core to refresh plugin update notices on Plugins -> Installed Plugins.
        delete_site_transient( 'update_plugins' );
        if ( ! function_exists( 'get_plugins' ) && defined( 'ABSPATH' ) && file_exists( ABSPATH . 'wp-admin/includes/plugin.php' ) ) {
            require_once ABSPATH . 'wp-admin/includes/plugin.php';
        }
        if ( ! function_exists( 'wp_update_plugins' ) && defined( 'ABSPATH' ) && defined( 'WPINC' ) && file_exists( ABSPATH . WPINC . '/update.php' ) ) {
            require_once ABSPATH . WPINC . '/update.php';
        }
        if ( function_exists( 'wp_update_plugins' ) ) {
            wp_update_plugins();
        }
        return $this->get_status_payload( $remote );
    }

    public function get_status_payload( $remote_override = null ) {
        $settings = $this->get_settings();
        $remote = is_array( $remote_override ) ? $remote_override : get_site_transient( self::TRANSIENT_KEY );
        $source = self::normalize_source( $settings['source'] );
        if ( ! $this->cache_matches_settings( $remote, $settings ) ) {
            $remote = null;
        }

        $active_source = is_array( $remote ) && ! empty( $remote['source'] )
            ? self::normalize_source( $remote['source'] )
            : self::normalize_source( isset( $settings['activeSource'] ) ? $settings['activeSource'] : $source );
        $used_fallback = is_array( $remote )
            ? ! empty( $remote['used_fallback'] )
            : ! empty( $settings['usedFallback'] );

        $has_update = is_array( $remote )
            ? $this->is_update_available( $remote )
            : ( 'update-available' === $settings['lastStatus'] && '' !== $settings['remoteVersion'] );

        $baked_default = defined( 'PROSLIDERS_DEFAULT_UPDATE_URL' ) ? trim( (string) PROSLIDERS_DEFAULT_UPDATE_URL ) : '';
        if ( '' !== $baked_default ) {
            $norm_def = self::normalize_drive_manifest_url( $baked_default );
            if ( is_string( $norm_def ) ) {
                $baked_default = $norm_def;
            }
        }

        $baked_repo = defined( 'PROSLIDERS_DEFAULT_GITHUB_REPO' ) ? trim( (string) PROSLIDERS_DEFAULT_GITHUB_REPO ) : '';
        if ( '' !== $baked_repo ) {
            $norm_repo = self::normalize_github_repo( $baked_repo );
            $baked_repo = is_string( $norm_repo ) ? $norm_repo : '';
        }

        $baked_asset = defined( 'PROSLIDERS_DEFAULT_GITHUB_ASSET' )
            ? self::sanitize_github_asset_name( PROSLIDERS_DEFAULT_GITHUB_ASSET )
            : '';

        $token_via_constant = $this->has_github_token_constant();
        $has_saved_token = ! empty( $settings['githubToken'] ) && is_string( $settings['githubToken'] );

        // Never expose raw GitHub access tokens to browser responses.
        return array(
            'enabled'                => (bool) $settings['enabled'],
            'source'                 => $source,
            'fallbackEnabled'        => ! empty( $settings['fallbackEnabled'] ),
            'activeSource'           => $active_source,
            'usedFallback'           => $used_fallback,
            'manifestUrl'            => (string) $settings['manifestUrl'],
            'defaultManifestUrl'     => $baked_default,
            'githubRepo'             => (string) $settings['githubRepo'],
            'defaultGithubRepo'      => $baked_repo,
            'githubAssetName'        => (string) ( isset( $settings['githubAssetName'] ) ? $settings['githubAssetName'] : '' ),
            'defaultGithubAssetName' => $baked_asset,
            'allowGithubPrereleases' => ! empty( $settings['allowGithubPrereleases'] ),
            'requireSha256'          => ! empty( $settings['requireSha256'] ),
            'hasGithubToken'         => $token_via_constant || $has_saved_token,
            'githubTokenViaConstant' => $token_via_constant,
            'installedVersion'       => PROSLIDERS_VERSION,
            'installedBuildId'       => PROSLIDERS_BUILD_ID,
            'remoteVersion'          => is_array( $remote ) && ! empty( $remote['version'] ) ? (string) $remote['version'] : (string) $settings['remoteVersion'],
            'remoteBuildId'          => is_array( $remote ) && ! empty( $remote['build_id'] ) ? (string) $remote['build_id'] : (string) $settings['remoteBuildId'],
            'remoteSha256'           => is_array( $remote ) && ! empty( $remote['sha256'] ) ? (string) $remote['sha256'] : (string) $settings['remoteSha256'],
            'remoteUpdatedAt'        => is_array( $remote ) && ! empty( $remote['last_updated'] ) ? (string) $remote['last_updated'] : (string) $settings['remoteUpdatedAt'],
            'remoteChangelog'        => is_array( $remote ) && ! empty( $remote['changelog'] ) ? (string) $remote['changelog'] : (string) $settings['remoteChangelog'],
            'updateAvailable'        => $has_update,
            'lastCheckedAt'          => (string) $settings['lastCheckedAt'],
            'lastStatus'             => (string) $settings['lastStatus'],
            'lastError'              => (string) $settings['lastError'],
            'pluginsUrl'             => esc_url_raw( admin_url( 'plugins.php' ) ),
        );
    }
}
`;
}
