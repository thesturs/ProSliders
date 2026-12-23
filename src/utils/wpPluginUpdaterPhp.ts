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
 * ProSliders Native WordPress Plugin Auto-Updater (Google Drive Manifest + SHA-256)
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

    public function handle_manual_check_request() {
        if ( ! current_user_can( 'update_plugins' ) ) {
            wp_die( esc_html__( 'You do not have permission to check for plugin updates.', '${safeSlug}' ), 403 );
        }
        check_admin_referer( self::CHECK_ACTION );

        $is_network = ! empty( $_GET['network'] ) && is_multisite();
        $redirect_base = $is_network ? network_admin_url( 'plugins.php' ) : admin_url( 'plugins.php' );

        $settings = $this->get_settings();
        $manifest_url = trim( (string) $settings['manifestUrl'] );
        $notice = array(
            'status'           => 'up-to-date',
            'installedVersion' => PROSLIDERS_VERSION,
            'remoteVersion'    => '',
            'message'          => '',
        );

        if ( empty( $settings['enabled'] ) || '' === $manifest_url ) {
            $notice['status'] = 'unconfigured';
            $notice['message'] = 'Google Drive auto-updates are not configured yet. Open ${pluginName} -> Updates to link your Google Drive manifest URL.';
        } else {
            $payload = $this->force_check_now();
            if ( ! empty( $payload['updateAvailable'] ) ) {
                $notice['status'] = 'update-available';
                $notice['remoteVersion'] = ! empty( $payload['remoteVersion'] ) ? (string) $payload['remoteVersion'] : '';
            } elseif ( ! empty( $payload['lastError'] ) ) {
                $notice['status'] = 'error';
                $notice['message'] = (string) $payload['lastError'];
            } else {
                $notice['status'] = 'up-to-date';
                $notice['remoteVersion'] = ! empty( $payload['remoteVersion'] ) ? (string) $payload['remoteVersion'] : PROSLIDERS_VERSION;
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
        $css_class = 'notice-info';
        $text = '';
        $show_admin_link = false;

        if ( 'update-available' === $status ) {
            $css_class = 'notice-info';
            $remote_ver = ! empty( $notice['remoteVersion'] ) ? (string) $notice['remoteVersion'] : 'a newer version';
            $text = sprintf(
                '${pluginName} v%s is available from Google Drive. Use Update now below to install.',
                $remote_ver
            );
        } elseif ( 'up-to-date' === $status ) {
            $css_class = 'notice-success';
            $text = sprintf(
                '${pluginName} v%s is up to date with your Google Drive release feed.',
                PROSLIDERS_VERSION
            );
        } elseif ( 'unconfigured' === $status ) {
            $css_class = 'notice-warning';
            $text = ! empty( $notice['message'] )
                ? (string) $notice['message']
                : 'Google Drive auto-updates are not configured yet.';
            $show_admin_link = current_user_can( 'manage_options' );
        } else {
            $css_class = 'notice-error';
            $text = ! empty( $notice['message'] )
                ? (string) $notice['message']
                : 'Could not check Google Drive for updates.';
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

    public function get_settings() {
        $baked_default = defined( 'PROSLIDERS_DEFAULT_UPDATE_URL' ) ? trim( (string) PROSLIDERS_DEFAULT_UPDATE_URL ) : '';
        if ( '' !== $baked_default ) {
            $normalized_default = self::normalize_drive_manifest_url( $baked_default );
            if ( is_string( $normalized_default ) ) {
                $baked_default = $normalized_default;
            }
        }

        $defaults = array(
            'enabled'         => true,
            'manifestUrl'     => $baked_default,
            'lastDefaultUrl'  => $baked_default,
            'lastCheckedAt'   => '',
            'lastStatus'      => 'idle',
            'lastError'       => '',
            'remoteVersion'   => '',
            'remoteBuildId'   => '',
            'remoteSha256'    => '',
            'remoteUpdatedAt' => '',
            'remoteChangelog' => '',
        );

        $stored = get_option( PROSLIDERS_UPDATER_OPTION_KEY, null );
        if ( ! is_array( $stored ) ) {
            return $defaults;
        }

        $merged = array_merge( $defaults, $stored );
        $merged['enabled'] = ! empty( $merged['enabled'] );
        $prev_default = isset( $stored['lastDefaultUrl'] ) ? trim( (string) $stored['lastDefaultUrl'] ) : '';
        $has_new_baked_url = '' !== $baked_default && $baked_default !== $prev_default;

        // Auto-adopt the baked-in Drive URL on first setup or when upgrading from an unlinked plugin ZIP.
        if ( '' === trim( (string) $merged['manifestUrl'] ) && '' !== $baked_default ) {
            if ( empty( $stored['userClearedUrl'] ) || $has_new_baked_url ) {
                $merged['manifestUrl'] = $baked_default;
                $merged['lastDefaultUrl'] = $baked_default;
                $merged['userClearedUrl'] = false;
                update_option( PROSLIDERS_UPDATER_OPTION_KEY, $merged, false );
            }
        } elseif ( $has_new_baked_url && trim( (string) $merged['manifestUrl'] ) === $prev_default ) {
            $merged['manifestUrl'] = $baked_default;
            $merged['lastDefaultUrl'] = $baked_default;
            update_option( PROSLIDERS_UPDATER_OPTION_KEY, $merged, false );
        }

        return $merged;
    }

    public function save_settings( $enabled, $manifest_url ) {
        $raw_input = trim( (string) $manifest_url );
        $normalized_url = '';
        $was_converted = false;

        if ( '' !== $raw_input ) {
            $normalized = self::normalize_drive_manifest_url( $raw_input );
            if ( is_wp_error( $normalized ) ) {
                return $normalized;
            }
            $normalized_url = $normalized;
            $was_converted = ( $normalized_url !== $raw_input );
        }

        $baked_default = defined( 'PROSLIDERS_DEFAULT_UPDATE_URL' ) ? trim( (string) PROSLIDERS_DEFAULT_UPDATE_URL ) : '';
        $settings = $this->get_settings();
        $settings['enabled'] = (bool) $enabled;
        $settings['manifestUrl'] = $normalized_url;
        $settings['lastDefaultUrl'] = $baked_default;
        $settings['userClearedUrl'] = '' === $normalized_url;
        $settings['lastError'] = '';

        update_option( PROSLIDERS_UPDATER_OPTION_KEY, $settings, false );
        $this->clear_cache();

        $payload = $this->get_status_payload();
        $payload['wasConverted'] = $was_converted;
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

    public function fetch_remote_manifest( $force = false ) {
        $settings = $this->get_settings();
        if ( empty( $settings['enabled'] ) || '' === trim( (string) $settings['manifestUrl'] ) ) {
            return null;
        }
        if ( ! self::is_trusted_drive_url( $settings['manifestUrl'] ) ) {
            return null;
        }

        if ( ! $force ) {
            $cached = get_site_transient( self::TRANSIENT_KEY );
            if ( is_array( $cached ) && isset( $cached['version'] ) ) {
                return $cached;
            }
            if ( 'error' === $cached ) {
                return null;
            }
        }

        $response = wp_remote_get(
            $settings['manifestUrl'],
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
            $settings['lastCheckedAt'] = $now_iso;
            $settings['lastStatus'] = 'error';
            $settings['lastError'] = $response->get_error_message();
            update_option( PROSLIDERS_UPDATER_OPTION_KEY, $settings, false );
            set_site_transient( self::TRANSIENT_KEY, 'error', 900 );
            return null;
        }

        $code = (int) wp_remote_retrieve_response_code( $response );
        $body = (string) wp_remote_retrieve_body( $response );
        if ( 200 !== $code || '' === trim( $body ) ) {
            $settings['lastCheckedAt'] = $now_iso;
            $settings['lastStatus'] = 'error';
            $settings['lastError'] = 'Google Drive returned HTTP ' . $code . '. Verify that link-viewer sharing is enabled on the manifest file.';
            update_option( PROSLIDERS_UPDATER_OPTION_KEY, $settings, false );
            set_site_transient( self::TRANSIENT_KEY, 'error', 900 );
            return null;
        }

        $trimmed_body = ltrim( $body );
        if ( 0 === stripos( $trimmed_body, '<!doctype' ) || 0 === stripos( $trimmed_body, '<html' ) ) {
            $settings['lastCheckedAt'] = $now_iso;
            $settings['lastStatus'] = 'error';
            $settings['lastError'] = 'Google Drive returned an HTML page instead of JSON. Confirm "Anyone with the link (Viewer)" sharing is enabled on your update manifest file.';
            update_option( PROSLIDERS_UPDATER_OPTION_KEY, $settings, false );
            set_site_transient( self::TRANSIENT_KEY, 'error', 900 );
            return null;
        }

        $decoded = json_decode( $body, true );
        if ( is_array( $decoded ) && isset( $decoded['status'] ) && 'initialized' === (string) $decoded['status'] && empty( $decoded['download_url'] ) ) {
            $settings['lastCheckedAt'] = $now_iso;
            $settings['lastStatus'] = 'up-to-date';
            $settings['lastError'] = 'Update manifest is initialized in Google Drive, but no release ZIP has been published yet. Click Publish to Drive in ProSliders Studio to publish your first release.';
            update_option( PROSLIDERS_UPDATER_OPTION_KEY, $settings, false );
            return null;
        }

        if (
            ! is_array( $decoded ) ||
            empty( $decoded['version'] ) ||
            empty( $decoded['download_url'] ) ||
            empty( $decoded['sha256'] ) ||
            ! self::is_trusted_drive_url( $decoded['download_url'] ) ||
            ! preg_match( '/^[a-f0-9]{64}$/i', (string) $decoded['sha256'] )
        ) {
            $settings['lastCheckedAt'] = $now_iso;
            $settings['lastStatus'] = 'error';
            $settings['lastError'] = 'Manifest JSON is invalid or missing required version, Google Drive download URL, or SHA-256 digest.';
            update_option( PROSLIDERS_UPDATER_OPTION_KEY, $settings, false );
            set_site_transient( self::TRANSIENT_KEY, 'error', 900 );
            return null;
        }

        $manifest = array(
            'slug'                  => '${safeSlug}',
            'name'                  => ! empty( $decoded['name'] ) ? sanitize_text_field( (string) $decoded['name'] ) : '${pluginName}',
            'version'               => sanitize_text_field( (string) $decoded['version'] ),
            'build_id'              => ! empty( $decoded['build_id'] ) ? preg_replace( '/[^a-f0-9]/i', '', (string) $decoded['build_id'] ) : '',
            'download_url'          => esc_url_raw( (string) $decoded['download_url'], array( 'https' ) ),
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

        set_site_transient( self::TRANSIENT_KEY, $manifest, self::CACHE_TTL );

        $settings['lastCheckedAt'] = $now_iso;
        $settings['lastStatus'] = $this->is_update_available( $manifest ) ? 'update-available' : 'up-to-date';
        $settings['lastError'] = '';
        $settings['remoteVersion'] = $manifest['version'];
        $settings['remoteBuildId'] = $manifest['build_id'];
        $settings['remoteSha256'] = $manifest['sha256'];
        $settings['remoteUpdatedAt'] = $manifest['last_updated'];
        $settings['remoteChangelog'] = $manifest['changelog'];
        update_option( PROSLIDERS_UPDATER_OPTION_KEY, $settings, false );

        return $manifest;
    }

    public function inject_update_transient( $transient ) {
        if ( ! is_object( $transient ) || empty( $transient->checked ) ) {
            return $transient;
        }

        $settings = $this->get_settings();
        if ( empty( $settings['enabled'] ) || '' === trim( (string) $settings['manifestUrl'] ) ) {
            return $transient;
        }

        $remote = $this->fetch_remote_manifest( false );
        $plugin_file = PROSLIDERS_PLUGIN_BASENAME;

        $item = (object) array(
            'id'           => 'https://drive.google.com/${safeSlug}',
            'slug'         => '${safeSlug}',
            'plugin'       => $plugin_file,
            'new_version'  => is_array( $remote ) && ! empty( $remote['version'] ) ? $remote['version'] : PROSLIDERS_VERSION,
            'url'          => is_array( $remote ) && ! empty( $remote['folder_url'] ) ? $remote['folder_url'] : 'https://drive.google.com',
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
        $info->homepage = ! empty( $remote['folder_url'] ) ? $remote['folder_url'] : 'https://drive.google.com';
        $info->requires = $remote['requires'];
        $info->tested = $remote['tested'];
        $info->requires_php = $remote['requires_php'];
        $info->last_updated = $remote['last_updated'];
        $info->download_link = $remote['download_url'];
        $info->sections = array(
            'description' => '<p>Responsive WordPress drag-and-drop slider plugin distributed directly from your Google Drive release folder with automatic SHA-256 package integrity verification.</p>',
            'changelog'   => $changelog_html,
        );
        return $info;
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

        if ( ! self::is_trusted_drive_url( $package ) ) {
            return new WP_Error(
                'prosliders_untrusted_package_host',
                'Blocked update download: package URL is not on a trusted HTTPS Google Drive host.'
            );
        }

        if ( ! function_exists( 'download_url' ) ) {
            require_once ABSPATH . 'wp-admin/includes/file.php';
        }

        $tmp_file = download_url( $package, 300 );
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
                'Google Drive did not return a valid ZIP archive. Confirm the release ZIP has unlisted read-only link sharing enabled.'
            );
        }

        $actual_hash = @hash_file( 'sha256', $tmp_file );
        $expected_hash = strtolower( (string) $remote['sha256'] );
        if ( ! is_string( $actual_hash ) || ! preg_match( '/^[a-f0-9]{64}$/', $expected_hash ) || ! hash_equals( $expected_hash, strtolower( $actual_hash ) ) ) {
            @unlink( $tmp_file );
            return new WP_Error(
                'prosliders_sha256_mismatch',
                'Update aborted: downloaded ZIP SHA-256 checksum does not match the signed Google Drive release manifest.'
            );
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

        return array(
            'enabled'            => (bool) $settings['enabled'],
            'manifestUrl'        => (string) $settings['manifestUrl'],
            'defaultManifestUrl' => $baked_default,
            'installedVersion'   => PROSLIDERS_VERSION,
            'installedBuildId'   => PROSLIDERS_BUILD_ID,
            'remoteVersion'      => is_array( $remote ) && ! empty( $remote['version'] ) ? (string) $remote['version'] : (string) $settings['remoteVersion'],
            'remoteBuildId'      => is_array( $remote ) && ! empty( $remote['build_id'] ) ? (string) $remote['build_id'] : (string) $settings['remoteBuildId'],
            'remoteSha256'       => is_array( $remote ) && ! empty( $remote['sha256'] ) ? (string) $remote['sha256'] : (string) $settings['remoteSha256'],
            'remoteUpdatedAt'    => is_array( $remote ) && ! empty( $remote['last_updated'] ) ? (string) $remote['last_updated'] : (string) $settings['remoteUpdatedAt'],
            'remoteChangelog'    => is_array( $remote ) && ! empty( $remote['changelog'] ) ? (string) $remote['changelog'] : (string) $settings['remoteChangelog'],
            'updateAvailable'    => $has_update,
            'lastCheckedAt'      => (string) $settings['lastCheckedAt'],
            'lastStatus'         => (string) $settings['lastStatus'],
            'lastError'          => (string) $settings['lastError'],
            'pluginsUrl'         => esc_url_raw( admin_url( 'plugins.php' ) ),
        );
    }
}
`;
}
