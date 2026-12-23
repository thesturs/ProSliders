import {
  SliderProject,
  WP_PLUGIN_VERSION,
  WP_REQUIRES_PHP,
  WP_TESTED_UP_TO,
} from '../types/slider';
import {
  generateWordPressAdminEditorCss,
  generateWordPressAdminEditorJs,
} from './wpAdminEditorBundle';
import {
  generateGutenbergBlockEditorCss,
  generateGutenbergBlockJs,
} from './wpGutenbergBlockBundle';
import { generateWordPressPluginUpdaterPhp } from './wpPluginUpdaterPhp';
import { minifyCss, minifyJs } from './assetMinifier';
import {
  normalizeGitHubRepo,
  sanitizeGitHubAssetName,
  type UpdateSource,
} from './googleDrivePublisher';

export interface WordPressPluginConfig {
  pluginName: string;
  pluginSlug: string;
  authorName: string;
  version: string;
  testedUpTo: string;
  requiresPhp: string;
  includeAdminEditor: boolean;
  includeGutenbergBlock: boolean;
  includeSS3Importer: boolean;
  includeDynamicGenerator: boolean;
  includeAutoUpdater: boolean;
  updateSource?: UpdateSource;
  updateFallbackEnabled?: boolean;
  updateManifestUrl: string;
  githubRepo?: string;
  githubAssetName?: string;
  allowGithubPrereleases?: boolean;
  requireSha256?: boolean;
  lazyLoadImages: boolean;
  minifyAssets: boolean;
}

export interface GeneratedPluginFile {
  path: string;
  language: 'php' | 'javascript' | 'css' | 'json' | 'text';
  description: string;
  content: string;
  rawSizeBytes?: number;
}

export const DEFAULT_WP_PLUGIN_CONFIG: WordPressPluginConfig = {
  pluginName: 'ProSliders',
  pluginSlug: 'prosliders',
  authorName: 'ProSliders Team',
  version: WP_PLUGIN_VERSION,
  testedUpTo: WP_TESTED_UP_TO,
  requiresPhp: WP_REQUIRES_PHP,
  includeAdminEditor: true,
  includeGutenbergBlock: true,
  includeSS3Importer: true,
  includeDynamicGenerator: true,
  includeAutoUpdater: true,
  updateSource: 'google-drive',
  updateFallbackEnabled: false,
  updateManifestUrl: '',
  githubRepo: '',
  githubAssetName: '',
  allowGithubPrereleases: false,
  requireSha256: false,
  lazyLoadImages: true,
  minifyAssets: true,
};

function escapePhpString(str: string): string {
  return str.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

export function computePluginBuildId(projectsJson: string, version: string): string {
  // Deterministic 32-bit FNV-1a digest so any slider or version change yields a unique build ID
  let hash = 0x811c9dc5;
  const input = `${version}|${projectsJson}`;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function generateWordPressPluginFiles(
  projects: SliderProject[],
  config: WordPressPluginConfig = DEFAULT_WP_PLUGIN_CONFIG
): GeneratedPluginFile[] {
  const slug = config.pluginSlug.replace(/[^a-z0-9-]/gi, '-').toLowerCase() || 'prosliders';
  const pluginName = escapePhpString(config.pluginName);
  const authorName = escapePhpString(config.authorName);
  const rawBundledJson = JSON.stringify(projects, null, 2);
  const bundledJson = config.minifyAssets ? JSON.stringify(projects) : rawBundledJson;
  const buildId = computePluginBuildId(rawBundledJson, config.version);
  const defaultUpdateSource: UpdateSource =
    config.updateSource === 'github' ? 'github' : 'google-drive';
  const defaultUpdateUrl = escapePhpString((config.updateManifestUrl || '').trim());
  const normalizedGithub = config.githubRepo
    ? normalizeGitHubRepo(config.githubRepo)
    : null;
  const defaultGithubRepo = escapePhpString(
    normalizedGithub && normalizedGithub.ok ? normalizedGithub.repo : ''
  );
  const defaultGithubAsset = escapePhpString(
    config.githubAssetName ? sanitizeGitHubAssetName(config.githubAssetName) : ''
  );
  const pluginUpdateUri =
    defaultUpdateSource === 'github' && defaultGithubRepo
      ? `https://github.com/${defaultGithubRepo}`
      : `https://drive.google.com/${slug}`;

  const mainPhp = `<?php
/**
 * Plugin Name:       ${pluginName}
 * Plugin URI:        https://prosliders.local/docs
 * Update URI:        ${pluginUpdateUri}
 * Description:       Responsive WordPress drag-and-drop slider plugin with built-in WP Admin visual editor, Static Overlay layers, full-width boxed content layout, automatic Studio bundle sync on upgrade, Google Drive and GitHub Releases auto-updater with SHA-256 verification, WordPress Media Library integration, dynamic WP_Query/WooCommerce slides, and Smart Slider 3 (.ss3) archive import.
 * Version:           ${config.version}
 * Requires at least: 6.4
 * Tested up to:      ${config.testedUpTo}
 * Requires PHP:      ${config.requiresPhp}
 * Author:            ${authorName}
 * License:           GPLv2 or later
 * Text Domain:       ${slug}
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

define( 'PROSLIDERS_VERSION', '${config.version}' );
define( 'PROSLIDERS_BUILD_ID', '${buildId}' );
define( 'PROSLIDERS_PLUGIN_FILE', __FILE__ );
define( 'PROSLIDERS_PLUGIN_BASENAME', plugin_basename( __FILE__ ) );
define( 'PROSLIDERS_PLUGIN_DIR', plugin_dir_path( __FILE__ ) );
define( 'PROSLIDERS_PLUGIN_URL', plugin_dir_url( __FILE__ ) );
define( 'PROSLIDERS_OPTION_KEY', 'prosliders_sliders' );
define( 'PROSLIDERS_DB_VERSION_KEY', 'prosliders_db_version' );
define( 'PROSLIDERS_BUNDLE_HASH_KEY', 'prosliders_bundle_hash' );
define( 'PROSLIDERS_SYNC_META_KEY', 'prosliders_sync_meta' );
define( 'PROSLIDERS_UPDATER_OPTION_KEY', 'prosliders_updater_settings' );
define( 'PROSLIDERS_DEFAULT_UPDATE_SOURCE', '${defaultUpdateSource}' );
define( 'PROSLIDERS_DEFAULT_UPDATE_FALLBACK', ${config.updateFallbackEnabled ? 'true' : 'false'} );
define( 'PROSLIDERS_DEFAULT_UPDATE_URL', '${defaultUpdateUrl}' );
define( 'PROSLIDERS_DEFAULT_GITHUB_REPO', '${defaultGithubRepo}' );
define( 'PROSLIDERS_DEFAULT_GITHUB_ASSET', '${defaultGithubAsset}' );
define( 'PROSLIDERS_DEFAULT_GITHUB_PRERELEASES', ${config.allowGithubPrereleases ? 'true' : 'false'} );
define( 'PROSLIDERS_DEFAULT_REQUIRE_SHA256', ${config.requireSha256 ? 'true' : 'false'} );

${config.includeSS3Importer ? "require_once PROSLIDERS_PLUGIN_DIR . 'includes/class-ss3-importer.php';" : ''}
${config.includeDynamicGenerator ? "require_once PROSLIDERS_PLUGIN_DIR . 'includes/class-dynamic-generator.php';" : ''}
${
  config.includeAutoUpdater !== false
    ? "if ( is_admin() || wp_doing_cron() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) || ( defined( 'WP_CLI' ) && WP_CLI ) ) {\n    require_once PROSLIDERS_PLUGIN_DIR . 'includes/class-plugin-updater.php';\n}"
    : ''
}

final class ProSliders_Plugin {
    private static $instance = null;
    private $lcp_preload_url = '';

    public static function instance() {
        if ( null === self::$instance ) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    private function __construct() {
        register_activation_hook( __FILE__, array( $this, 'activate' ) );
        add_action( 'init', array( $this, 'maybe_upgrade' ), 5 );
        add_action( 'upgrader_process_complete', array( $this, 'on_upgrader_complete' ), 10, 2 );
        add_action( 'init', array( $this, 'register_shortcode_and_block' ), 10 );
        add_action( 'wp_enqueue_scripts', array( $this, 'register_frontend_assets' ) );
        add_action( 'wp_head', array( $this, 'output_lcp_preload_hint' ), 2 );
        add_action( 'admin_menu', array( $this, 'register_admin_menu' ) );
${config.includeAdminEditor ? "        add_action( 'admin_enqueue_scripts', array( $this, 'enqueue_admin_assets' ) );\n        add_filter( 'plugin_action_links_' . PROSLIDERS_PLUGIN_BASENAME, array( $this, 'add_admin_action_link' ), 5 );" : ''}
        add_action( 'rest_api_init', array( $this, 'register_rest_routes' ) );
${config.includeAutoUpdater !== false ? "        if ( class_exists( 'ProSliders_Plugin_Updater' ) ) {\n            ProSliders_Plugin_Updater::instance();\n        }" : ''}
    }

    public function add_admin_action_link( $links ) {
        if ( ! is_array( $links ) ) {
            $links = array();
        }
        if ( current_user_can( 'manage_options' ) ) {
            $open_link = sprintf(
                '<a href="%s" style="font-weight:600;">%s</a>',
                esc_url( admin_url( 'admin.php?page=${slug}' ) ),
                esc_html__( 'Open ${pluginName}', '${slug}' )
            );
            array_unshift( $links, $open_link );
        }
        return $links;
    }

    private function ensure_updater_loaded() {
        if ( class_exists( 'ProSliders_Plugin_Updater' ) ) {
            return true;
        }
        $updater_file = PROSLIDERS_PLUGIN_DIR . 'includes/class-plugin-updater.php';
        if ( file_exists( $updater_file ) ) {
            require_once $updater_file;
            if ( class_exists( 'ProSliders_Plugin_Updater' ) ) {
                ProSliders_Plugin_Updater::instance();
                return true;
            }
        }
        return false;
    }

    public function get_asset_version( $rel_path ) {
        $full_path = PROSLIDERS_PLUGIN_DIR . ltrim( (string) $rel_path, '/' );
        $mtime = file_exists( $full_path ) ? @filemtime( $full_path ) : false;
        if ( $mtime ) {
            return PROSLIDERS_VERSION . '.' . PROSLIDERS_BUILD_ID . '.' . $mtime;
        }
        return PROSLIDERS_VERSION . '.' . PROSLIDERS_BUILD_ID;
    }

    public function get_bundled_hash() {
        $bundled_path = PROSLIDERS_PLUGIN_DIR . 'data/bundled-sliders.json';
        if ( file_exists( $bundled_path ) ) {
            $md5 = @md5_file( $bundled_path );
            if ( is_string( $md5 ) && '' !== $md5 ) {
                return PROSLIDERS_VERSION . ':' . PROSLIDERS_BUILD_ID . ':' . $md5;
            }
        }
        return PROSLIDERS_VERSION . ':' . PROSLIDERS_BUILD_ID;
    }

    public function read_bundled_sliders() {
        $bundled_path = PROSLIDERS_PLUGIN_DIR . 'data/bundled-sliders.json';
        if ( ! file_exists( $bundled_path ) ) {
            return array();
        }
        $raw = file_get_contents( $bundled_path );
        $decoded = json_decode( (string) $raw, true );
        if ( ! is_array( $decoded ) ) {
            return array();
        }
        $clean = array();
        foreach ( $decoded as $item ) {
            $sanitized = self::sanitize_slider_payload( $item );
            if ( ! is_wp_error( $sanitized ) ) {
                $clean[] = $sanitized;
            }
        }
        return $clean;
    }

    private function flush_plugin_caches() {
        if ( function_exists( 'wp_cache_delete' ) ) {
            wp_cache_delete( PROSLIDERS_OPTION_KEY, 'options' );
            wp_cache_delete( PROSLIDERS_DB_VERSION_KEY, 'options' );
            wp_cache_delete( PROSLIDERS_BUNDLE_HASH_KEY, 'options' );
            wp_cache_delete( PROSLIDERS_SYNC_META_KEY, 'options' );
            wp_cache_delete( 'alloptions', 'options' );
        }
        if ( function_exists( 'opcache_invalidate' ) ) {
            @opcache_invalidate( __FILE__, true );
        }
    }

    public function sync_bundled_sliders( $mode = 'merge', $trigger = 'manual' ) {
        $mode = 'replace' === $mode ? 'replace' : 'merge';
        $bundled = $this->read_bundled_sliders();
        $existing_raw = get_option( PROSLIDERS_OPTION_KEY, null );
        $existing_list = is_array( $existing_raw ) ? $existing_raw : array();

        $updated_count = 0;
        $added_count = 0;
        $final_sliders = array();

        if ( 'replace' === $mode || null === $existing_raw ) {
            $final_sliders = $bundled;
            $added_count = count( $bundled );
        } else {
            // Normalize existing WordPress sliders so new schema fields (layout, staticOverlay) always exist.
            $normalized_existing = array();
            foreach ( $existing_list as $existing_item ) {
                $clean_existing = self::sanitize_slider_payload( $existing_item );
                if ( ! is_wp_error( $clean_existing ) ) {
                    $normalized_existing[] = $clean_existing;
                }
            }

            $bundled_by_id = array();
            $bundled_by_slug = array();
            foreach ( $bundled as $b_idx => $b_slider ) {
                if ( ! empty( $b_slider['id'] ) ) {
                    $bundled_by_id[ (string) $b_slider['id'] ] = $b_idx;
                }
                if ( ! empty( $b_slider['slug'] ) ) {
                    $bundled_by_slug[ (string) $b_slider['slug'] ] = $b_idx;
                }
            }

            $matched_bundled_indices = array();
            foreach ( $normalized_existing as $item ) {
                $match_idx = null;
                if ( ! empty( $item['id'] ) && isset( $bundled_by_id[ (string) $item['id'] ] ) ) {
                    $match_idx = $bundled_by_id[ (string) $item['id'] ];
                } elseif ( ! empty( $item['slug'] ) && isset( $bundled_by_slug[ (string) $item['slug'] ] ) ) {
                    $match_idx = $bundled_by_slug[ (string) $item['slug'] ];
                }

                if ( null !== $match_idx ) {
                    $final_sliders[] = $bundled[ $match_idx ];
                    $matched_bundled_indices[ $match_idx ] = true;
                    $updated_count++;
                } else {
                    // Preserve sliders created directly inside WordPress Admin.
                    $final_sliders[] = $item;
                }
            }

            foreach ( $bundled as $b_idx => $b_slider ) {
                if ( empty( $matched_bundled_indices[ $b_idx ] ) ) {
                    $final_sliders[] = $b_slider;
                    $added_count++;
                }
            }
        }

        update_option( PROSLIDERS_OPTION_KEY, array_values( $final_sliders ), false );
        update_option( PROSLIDERS_DB_VERSION_KEY, PROSLIDERS_VERSION, false );
        update_option( PROSLIDERS_BUNDLE_HASH_KEY, $this->get_bundled_hash(), false );

        $sync_meta = array(
            'syncedAt'     => gmdate( 'c' ),
            'mode'         => $mode,
            'trigger'      => sanitize_key( (string) $trigger ),
            'version'      => PROSLIDERS_VERSION,
            'buildId'      => PROSLIDERS_BUILD_ID,
            'bundledCount' => count( $bundled ),
            'totalCount'   => count( $final_sliders ),
            'updatedCount' => $updated_count,
            'addedCount'   => $added_count,
        );
        update_option( PROSLIDERS_SYNC_META_KEY, $sync_meta, false );
        $this->flush_plugin_caches();

        return array(
            'sliders'  => array_values( $final_sliders ),
            'syncMeta' => $sync_meta,
        );
    }

    public function activate() {
        $this->sync_bundled_sliders( 'merge', 'activate' );
    }

    public function maybe_upgrade() {
        $stored_version = (string) get_option( PROSLIDERS_DB_VERSION_KEY, '' );
        $stored_hash = (string) get_option( PROSLIDERS_BUNDLE_HASH_KEY, '' );
        $current_hash = $this->get_bundled_hash();
        $existing = get_option( PROSLIDERS_OPTION_KEY, null );

        if (
            null === $existing ||
            PROSLIDERS_VERSION !== $stored_version ||
            $current_hash !== $stored_hash
        ) {
            $this->sync_bundled_sliders( 'merge', 'auto-upgrade' );
        }
    }

    public function on_upgrader_complete( $upgrader, $hook_extra ) {
        if ( ! is_array( $hook_extra ) || empty( $hook_extra['type'] ) || 'plugin' !== $hook_extra['type'] ) {
            return;
        }
        $this->flush_plugin_caches();
        $this->sync_bundled_sliders( 'merge', 'plugin-replace' );
    }

    private function register_shared_frontend_handles() {
        if ( ! wp_style_is( 'prosliders-frontend', 'registered' ) ) {
            wp_register_style(
                'prosliders-frontend',
                PROSLIDERS_PLUGIN_URL . 'assets/css/prosliders-frontend.css',
                array(),
                $this->get_asset_version( 'assets/css/prosliders-frontend.css' )
            );
        }

        if ( ! wp_script_is( 'prosliders-frontend', 'registered' ) ) {
            wp_register_script(
                'prosliders-frontend',
                PROSLIDERS_PLUGIN_URL . 'assets/js/prosliders-frontend.js',
                array(),
                $this->get_asset_version( 'assets/js/prosliders-frontend.js' ),
                array( 'in_footer' => true, 'strategy' => 'defer' )
            );
        }
    }

    public function register_frontend_assets() {
        $this->register_shared_frontend_handles();

        // Conditional head enqueueing: load CSS/JS only on pages that actually render a slider
        if ( is_singular() ) {
            $post = get_queried_object();
            if ( $post instanceof WP_Post ) {
                $content = (string) $post->post_content;
                $has_slider = ( function_exists( 'has_block' ) && has_block( 'prosliders/slider', $post ) )
                    || has_shortcode( $content, 'prosliders' )
                    || has_shortcode( $content, 'smartslider3' );

                if ( $has_slider ) {
                    wp_enqueue_style( 'prosliders-frontend' );
                    wp_enqueue_script( 'prosliders-frontend' );
                    $this->detect_lcp_preload_image( $content );
                }
            }
        }
    }

    private function detect_lcp_preload_image( $content ) {
        $target = '';
        if ( preg_match( '/\\[(?:prosliders|smartslider3)[^\\]]*(?:alias|id|slider)=["\\x27]([^"\\x27]+)["\\x27]/i', $content, $m ) ) {
            $target = $m[1];
        } elseif ( preg_match( '/wp:prosliders\\/slider\\s+\\{[^}]*"(?:alias|id|sliderId)"\\s*:\\s*"([^"]+)"/i', $content, $m ) ) {
            $target = $m[1];
        }
        $slider = '' !== $target ? $this->find_slider( $target ) : null;
        if ( ! $slider ) {
            $all = $this->get_sliders();
            $slider = ! empty( $all[0] ) ? $all[0] : null;
        }
        if (
            is_array( $slider ) &&
            ! empty( $slider['slides'][0]['background']['imageUrl'] ) &&
            ( ! isset( $slider['slides'][0]['background']['type'] ) || 'image' === $slider['slides'][0]['background']['type'] )
        ) {
            $safe_url = self::sanitize_safe_url( $slider['slides'][0]['background']['imageUrl'], false );
            if ( '' !== $safe_url && 0 !== strpos( $safe_url, 'data:' ) ) {
                $this->lcp_preload_url = $safe_url;
            }
        }
    }

    public function output_lcp_preload_hint() {
        if ( '' === $this->lcp_preload_url ) {
            return;
        }
        printf(
            '<link rel="preload" as="image" href="%s" fetchpriority="high" />' . "\\n",
            esc_url( $this->lcp_preload_url )
        );
    }
${
  config.includeAdminEditor
    ? `
    public function enqueue_admin_assets( $hook ) {
        if ( 'toplevel_page_${slug}' !== $hook ) {
            return;
        }
        if ( ! current_user_can( 'manage_options' ) ) {
            return;
        }

        wp_enqueue_media();

        wp_enqueue_style(
            'prosliders-admin-editor',
            PROSLIDERS_PLUGIN_URL . 'assets/css/prosliders-admin-editor.css',
            array(),
            $this->get_asset_version( 'assets/css/prosliders-admin-editor.css' )
        );

        wp_enqueue_script(
            'prosliders-admin-editor',
            PROSLIDERS_PLUGIN_URL . 'assets/js/prosliders-admin-editor.js',
            array(),
            $this->get_asset_version( 'assets/js/prosliders-admin-editor.js' ),
            true
        );

        $sync_meta = get_option( PROSLIDERS_SYNC_META_KEY, array() );
        $bundled_sliders = $this->read_bundled_sliders();
        $updater_status = $this->ensure_updater_loaded()
            ? ProSliders_Plugin_Updater::instance()->get_status_payload()
            : null;

        wp_localize_script(
            'prosliders-admin-editor',
            'ProSlidersAdmin',
            array(
                'restUrl'      => esc_url_raw( rest_url( 'prosliders/v1/' ) ),
                'nonce'        => wp_create_nonce( 'wp_rest' ),
                'version'      => PROSLIDERS_VERSION,
                'buildId'      => PROSLIDERS_BUILD_ID,
                'pluginName'   => '${pluginName}',
                'bundledCount' => count( $bundled_sliders ),
                'syncMeta'     => is_array( $sync_meta ) ? $sync_meta : array(),
                'updater'      => $updater_status,
                'pluginsUrl'   => esc_url_raw( admin_url( 'plugins.php' ) ),
                'sliders'      => $this->get_sliders(),
            )
        );
    }`
    : ''
}

    public function register_shortcode_and_block() {
        $this->register_shared_frontend_handles();
        add_shortcode( 'prosliders', array( $this, 'render_shortcode' ) );
        add_shortcode( 'smartslider3', array( $this, 'render_shortcode' ) ); // Seamless migration alias
${
  config.includeGutenbergBlock
    ? `
        if ( function_exists( 'register_block_type' ) ) {
            wp_register_style(
                'prosliders-block-editor',
                PROSLIDERS_PLUGIN_URL . 'assets/css/prosliders-block-editor.css',
                array(),
                $this->get_asset_version( 'assets/css/prosliders-block-editor.css' )
            );

            wp_register_script(
                'prosliders-block-editor',
                PROSLIDERS_PLUGIN_URL . 'assets/js/prosliders-block.js',
                array( 'wp-blocks', 'wp-element', 'wp-components', 'wp-block-editor', 'wp-api-fetch' ),
                $this->get_asset_version( 'assets/js/prosliders-block.js' ),
                true
            );

            wp_localize_script(
                'prosliders-block-editor',
                'ProSlidersBlock',
                array(
                    'adminUrl' => esc_url_raw( admin_url( 'admin.php?page=${slug}' ) ),
                    'version'  => PROSLIDERS_VERSION,
                    'buildId'  => PROSLIDERS_BUILD_ID,
                )
            );

            register_block_type( 'prosliders/slider', array(
                'api_version'     => 3,
                'editor_script'   => 'prosliders-block-editor',
                'editor_style'    => 'prosliders-block-editor',
                'style'           => 'prosliders-frontend',
                'view_script'     => 'prosliders-frontend',
                'render_callback' => array( $this, 'render_block' ),
                'supports'        => array(
                    'align'           => array( 'wide', 'full' ),
                    'anchor'          => true,
                    'customClassName' => true,
                    'spacing'         => array(
                        'margin' => array( 'top', 'bottom' ),
                    ),
                    'html'            => false,
                ),
                'attributes'      => array(
                    'id'                  => array( 'type' => 'string', 'default' => '' ),
                    'alias'               => array( 'type' => 'string', 'default' => '' ),
                    'align'               => array( 'type' => 'string', 'default' => '' ),
                    'layoutMode'          => array( 'type' => 'string', 'default' => '' ),
                    'desktopHeight'       => array( 'type' => 'number', 'default' => 0 ),
                    'tabletHeight'        => array( 'type' => 'number', 'default' => 0 ),
                    'mobileHeight'        => array( 'type' => 'number', 'default' => 0 ),
                    'contentWidthMode'    => array( 'type' => 'string', 'default' => '' ),
                    'contentMaxWidth'     => array( 'type' => 'number', 'default' => 0 ),
                    'forceFullWidth'      => array( 'type' => 'string', 'default' => '' ),
                    'breakoutContainment' => array( 'type' => 'string', 'default' => '' ),
                    'isPreviewExample'    => array( 'type' => 'boolean', 'default' => false ),
                ),
            ) );
        }`
    : ''
}
    }

    public function get_sliders() {
        $sliders = get_option( PROSLIDERS_OPTION_KEY, array() );
        return is_array( $sliders ) ? array_values( $sliders ) : array();
    }

    public function find_slider( $id_or_slug ) {
        foreach ( $this->get_sliders() as $slider ) {
            if (
                ( isset( $slider['id'] ) && (string) $slider['id'] === (string) $id_or_slug ) ||
                ( isset( $slider['slug'] ) && (string) $slider['slug'] === (string) $id_or_slug )
            ) {
                return $slider;
            }
        }
        return null;
    }

    public static function get_theme_content_width() {
        $width = '';
        if ( function_exists( 'wp_get_global_settings' ) ) {
            $wide = wp_get_global_settings( array( 'layout', 'wideSize' ) );
            $content = wp_get_global_settings( array( 'layout', 'contentSize' ) );
            if ( is_string( $wide ) && '' !== trim( $wide ) ) {
                $width = trim( $wide );
            } elseif ( is_string( $content ) && '' !== trim( $content ) ) {
                $width = trim( $content );
            }
        }
        if ( '' === $width && ! empty( $GLOBALS['content_width'] ) && is_numeric( $GLOBALS['content_width'] ) ) {
            $cw = max( 640, min( 1920, intval( $GLOBALS['content_width'] ) ) );
            $width = $cw . 'px';
        }
        if ( ! is_string( $width ) || ! preg_match( '/^\\d+(?:\\.\\d+)?(?:px|rem|em|%)$/i', $width ) ) {
            return '1200px';
        }
        return $width;
    }

    public function render_block( $attributes, $content = '', $block = null ) {
        return $this->render_slider_markup( is_array( $attributes ) ? $attributes : array(), true );
    }

    public function render_shortcode( $atts ) {
        return $this->render_slider_markup( is_array( $atts ) ? $atts : array(), false );
    }

    private function render_slider_markup( $raw_atts, $is_block = false ) {
        $raw_anchor = ( is_array( $raw_atts ) && ! empty( $raw_atts['anchor'] ) )
            ? sanitize_title( (string) $raw_atts['anchor'] )
            : '';

        $atts = shortcode_atts(
            array(
                'id'                  => '',
                'slider'              => '',
                'alias'               => '',
                'align'               => '',
                'layoutMode'          => '',
                'desktopHeight'       => 0,
                'tabletHeight'        => 0,
                'mobileHeight'        => 0,
                'contentWidthMode'    => '',
                'contentMaxWidth'     => 0,
                'forceFullWidth'      => '',
                'force_fullwidth'     => '',
                'breakoutContainment' => '',
                'breakout_mode'       => '',
            ),
            $raw_atts,
            'prosliders'
        );

        $target = ! empty( $atts['id'] ) ? $atts['id'] : ( ! empty( $atts['alias'] ) ? $atts['alias'] : $atts['slider'] );
        $slider = $this->find_slider( $target );

        if ( ! $slider ) {
            return '<!-- ProSliders: Slider not found -->';
        }
${
  config.includeDynamicGenerator
    ? `
        if ( ! empty( $slider['dynamicSource']['enabled'] ) && class_exists( 'ProSliders_Dynamic_Generator' ) ) {
            $slider['slides'] = ProSliders_Dynamic_Generator::generate_slides( $slider );
        }`
    : ''
}

        $desktop_override = intval( $atts['desktopHeight'] );
        if ( $desktop_override > 0 ) {
            $slider['height'] = max( 200, min( 1200, $desktop_override ) );
        }
        $tablet_override = intval( $atts['tabletHeight'] );
        if ( $tablet_override > 0 ) {
            $slider['tabletHeight'] = max( 200, min( 1200, $tablet_override ) );
        }
        $mobile_override = intval( $atts['mobileHeight'] );
        if ( $mobile_override > 0 ) {
            $slider['mobileHeight'] = max( 200, min( 1200, $mobile_override ) );
        }

        $layout = isset( $slider['layout'] ) && is_array( $slider['layout'] ) ? $slider['layout'] : array();
        $cw_mode = sanitize_key( (string) $atts['contentWidthMode'] );
        if ( in_array( $cw_mode, array( 'theme', 'custom' ), true ) ) {
            $layout['contentWidthMode'] = $cw_mode;
        }
        $cw_max = intval( $atts['contentMaxWidth'] );
        if ( $cw_max > 0 ) {
            $layout['contentMaxWidth'] = max( 640, min( 1920, $cw_max ) );
        }
        $layout_override = sanitize_key( (string) $atts['layoutMode'] );
        if ( 'fullwidth' === $layout_override ) {
            $layout['mode'] = 'fullwidth';
        } elseif ( 'boxed' === $layout_override ) {
            $layout['mode'] = 'boxed';
        } elseif ( 'full' === $atts['align'] ) {
            $layout['mode'] = 'fullwidth';
        }

        $force_raw = '' !== trim( (string) $atts['forceFullWidth'] )
            ? (string) $atts['forceFullWidth']
            : (string) $atts['force_fullwidth'];
        $force_key = strtolower( trim( $force_raw ) );
        if ( in_array( $force_key, array( 'on', '1', 'true', 'yes' ), true ) ) {
            $layout['forceFullWidth'] = true;
        } elseif ( in_array( $force_key, array( 'off', '0', 'false', 'no' ), true ) ) {
            $layout['forceFullWidth'] = false;
        }

        $containment_raw = '' !== trim( (string) $atts['breakoutContainment'] )
            ? (string) $atts['breakoutContainment']
            : (string) $atts['breakout_mode'];
        $containment_key = sanitize_key( $containment_raw );
        if ( in_array( $containment_key, array( 'contain', 'force' ), true ) ) {
            $layout['breakoutContainment'] = $containment_key;
        }

        $slider['layout'] = array(
            'mode'                => isset( $layout['mode'] ) && 'fullwidth' === $layout['mode'] ? 'fullwidth' : 'boxed',
            'contentWidthMode'    => isset( $layout['contentWidthMode'] ) && 'custom' === $layout['contentWidthMode'] ? 'custom' : 'theme',
            'contentMaxWidth'     => isset( $layout['contentMaxWidth'] ) ? max( 640, min( 1920, intval( $layout['contentMaxWidth'] ) ) ) : 1200,
            'showSafeAreaGuides'  => ! isset( $layout['showSafeAreaGuides'] ) || ! empty( $layout['showSafeAreaGuides'] ),
            'forceFullWidth'      => ! empty( $layout['forceFullWidth'] ),
            'breakoutContainment' => isset( $layout['breakoutContainment'] ) && 'force' === $layout['breakoutContainment'] ? 'force' : 'contain',
        );

        $this->register_shared_frontend_handles();
        wp_enqueue_style( 'prosliders-frontend' );
        wp_enqueue_script( 'prosliders-frontend' );

        $use_block_wrapper = $is_block && function_exists( 'get_block_wrapper_attributes' );
        $classes = array( 'prosliders-root' );
        if ( ! $use_block_wrapper && in_array( $atts['align'], array( 'wide', 'full' ), true ) && 'boxed' !== $layout_override ) {
            $classes[] = 'align' . $atts['align'];
        }
        if ( 'fullwidth' === $slider['layout']['mode'] ) {
            $classes[] = 'ss-layout-fullwidth';
        } elseif ( 'boxed' === $layout_override ) {
            $classes[] = 'ss-layout-boxed';
        }

        $encoded = wp_json_encode( $slider );
        $wrapper_id = 'ps-root-' . esc_attr( sanitize_html_class( $slider['slug'] ) ) . '-' . wp_rand( 1000, 9999 );
        $theme_width = self::get_theme_content_width();
        $h_desktop = isset( $slider['height'] ) ? max( 200, min( 1200, intval( $slider['height'] ) ) ) : 580;
        $h_tablet  = isset( $slider['tabletHeight'] ) ? max( 200, min( 1200, intval( $slider['tabletHeight'] ) ) ) : 480;
        $h_mobile  = isset( $slider['mobileHeight'] ) ? max( 200, min( 1200, intval( $slider['mobileHeight'] ) ) ) : 420;
        $base_bg   = ! empty( $slider['slides'][0]['background']['color'] )
            ? self::sanitize_safe_hex( $slider['slides'][0]['background']['color'], '#0f172a' )
            : '#0f172a';
        $inline_style = sprintf(
            '--ss-height-desktop:%dpx;--ss-height-tablet:%dpx;--ss-height-mobile:%dpx;--ss-theme-wide-width:%s;background-color:%s;',
            $h_desktop,
            $h_tablet,
            $h_mobile,
            $theme_width,
            $base_bg
        );

        if ( $use_block_wrapper ) {
            $wrapper_args = array(
                'class'                     => implode( ' ', $classes ),
                'style'                     => $inline_style,
                'data-slider'               => $encoded,
                'data-lazy'                 => '${config.lazyLoadImages ? '1' : '0'}',
                'data-theme-width'          => $theme_width,
                'data-layout-mode'          => $slider['layout']['mode'],
                'data-force-fullwidth'      => ! empty( $slider['layout']['forceFullWidth'] ) ? '1' : '0',
                'data-breakout-containment' => $slider['layout']['breakoutContainment'],
                'role'                      => 'region',
                'aria-roledescription'      => 'carousel',
                'aria-label'                => $slider['name'],
            );
            if ( '' === $raw_anchor ) {
                $wrapper_args['id'] = $wrapper_id;
            }
            return sprintf( '<div %s></div>', get_block_wrapper_attributes( $wrapper_args ) );
        }

        return sprintf(
            '<div id="%1$s" class="%2$s" style="%8$s" data-slider="%3$s" data-lazy="%4$s" data-theme-width="%6$s" data-layout-mode="%7$s" data-force-fullwidth="%9$s" data-breakout-containment="%10$s" role="region" aria-roledescription="carousel" aria-label="%5$s"></div>',
            $wrapper_id,
            esc_attr( implode( ' ', $classes ) ),
            esc_attr( $encoded ),
            '${config.lazyLoadImages ? '1' : '0'}',
            esc_attr( $slider['name'] ),
            esc_attr( $theme_width ),
            esc_attr( $slider['layout']['mode'] ),
            esc_attr( $inline_style ),
            ! empty( $slider['layout']['forceFullWidth'] ) ? '1' : '0',
            esc_attr( $slider['layout']['breakoutContainment'] )
        );
    }

    public function register_admin_menu() {
        add_menu_page(
            '${pluginName}',
            '${pluginName}',
            'manage_options',
            '${slug}',
            array( $this, 'render_admin_page' ),
            'dashicons-slides',
            30
        );
    }

    public function render_admin_page() {
        if ( ! current_user_can( 'manage_options' ) ) {
            wp_die( esc_html__( 'Unauthorized access.', '${slug}' ) );
        }
${
  config.includeAdminEditor
    ? `
        echo '<div class="wrap">';
        echo '<div id="prosliders-admin-root" class="prosliders-admin-app"></div>';
        echo '<noscript><p>' . esc_html__( 'JavaScript is required to run the ProSliders visual editor.', '${slug}' ) . '</p></noscript>';
        echo '</div>';`
    : `
        $sliders = $this->get_sliders();
        echo '<div class="wrap"><h1>${pluginName} <small>v' . esc_html( PROSLIDERS_VERSION ) . '</small></h1>';
        echo '<table class="widefat striped"><thead><tr><th>Slider Name</th><th>Type</th><th>Slides</th><th>Static Overlay</th><th>Shortcode</th></tr></thead><tbody>';
        foreach ( $sliders as $slider ) {
            $count = isset( $slider['slides'] ) ? count( $slider['slides'] ) : 0;
            $has_overlay = ! empty( $slider['staticOverlay']['enabled'] ) && ! empty( $slider['staticOverlay']['layers'] );
            printf(
                '<tr><td><strong>%s</strong></td><td>%s</td><td>%d</td><td>%s</td><td><code>[prosliders alias="%s"]</code></td></tr>',
                esc_html( $slider['name'] ),
                esc_html( ucfirst( $slider['type'] ) ),
                intval( $count ),
                $has_overlay ? esc_html( count( $slider['staticOverlay']['layers'] ) . ' layer(s)' ) : '&mdash;',
                esc_html( $slider['slug'] )
            );
        }
        echo '</tbody></table></div>';`
}
    }

    public static function sanitize_safe_url( $url, $allow_image_data = false ) {
        $url = trim( (string) $url );
        if ( '' === $url || preg_match( '/[\\x00-\\x1F\\x7F\\x60"\\x27<>()]/', $url ) ) {
            return '';
        }
        if ( 0 === strpos( $url, '#' ) || ( 0 === strpos( $url, '/' ) && 0 !== strpos( $url, '//' ) ) ) {
            return sanitize_text_field( $url );
        }
        if ( $allow_image_data && preg_match( '/^data:image\\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+\\/=]+$/i', $url ) ) {
            return $url;
        }
        $protocols = $allow_image_data ? array( 'http', 'https' ) : array( 'http', 'https', 'mailto', 'tel' );
        $clean = esc_url_raw( $url, $protocols );
        return is_string( $clean ) ? $clean : '';
    }

    public static function sanitize_safe_hex( $value, $fallback = '#0f172a' ) {
        $raw = is_string( $value ) ? trim( $value ) : '';
        if ( preg_match( '/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/', $raw ) ) {
            return strtolower( $raw );
        }
        return $fallback;
    }

    public static function sanitize_safe_css_color( $value, $fallback = '#ffffff' ) {
        $raw = is_string( $value ) ? trim( $value ) : '';
        if ( '' === $raw ) {
            return $fallback;
        }
        $lower = strtolower( $raw );
        if ( in_array( $lower, array( 'transparent', 'inherit', 'currentcolor' ), true ) ) {
            return 'currentcolor' === $lower ? 'currentColor' : $lower;
        }
        if ( preg_match( '/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/', $raw ) ) {
            return strtolower( $raw );
        }
        if ( preg_match( '/^(?:rgba?|hsla?)\\([0-9.,\\s%deg\\/]+\\)$/i', $raw ) ) {
            return $raw;
        }
        return $fallback;
    }

    public static function sanitize_safe_gradient( $value, $fallback = 'linear-gradient(135deg,#0f172a,#1e3a8a)' ) {
        $raw = is_string( $value ) ? trim( $value ) : '';
        if ( '' === $raw ) {
            return $fallback;
        }
        if (
            preg_match( '/^(?:linear|radial)-gradient\\([^;{}<>]+\\)$/i', $raw ) &&
            ! preg_match( '/url\\s*\\(|expression\\s*\\(|javascript:/i', $raw )
        ) {
            return $raw;
        }
        return $fallback;
    }

    public static function sanitize_layer( $layer ) {
        if ( ! is_array( $layer ) ) {
            return null;
        }
        $allowed_types = array( 'heading', 'text', 'button', 'image', 'counter', 'progress', 'shape', 'video' );
        $type = isset( $layer['type'] ) && in_array( $layer['type'], $allowed_types, true ) ? $layer['type'] : 'text';
        $sub_raw = isset( $layer['subValue'] ) ? (string) $layer['subValue'] : '';
        if ( 'button' === $type || 'video' === $type ) {
            $sub_clean = self::sanitize_safe_url( $sub_raw, false );
        } elseif ( 'image' === $type ) {
            $sub_clean = self::sanitize_safe_url( $sub_raw, true );
        } else {
            $sub_clean = sanitize_text_field( $sub_raw );
        }

        $style = isset( $layer['style'] ) && is_array( $layer['style'] ) ? $layer['style'] : array();
        $anim  = isset( $layer['animation'] ) && is_array( $layer['animation'] ) ? $layer['animation'] : array();
        $allowed_width_modes = array( 'percent', 'fixed', 'range', 'auto' );

        $sanitized_responsive = array();
        if ( isset( $layer['responsive'] ) && is_array( $layer['responsive'] ) ) {
            foreach ( array( 'tablet', 'mobile' ) as $dev_key ) {
                if ( isset( $layer['responsive'][ $dev_key ] ) && is_array( $layer['responsive'][ $dev_key ] ) ) {
                    $ov = $layer['responsive'][ $dev_key ];
                    $clean_ov = array();
                    if ( isset( $ov['x'] ) && is_numeric( $ov['x'] ) ) {
                        $clean_ov['x'] = max( 0, min( 95, floatval( $ov['x'] ) ) );
                    }
                    if ( isset( $ov['y'] ) && is_numeric( $ov['y'] ) ) {
                        $clean_ov['y'] = max( 0, min( 95, floatval( $ov['y'] ) ) );
                    }
                    if ( isset( $ov['widthMode'] ) && in_array( $ov['widthMode'], $allowed_width_modes, true ) ) {
                        $clean_ov['widthMode'] = $ov['widthMode'];
                    }
                    if ( isset( $ov['width'] ) && is_numeric( $ov['width'] ) ) {
                        $clean_ov['width'] = max( 5, min( 100, floatval( $ov['width'] ) ) );
                    }
                    if ( isset( $ov['fixedWidthPx'] ) && is_numeric( $ov['fixedWidthPx'] ) ) {
                        $clean_ov['fixedWidthPx'] = max( 40, min( 1600, intval( $ov['fixedWidthPx'] ) ) );
                    }
                    if ( isset( $ov['minWidthPx'] ) && is_numeric( $ov['minWidthPx'] ) ) {
                        $clean_ov['minWidthPx'] = max( 40, min( 1400, intval( $ov['minWidthPx'] ) ) );
                    }
                    if ( isset( $ov['maxWidthPx'] ) && is_numeric( $ov['maxWidthPx'] ) ) {
                        $max_ov = max( 60, min( 1600, intval( $ov['maxWidthPx'] ) ) );
                        if ( isset( $clean_ov['minWidthPx'] ) && $max_ov < $clean_ov['minWidthPx'] ) {
                            $max_ov = $clean_ov['minWidthPx'];
                        }
                        $clean_ov['maxWidthPx'] = $max_ov;
                    }
                    if ( isset( $ov['height'] ) && is_numeric( $ov['height'] ) ) {
                        $clean_ov['height'] = max( 20, min( 900, intval( $ov['height'] ) ) );
                    }
                    if ( isset( $ov['fontSize'] ) && is_numeric( $ov['fontSize'] ) ) {
                        $clean_ov['fontSize'] = max( 10, min( 120, intval( $ov['fontSize'] ) ) );
                    }
                    if ( isset( $ov['lineHeight'] ) && is_numeric( $ov['lineHeight'] ) ) {
                        $clean_ov['lineHeight'] = max( 0.8, min( 2.5, floatval( $ov['lineHeight'] ) ) );
                    }
                    if ( isset( $ov['textAlign'] ) && in_array( $ov['textAlign'], array( 'left', 'center', 'right' ), true ) ) {
                        $clean_ov['textAlign'] = $ov['textAlign'];
                    }
                    if ( isset( $ov['paddingX'] ) && is_numeric( $ov['paddingX'] ) ) {
                        $clean_ov['paddingX'] = max( 0, min( 120, intval( $ov['paddingX'] ) ) );
                    }
                    if ( isset( $ov['paddingY'] ) && is_numeric( $ov['paddingY'] ) ) {
                        $clean_ov['paddingY'] = max( 0, min( 120, intval( $ov['paddingY'] ) ) );
                    }
                    if ( isset( $ov['hidden'] ) ) {
                        $clean_ov['hidden'] = ! empty( $ov['hidden'] );
                    }
                    if ( ! empty( $clean_ov ) ) {
                        $sanitized_responsive[ $dev_key ] = $clean_ov;
                    }
                }
            }
        }

        $clean_layer = array(
            'id'           => isset( $layer['id'] ) ? sanitize_key( $layer['id'] ) : 'lyr_' . wp_generate_password( 6, false ),
            'name'         => isset( $layer['name'] ) ? sanitize_text_field( $layer['name'] ) : ucfirst( $type ),
            'type'         => $type,
            'content'      => isset( $layer['content'] ) ? sanitize_textarea_field( $layer['content'] ) : '',
            'subValue'     => $sub_clean,
            'numericValue' => isset( $layer['numericValue'] ) ? floatval( $layer['numericValue'] ) : 0,
            'positioning'  => 'absolute',
            'x'            => isset( $layer['x'] ) ? max( 0, min( 95, floatval( $layer['x'] ) ) ) : 10,
            'y'            => isset( $layer['y'] ) ? max( 0, min( 95, floatval( $layer['y'] ) ) ) : 20,
            'width'        => isset( $layer['width'] ) ? max( 5, min( 100, floatval( $layer['width'] ) ) ) : 40,
            'height'       => isset( $layer['height'] ) && is_numeric( $layer['height'] ) ? max( 20, min( 900, intval( $layer['height'] ) ) ) : null,
            'zIndex'       => isset( $layer['zIndex'] ) ? max( 1, min( 50, intval( $layer['zIndex'] ) ) ) : 2,
            'locked'       => ! empty( $layer['locked'] ),
            'visible'      => ! isset( $layer['visible'] ) || ! empty( $layer['visible'] ),
            'style'        => array(
                'fontFamily'      => isset( $style['fontFamily'] ) ? sanitize_key( $style['fontFamily'] ) : 'sans',
                'fontSize'        => isset( $style['fontSize'] ) ? max( 10, min( 120, intval( $style['fontSize'] ) ) ) : 16,
                'fontWeight'      => isset( $style['fontWeight'] ) ? max( 400, min( 800, intval( $style['fontWeight'] ) ) ) : 500,
                'lineHeight'      => isset( $style['lineHeight'] ) ? max( 0.8, min( 2.5, floatval( $style['lineHeight'] ) ) ) : 1.25,
                'letterSpacing'   => isset( $style['letterSpacing'] ) ? floatval( $style['letterSpacing'] ) : 0,
                'color'           => self::sanitize_safe_css_color( isset( $style['color'] ) ? $style['color'] : '', '#ffffff' ),
                'backgroundColor' => self::sanitize_safe_css_color( isset( $style['backgroundColor'] ) ? $style['backgroundColor'] : '', 'transparent' ),
                'borderColor'     => self::sanitize_safe_css_color( isset( $style['borderColor'] ) ? $style['borderColor'] : '', 'transparent' ),
                'borderWidth'     => isset( $style['borderWidth'] ) ? max( 0, min( 12, intval( $style['borderWidth'] ) ) ) : 0,
                'borderRadius'    => isset( $style['borderRadius'] ) ? max( 0, min( 999, intval( $style['borderRadius'] ) ) ) : 0,
                'paddingX'        => isset( $style['paddingX'] ) ? max( 0, min( 120, intval( $style['paddingX'] ) ) ) : 0,
                'paddingY'        => isset( $style['paddingY'] ) ? max( 0, min( 120, intval( $style['paddingY'] ) ) ) : 0,
                'textAlign'       => isset( $style['textAlign'] ) && in_array( $style['textAlign'], array( 'left', 'center', 'right' ), true ) ? $style['textAlign'] : 'left',
                'opacity'         => isset( $style['opacity'] ) ? max( 0, min( 1, floatval( $style['opacity'] ) ) ) : 1,
                'shadow'          => isset( $style['shadow'] ) && in_array( $style['shadow'], array( 'none', 'soft', 'elevated', 'glow-soft', 'glow-strong' ), true ) ? $style['shadow'] : 'none',
                'shadowColor'     => self::sanitize_safe_hex( isset( $style['shadowColor'] ) ? $style['shadowColor'] : '', ( isset( $style['shadow'] ) && in_array( $style['shadow'], array( 'glow-soft', 'glow-strong' ), true ) ? '#3b82f6' : '#000000' ) ),
                'shadowStrength'  => isset( $style['shadowStrength'] ) ? max( 0, min( 100, intval( $style['shadowStrength'] ) ) ) : 60,
            ),
            'animation'    => array(
                'inEffect'       => isset( $anim['inEffect'] ) && in_array( $anim['inEffect'], array( 'none', 'fade', 'slideUp', 'slideDown', 'slideLeft', 'slideRight', 'zoomIn', 'revealClip', 'blurIn', 'rotateIn' ), true ) ? $anim['inEffect'] : 'fade',
                'durationMs'     => isset( $anim['durationMs'] ) ? max( 100, min( 5000, intval( $anim['durationMs'] ) ) ) : 650,
                'delayMs'        => isset( $anim['delayMs'] ) ? max( 0, min( 10000, intval( $anim['delayMs'] ) ) ) : 0,
                'easing'         => isset( $anim['easing'] ) && ( in_array( $anim['easing'], array( 'ease', 'ease-in', 'ease-out', 'ease-in-out', 'linear' ), true ) || preg_match( '/^cubic-bezier\\(\\s*-?[0-9.]+\\s*,\\s*-?[0-9.]+\\s*,\\s*-?[0-9.]+\\s*,\\s*-?[0-9.]+\\s*\\)$/', (string) $anim['easing'] ) ) ? (string) $anim['easing'] : 'ease-out',
                'loopEffect'     => isset( $anim['loopEffect'] ) && in_array( $anim['loopEffect'], array( 'none', 'float', 'pulse' ), true ) ? $anim['loopEffect'] : 'none',
                'loopDurationMs' => isset( $anim['loopDurationMs'] ) ? max( 500, min( 10000, intval( $anim['loopDurationMs'] ) ) ) : 2800,
            ),
            'responsive'   => $sanitized_responsive,
        );

        if ( isset( $layer['widthMode'] ) && in_array( $layer['widthMode'], $allowed_width_modes, true ) ) {
            $clean_layer['widthMode'] = $layer['widthMode'];
        }
        if ( isset( $layer['fixedWidthPx'] ) && is_numeric( $layer['fixedWidthPx'] ) ) {
            $clean_layer['fixedWidthPx'] = max( 40, min( 1600, intval( $layer['fixedWidthPx'] ) ) );
        }
        if ( isset( $layer['minWidthPx'] ) && is_numeric( $layer['minWidthPx'] ) ) {
            $clean_layer['minWidthPx'] = max( 40, min( 1400, intval( $layer['minWidthPx'] ) ) );
        }
        if ( isset( $layer['maxWidthPx'] ) && is_numeric( $layer['maxWidthPx'] ) ) {
            $max_w = max( 60, min( 1600, intval( $layer['maxWidthPx'] ) ) );
            if ( isset( $clean_layer['minWidthPx'] ) && $max_w < $clean_layer['minWidthPx'] ) {
                $max_w = $clean_layer['minWidthPx'];
            }
            $clean_layer['maxWidthPx'] = $max_w;
        }

        return $clean_layer;
    }

    public static function sanitize_slider_payload( $raw ) {
        if ( ! is_array( $raw ) ) {
            return new WP_Error( 'invalid_slider', 'Slider payload must be a JSON object.', array( 'status' => 400 ) );
        }
        $name = isset( $raw['name'] ) ? sanitize_text_field( $raw['name'] ) : 'Untitled Slider';
        if ( '' === $name ) {
            $name = 'Untitled Slider';
        }
        $id = isset( $raw['id'] ) && '' !== trim( (string) $raw['id'] )
            ? preg_replace( '/[^a-zA-Z0-9_-]/', '', (string) $raw['id'] )
            : 'slider_' . wp_generate_password( 8, false );
        $slug_raw = isset( $raw['slug'] ) && '' !== trim( (string) $raw['slug'] ) ? $raw['slug'] : $name;
        $allowed_slider_types = array( 'simple', 'carousel', 'showcase', 'block' );
        $type = isset( $raw['type'] ) && in_array( $raw['type'], $allowed_slider_types, true ) ? $raw['type'] : 'simple';

        $slides_in = isset( $raw['slides'] ) && is_array( $raw['slides'] ) ? $raw['slides'] : array();
        $slides_out = array();
        foreach ( $slides_in as $slide ) {
            if ( ! is_array( $slide ) ) {
                continue;
            }
            $bg = isset( $slide['background'] ) && is_array( $slide['background'] ) ? $slide['background'] : array();
            $layers_out = array();
            if ( isset( $slide['layers'] ) && is_array( $slide['layers'] ) ) {
                foreach ( $slide['layers'] as $layer ) {
                    $clean_layer = self::sanitize_layer( $layer );
                    if ( $clean_layer ) {
                        $layers_out[] = $clean_layer;
                    }
                }
            }
            $allowed_blend_modes = array( 'normal', 'multiply', 'screen', 'overlay', 'darken', 'lighten', 'soft-light' );
            $allowed_scrim_dirs  = array( 'none', 'full', 'left', 'right', 'top', 'bottom', 'radial', 'gradient' );
            $allowed_dividers    = array( 'none', 'wave', 'curve', 'tilt', 'triangle', 'mountains' );
            $allowed_particles   = array( 'none', 'dust', 'polygons', 'bokeh' );
            $top_div_in          = isset( $slide['topDivider'] ) && is_array( $slide['topDivider'] ) ? $slide['topDivider'] : array();
            $bot_div_in          = isset( $slide['bottomDivider'] ) && is_array( $slide['bottomDivider'] ) ? $slide['bottomDivider'] : array();
            $slides_out[] = array(
                'id'               => isset( $slide['id'] ) ? sanitize_key( $slide['id'] ) : 'slide_' . wp_generate_password( 6, false ),
                'title'            => isset( $slide['title'] ) ? sanitize_text_field( $slide['title'] ) : 'Slide',
                'background'       => array(
                    'type'                => isset( $bg['type'] ) && in_array( $bg['type'], array( 'image', 'video', 'gradient', 'color' ), true ) ? $bg['type'] : 'gradient',
                    'imageUrl'            => isset( $bg['imageUrl'] ) ? self::sanitize_safe_url( $bg['imageUrl'], true ) : '',
                    'imageAlt'            => isset( $bg['imageAlt'] ) ? sanitize_text_field( $bg['imageAlt'] ) : '',
                    'videoUrl'            => isset( $bg['videoUrl'] ) ? self::sanitize_safe_url( $bg['videoUrl'], false ) : '',
                    'focalX'              => isset( $bg['focalX'] ) ? max( 0, min( 100, intval( $bg['focalX'] ) ) ) : 50,
                    'focalY'              => isset( $bg['focalY'] ) ? max( 0, min( 100, intval( $bg['focalY'] ) ) ) : 50,
                    'color'               => self::sanitize_safe_hex( isset( $bg['color'] ) ? $bg['color'] : '', '#0f172a' ),
                    'gradient'            => self::sanitize_safe_gradient( isset( $bg['gradient'] ) ? $bg['gradient'] : '', 'linear-gradient(135deg,#0f172a,#1e3a8a)' ),
                    'mediaOpacity'        => isset( $bg['mediaOpacity'] ) ? max( 0, min( 1, floatval( $bg['mediaOpacity'] ) ) ) : 1,
                    'blurPx'              => isset( $bg['blurPx'] ) ? max( 0, min( 24, intval( $bg['blurPx'] ) ) ) : 0,
                    'blendMode'           => isset( $bg['blendMode'] ) && in_array( $bg['blendMode'], $allowed_blend_modes, true ) ? $bg['blendMode'] : 'normal',
                    'scrimOpacity'        => isset( $bg['scrimOpacity'] ) ? max( 0, min( 0.95, floatval( $bg['scrimOpacity'] ) ) ) : 0.25,
                    'scrimDirection'      => isset( $bg['scrimDirection'] ) && in_array( $bg['scrimDirection'], $allowed_scrim_dirs, true ) ? $bg['scrimDirection'] : 'full',
                    'scrimColor'          => self::sanitize_safe_hex( isset( $bg['scrimColor'] ) ? $bg['scrimColor'] : '', '#0f172a' ),
                    'scrimColorEnd'       => self::sanitize_safe_hex( isset( $bg['scrimColorEnd'] ) ? $bg['scrimColorEnd'] : '', '#1e3a8a' ),
                    'kenBurns'            => isset( $bg['kenBurns'] ) && in_array( $bg['kenBurns'], array( 'none', 'zoomIn', 'zoomOut', 'panLeft', 'panRight' ), true ) ? $bg['kenBurns'] : 'none',
                    'kenBurnsDurationSec' => isset( $bg['kenBurnsDurationSec'] ) ? max( 4, min( 30, intval( $bg['kenBurnsDurationSec'] ) ) ) : 12,
                ),
                'layers'           => $layers_out,
                'topDivider'       => array(
                    'type'   => isset( $top_div_in['type'] ) && in_array( $top_div_in['type'], $allowed_dividers, true ) ? $top_div_in['type'] : 'none',
                    'color'  => self::sanitize_safe_hex( isset( $top_div_in['color'] ) ? $top_div_in['color'] : '', '#ffffff' ),
                    'height' => isset( $top_div_in['height'] ) ? max( 16, min( 160, intval( $top_div_in['height'] ) ) ) : 48,
                    'flip'   => ! empty( $top_div_in['flip'] ),
                ),
                'bottomDivider'    => array(
                    'type'   => isset( $bot_div_in['type'] ) && in_array( $bot_div_in['type'], $allowed_dividers, true ) ? $bot_div_in['type'] : 'none',
                    'color'  => self::sanitize_safe_hex( isset( $bot_div_in['color'] ) ? $bot_div_in['color'] : '', '#ffffff' ),
                    'height' => isset( $bot_div_in['height'] ) ? max( 16, min( 160, intval( $bot_div_in['height'] ) ) ) : 48,
                    'flip'   => ! empty( $bot_div_in['flip'] ),
                ),
                'particles'        => isset( $slide['particles'] ) && in_array( $slide['particles'], $allowed_particles, true ) ? $slide['particles'] : 'none',
                'parallaxStrength' => isset( $slide['parallaxStrength'] ) ? max( 0, min( 30, intval( $slide['parallaxStrength'] ) ) ) : 0,
            );
        }

        $allowed_transitions = array( 'slide', 'fade', 'zoom', 'parallax-slide' );
        $layout_in   = isset( $raw['layout'] ) && is_array( $raw['layout'] ) ? $raw['layout'] : array();
        $controls_in = isset( $raw['controls'] ) && is_array( $raw['controls'] ) ? $raw['controls'] : array();
        $dyn_in      = isset( $raw['dynamicSource'] ) && is_array( $raw['dynamicSource'] ) ? $raw['dynamicSource'] : array();
        $allowed_sources = array( 'wp_posts', 'woocommerce_products', 'custom_post_type' );
        $allowed_orders  = array( 'date_desc', 'date_asc', 'title_asc', 'popularity', 'rand' );

        $sanitized = array(
            'id'                   => $id,
            'slug'                 => sanitize_title( $slug_raw ),
            'name'                 => $name,
            'description'          => isset( $raw['description'] ) ? sanitize_textarea_field( $raw['description'] ) : '',
            'category'             => isset( $raw['category'] ) ? sanitize_text_field( $raw['category'] ) : 'Custom',
            'type'                 => $type,
            'transition'           => isset( $raw['transition'] ) && in_array( $raw['transition'], $allowed_transitions, true ) ? $raw['transition'] : 'slide',
            'transitionDurationMs' => isset( $raw['transitionDurationMs'] ) ? max( 250, min( 1500, intval( $raw['transitionDurationMs'] ) ) ) : 600,
            'width'                => isset( $raw['width'] ) ? max( 320, min( 2400, intval( $raw['width'] ) ) ) : 1200,
            'height'               => isset( $raw['height'] ) ? max( 240, min( 1200, intval( $raw['height'] ) ) ) : 580,
            'tabletHeight'         => isset( $raw['tabletHeight'] ) ? max( 220, min( 1000, intval( $raw['tabletHeight'] ) ) ) : 480,
            'mobileHeight'         => isset( $raw['mobileHeight'] ) ? max( 200, min( 900, intval( $raw['mobileHeight'] ) ) ) : 420,
            'layout'               => array(
                'mode'                => isset( $layout_in['mode'] ) && 'fullwidth' === $layout_in['mode'] ? 'fullwidth' : 'boxed',
                'contentWidthMode'    => isset( $layout_in['contentWidthMode'] ) && 'custom' === $layout_in['contentWidthMode'] ? 'custom' : 'theme',
                'contentMaxWidth'     => isset( $layout_in['contentMaxWidth'] ) ? max( 640, min( 1920, intval( $layout_in['contentMaxWidth'] ) ) ) : 1200,
                'showSafeAreaGuides'  => ! isset( $layout_in['showSafeAreaGuides'] ) || ! empty( $layout_in['showSafeAreaGuides'] ),
                'forceFullWidth'      => ! empty( $layout_in['forceFullWidth'] ),
                'breakoutContainment' => isset( $layout_in['breakoutContainment'] ) && 'force' === $layout_in['breakoutContainment'] ? 'force' : 'contain',
            ),
            'controls'             => array(
                'arrows'             => ! isset( $controls_in['arrows'] ) || ! empty( $controls_in['arrows'] ),
                'bullets'            => ! isset( $controls_in['bullets'] ) || ! empty( $controls_in['bullets'] ),
                'thumbnails'         => ! empty( $controls_in['thumbnails'] ),
                'progressBar'        => ! empty( $controls_in['progressBar'] ),
                'autoplay'           => ! isset( $controls_in['autoplay'] ) || ! empty( $controls_in['autoplay'] ),
                'autoplayIntervalMs' => isset( $controls_in['autoplayIntervalMs'] ) ? max( 1500, min( 20000, intval( $controls_in['autoplayIntervalMs'] ) ) ) : 5500,
                'pauseOnHover'       => ! isset( $controls_in['pauseOnHover'] ) || ! empty( $controls_in['pauseOnHover'] ),
                'loop'               => ! isset( $controls_in['loop'] ) || ! empty( $controls_in['loop'] ),
                'keyboardNavigation' => ! isset( $controls_in['keyboardNavigation'] ) || ! empty( $controls_in['keyboardNavigation'] ),
                'touchSwipe'         => ! isset( $controls_in['touchSwipe'] ) || ! empty( $controls_in['touchSwipe'] ),
            ),
            'dynamicSource'        => array(
                'enabled'         => ! empty( $dyn_in['enabled'] ),
                'sourceType'      => isset( $dyn_in['sourceType'] ) && in_array( $dyn_in['sourceType'], $allowed_sources, true ) ? $dyn_in['sourceType'] : 'wp_posts',
                'postType'        => isset( $dyn_in['postType'] ) && '' !== sanitize_key( $dyn_in['postType'] ) ? sanitize_key( $dyn_in['postType'] ) : 'post',
                'category'        => isset( $dyn_in['category'] ) ? sanitize_text_field( $dyn_in['category'] ) : 'all',
                'orderBy'         => isset( $dyn_in['orderBy'] ) && in_array( $dyn_in['orderBy'], $allowed_orders, true ) ? $dyn_in['orderBy'] : 'date_desc',
                'maxSlides'       => isset( $dyn_in['maxSlides'] ) ? max( 1, min( 20, intval( $dyn_in['maxSlides'] ) ) ) : 5,
                'titleTemplate'   => isset( $dyn_in['titleTemplate'] ) ? sanitize_text_field( $dyn_in['titleTemplate'] ) : '{{title}}',
                'excerptTemplate' => isset( $dyn_in['excerptTemplate'] ) ? sanitize_text_field( $dyn_in['excerptTemplate'] ) : '{{excerpt}}',
                'ctaTemplate'     => isset( $dyn_in['ctaTemplate'] ) ? sanitize_text_field( $dyn_in['ctaTemplate'] ) : 'Read Article',
            ),
            'slides'               => $slides_out,
            'updatedAt'            => gmdate( 'c' ),
        );

        if ( isset( $raw['staticOverlay'] ) && is_array( $raw['staticOverlay'] ) ) {
            $ov_layers = array();
            if ( isset( $raw['staticOverlay']['layers'] ) && is_array( $raw['staticOverlay']['layers'] ) ) {
                foreach ( $raw['staticOverlay']['layers'] as $ol ) {
                    $clean_ol = self::sanitize_layer( $ol );
                    if ( $clean_ol ) {
                        $ov_layers[] = $clean_ol;
                    }
                }
            }
            $sanitized['staticOverlay'] = array(
                'enabled'         => ! empty( $raw['staticOverlay']['enabled'] ),
                'title'           => isset( $raw['staticOverlay']['title'] ) ? sanitize_text_field( $raw['staticOverlay']['title'] ) : 'Static Overlay',
                'showInEditor'    => ! isset( $raw['staticOverlay']['showInEditor'] ) || ! empty( $raw['staticOverlay']['showInEditor'] ),
                'backdropColor'   => self::sanitize_safe_hex( isset( $raw['staticOverlay']['backdropColor'] ) ? $raw['staticOverlay']['backdropColor'] : '', '#0f172a' ),
                'backdropOpacity' => isset( $raw['staticOverlay']['backdropOpacity'] ) ? max( 0, min( 0.85, floatval( $raw['staticOverlay']['backdropOpacity'] ) ) ) : 0,
                'backdropBlurPx'  => isset( $raw['staticOverlay']['backdropBlurPx'] ) ? max( 0, min( 16, intval( $raw['staticOverlay']['backdropBlurPx'] ) ) ) : 0,
                'layers'          => $ov_layers,
            );
        }

        return $sanitized;
    }

    public function register_rest_routes() {
        register_rest_route( 'prosliders/v1', '/sliders', array(
            array(
                'methods'             => 'GET',
                'callback'            => function() {
                    $response = rest_ensure_response( $this->get_sliders() );
                    if ( $response instanceof WP_REST_Response ) {
                        $response->header( 'Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0' );
                    }
                    return $response;
                },
                'permission_callback' => function() {
                    return current_user_can( 'edit_posts' );
                },
            ),
            array(
                'methods'             => 'POST',
                'callback'            => array( $this, 'rest_create_slider' ),
                'permission_callback' => function() {
                    return current_user_can( 'manage_options' );
                },
            ),
        ) );

        register_rest_route( 'prosliders/v1', '/sliders/(?P<id>[a-zA-Z0-9_-]+)', array(
            array(
                'methods'             => 'PUT',
                'callback'            => array( $this, 'rest_update_slider' ),
                'permission_callback' => function() {
                    return current_user_can( 'manage_options' );
                },
            ),
            array(
                'methods'             => 'DELETE',
                'callback'            => array( $this, 'rest_delete_slider' ),
                'permission_callback' => function() {
                    return current_user_can( 'manage_options' );
                },
            ),
        ) );

        register_rest_route( 'prosliders/v1', '/import-ss3', array(
            'methods'             => 'POST',
            'callback'            => array( $this, 'rest_import_ss3' ),
            'permission_callback' => function() {
                return current_user_can( 'manage_options' );
            },
        ) );

        register_rest_route( 'prosliders/v1', '/sync-bundled', array(
            'methods'             => 'POST',
            'callback'            => array( $this, 'rest_sync_bundled' ),
            'permission_callback' => function() {
                return current_user_can( 'manage_options' );
            },
        ) );

        register_rest_route( 'prosliders/v1', '/updater', array(
            array(
                'methods'             => 'GET',
                'callback'            => array( $this, 'rest_get_updater' ),
                'permission_callback' => function() {
                    return current_user_can( 'manage_options' );
                },
            ),
            array(
                'methods'             => 'POST',
                'callback'            => array( $this, 'rest_save_updater' ),
                'permission_callback' => function() {
                    return current_user_can( 'manage_options' );
                },
            ),
        ) );

        register_rest_route( 'prosliders/v1', '/updater/check', array(
            'methods'             => 'POST',
            'callback'            => array( $this, 'rest_check_updater' ),
            'permission_callback' => function() {
                return current_user_can( 'update_plugins' );
            },
        ) );
    }

    public function rest_get_updater() {
        if ( ! $this->ensure_updater_loaded() ) {
            return new WP_Error( 'updater_disabled', 'The Auto-Updater module is not included in this build.', array( 'status' => 404 ) );
        }
        $response = rest_ensure_response( ProSliders_Plugin_Updater::instance()->get_status_payload() );
        if ( $response instanceof WP_REST_Response ) {
            $response->header( 'Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0' );
        }
        return $response;
    }

    public function rest_save_updater( WP_REST_Request $request ) {
        if ( ! $this->ensure_updater_loaded() ) {
            return new WP_Error( 'updater_disabled', 'The Auto-Updater module is not included in this build.', array( 'status' => 404 ) );
        }
        $params = $request->get_json_params();
        $enabled = ! is_array( $params ) || ! isset( $params['enabled'] ) || ! empty( $params['enabled'] );
        $manifest_url = is_array( $params ) && isset( $params['manifestUrl'] ) ? (string) $params['manifestUrl'] : '';
        $source = is_array( $params ) && isset( $params['source'] ) ? (string) $params['source'] : null;
        $fallback_enabled = is_array( $params ) && array_key_exists( 'fallbackEnabled', $params ) ? ! empty( $params['fallbackEnabled'] ) : null;
        $github_repo = is_array( $params ) && array_key_exists( 'githubRepo', $params ) ? (string) $params['githubRepo'] : null;
        $github_token = is_array( $params ) && isset( $params['githubToken'] ) && is_string( $params['githubToken'] ) ? (string) $params['githubToken'] : null;
        $clear_github_token = is_array( $params ) && ! empty( $params['clearGithubToken'] );
        $github_asset_name = is_array( $params ) && array_key_exists( 'githubAssetName', $params ) ? (string) $params['githubAssetName'] : null;
        $allow_github_prereleases = is_array( $params ) && array_key_exists( 'allowGithubPrereleases', $params ) ? ! empty( $params['allowGithubPrereleases'] ) : null;
        $require_sha256 = is_array( $params ) && array_key_exists( 'requireSha256', $params ) ? ! empty( $params['requireSha256'] ) : null;

        $result = ProSliders_Plugin_Updater::instance()->save_settings(
            $enabled,
            $manifest_url,
            $source,
            $github_repo,
            $github_token,
            $clear_github_token,
            $fallback_enabled,
            $github_asset_name,
            $allow_github_prereleases,
            $require_sha256
        );
        if ( is_wp_error( $result ) ) {
            return $result;
        }
        $response = rest_ensure_response( $result );
        if ( $response instanceof WP_REST_Response ) {
            $response->header( 'Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0' );
        }
        return $response;
    }

    public function rest_check_updater() {
        if ( ! $this->ensure_updater_loaded() ) {
            return new WP_Error( 'updater_disabled', 'The Auto-Updater module is not included in this build.', array( 'status' => 404 ) );
        }
        $result = ProSliders_Plugin_Updater::instance()->force_check_now();
        $response = rest_ensure_response( $result );
        if ( $response instanceof WP_REST_Response ) {
            $response->header( 'Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0' );
        }
        return $response;
    }

    public function rest_sync_bundled( WP_REST_Request $request ) {
        $params = $request->get_json_params();
        $mode = is_array( $params ) && isset( $params['mode'] ) && 'replace' === $params['mode']
            ? 'replace'
            : 'merge';
        $result = $this->sync_bundled_sliders( $mode, 'manual' );
        $response = rest_ensure_response( $result );
        if ( $response instanceof WP_REST_Response ) {
            $response->header( 'Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0' );
        }
        return $response;
    }

    public function rest_create_slider( WP_REST_Request $request ) {
        $sanitized = self::sanitize_slider_payload( $request->get_json_params() );
        if ( is_wp_error( $sanitized ) ) {
            return $sanitized;
        }
        $sliders = $this->get_sliders();
        array_unshift( $sliders, $sanitized );
        update_option( PROSLIDERS_OPTION_KEY, $sliders, false );
        $this->flush_plugin_caches();
        return new WP_REST_Response( $sanitized, 201 );
    }

    public function rest_update_slider( WP_REST_Request $request ) {
        $target_id = preg_replace( '/[^a-zA-Z0-9_-]/', '', (string) $request['id'] );
        $payload = $request->get_json_params();
        if ( is_array( $payload ) ) {
            $payload['id'] = $target_id;
        }
        $sanitized = self::sanitize_slider_payload( $payload );
        if ( is_wp_error( $sanitized ) ) {
            return $sanitized;
        }
        $sliders = $this->get_sliders();
        $found = false;
        foreach ( $sliders as $idx => $item ) {
            if ( isset( $item['id'] ) && (string) $item['id'] === $target_id ) {
                $sliders[ $idx ] = $sanitized;
                $found = true;
                break;
            }
        }
        if ( ! $found ) {
            array_unshift( $sliders, $sanitized );
        }
        update_option( PROSLIDERS_OPTION_KEY, $sliders, false );
        $this->flush_plugin_caches();
        return rest_ensure_response( $sanitized );
    }

    public function rest_delete_slider( WP_REST_Request $request ) {
        $target_id = preg_replace( '/[^a-zA-Z0-9_-]/', '', (string) $request['id'] );
        $sliders = $this->get_sliders();
        $remaining = array();
        $deleted = false;
        foreach ( $sliders as $item ) {
            if ( isset( $item['id'] ) && (string) $item['id'] === $target_id ) {
                $deleted = true;
                continue;
            }
            $remaining[] = $item;
        }
        if ( ! $deleted ) {
            return new WP_Error( 'slider_not_found', 'Slider not found.', array( 'status' => 404 ) );
        }
        update_option( PROSLIDERS_OPTION_KEY, array_values( $remaining ), false );
        $this->flush_plugin_caches();
        return rest_ensure_response( array( 'deleted' => true, 'id' => $target_id ) );
    }

    public function rest_import_ss3( WP_REST_Request $request ) {
        if ( ! class_exists( 'ProSliders_SS3_Importer' ) ) {
            return new WP_Error( 'importer_disabled', 'The .ss3 importer module is not active.', array( 'status' => 500 ) );
        }
        $files = $request->get_file_params();
        if ( empty( $files['ss3_file'] ) ) {
            return new WP_Error( 'missing_file', 'No .ss3, .zip, or .json file was uploaded.', array( 'status' => 400 ) );
        }
        $result = ProSliders_SS3_Importer::import_from_upload( $files['ss3_file'] );
        if ( is_wp_error( $result ) ) {
            return $result;
        }
        $this->flush_plugin_caches();
        return new WP_REST_Response( array( 'project' => $result ), 201 );
    }
}

ProSliders_Plugin::instance();
`;

  const ss3ImporterPhp = `<?php
/**
 * Smart Slider 3 (.ss3) Archive Importer for WordPress
 */
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

class ProSliders_SS3_Importer {
    const MAX_UPLOAD_BYTES = 15728640; // 15 MB

    public static function import_from_upload( $file ) {
        if ( ! is_array( $file ) || empty( $file['tmp_name'] ) || ! empty( $file['error'] ) ) {
            return new WP_Error( 'ss3_upload_error', 'File upload failed. Please try again.', array( 'status' => 400 ) );
        }

        if ( ! empty( $file['size'] ) && intval( $file['size'] ) > self::MAX_UPLOAD_BYTES ) {
            return new WP_Error( 'ss3_too_large', 'Archive exceeds the 15 MB upload limit.', array( 'status' => 400 ) );
        }

        $filename = isset( $file['name'] ) ? sanitize_file_name( $file['name'] ) : '';
        $ext = strtolower( pathinfo( $filename, PATHINFO_EXTENSION ) );
        if ( ! in_array( $ext, array( 'ss3', 'zip', 'json' ), true ) ) {
            return new WP_Error( 'ss3_invalid_ext', 'Only .ss3, .zip, and .json exports are supported.', array( 'status' => 400 ) );
        }

        if ( 'json' === $ext ) {
            $raw = file_get_contents( $file['tmp_name'] );
            return self::import_from_json_string( $raw );
        }

        return self::import_from_zip( $file['tmp_name'] );
    }

    public static function import_from_zip( $zip_file_path ) {
        if ( ! class_exists( 'ZipArchive' ) ) {
            return new WP_Error( 'ss3_zip_missing', 'PHP ZipArchive extension is required to import .ss3 files.', array( 'status' => 500 ) );
        }

        $zip = new ZipArchive();
        if ( true !== $zip->open( $zip_file_path ) ) {
            return new WP_Error( 'ss3_open_failed', 'Unable to open the uploaded .ss3 archive.', array( 'status' => 400 ) );
        }

        // Guard against archive bombs and unsafe entry paths before reading.
        if ( $zip->numFiles > 250 ) {
            $zip->close();
            return new WP_Error( 'ss3_zip_too_many_files', 'Archive rejected because it contains too many files.', array( 'status' => 400 ) );
        }
        $total_uncompressed = 0;
        for ( $i = 0; $i < $zip->numFiles; $i++ ) {
            $entry_name = (string) $zip->getNameIndex( $i );
            if (
                false !== strpos( $entry_name, '..' ) ||
                0 === strpos( $entry_name, '/' ) ||
                false !== strpos( $entry_name, '\\\\' )
            ) {
                $zip->close();
                return new WP_Error( 'ss3_unsafe_archive', 'Archive rejected because it contains an unsafe file path.', array( 'status' => 400 ) );
            }
            $stat = $zip->statIndex( $i );
            if ( is_array( $stat ) && isset( $stat['size'] ) ) {
                $total_uncompressed += max( 0, intval( $stat['size'] ) );
                if ( $total_uncompressed > 31457280 ) { // 30 MB uncompressed cap
                    $zip->close();
                    return new WP_Error( 'ss3_zip_too_large', 'Archive rejected because its uncompressed size exceeds the 30 MB limit.', array( 'status' => 400 ) );
                }
            }
        }

        $raw = $zip->getFromName( 'prosliders-project.json' );
        if ( false === $raw ) {
            $raw = $zip->getFromName( 'data' );
        }
        $zip->close();

        if ( false === $raw ) {
            return new WP_Error( 'ss3_data_missing', 'Archive is missing slider definition JSON.', array( 'status' => 400 ) );
        }

        return self::import_from_json_string( $raw );
    }

    private static function import_from_json_string( $raw ) {
        $decoded = json_decode( (string) $raw, true );
        if ( ! is_array( $decoded ) ) {
            return new WP_Error( 'ss3_invalid_json', 'Slider definition JSON could not be parsed.', array( 'status' => 400 ) );
        }

        $project_raw = isset( $decoded['project'] ) && is_array( $decoded['project'] )
            ? $decoded['project']
            : self::normalize_legacy_ss3( $decoded );

        $project = class_exists( 'ProSliders_Plugin' )
            ? ProSliders_Plugin::sanitize_slider_payload( $project_raw )
            : $project_raw;

        if ( is_wp_error( $project ) ) {
            return $project;
        }

        $project['id'] = 'ss3_' . wp_generate_password( 8, false );
        $existing = get_option( PROSLIDERS_OPTION_KEY, array() );
        if ( ! is_array( $existing ) ) {
            $existing = array();
        }
        array_unshift( $existing, $project );
        update_option( PROSLIDERS_OPTION_KEY, $existing, false );

        return $project;
    }

    private static function normalize_legacy_ss3( $payload ) {
        $title = isset( $payload['slider']['title'] ) ? sanitize_text_field( $payload['slider']['title'] ) : 'Imported SS3 Slider';
        $raw_slides = isset( $payload['slides'] ) && is_array( $payload['slides'] ) ? $payload['slides'] : array();
        $regular_slides = array();
        $static_layers = array();

        foreach ( $raw_slides as $slide ) {
            if ( ! is_array( $slide ) ) {
                continue;
            }
            $params = isset( $slide['params'] ) && is_array( $slide['params'] ) ? $slide['params'] : array();
            $is_static = ! empty( $slide['static_slide'] )
                || ! empty( $params['static-slide'] )
                || ! empty( $params['staticSlide'] )
                || ( isset( $slide['type'] ) && 'static' === strtolower( (string) $slide['type'] ) );

            if ( $is_static ) {
                if ( isset( $slide['layers'] ) && is_array( $slide['layers'] ) ) {
                    $static_layers = array_merge( $static_layers, $slide['layers'] );
                }
            } else {
                $regular_slides[] = $slide;
            }
        }

        $project = array(
            'id'     => 'ss3_' . wp_generate_password( 8, false ),
            'slug'   => sanitize_title( $title ),
            'name'   => $title,
            'type'   => isset( $payload['slider']['type'] ) ? sanitize_key( $payload['slider']['type'] ) : 'simple',
            'slides' => $regular_slides,
        );

        if ( ! empty( $static_layers ) ) {
            $project['staticOverlay'] = array(
                'enabled'      => true,
                'title'        => 'Static Overlay',
                'layers'       => $static_layers,
                'showInEditor' => true,
            );
        }

        return $project;
    }
}
`;

  const dynamicGenPhp = `<?php
/**
 * Dynamic WordPress Posts & WooCommerce Product Slide Generator
 */
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

class ProSliders_Dynamic_Generator {
    public static function generate_slides( $slider ) {
        $cfg = isset( $slider['dynamicSource'] ) ? $slider['dynamicSource'] : array();
        $post_type = isset( $cfg['postType'] ) ? sanitize_key( $cfg['postType'] ) : 'post';
        if ( isset( $cfg['sourceType'] ) && 'woocommerce_products' === $cfg['sourceType'] ) {
            $post_type = 'product';
        }

        $args = array(
            'post_type'      => $post_type,
            'posts_per_page' => isset( $cfg['maxSlides'] ) ? max( 1, min( 20, intval( $cfg['maxSlides'] ) ) ) : 5,
            'post_status'    => 'publish',
        );

        $order_by = isset( $cfg['orderBy'] ) ? (string) $cfg['orderBy'] : 'date_desc';
        if ( 'date_asc' === $order_by ) {
            $args['orderby'] = 'date';
            $args['order']   = 'ASC';
        } elseif ( 'title_asc' === $order_by ) {
            $args['orderby'] = 'title';
            $args['order']   = 'ASC';
        } elseif ( 'rand' === $order_by ) {
            $args['orderby'] = 'rand';
        } elseif ( 'popularity' === $order_by ) {
            $args['orderby'] = 'comment_count';
            $args['order']   = 'DESC';
        } else {
            $args['orderby'] = 'date';
            $args['order']   = 'DESC';
        }

        if ( ! empty( $cfg['category'] ) && 'all' !== $cfg['category'] ) {
            $args['category_name'] = sanitize_text_field( $cfg['category'] );
        }

        $query = new WP_Query( $args );
        $template_slide = ! empty( $slider['slides'][0] ) ? $slider['slides'][0] : null;
        $generated = array();

        while ( $query->have_posts() ) {
            $query->the_post();
            $post_id = get_the_ID();
            $thumb = get_the_post_thumbnail_url( $post_id, 'full' );
            $slide = $template_slide ? $template_slide : array( 'layers' => array() );
            $slide['id'] = 'dyn_' . $post_id;
            $slide['title'] = get_the_title();
            if ( $thumb ) {
                $slide['background']['type'] = 'image';
                $slide['background']['imageUrl'] = esc_url_raw( $thumb );
            }
            if ( isset( $slide['layers'] ) && is_array( $slide['layers'] ) ) {
                foreach ( $slide['layers'] as &$layer ) {
                    $layer['content'] = str_replace(
                        array( '{{title}}', '{{excerpt}}', '{{date}}' ),
                        array( get_the_title(), wp_trim_words( get_the_excerpt(), 22 ), get_the_date() ),
                        isset( $layer['content'] ) ? (string) $layer['content'] : ''
                    );
                    if ( isset( $layer['type'] ) && 'button' === $layer['type'] ) {
                        $layer['subValue'] = get_permalink( $post_id );
                    }
                }
                unset( $layer );
            }
            $generated[] = $slide;
        }
        wp_reset_postdata();

        return ! empty( $generated ) ? $generated : $slider['slides'];
    }
}
`;

  const gutenbergJs = generateGutenbergBlockJs(config);
  const gutenbergEditorCss = generateGutenbergBlockEditorCss(config);

  const frontendJs = `/**
 * ${config.pluginName} Frontend Runtime v${config.version}
 * Zero-dependency responsive slider, touch swipe, keyboard navigation, and animation engine.
 */
(function () {
  function sanitizeSafeUrl(raw, allowImageData) {
    if (typeof raw !== 'string') return '';
    const trimmed = raw.trim();
    if (!trimmed || /[\\r\\n"'()]/.test(trimmed)) return '';
    if (trimmed.startsWith('#') || (trimmed.startsWith('/') && !trimmed.startsWith('//'))) return trimmed;
    if (allowImageData && /^data:image\\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
      return trimmed;
    }
    try {
      const parsed = new URL(trimmed, window.location.origin);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.href;
    } catch (e) {
      return '';
    }
    return '';
  }

  function hexToRgba(hex, alpha, fallbackHex) {
    const pick = function (raw) {
      if (typeof raw !== 'string') return null;
      let c = raw.trim().replace(/^#/, '');
      if (/^[0-9a-f]{3}$/i.test(c)) {
        c = c.charAt(0) + c.charAt(0) + c.charAt(1) + c.charAt(1) + c.charAt(2) + c.charAt(2);
      }
      if (!/^[0-9a-f]{6}$/i.test(c)) return null;
      const n = parseInt(c, 16);
      return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
    };
    const rgb = pick(hex) || pick(fallbackHex || '#0f172a') || { r: 15, g: 23, b: 42 };
    const a = Math.max(0, Math.min(1, Math.round(Number(alpha) * 1000) / 1000));
    return 'rgba(' + rgb.r + ',' + rgb.g + ',' + rgb.b + ',' + a + ')';
  }

  function getScrimBackground(bg) {
    if (!bg || bg.scrimDirection === 'none') return 'none';
    const op = Math.min(0.95, Math.max(0, Number(bg.scrimOpacity) || 0));
    if (op <= 0) return 'none';
    const c1 = bg.scrimColor || '#0f172a';
    const c2 = bg.scrimColorEnd || '#1e3a8a';
    const mid = op * 0.55;
    const soft = op * 0.08;
    if (bg.scrimDirection === 'left') {
      return 'linear-gradient(90deg, ' + hexToRgba(c1, op) + ' 0%, ' + hexToRgba(c1, mid) + ' 52%, ' + hexToRgba(c1, soft) + ' 100%)';
    }
    if (bg.scrimDirection === 'right') {
      return 'linear-gradient(270deg, ' + hexToRgba(c1, op) + ' 0%, ' + hexToRgba(c1, mid) + ' 52%, ' + hexToRgba(c1, soft) + ' 100%)';
    }
    if (bg.scrimDirection === 'top') {
      return 'linear-gradient(180deg, ' + hexToRgba(c1, op) + ' 0%, ' + hexToRgba(c1, mid) + ' 48%, ' + hexToRgba(c1, soft * 0.7) + ' 100%)';
    }
    if (bg.scrimDirection === 'bottom') {
      return 'linear-gradient(0deg, ' + hexToRgba(c1, op) + ' 0%, ' + hexToRgba(c1, mid) + ' 48%, ' + hexToRgba(c1, soft * 0.7) + ' 100%)';
    }
    if (bg.scrimDirection === 'radial') {
      return 'radial-gradient(ellipse at center, ' + hexToRgba(c1, op * 0.12) + ' 0%, ' + hexToRgba(c1, mid) + ' 58%, ' + hexToRgba(c1, op) + ' 100%)';
    }
    if (bg.scrimDirection === 'gradient') {
      return 'linear-gradient(135deg, ' + hexToRgba(c1, op) + ' 0%, ' + hexToRgba(c2, op * 0.72) + ' 100%)';
    }
    return hexToRgba(c1, op);
  }

  function getLayerShadowStyles(layer) {
    const st = (layer && layer.style) || {};
    const preset = st.shadow || 'none';
    if (preset === 'none') return {};
    const isGlow = preset === 'glow-soft' || preset === 'glow-strong';
    const color = st.shadowColor || (isGlow ? '#3b82f6' : '#000000');
    const strengthRaw = Number.isFinite(Number(st.shadowStrength)) ? Number(st.shadowStrength) : 60;
    const s = Math.max(0.05, Math.min(1, strengthRaw / 100));
    const bgVal = String(st.backgroundColor || '').trim().toLowerCase();
    const hasBg = bgVal !== '' && bgVal !== 'transparent' && bgVal !== 'rgba(0,0,0,0)' && bgVal !== 'rgba(0, 0, 0, 0)';
    const isTextOnly = (layer.type === 'heading' || layer.type === 'text' || layer.type === 'counter') && !hasBg;
    if (preset === 'soft') {
      return isTextOnly
        ? { textShadow: '0 2px ' + Math.round(8 + 6 * s) + 'px ' + hexToRgba(color, 0.35 + 0.35 * s, '#000000') }
        : { boxShadow: '0 ' + Math.round(4 + 4 * s) + 'px ' + Math.round(12 + 10 * s) + 'px -2px ' + hexToRgba(color, 0.18 + 0.25 * s, '#000000') };
    }
    if (preset === 'elevated') {
      return isTextOnly
        ? { textShadow: '0 3px ' + Math.round(10 + 10 * s) + 'px ' + hexToRgba(color, 0.45 + 0.4 * s, '#000000') + ', 0 8px ' + Math.round(20 + 16 * s) + 'px ' + hexToRgba(color, 0.25 + 0.3 * s, '#000000') }
        : { boxShadow: '0 ' + Math.round(10 + 10 * s) + 'px ' + Math.round(24 + 20 * s) + 'px -6px ' + hexToRgba(color, 0.28 + 0.36 * s, '#000000') + ', 0 4px 10px -2px ' + hexToRgba(color, 0.14 + 0.18 * s, '#000000') };
    }
    if (preset === 'glow-soft') {
      return isTextOnly
        ? { textShadow: '0 0 ' + Math.round(8 + 10 * s) + 'px ' + hexToRgba(color, 0.45 + 0.4 * s, '#3b82f6') + ', 0 0 ' + Math.round(18 + 16 * s) + 'px ' + hexToRgba(color, 0.2 + 0.3 * s, '#3b82f6') }
        : { boxShadow: '0 0 ' + Math.round(12 + 14 * s) + 'px ' + hexToRgba(color, 0.3 + 0.38 * s, '#3b82f6') + ', 0 0 ' + Math.round(24 + 18 * s) + 'px -2px ' + hexToRgba(color, 0.16 + 0.24 * s, '#3b82f6') };
    }
    return isTextOnly
      ? { textShadow: '0 0 ' + Math.round(6 + 6 * s) + 'px ' + hexToRgba(color, 0.7 + 0.28 * s, '#3b82f6') + ', 0 0 ' + Math.round(18 + 18 * s) + 'px ' + hexToRgba(color, 0.5 + 0.35 * s, '#3b82f6') + ', 0 0 ' + Math.round(32 + 24 * s) + 'px ' + hexToRgba(color, 0.28 + 0.3 * s, '#3b82f6') }
      : { boxShadow: '0 0 ' + Math.round(10 + 10 * s) + 'px ' + hexToRgba(color, 0.55 + 0.35 * s, '#3b82f6') + ', 0 0 ' + Math.round(26 + 24 * s) + 'px ' + Math.round(1 + 3 * s) + 'px ' + hexToRgba(color, 0.32 + 0.35 * s, '#3b82f6') };
  }

  function getSlideTransitionAnimation(transition, role, dir, durationMs) {
    const dur = Math.min(1500, Math.max(250, Number(durationMs) || 600)) + 'ms';
    const easing = transition === 'fade' ? 'ease-in-out' : 'cubic-bezier(0.22, 1, 0.36, 1)';
    if (transition === 'fade') return (role === 'in' ? 'ssTransFadeIn' : 'ssTransFadeOut') + ' ' + dur + ' ' + easing + ' both';
    if (transition === 'zoom') return (role === 'in' ? 'ssTransZoomIn' : 'ssTransZoomOut') + ' ' + dur + ' ' + easing + ' both';
    if (transition === 'parallax-slide') {
      const k = role === 'in'
        ? (dir === 'prev' ? 'ssTransParallaxInPrev' : 'ssTransParallaxInNext')
        : (dir === 'prev' ? 'ssTransParallaxOutPrev' : 'ssTransParallaxOutNext');
      return k + ' ' + dur + ' ' + easing + ' both';
    }
    const k = role === 'in'
      ? (dir === 'prev' ? 'ssTransSlideInPrev' : 'ssTransSlideInNext')
      : (dir === 'prev' ? 'ssTransSlideOutPrev' : 'ssTransSlideOutNext');
    return k + ' ' + dur + ' ' + easing + ' both';
  }

  function initSlider(root) {
    if (root.getAttribute('data-ps-initialized') === '1') return;
    let config;
    try {
      config = JSON.parse(root.getAttribute('data-slider') || '{}');
    } catch (e) {
      return;
    }
    if (!config.slides || !config.slides.length) return;
    root.setAttribute('data-ps-initialized', '1');

    let current = 0;
    let timer = null;
    let touchStartX = 0;
    let touchStartY = 0;

    const layout = config.layout || {};
    const explicitMode = (root.getAttribute('data-layout-mode') || '').trim();
    const isFullWidth =
      explicitMode === 'boxed'
        ? false
        : explicitMode === 'fullwidth' ||
          layout.mode === 'fullwidth' ||
          root.classList.contains('alignfull') ||
          root.classList.contains('ss-layout-fullwidth');
    const rawForceAttr = (root.getAttribute('data-force-fullwidth') || '').trim();
    const isForceFullWidth =
      isFullWidth &&
      (rawForceAttr === '1'
        ? true
        : rawForceAttr === '0'
        ? false
        : Boolean(layout.forceFullWidth));
    const rawContainmentAttr = (root.getAttribute('data-breakout-containment') || '').trim();
    const breakoutContainment =
      rawContainmentAttr === 'force' || rawContainmentAttr === 'contain'
        ? rawContainmentAttr
        : layout.breakoutContainment === 'force'
        ? 'force'
        : 'contain';
    const rawThemeWidth = (root.getAttribute('data-theme-width') || '').trim();
    const safeThemeWidth = /^\\d+(?:\\.\\d+)?(?:px|rem|em|%)$/i.test(rawThemeWidth)
      ? rawThemeWidth
      : '1200px';
    const customMaxPx = Math.min(1920, Math.max(640, parseInt(layout.contentMaxWidth, 10) || 1200));

    root.classList.add('ss-container', 'ss-type-' + (config.type || 'simple'));
    root.style.setProperty('--ss-height-desktop', (config.height || 580) + 'px');
    root.style.setProperty('--ss-height-tablet', (config.tabletHeight || 480) + 'px');
    root.style.setProperty('--ss-height-mobile', (config.mobileHeight || 420) + 'px');

    if (isFullWidth) {
      root.classList.add('ss-layout-fullwidth');
      const resolvedMaxWidth =
        layout.contentWidthMode === 'custom'
          ? customMaxPx + 'px'
          : 'var(--wp--style--global--wide-size, var(--wp--style--global--content-size, ' + safeThemeWidth + '))';
      root.style.setProperty('--ss-content-max-width', resolvedMaxWidth);
    } else {
      root.classList.remove('ss-layout-fullwidth');
    }

    const stage = document.createElement('div');
    stage.className = 'ss-stage';
    root.appendChild(stage);

    const FONT_FAMILIES = {
      sans: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      serif: "Georgia, 'Times New Roman', serif",
      mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
      display: "'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif",
    };

    function clampPx(val, min, max, fallback) {
      const n = Number(val);
      if (!Number.isFinite(n)) return fallback;
      return Math.round(Math.min(max, Math.max(min, n)));
    }

    function getDefaultWidthConfig(type, legacyWidth) {
      const pct = typeof legacyWidth === 'number' && Number.isFinite(legacyWidth) ? legacyWidth : 40;
      if (type === 'button') return { widthMode: 'auto', width: pct || 22, fixedWidthPx: 190, minWidthPx: 132, maxWidthPx: 320 };
      if (type === 'heading') return { widthMode: 'range', width: pct || 58, fixedWidthPx: 540, minWidthPx: 220, maxWidthPx: 720 };
      if (type === 'text') return { widthMode: 'range', width: pct || 50, fixedWidthPx: 460, minWidthPx: 200, maxWidthPx: 620 };
      if (type === 'image' || type === 'video') return { widthMode: 'range', width: pct || 38, fixedWidthPx: 360, minWidthPx: 180, maxWidthPx: 560 };
      if (type === 'progress') return { widthMode: 'range', width: pct || 42, fixedWidthPx: 360, minWidthPx: 180, maxWidthPx: 540 };
      if (type === 'counter') return { widthMode: 'fixed', width: pct || 20, fixedWidthPx: 180, minWidthPx: 120, maxWidthPx: 280 };
      if (type === 'shape') return { widthMode: 'fixed', width: pct || 22, fixedWidthPx: 220, minWidthPx: 80, maxWidthPx: 480 };
      return { widthMode: 'percent', width: pct, fixedWidthPx: 320, minWidthPx: 160, maxWidthPx: 640 };
    }

    function computeAutoFontSize(baseSize, type, device) {
      const base = Math.max(10, Number(baseSize) || 16);
      if (device === 'desktop') return Math.round(base);
      if (device === 'tablet') {
        const tRatio = base >= 34 ? 0.82 : base >= 22 ? 0.88 : 0.94;
        const tScaled = Math.round(base * tRatio);
        const tFloor = type === 'heading' || type === 'counter' ? 20 : type === 'button' ? 13 : 12;
        return Math.max(tFloor, Math.min(base, tScaled));
      }
      const mRatio = base >= 40 ? 0.6 : base >= 28 ? 0.68 : base >= 20 ? 0.78 : 0.88;
      const mScaled = Math.round(base * mRatio);
      const mFloor = type === 'heading' ? 20 : type === 'counter' ? 18 : type === 'button' ? 13 : 12;
      const mCeil = type === 'heading' ? 34 : type === 'counter' ? 30 : 28;
      return Math.max(mFloor, Math.min(Math.min(base, mCeil), mScaled));
    }

    function computeAutoPadding(basePad, device) {
      const base = Math.max(0, Number(basePad) || 0);
      if (device === 'desktop' || base === 0) return Math.round(base);
      const ratio = device === 'tablet' ? 0.88 : 0.75;
      return Math.max(base >= 8 ? 6 : 0, Math.round(base * ratio));
    }

    function computeAutoHeight(baseHeight, device) {
      if (!Number.isFinite(baseHeight) || baseHeight <= 0) return undefined;
      if (device === 'desktop') return Math.round(baseHeight);
      const ratio = device === 'tablet' ? 0.85 : 0.72;
      return Math.max(36, Math.round(baseHeight * ratio));
    }

    function getViewportMetrics() {
      const box = root.querySelector('.ss-content-box') || root;
      const containerW = (box && box.clientWidth) || root.clientWidth || window.innerWidth || 1200;
      const winW = window.innerWidth || containerW;
      const effW = Math.min(winW, containerW);
      let device = 'desktop';
      if (winW <= 640 || containerW <= 480) device = 'mobile';
      else if (winW <= 1024 || containerW <= 860) device = 'tablet';
      const baseline = device === 'mobile' ? 390 : device === 'tablet' ? 768 : Math.min(1200, config.width || 1200);
      const fluidScale = Math.min(1, Math.max(0.76, effW / baseline));
      return { device: device, fluidScale: fluidScale };
    }

    function resolveLayerForViewport(layer, device) {
      const ov = (layer.responsive && device !== 'desktop' && layer.responsive[device]) || {};
      const style = layer.style || {};
      const defaults = getDefaultWidthConfig(layer.type, layer.width);
      const widthMode = ov.widthMode || layer.widthMode || 'percent';
      const width = ov.width !== undefined ? ov.width : (layer.width !== undefined ? layer.width : defaults.width);
      const fixedWidthPx = clampPx(ov.fixedWidthPx !== undefined ? ov.fixedWidthPx : (layer.fixedWidthPx !== undefined ? layer.fixedWidthPx : defaults.fixedWidthPx), 40, 1600, defaults.fixedWidthPx);
      const minWidthPx = clampPx(ov.minWidthPx !== undefined ? ov.minWidthPx : (layer.minWidthPx !== undefined ? layer.minWidthPx : defaults.minWidthPx), 40, 1400, defaults.minWidthPx);
      const rawMax = clampPx(ov.maxWidthPx !== undefined ? ov.maxWidthPx : (layer.maxWidthPx !== undefined ? layer.maxWidthPx : defaults.maxWidthPx), 60, 1600, defaults.maxWidthPx);
      const maxWidthPx = Math.max(minWidthPx, rawMax);
      const fontSize = ov.fontSize !== undefined ? ov.fontSize : computeAutoFontSize(style.fontSize || 16, layer.type, device);
      const lineHeight = ov.lineHeight !== undefined ? ov.lineHeight : (style.lineHeight || 1.25);
      const textAlign = ov.textAlign !== undefined ? ov.textAlign : (style.textAlign || 'left');
      const paddingX = ov.paddingX !== undefined ? ov.paddingX : computeAutoPadding(style.paddingX || 0, device);
      const paddingY = ov.paddingY !== undefined ? ov.paddingY : computeAutoPadding(style.paddingY || 0, device);
      const height = ov.height !== undefined ? ov.height : computeAutoHeight(layer.height, device);
      return {
        hidden: Boolean(ov.hidden),
        x: ov.x !== undefined ? ov.x : (layer.x !== undefined ? layer.x : 10),
        y: ov.y !== undefined ? ov.y : (layer.y !== undefined ? layer.y : 20),
        widthMode: widthMode,
        width: width,
        fixedWidthPx: fixedWidthPx,
        minWidthPx: minWidthPx,
        maxWidthPx: maxWidthPx,
        height: height,
        fontSize: fontSize,
        lineHeight: lineHeight,
        textAlign: textAlign,
        paddingX: paddingX,
        paddingY: paddingY,
      };
    }

    function applyResponsiveStylesToElement(el, layer, metrics) {
      const geo = resolveLayerForViewport(layer, metrics.device);
      if (!layer.visible || geo.hidden) {
        el.style.display = 'none';
        return;
      }
      el.style.display = layer.type === 'button' ? 'inline-flex' : (layer.type === 'video' ? 'flex' : '');
      const scale = metrics.fluidScale;
      const leftPct = Math.max(0, Math.min(95, Number(geo.x) || 0));
      const avail = leftPct > 0 ? 'calc(100% - ' + leftPct + '%)' : '100%';
      const fixedPx = Math.max(36, Math.round(geo.fixedWidthPx * scale));
      const minPx = Math.max(36, Math.round(geo.minWidthPx * scale));
      const maxPx = Math.max(minPx, Math.round(geo.maxWidthPx * scale));

      el.style.left = leftPct + '%';
      el.style.top = geo.y + '%';
      el.style.minWidth = '';
      if (geo.widthMode === 'auto') {
        el.style.width = 'fit-content';
        el.style.minWidth = 'min(' + avail + ', ' + minPx + 'px)';
        el.style.maxWidth = 'min(' + avail + ', ' + maxPx + 'px)';
      } else if (geo.widthMode === 'fixed') {
        el.style.width = 'min(' + avail + ', ' + fixedPx + 'px)';
        el.style.maxWidth = avail;
      } else if (geo.widthMode === 'range') {
        el.style.width = 'clamp(' + minPx + 'px, ' + geo.width + '%, ' + maxPx + 'px)';
        el.style.maxWidth = avail;
      } else {
        el.style.width = 'min(' + avail + ', ' + geo.width + '%)';
        el.style.maxWidth = avail;
      }

      const fontSize = Math.max(11, Math.round(geo.fontSize * scale));
      const padX = Math.max(0, Math.round(geo.paddingX * scale));
      const padY = Math.max(0, Math.round(geo.paddingY * scale));
      el.style.fontSize = fontSize + 'px';
      el.style.lineHeight = String(geo.lineHeight || 1.25);
      el.style.textAlign = geo.textAlign || 'left';
      el.style.padding = padY + 'px ' + padX + 'px';

      if (layer.type === 'shape') {
        el.style.minHeight = Math.max(32, Math.round((geo.height || 72) * scale)) + 'px';
      } else if (layer.type === 'video') {
        el.style.minHeight = Math.max(64, Math.round((geo.height || 140) * scale)) + 'px';
      } else if (layer.type === 'image') {
        const img = el.querySelector('img');
        if (img) img.style.height = Math.max(48, Math.round((geo.height || 140) * scale)) + 'px';
      } else if (layer.type === 'counter') {
        const numNode = el.querySelector('.ss-counter-num');
        const lblNode = el.querySelector('.ss-counter-lbl');
        if (numNode) numNode.style.fontSize = Math.round(fontSize * 1.45) + 'px';
        if (lblNode) lblNode.style.fontSize = Math.max(11, Math.round(fontSize * 0.48)) + 'px';
      }
    }

    const boundLayers = [];

    function buildLayerElement(layer, metrics) {
      if (!layer || !layer.visible) return null;
      const el = document.createElement(layer.type === 'button' ? 'a' : 'div');
      const anim = layer.animation || {};
      const inMap = { fade: 'ssFade', slideUp: 'ssSlideUp', slideDown: 'ssSlideDown', slideLeft: 'ssSlideLeft', slideRight: 'ssSlideRight', zoomIn: 'ssZoomIn', revealClip: 'ssRevealClip', blurIn: 'ssBlurIn', rotateIn: 'ssRotateIn' };
      el.className = 'ss-layer';
      el.style.zIndex = String(layer.zIndex || 1);

      const style = layer.style || {};
      const shadowStyles = getLayerShadowStyles(layer);
      el.style.color = style.color || '#ffffff';
      el.style.fontFamily = FONT_FAMILIES[style.fontFamily] || FONT_FAMILIES.sans;
      el.style.fontWeight = String(style.fontWeight || 500);
      if (style.opacity !== undefined) el.style.opacity = String(style.opacity);
      if (style.backgroundColor && style.backgroundColor !== 'transparent') {
        el.style.backgroundColor = style.backgroundColor;
      }
      if (style.borderWidth && style.borderColor && style.borderColor !== 'transparent') {
        el.style.border = style.borderWidth + 'px solid ' + style.borderColor;
      }
      if (style.borderRadius) el.style.borderRadius = style.borderRadius + 'px';
      if (layer.type !== 'progress') {
        if (shadowStyles.textShadow) el.style.textShadow = shadowStyles.textShadow;
        if (shadowStyles.boxShadow) el.style.boxShadow = shadowStyles.boxShadow;
      }

      const durMs = Math.max(100, Math.min(5000, Number(anim.durationMs) || 700));
      const delayMs = Math.max(0, Math.min(10000, Number(anim.delayMs) || 0));
      const easing = anim.easing || 'cubic-bezier(0.16, 1, 0.3, 1)';
      const animParts = [];
      if (inMap[anim.inEffect]) {
        animParts.push(inMap[anim.inEffect] + ' ' + durMs + 'ms ' + easing + ' ' + delayMs + 'ms both');
      }
      if (anim.loopEffect === 'float' || anim.loopEffect === 'pulse') {
        const lName = anim.loopEffect === 'float' ? 'ssLoopFloat' : 'ssLoopPulse';
        const lDur = Math.max(800, Math.min(12000, Number(anim.loopDurationMs) || 3200));
        animParts.push(lName + ' ' + lDur + 'ms ease-in-out ' + (delayMs + durMs) + 'ms infinite');
      }
      if (animParts.length) {
        el.style.animation = animParts.join(', ');
      }

      if (layer.type === 'button') {
        el.href = sanitizeSafeUrl(layer.subValue || '#', false) || '#';
        el.textContent = layer.content || 'Button';
      } else if (layer.type === 'image') {
        const safeSrc = sanitizeSafeUrl(layer.subValue || '', true);
        if (safeSrc) {
          const img = document.createElement('img');
          img.src = safeSrc;
          img.alt = layer.content || 'Slide image';
          if (root.getAttribute('data-lazy') === '1') img.loading = 'lazy';
          img.style.width = '100%';
          img.style.objectFit = 'cover';
          img.style.display = 'block';
          img.style.borderRadius = (style.borderRadius || 4) + 'px';
          el.appendChild(img);
        } else {
          el.textContent = layer.content || 'Image';
        }
      } else if (layer.type === 'counter') {
        const num = document.createElement('div');
        num.className = 'ss-counter-num';
        num.style.fontWeight = '800';
        num.style.lineHeight = '1.1';
        num.textContent = String(layer.numericValue || 0) + (layer.subValue || '');
        const lbl = document.createElement('div');
        lbl.className = 'ss-counter-lbl';
        lbl.style.opacity = '0.85';
        lbl.textContent = layer.content || '';
        el.appendChild(num);
        el.appendChild(lbl);
      } else if (layer.type === 'progress') {
        const pct = Math.min(100, Math.max(0, Number(layer.numericValue) || 70));
        const head = document.createElement('div');
        head.style.display = 'flex';
        head.style.justifyContent = 'space-between';
        head.style.marginBottom = '4px';
        if (shadowStyles.textShadow) head.style.textShadow = shadowStyles.textShadow;
        const s1 = document.createElement('span');
        s1.textContent = layer.content || 'Progress';
        const s2 = document.createElement('span');
        s2.textContent = pct + '%';
        head.appendChild(s1);
        head.appendChild(s2);
        const track = document.createElement('div');
        track.style.height = '8px';
        track.style.borderRadius = '999px';
        track.style.background = 'rgba(255,255,255,0.25)';
        track.style.overflow = 'hidden';
        if (shadowStyles.boxShadow) track.style.boxShadow = shadowStyles.boxShadow;
        const fill = document.createElement('div');
        fill.style.width = pct + '%';
        fill.style.height = '100%';
        fill.style.background = (style.backgroundColor && style.backgroundColor !== 'transparent') ? style.backgroundColor : '#3b82f6';
        track.appendChild(fill);
        el.appendChild(head);
        el.appendChild(track);
      } else if (layer.type === 'video') {
        el.style.alignItems = 'center';
        el.style.justifyContent = 'center';
        if (!style.backgroundColor || style.backgroundColor === 'transparent') {
          el.style.backgroundColor = 'rgba(15, 23, 42, 0.72)';
        }
        el.textContent = '▶ ' + (layer.content || 'Video');
      } else if (layer.type === 'shape') {
        // Pure visual block
      } else {
        el.textContent = layer.content || '';
      }

      applyResponsiveStylesToElement(el, layer, metrics);
      boundLayers.push({ el: el, layer: layer });
      return el;
    }

    function refreshAllLayers() {
      const metrics = getViewportMetrics();
      for (let i = boundLayers.length - 1; i >= 0; i--) {
        if (!boundLayers[i].el.isConnected) {
          boundLayers.splice(i, 1);
          continue;
        }
        applyResponsiveStylesToElement(boundLayers[i].el, boundLayers[i].layer, metrics);
      }
    }

    function renderStaticOverlay() {
      const existing = root.querySelector('.ss-static-overlay');
      if (existing) existing.remove();
      const ov = config.staticOverlay;
      if (!ov || !ov.enabled) return;
      const hasLayers = Array.isArray(ov.layers) && ov.layers.length > 0;
      const bdOp = Math.min(0.85, Math.max(0, Number(ov.backdropOpacity) || 0));
      const bdBlur = Math.min(16, Math.max(0, Number(ov.backdropBlurPx) || 0));
      if (!hasLayers && bdOp <= 0 && bdBlur <= 0) return;

      const metrics = getViewportMetrics();
      const overlay = document.createElement('div');
      overlay.className = 'ss-static-overlay';
      overlay.setAttribute('aria-label', ov.title || 'Static Overlay');
      if (bdOp > 0 || bdBlur > 0) {
        const bd = document.createElement('div');
        bd.className = 'ss-overlay-backdrop';
        if (bdOp > 0) bd.style.backgroundColor = hexToRgba(ov.backdropColor || '#0f172a', bdOp);
        if (bdBlur > 0) {
          bd.style.backdropFilter = 'blur(' + bdBlur + 'px)';
          bd.style.webkitBackdropFilter = 'blur(' + bdBlur + 'px)';
        }
        overlay.appendChild(bd);
      }
      if (hasLayers) {
        const overlayBox = document.createElement('div');
        overlayBox.className = 'ss-content-box';
        ov.layers.forEach(function (layer) {
          const el = buildLayerElement(layer, metrics);
          if (el) overlayBox.appendChild(el);
        });
        overlay.appendChild(overlayBox);
      }
      root.appendChild(overlay);
    }

    let dotsContainer = null;
    let activeFrameEl = null;
    let cleanupTimer = null;

    function updateDots() {
      if (!dotsContainer) return;
      const dots = dotsContainer.querySelectorAll('.ss-dot');
      dots.forEach(function (btn, idx) {
        if (idx === current) {
          btn.classList.add('is-active');
          btn.setAttribute('aria-selected', 'true');
        } else {
          btn.classList.remove('is-active');
          btn.setAttribute('aria-selected', 'false');
        }
      });
    }

    const reducedMotion = Boolean(
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
    const prefetchedUrls = {};
    let isInViewport = true;

    function prefetchNextSlideImage(currentIndex) {
      if (!config.slides || config.slides.length <= 1) return;
      const nextSlide = config.slides[(currentIndex + 1) % config.slides.length];
      const bg = nextSlide && nextSlide.background;
      if (!bg || (bg.type !== 'image' && bg.type !== 'video')) return;
      const nextUrl = sanitizeSafeUrl(bg.imageUrl || '', true);
      if (!nextUrl || prefetchedUrls[nextUrl]) return;
      prefetchedUrls[nextUrl] = true;
      const runPrefetch = function () {
        const img = new Image();
        img.decoding = 'async';
        img.src = nextUrl;
      };
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(runPrefetch, { timeout: 1200 });
      } else {
        window.setTimeout(runPrefetch, 250);
      }
    }

    function buildSlideFrame(slide, animateMedia, isInitialSlide) {
      const frame = document.createElement('div');
      frame.className = 'ss-slide is-active';
      const bg = slide.background || {};
      frame.style.backgroundColor = bg.color || '#0f172a';

      const mediaWrap = document.createElement('div');
      mediaWrap.className = 'ss-media-wrap';
      const mediaInner = document.createElement('div');
      mediaInner.className = 'ss-media-inner';

      if (animateMedia && !reducedMotion && bg.kenBurns && bg.kenBurns !== 'none') {
        const kbMap = { zoomIn: 'ssKbIn', zoomOut: 'ssKbOut', panLeft: 'ssKbPanLeft', panRight: 'ssKbPanRight' };
        if (kbMap[bg.kenBurns]) {
          const kbDur = Math.max(5, Number(bg.kenBurnsDurationSec) || 12) + 's';
          const kbTiming = (bg.kenBurns === 'panLeft' || bg.kenBurns === 'panRight') ? 'ease-in-out' : 'ease-out';
          mediaInner.style.animation = kbMap[bg.kenBurns] + ' ' + kbDur + ' ' + kbTiming + ' forwards';
        }
      }

      const mediaOp = bg.mediaOpacity !== undefined ? Math.min(1, Math.max(0, Number(bg.mediaOpacity))) : 1;
      const blurPx = bg.blurPx !== undefined ? Math.min(24, Math.max(0, Number(bg.blurPx) || 0)) : 0;
      const blendMode = bg.blendMode || 'normal';
      const safeBgImg = sanitizeSafeUrl(bg.imageUrl || '', true);
      const safeBgVid = bg.type === 'video' ? sanitizeSafeUrl(bg.videoUrl || '', false) : '';

      let mediaNode = null;
      if (bg.type === 'video' && safeBgVid) {
        mediaNode = document.createElement('video');
        mediaNode.className = 'ss-media-el';
        mediaNode.src = safeBgVid;
        mediaNode.autoplay = !reducedMotion && isInViewport && !document.hidden;
        mediaNode.muted = true;
        mediaNode.loop = true;
        mediaNode.playsInline = true;
        mediaNode.preload = isInitialSlide ? 'metadata' : 'none';
        if (safeBgImg) mediaNode.poster = safeBgImg;
        mediaNode.style.objectPosition = (bg.focalX !== undefined ? bg.focalX : 50) + '% ' + (bg.focalY !== undefined ? bg.focalY : 50) + '%';
      } else if ((bg.type === 'image' || bg.type === 'video') && safeBgImg) {
        mediaNode = document.createElement('img');
        mediaNode.className = 'ss-media-el';
        mediaNode.src = safeBgImg;
        mediaNode.alt = bg.imageAlt || slide.title || 'Slide background';
        mediaNode.decoding = 'async';
        if (isInitialSlide) {
          mediaNode.loading = 'eager';
          try { mediaNode.fetchPriority = 'high'; } catch (e) {}
          mediaNode.setAttribute('fetchpriority', 'high');
        } else if (root.getAttribute('data-lazy') === '1') {
          mediaNode.loading = 'lazy';
        }
        mediaNode.style.objectPosition = (bg.focalX !== undefined ? bg.focalX : 50) + '% ' + (bg.focalY !== undefined ? bg.focalY : 50) + '%';
      } else if (bg.type === 'gradient') {
        mediaNode = document.createElement('div');
        mediaNode.className = 'ss-media-el';
        mediaNode.style.backgroundImage = bg.gradient || 'none';
      }
      if (mediaNode) {
        mediaNode.style.opacity = String(mediaOp);
        if (blurPx > 0) {
          mediaNode.style.filter = 'blur(' + blurPx + 'px)';
          mediaNode.style.transform = 'scale(1.06)';
        }
        if (blendMode !== 'normal') {
          mediaNode.style.mixBlendMode = blendMode;
        }
        mediaInner.appendChild(mediaNode);
      }
      mediaWrap.appendChild(mediaInner);
      frame.appendChild(mediaWrap);

      const scrimBg = getScrimBackground(bg);
      if (scrimBg !== 'none') {
        const scrim = document.createElement('div');
        scrim.className = 'ss-scrim';
        scrim.style.background = scrimBg;
        frame.appendChild(scrim);
      }

      const contentBox = document.createElement('div');
      contentBox.className = 'ss-content-box';
      frame.appendChild(contentBox);

      const metrics = getViewportMetrics();
      (slide.layers || []).forEach(function (layer) {
        const el = buildLayerElement(layer, metrics);
        if (el) contentBox.appendChild(el);
      });
      return frame;
    }

    function renderSlide(index, direction, animateTransition) {
      const slide = config.slides[index];
      const isInitialSlide = index === 0 && !animateTransition;
      const nextFrame = buildSlideFrame(slide, true, isInitialSlide);
      const transType = config.transition || 'slide';
      const transDur = Math.min(1500, Math.max(250, Number(config.transitionDurationMs) || 600));

      if (cleanupTimer) {
        window.clearTimeout(cleanupTimer);
        cleanupTimer = null;
      }

      if (animateTransition && !reducedMotion && activeFrameEl && activeFrameEl.parentNode === stage) {
        const outgoing = activeFrameEl;
        outgoing.querySelectorAll('video').forEach(function (v) { try { v.pause(); } catch (e) {} });
        outgoing.style.zIndex = '1';
        outgoing.style.pointerEvents = 'none';
        outgoing.style.animation = getSlideTransitionAnimation(transType, 'out', direction || 'next', transDur);
        nextFrame.style.zIndex = '2';
        nextFrame.style.animation = getSlideTransitionAnimation(transType, 'in', direction || 'next', transDur);
        stage.appendChild(nextFrame);
        cleanupTimer = window.setTimeout(function () {
          if (outgoing.parentNode === stage) outgoing.remove();
          cleanupTimer = null;
        }, transDur + 60);
      } else {
        if (activeFrameEl) {
          activeFrameEl.querySelectorAll('video').forEach(function (v) { try { v.pause(); } catch (e) {} });
        }
        stage.replaceChildren(nextFrame);
      }

      activeFrameEl = nextFrame;
      updateDots();
      prefetchNextSlideImage(index);
    }

    function goTo(nextIdx, explicitDir) {
      const total = config.slides.length;
      if (total <= 1) return;
      const target = ((nextIdx % total) + total) % total;
      if (target === current) return;
      const dir = explicitDir || (nextIdx >= current ? 'next' : 'prev');
      current = target;
      renderSlide(current, dir, true);
    }

    if (config.controls && config.controls.arrows && config.slides.length > 1) {
      const prev = document.createElement('button');
      prev.type = 'button';
      prev.className = 'ss-arrow ss-prev';
      prev.setAttribute('aria-label', 'Previous slide');
      prev.textContent = '‹';
      prev.onclick = function () { goTo(current - 1); };

      const next = document.createElement('button');
      next.type = 'button';
      next.className = 'ss-arrow ss-next';
      next.setAttribute('aria-label', 'Next slide');
      next.textContent = '›';
      next.onclick = function () { goTo(current + 1); };

      root.appendChild(prev);
      root.appendChild(next);
    }

    if (config.controls && config.controls.bullets && config.slides.length > 1) {
      dotsContainer = document.createElement('div');
      dotsContainer.className = 'ss-dots';
      dotsContainer.setAttribute('role', 'tablist');
      dotsContainer.setAttribute('aria-label', 'Slide navigation');
      config.slides.forEach(function (s, idx) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'ss-dot' + (idx === 0 ? ' is-active' : '');
        dot.setAttribute('role', 'tab');
        dot.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
        dot.setAttribute('aria-label', 'Go to slide ' + (idx + 1));
        dot.onclick = function () { goTo(idx); };
        dotsContainer.appendChild(dot);
      });
      root.appendChild(dotsContainer);
    }

    if (config.controls && config.controls.touchSwipe) {
      root.addEventListener('touchstart', function (e) {
        if (!e.touches || !e.touches.length) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      }, { passive: true });
      root.addEventListener('touchend', function (e) {
        if (!e.changedTouches || !e.changedTouches.length) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          goTo(dx < 0 ? current + 1 : current - 1);
        }
      }, { passive: true });
    }

    if (config.controls && config.controls.keyboardNavigation && config.slides.length > 1) {
      if (!root.hasAttribute('tabindex')) root.setAttribute('tabindex', '0');
      root.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          goTo(current + 1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          goTo(current - 1);
        }
      });
    }

    let isHovered = false;
    const stopAutoplay = function () {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    };
    const startAutoplay = function () {
      stopAutoplay();
      if (
        !config.controls ||
        !config.controls.autoplay ||
        config.slides.length <= 1 ||
        document.hidden ||
        !isInViewport ||
        (config.controls.pauseOnHover && isHovered)
      ) {
        return;
      }
      timer = window.setInterval(function () { goTo(current + 1); }, config.controls.autoplayIntervalMs || 5500);
    };

    const syncViewportAndMediaState = function () {
      const shouldPause = !isInViewport || document.hidden;
      root.classList.toggle('ps-offscreen', shouldPause);
      root.querySelectorAll('video').forEach(function (v) {
        try {
          if (shouldPause || reducedMotion) v.pause();
          else v.play().catch(function () {});
        } catch (e) {}
      });
      if (shouldPause) stopAutoplay();
      else startAutoplay();
    };

    if (config.controls && config.controls.pauseOnHover && config.controls.autoplay && config.slides.length > 1) {
      root.addEventListener('mouseenter', function () { isHovered = true; stopAutoplay(); });
      root.addEventListener('mouseleave', function () { isHovered = false; startAutoplay(); });
    }

    document.addEventListener('visibilitychange', syncViewportAndMediaState);

    if (typeof IntersectionObserver !== 'undefined') {
      const io = new IntersectionObserver(function (entries) {
        if (!entries || !entries.length) return;
        isInViewport = entries[0].isIntersecting;
        syncViewportAndMediaState();
      }, { threshold: 0.05 });
      io.observe(root);
    }

    startAutoplay();

    let isSyncingBreakout = false;

    const clearBreakout = function () {
      root.classList.remove('ps-breakout-active');
      root.style.removeProperty('--ps-breakout-width');
      root.style.removeProperty('--ps-breakout-offset');
    };

    const isInsideEditorCanvas = function (el) {
      return Boolean(
        el.closest &&
          el.closest(
            '.editor-styles-wrapper, .block-editor-block-list__layout, .ps-admin-wrap, .ps-live-preview-stage, .elementor-editor-active, .et-fb-root-ancestor, .fl-builder-edit, .brx-body'
          )
      );
    };

    const shouldContainInParent = function (el, vw) {
      const columnClassRe = /(?:^|\\s)(?:sidebar|site-sidebar|widget-area|wp-block-column|kadence-column|kt-inside-inner-col|gb-grid-column|ct-sidebar|elementor-column|elementor-widget-wrap|et_pb_column|et_pb_sidebar|brxe-block|brxe-div|fl-col|fusion-layout-column|woocommerce-product-gallery|column|col-(?:xs|sm|md|lg|xl|1|2|3|4|5|6|7|8|9))(?:\\s|$|-)/i;
      let node = el.parentElement;
      while (node && node !== document.body && node !== document.documentElement) {
        const rect = node.getBoundingClientRect();
        const isNarrowerThanViewport = rect.width > 0 && rect.width < vw - 2;
        if (isNarrowerThanViewport) {
          const tag = (node.tagName || '').toUpperCase();
          const cls = typeof node.className === 'string' ? node.className : '';
          if (tag === 'ASIDE' || (columnClassRe.test(cls) && rect.width < vw * 0.88)) {
            return true;
          }
          const cs = window.getComputedStyle(node);
          const ox = cs.overflowX || cs.overflow || '';
          if (ox === 'hidden' || ox === 'clip' || ox === 'scroll' || ox === 'auto') {
            return true;
          }
          if (
            (cs.transform && cs.transform !== 'none') ||
            (cs.filter && cs.filter !== 'none') ||
            (cs.contain && cs.contain.indexOf('layout') !== -1)
          ) {
            return true;
          }
          if (rect.width < vw * 0.78) {
            const centerDelta = Math.abs((rect.left + rect.width / 2) - vw / 2);
            if (centerDelta > 24) {
              return true;
            }
          }
        }
        node = node.parentElement;
      }
      return false;
    };

    const syncFullWidthBreakout = function () {
      if (isSyncingBreakout) return;
      isSyncingBreakout = true;
      try {
        clearBreakout();
        if (!isForceFullWidth || isInsideEditorCanvas(root)) return;
        const vw =
          (document.documentElement && document.documentElement.clientWidth) ||
          window.innerWidth ||
          0;
        if (!vw || vw <= 0) return;

        const rect = root.getBoundingClientRect();
        if (!rect || rect.width <= 0) return;

        // Already flush edge-to-edge (e.g. native WordPress block theme .alignfull or page builder full-width section)
        if (rect.width >= vw - 2 && Math.abs(rect.left) <= 2) {
          return;
        }

        if (breakoutContainment === 'contain' && shouldContainInParent(root, vw)) {
          return;
        }

        const dir = (
          window.getComputedStyle(root).direction ||
          (document.documentElement && document.documentElement.dir) ||
          'ltr'
        ).toLowerCase();
        const offsetPx =
          dir === 'rtl'
            ? -Math.round(vw - rect.right)
            : -Math.round(rect.left);

        root.style.setProperty('--ps-breakout-width', vw + 'px');
        root.style.setProperty('--ps-breakout-offset', offsetPx + 'px');
        root.classList.add('ps-breakout-active');
      } finally {
        isSyncingBreakout = false;
      }
    };
    syncFullWidthBreakout();

    renderSlide(0);
    renderStaticOverlay();

    let resizeTimer = null;
    let lastMeasuredWidth = (root.getBoundingClientRect && root.getBoundingClientRect().width) || 0;
    const scheduleRefresh = function () {
      if (isSyncingBreakout) return;
      syncFullWidthBreakout();
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(refreshAllLayers, 60);
    };
    window.addEventListener('resize', scheduleRefresh, { passive: true });
    window.addEventListener('orientationchange', scheduleRefresh, { passive: true });
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(function () {
        if (isSyncingBreakout) return;
        const nextW = (root.getBoundingClientRect && root.getBoundingClientRect().width) || 0;
        const becameVisible = lastMeasuredWidth <= 0 && nextW > 0;
        lastMeasuredWidth = nextW;
        if (resizeTimer) window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(function () {
          syncFullWidthBreakout();
          refreshAllLayers();
          if (becameVisible) {
            syncViewportAndMediaState();
          }
        }, becameVisible ? 16 : 60);
      });
      ro.observe(root);
      if (root.parentElement && root.parentElement !== root) {
        ro.observe(root.parentElement);
      }
    }
  }

  function bootAll() {
    document.querySelectorAll('.prosliders-root:not([data-ps-initialized="1"])').forEach(initSlider);
  }

  let mutationRaf = null;
  function setupDynamicObserver() {
    if (typeof MutationObserver === 'undefined' || !document.body) return;
    const mo = new MutationObserver(function (mutations) {
      let foundNewSlider = false;
      for (let i = 0; i < mutations.length; i++) {
        const added = mutations[i].addedNodes;
        for (let j = 0; j < added.length; j++) {
          const node = added[j];
          if (!node || node.nodeType !== 1) continue;
          if (
            (node.matches && node.matches('.prosliders-root:not([data-ps-initialized="1"])')) ||
            (node.querySelector && node.querySelector('.prosliders-root:not([data-ps-initialized="1"])'))
          ) {
            foundNewSlider = true;
            break;
          }
        }
        if (foundNewSlider) break;
      }
      if (!foundNewSlider || mutationRaf !== null) return;
      mutationRaf = window.requestAnimationFrame(function () {
        mutationRaf = null;
        bootAll();
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }

  window.ProSlidersInit = bootAll;
  document.addEventListener('prosliders:init', bootAll);
  window.addEventListener('elementor/frontend/init', function () {
    try {
      if (window.elementorFrontend && window.elementorFrontend.hooks) {
        window.elementorFrontend.hooks.addAction('frontend/element_ready/global', bootAll);
      }
    } catch (e) {}
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      bootAll();
      setupDynamicObserver();
    });
  } else {
    bootAll();
    setupDynamicObserver();
  }
})();
`;

  const frontendCss = `/*! ${config.pluginName} Frontend Stylesheet v${config.version} */
.prosliders-root {
  position: relative;
  display: block;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  max-width: 100%;
  flex: 0 0 auto;
  height: var(--ss-height-desktop, 580px);
  overflow: hidden;
  border-radius: 0;
  background-color: #0f172a;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  -webkit-font-smoothing: antialiased;
}

.prosliders-root.ps-offscreen,
.prosliders-root.ps-offscreen * {
  animation-play-state: paused !important;
}

.prosliders-root *,
.prosliders-root *::before,
.prosliders-root *::after {
  box-sizing: border-box;
}

.prosliders-root img,
.prosliders-root video {
  max-width: none;
  border: 0;
  box-shadow: none;
  margin: 0;
  padding: 0;
  vertical-align: middle;
}

.prosliders-root.alignwide {
  max-width: var(--wp--style--global--wide-size, var(--ss-theme-wide-width, 1280px));
  margin-left: auto;
  margin-right: auto;
}

.prosliders-root.ss-layout-fullwidth:not(.alignfull):not(.alignwide):not(.ps-breakout-active) {
  width: 100%;
  max-width: 100%;
  left: auto;
  right: auto;
}

.prosliders-root.alignfull:not(.ps-breakout-active):not(.ss-layout-boxed) {
  width: auto;
  max-width: none;
  align-self: stretch;
  left: auto;
  right: auto;
}

.prosliders-root.ss-layout-boxed {
  width: 100%;
  max-width: 100%;
  margin-left: auto;
  margin-right: auto;
}

.prosliders-root.ps-breakout-active,
.prosliders-root.ss-layout-fullwidth.ps-breakout-active,
.prosliders-root.alignfull.ps-breakout-active {
  width: var(--ps-breakout-width, 100%);
  max-width: var(--ps-breakout-width, 100%);
  left: auto;
  right: auto;
  margin-inline-start: var(--ps-breakout-offset, 0px);
  margin-inline-end: 0;
}

@media (max-width: 1024px) {
  .prosliders-root { height: var(--ss-height-tablet, 480px); }
}

@media (max-width: 640px) {
  .prosliders-root { height: var(--ss-height-mobile, 420px); }
}

@media (max-height: 480px) and (orientation: landscape) {
  .prosliders-root { height: min(var(--ss-height-mobile, 420px), 85svh); }
}

.prosliders-root .ss-stage {
  position: absolute;
  inset: 0;
  overflow: hidden;
  contain: layout style paint;
  background-size: cover;
  background-position: center;
  touch-action: pan-y;
}

.prosliders-root .ss-slide {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background-size: cover;
  background-position: center;
}

.prosliders-root .ss-media-wrap,
.prosliders-root .ss-media-inner {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.prosliders-root img.ss-media-el,
.prosliders-root video.ss-media-el,
.prosliders-root .ss-media-el {
  width: 100%;
  height: 100%;
  max-width: none;
  max-height: none;
  object-fit: cover;
  display: block;
  border: 0;
  border-radius: 0;
  box-shadow: none;
  margin: 0;
  padding: 0;
  pointer-events: none;
}

.prosliders-root .ss-scrim {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 2;
}

.prosliders-root .ss-overlay-backdrop {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 12;
}

.prosliders-root .ss-content-box {
  position: relative;
  width: 100%;
  height: 100%;
  margin-left: auto;
  margin-right: auto;
  z-index: 5;
}

.prosliders-root.ss-layout-fullwidth .ss-content-box,
.prosliders-root.alignfull .ss-content-box {
  max-width: var(--ss-content-max-width, 1200px);
}

.prosliders-root .ss-static-overlay {
  position: absolute;
  inset: 0;
  z-index: 15;
  pointer-events: none;
}

.prosliders-root .ss-static-overlay .ss-content-box {
  pointer-events: none;
}

.prosliders-root .ss-static-overlay .ss-layer {
  pointer-events: auto;
}

.prosliders-root .ss-layer {
  position: absolute;
  margin: 0;
  max-width: 100%;
  box-sizing: border-box;
  overflow-wrap: break-word;
  word-break: break-word;
  float: none;
  clear: none;
  text-indent: 0;
  list-style: none;
  font-style: normal;
  text-transform: none;
  letter-spacing: normal;
  animation-fill-mode: both;
}

.prosliders-root .ss-layer img,
.prosliders-root .ss-layer video {
  width: 100%;
  height: 100%;
  max-width: 100%;
  object-fit: cover;
  display: block;
}

.prosliders-root a.ss-layer {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 40px;
  text-decoration: none;
  box-shadow: none;
  cursor: pointer;
  transition: opacity 140ms ease, transform 140ms ease;
}

.prosliders-root a.ss-layer:hover,
.prosliders-root a.ss-layer:focus,
.prosliders-root a.ss-layer:visited {
  text-decoration: none;
}

.prosliders-root a.ss-layer:hover {
  opacity: 0.92;
}

.prosliders-root a.ss-layer:focus-visible,
.prosliders-root .ss-arrow:focus-visible,
.prosliders-root .ss-dot:focus-visible {
  outline: 2px solid #3b82f6;
  outline-offset: 2px;
}

.ss-anim-fade { animation-name: ssFade; }
.ss-anim-slideUp { animation-name: ssSlideUp; }
.ss-anim-slideDown { animation-name: ssSlideDown; }
.ss-anim-slideLeft { animation-name: ssSlideLeft; }
.ss-anim-slideRight { animation-name: ssSlideRight; }
.ss-anim-zoomIn { animation-name: ssZoomIn; }
.ss-anim-revealClip { animation-name: ssRevealClip; }
.ss-anim-blurIn { animation-name: ssBlurIn; }
.ss-anim-rotateIn { animation-name: ssRotateIn; }

@keyframes ssFade { from { opacity: 0; } to { opacity: 1; } }
@keyframes ssSlideUp { from { opacity: 0; transform: translate3d(0, 28px, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }
@keyframes ssSlideDown { from { opacity: 0; transform: translate3d(0, -24px, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }
@keyframes ssSlideLeft { from { opacity: 0; transform: translate3d(34px, 0, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }
@keyframes ssSlideRight { from { opacity: 0; transform: translate3d(-34px, 0, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }
@keyframes ssZoomIn { from { opacity: 0; transform: scale3d(0.88, 0.88, 1); } to { opacity: 1; transform: scale3d(1, 1, 1); } }
@keyframes ssRevealClip { from { opacity: 0; clip-path: inset(0 100% 0 0); } to { opacity: 1; clip-path: inset(0 0 0 0); } }
@keyframes ssBlurIn { from { opacity: 0; filter: blur(10px); transform: scale3d(1.04, 1.04, 1); } to { opacity: 1; filter: blur(0); transform: scale3d(1, 1, 1); } }
@keyframes ssRotateIn { from { opacity: 0; transform: perspective(600px) rotateX(18deg) translate3d(0, 20px, 0); } to { opacity: 1; transform: perspective(600px) rotateX(0deg) translate3d(0, 0, 0); } }
@keyframes ssLoopFloat { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, -8px, 0); } }
@keyframes ssLoopPulse { 0%, 100% { transform: scale3d(1, 1, 1); } 50% { transform: scale3d(1.03, 1.03, 1); } }
@keyframes ssKbIn { from { transform: scale3d(1, 1, 1); } to { transform: scale3d(1.12, 1.12, 1); } }
@keyframes ssKbOut { from { transform: scale3d(1.12, 1.12, 1); } to { transform: scale3d(1, 1, 1); } }
@keyframes ssKbPanLeft { from { transform: scale3d(1.12, 1.12, 1) translate3d(3%, 0, 0); } to { transform: scale3d(1.12, 1.12, 1) translate3d(-3%, 0, 0); } }
@keyframes ssKbPanRight { from { transform: scale3d(1.12, 1.12, 1) translate3d(-3%, 0, 0); } to { transform: scale3d(1.12, 1.12, 1) translate3d(3%, 0, 0); } }
@keyframes ssTransSlideInNext { from { transform: translate3d(100%, 0, 0); } to { transform: translate3d(0, 0, 0); } }
@keyframes ssTransSlideOutNext { from { transform: translate3d(0, 0, 0); } to { transform: translate3d(-100%, 0, 0); } }
@keyframes ssTransSlideInPrev { from { transform: translate3d(-100%, 0, 0); } to { transform: translate3d(0, 0, 0); } }
@keyframes ssTransSlideOutPrev { from { transform: translate3d(0, 0, 0); } to { transform: translate3d(100%, 0, 0); } }
@keyframes ssTransFadeIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes ssTransFadeOut { from { opacity: 1; } to { opacity: 0; } }
@keyframes ssTransZoomIn { from { opacity: 0; transform: scale3d(1.09, 1.09, 1); } to { opacity: 1; transform: scale3d(1, 1, 1); } }
@keyframes ssTransZoomOut { from { opacity: 1; transform: scale3d(1, 1, 1); } to { opacity: 0; transform: scale3d(0.94, 0.94, 1); } }
@keyframes ssTransParallaxInNext { from { transform: translate3d(100%, 0, 0); filter: brightness(0.9); } to { transform: translate3d(0, 0, 0); filter: brightness(1); } }
@keyframes ssTransParallaxOutNext { from { transform: translate3d(0, 0, 0) scale3d(1, 1, 1); opacity: 1; } to { transform: translate3d(-28%, 0, 0) scale3d(0.96, 0.96, 1); opacity: 0.45; } }
@keyframes ssTransParallaxInPrev { from { transform: translate3d(-100%, 0, 0); filter: brightness(0.9); } to { transform: translate3d(0, 0, 0); filter: brightness(1); } }
@keyframes ssTransParallaxOutPrev { from { transform: translate3d(0, 0, 0) scale3d(1, 1, 1); opacity: 1; } to { transform: translate3d(28%, 0, 0) scale3d(0.96, 0.96, 1); opacity: 0.45; } }

.prosliders-root button.ss-arrow,
.prosliders-root .ss-arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 25;
  width: 44px;
  height: 44px;
  min-width: 0;
  min-height: 0;
  margin: 0;
  padding: 0;
  float: none;
  border: 1px solid rgba(255, 255, 255, 0.28);
  border-radius: 9999px;
  background: rgba(15, 23, 42, 0.65);
  background-image: none;
  box-shadow: none;
  color: #ffffff;
  font-size: 24px;
  font-weight: 400;
  line-height: 1;
  text-shadow: none;
  text-transform: none;
  letter-spacing: 0;
  appearance: none;
  -webkit-appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.prosliders-root button.ss-arrow:hover,
.prosliders-root button.ss-arrow:active,
.prosliders-root .ss-arrow:hover {
  background: rgba(15, 23, 42, 0.88);
  color: #ffffff;
  border-color: rgba(255, 255, 255, 0.36);
}
.prosliders-root .ss-prev { left: 16px; }
.prosliders-root .ss-next { right: 16px; }

@media (max-width: 640px) {
  .prosliders-root button.ss-arrow,
  .prosliders-root .ss-arrow {
    top: auto;
    bottom: 12px;
    transform: none;
    width: 42px;
    height: 42px;
    font-size: 22px;
  }
  .prosliders-root .ss-prev { left: 12px; }
  .prosliders-root .ss-next { right: 12px; }
}

.prosliders-root .ss-dots {
  position: absolute;
  left: 50%;
  bottom: 16px;
  transform: translateX(-50%);
  z-index: 25;
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0;
  padding: 6px 12px;
  list-style: none;
  border-radius: 9999px;
  background: rgba(15, 23, 42, 0.55);
}

.prosliders-root button.ss-dot,
.prosliders-root .ss-dot {
  position: relative;
  width: 9px;
  height: 9px;
  min-width: 0;
  min-height: 0;
  margin: 0;
  padding: 0;
  float: none;
  border: 0;
  border-radius: 9999px;
  background: rgba(255, 255, 255, 0.45);
  background-image: none;
  box-shadow: none;
  text-shadow: none;
  appearance: none;
  -webkit-appearance: none;
  cursor: pointer;
  transition: transform 140ms ease, background-color 140ms ease;
}

.prosliders-root button.ss-dot:hover,
.prosliders-root button.ss-dot:active {
  background: rgba(255, 255, 255, 0.8);
  border: 0;
}

.prosliders-root .ss-dot::after {
  content: '';
  position: absolute;
  inset: -10px;
}

.prosliders-root button.ss-dot.is-active,
.prosliders-root .ss-dot.is-active {
  background: #ffffff;
  transform: scale(1.2);
}

@media (prefers-reduced-motion: reduce) {
  .prosliders-root *,
  .prosliders-root *::before,
  .prosliders-root *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
`;

  const readmeTxt = `=== ${config.pluginName} ===
Contributors: ${config.authorName}
Tags: slider, responsive slider, smart slider 3, static overlay, carousel, hero, gutenberg
Requires at least: 6.4
Tested up to: ${config.testedUpTo}
Requires PHP: ${config.requiresPhp}
Stable tag: ${config.version}
License: GPLv2 or later

Responsive WordPress drag-and-drop slider plugin with a built-in WordPress Admin visual editor, Static Overlay layers, WordPress Media Library picker, keyframe animations, Smart Slider 3 (.ss3) archive import, and dynamic post/product slide generation.

== Installation ==
1. Upload '${slug}.zip' via WordPress Admin -> Plugins -> Add New -> Upload Plugin.
2. Activate the plugin.
3. Open WordPress Admin -> ${config.pluginName} (Administrators only) and click 'Open Builder' on any slider to launch the visual drag-and-drop editor with Full-Screen mode, WordPress Media Library picker, and .ss3 import.
4. Insert any slider via the Gutenberg 'ProSliders' block or shortcode:
   [prosliders alias="${projects[0]?.slug || 'architectural-hero'}"]

== Changelog ==
= ${config.version} =
* Upgraded the WordPress Plugin Auto-Updater and WP Admin -> ${config.pluginName} -> Updates screen with custom GitHub ZIP asset matching (PROSLIDERS_GITHUB_ASSET), optional GitHub pre-release tracking (PROSLIDERS_GITHUB_PRERELEASES), strict SHA-256 package verification mode (PROSLIDERS_REQUIRE_SHA256), and wp-config.php constant overrides (PROSLIDERS_UPDATE_SOURCE, PROSLIDERS_UPDATE_FALLBACK, PROSLIDERS_UPDATE_URL, PROSLIDERS_GITHUB_REPO, PROSLIDERS_GITHUB_TOKEN).
* Compatible with WordPress ${config.testedUpTo} and PHP ${config.requiresPhp}+.

= 1.9.7 =
* Added GitHub Releases as a native WordPress plugin update source alongside Google Drive: configure either Google Drive or GitHub Releases (owner/repo) in ProSliders Studio or WordPress Admin -> ${config.pluginName} -> Updates, with automatic Update URI, Check for updates links, Enable auto-updates support, and View version details changelog modals.
* Works out of the box for public GitHub repositories with zero authentication, and supports private repositories via a WordPress-side read-only token (saved in WP Admin or defined as PROSLIDERS_GITHUB_TOKEN in wp-config.php, never exported in plugin ZIPs or returned in browser API responses).
* Enforces strict HTTPS GitHub host allowlisting, prevents token forwarding across object-storage redirects, normalizes GitHub release ZIP/zipball folder names during extraction, and verifies SHA-256 digests whenever provided by the GitHub release asset or release notes.
* Compatible with WordPress ${config.testedUpTo} and PHP ${config.requiresPhp}+.

= 1.9.6 =
* Upgraded the Gutenberg ProSliders block (prosliders/slider) to Block API v3 (apiVersion: 3) for full WordPress 6.7+ iframe Site Editor compatibility and native get_block_wrapper_attributes() support, enabling core Margin (Top/Bottom), HTML Anchor, and Additional CSS Class(es) controls.
* Bound prosliders-frontend as the block's native style and view_script handles on init so sliders placed inside FSE templates, template parts, synced patterns, widgets, archives, and theme hooks load CSS in <head> with zero FOUC, and fixed LCP preload detection for blocks referencing slider IDs.
* Hardened frontend and block editor CSS isolation against popular block, master, classic, and builder themes (Twenty Twenty-Four/Five, Astra, Kadence, GeneratePress, Blocksy, OceanWP, Storefront, Avada, Elementor, Divi, Bricks): prefixed all internal selectors, neutralized theme img/video/button/link resets, switched .alignwide to theme-native wideSize, moved CSS contain onto .ss-stage, and added CSS Flex/Grid min-width safety.
* Added automatic hidden-tab/accordion/modal ResizeObserver recovery, a frame-throttled MutationObserver for dynamically injected sliders, Elementor frontend preview hooks, and expanded theme/builder column containment heuristics.
* Compatible with WordPress ${config.testedUpTo} and PHP ${config.requiresPhp}+.

= 1.9.5 =
* Fixed full-width sliders getting pushed off-screen in WordPress block themes (.alignfull conflicts), sidebars, multi-column layouts, page builders (Elementor, Divi, Bricks), and mobile/tablet viewports by removing the legacy 100vw / left: 50% / -50vw CSS breakout hack in favor of clean, container-respecting defaults.
* Added an optional "Force Full-Width Breakout" toggle with a precision measured-offset runtime (LTR & RTL safe, zero scrollbar overflow, automatic native full-bleed detection) plus two containment modes: "Stay Inside Container" (guards sidebars, columns, and clipped containers) and "Force Edge-to-Edge" (always span viewport width)—mirrored across ProSliders Studio, WordPress Admin Builder, Gutenberg Block Inspector, and shortcode attributes (force_fullwidth, breakout_mode).
* Compatible with WordPress ${config.testedUpTo} and PHP ${config.requiresPhp}+.

= 1.9.4 =
* Added one-click "Check for updates" links directly on the ${config.pluginName} row in WordPress Plugins -> Installed Plugins (both under the plugin title next to Deactivate and under the description next to Version/View details), backed by a nonce-protected admin-post handler and native dismissible WordPress status notices.
* Added an "Open ${config.pluginName}" quick link next to Deactivate on Plugins -> Installed Plugins for site administrators.
* Compatible with WordPress ${config.testedUpTo} and PHP ${config.requiresPhp}+.

= 1.9.3 =
* Fixed REST API update checks returning "The Google Drive Auto-Updater module is not included in this build." by lazily loading includes/class-plugin-updater.php inside updater REST callbacks (since WordPress defines REST_REQUEST after plugins load) while preserving zero frontend overhead.
* Hardened force_check_now() for REST API context by loading wp-admin/includes/plugin.php before invoking wp_update_plugins(), and added clear guidance when a manifest is initialized but not yet published or lacks public link-viewer sharing.

= 1.9.2 =
* Standardized Google Drive update manifest links to the canonical https://drive.google.com/uc?export=download&id=<ID> format with strict 10-128 character file ID validation across Studio, WordPress Admin, and PHP updater (while retaining confirm=t direct download links for compiled ZIP archives).
* Unified the Embedded WordPress Plugin Updater Settings card across Studio's Drive & Updates and Package & Code tabs with Auto-Managed by Google Drive status, an Enable Self-Hosted Drive Updater switch, confirmed empty-folder manifest initialization, and a collapsible Manual Override disclosure.

= 1.9.1 =
* Added automatic Google Drive share-link conversion across ProSliders Studio, WordPress Admin -> ${config.pluginName} -> Updates, and ProSliders_Plugin_Updater PHP validation (standard /file/d/.../view, /open?id=..., and /uc?id=... links automatically normalize to direct HTTPS download URLs while clearly flagging Google Drive folder links).
* Improved plugin upgrade auto-fill so upgrading from an unlinked plugin build to a Drive-linked ZIP automatically adopts the baked-in PROSLIDERS_DEFAULT_UPDATE_URL, plus added a one-click 'Use Bundled Drive URL' restore control in WP Admin.

= 1.9.0 =
* Added native Google Drive Release Publishing & WordPress Auto-Updater: bundles includes/class-plugin-updater.php (loaded in Admin/Cron/REST/CLI contexts only with zero frontend impact), Update URI header, pre_set_site_transient_update_plugins (with no_update registration for WordPress's native Enable auto-updates toggle), plugins_api changelog modal, HTTPS Google Drive host allowlist, and strict SHA-256 checksum verification before package extraction.
* Added Google Drive Updates management modal inside WordPress Admin -> ${config.pluginName} (view/edit Manifest URL, inspect SHA-256 verification status, run Check for Updates Now via authenticated REST API, and jump directly to WordPress Plugins).
* Compatible with WordPress ${config.testedUpTo} and PHP ${config.requiresPhp}+.

= 1.8.4 =
* Fixed PHP parse error in ProSliders_Plugin::sanitize_safe_url() caused by an unescaped single-quote character inside the control-character validation regex (replaced with hex escape \x27).
* Compatible with WordPress ${config.testedUpTo} and PHP ${config.requiresPhp}+.

= 1.8.3 =
* Performance & Core Web Vitals optimization release: added conditional head enqueueing so ProSliders CSS and deferred JS load only on WordPress pages containing a slider, added automatic first-slide LCP image preload hints (<link rel="preload" as="image" fetchpriority="high">), and added inline responsive height variables on the slider container for 0.00 CLS before JavaScript runs.
* Added IntersectionObserver viewport pause/resume (.ps-offscreen) so sliders scrolled out of view or in background tabs automatically pause autoplay timers, background videos, Ken Burns motion, and loop animations; added idle next-slide image prefetching and eager LCP loading on slide 1 with lazy decoding on subsequent slides.
* Added built-in deterministic CSS and JavaScript asset minification for generated WordPress plugin packages (enabled by default, with compact bundled slider JSON), plus requestAnimationFrame-throttled drag/resize in the WP Admin visual builder.
* Full prefers-reduced-motion compliance in both CSS and JavaScript across transitions, Ken Burns, parallax, and background video autoplay.
* Compatible with WordPress ${config.testedUpTo} and PHP ${config.requiresPhp}+.

= 1.8.2 =
* Improved responsiveness across phones (360px-390px), tablets (768px-1024px), and mobile landscape viewports across the WordPress Admin Builder, Gutenberg Block Preview, and live Frontend runtime—including fluid canvas sizing, scrollbar-safe full-width breakout measurement, orientation-aware mobile landscape height capping, larger touch targets, and WordPress Admin forms.css isolation.
* Fixed frontend autoplay interval stacking and background-tab drift (with visibilitychange pausing), added vertical-scroll-safe 2D touch swipe detection, wired keyboard ArrowLeft/ArrowRight slide navigation, and isolated frontend slider buttons from aggressive theme styles.
* Hardened PHP REST sanitization (strict CSS color, gradient, animation, divider, control, and dynamic source validation), added ZIP-bomb file/size guards to the .ss3 importer, fixed dynamic query ordering and PHP loop reference cleanup, and added pointercancel + modal keyboard guards in the WP Admin Builder.
* Compatible with WordPress ${config.testedUpTo} and PHP ${config.requiresPhp}+.

= 1.8.1 =
* Fixed vertical canvas jumping when clicking layer elements in the WordPress Admin visual editor by locking the 3-pane desktop workspace to a fixed viewport height with independently scrolling sidebars, pinning the Inspector tab bar and Animation Timeline, and preserving panel scroll positions across re-renders.
* Relaxed outer layout height on tablet and mobile viewports (<=960px) so panels stack naturally without nested scroll traps.

= 1.8.0 =
* Fixed missing Dark Scrim overlay inside the WordPress Admin Live Preview modal and fixed missing slide-change transitions across both WP Admin Preview and the live WordPress frontend.
* Added full dual-frame slide transition animations (Slide, Crossfade, Zoom, Parallax Slide with configurable duration 250-1500ms), all 9 layer entrance animations, loop effects (Float, Pulse), and Ken Burns backdrop motion with prefers-reduced-motion support.
* Added separated Backdrop Media controls (image/video URL, Media Opacity, Background Blur, Blend Mode, Base Color), expanded Scrim & Vignette Overlay controls (Solid, Left, Right, Top, Bottom, Radial Vignette, Dual-Tone Gradient with custom color(s) and 0-95% opacity), and Static Overlay Backdrop Tint & Blur controls.
* Added per-layer Opacity slider and smart Drop Shadow & Glow presets (None, Soft Shadow, Elevated Shadow, Soft Glow, Strong Glow) with custom color and strength (10-100%) across Studio, WP Admin Builder, Gutenberg Block Preview, and Frontend runtime.
* Hardened PHP REST sanitization with strict hex color, blend mode, scrim direction, transition, and numeric clamping allowlists.

= 1.7.0 =
* Added consistent per-device Layer Width Sizing across ProSliders Studio, WordPress Admin Builder, Gutenberg Block Preview, and Frontend runtime with four modes: Auto, Fixed (px), Percent (%), and Min-Max Range (clamp) plus smart defaults per layer type and edge-safe clamping.
* Added all-screen responsive typography and element scaling for Desktop, Tablet, and Mobile: automatic proportional font, padding, and media height scaling when overrides are unset, container-aware fluid scaling on intermediate screens, per-device Line Height, Text Align, Padding, and Height overrides, one-click 'Auto-Fit Slide' layout helper, and WordPress theme CSS typography isolation.
* Brought WordPress Admin Builder into visual parity with ProSliders Studio: identical 3-pane layout (256px / 1fr / 310px), crisp inline SVG vector icons, segmented device and width controls, Undo/Redo stack, grid toggle, checkerboard Static Overlay card, canvas width/font badges, and dark Studio-style responsive Live Preview modal.
* Hardened PHP REST sanitization for all new width sizing and per-device responsive typography fields.
* Compatible with WordPress ${config.testedUpTo} and PHP ${config.requiresPhp}+.

= 1.6.0 =
* Added automatic upgrade migration and Studio bundle auto-merge on plugin replacement (via init + upgrader_process_complete) so replacing an older plugin ZIP immediately applies new settings and updated Studio sliders while preserving WordPress-only sliders.
* Added a manual 'Sync Studio Bundle' tool (Merge Updates or Replace All) in WordPress Admin backed by an administrator-only REST route, plus visible plugin version and sync status readouts.
* Added automatic per-file cache-busting asset versioning (version + build ID + filemtime) and WordPress option cache flushing so updated Admin, Gutenberg, and Frontend scripts load immediately after plugin upgrades.
* Improved Gutenberg Block Inspector visibility: opened 'Layout & Content Width' by default, added an explicit per-block 'Block Layout Mode' (Inherit / Boxed / Full Width) override that works even on themes without alignfull support, and disabled stale REST caching.
* Made frontend initialization safe for deferred/delayed JavaScript loaders (document.readyState boot guard) and hardened full-width breakout styling across classic and block themes.

= 1.5.0 =
* Added Full-Width slider layout with boxed website content container so slide backgrounds stretch edge-to-edge while slide layers (text, buttons, media) and Static Overlay stay centered within the WordPress theme content width (via theme.json / $content_width) or a custom max width (640-1920px).
* Added Layout & Content Width controls in the WP Admin visual builder (with dashed canvas safe-area guides) and per-block Content Width overrides in the Gutenberg Block Inspector.

= 1.4.0 =
* Upgraded the Gutenberg 'ProSliders' block (prosliders/slider) with an interactive live slider preview, slide navigation arrows/dots, and stationary Static Overlay rendering directly inside the WordPress Block Editor.
* Added Block Inserter hover preview card, Block Toolbar controls, right sidebar Inspector settings, wide/full-width alignment support, per-block responsive height overrides, and one-click Edit Slider deep-linking into the ProSliders Builder.

= 1.3.0 =
* Embedded the full drag-and-drop ProSliders visual editor directly inside WordPress Admin -> ${config.pluginName} with a one-click Full-Screen toggle.
* Added native WordPress Media Library (wp.media) image selection, administrator-gated REST CRUD endpoints, live preview, and in-WordPress .ss3 import.

= 1.2.0 =
* Added persistent Static Overlay rendering with click-through empty space and responsive device overrides.
* Added Smart Slider 3 (.ss3) static slide extraction in PHP importer.

= 1.1.0 =
* Rebranded plugin, Gutenberg block, shortcodes, and REST API namespace to ProSliders.
* Native Smart Slider 3 (.ss3) archive import and shortcode migration alias ([smartslider3]).
`;

  const shouldMinify = config.minifyAssets !== false;
  const packJs = (raw: string) => ({
    content: shouldMinify ? minifyJs(raw) : raw,
    rawSizeBytes: raw.length,
  });
  const packCss = (raw: string) => ({
    content: shouldMinify ? minifyCss(raw) : raw,
    rawSizeBytes: raw.length,
  });

  const packedFrontendJs = packJs(frontendJs);
  const packedFrontendCss = packCss(frontendCss);

  const files: GeneratedPluginFile[] = [
    {
      path: `${slug}/${slug}.php`,
      language: 'php',
      description: 'Main WordPress plugin bootstrap, conditional head enqueueing, LCP preload, REST CRUD & Sync API, and WP Admin hooks',
      content: mainPhp,
      rawSizeBytes: mainPhp.length,
    },
    {
      path: `${slug}/assets/js/prosliders-frontend.js`,
      language: 'javascript',
      description: 'Zero-dependency frontend slider runtime with IntersectionObserver off-screen pause, idle prefetch, and reduced-motion support',
      content: packedFrontendJs.content,
      rawSizeBytes: packedFrontendJs.rawSizeBytes,
    },
    {
      path: `${slug}/assets/css/prosliders-frontend.css`,
      language: 'css',
      description: 'Responsive breakpoints, paint containment, off-screen animation pause, keyframe animations, and WCAG focus styles',
      content: packedFrontendCss.content,
      rawSizeBytes: packedFrontendCss.rawSizeBytes,
    },
    {
      path: `${slug}/data/bundled-sliders.json`,
      language: 'json',
      description: `Pre-bundled JSON definitions for ${projects.length} studio slider(s) (Build ${buildId})`,
      content: bundledJson,
      rawSizeBytes: rawBundledJson.length,
    },
    {
      path: `${slug}/readme.txt`,
      language: 'text',
      description: 'WordPress.org compatible plugin readme & changelog',
      content: readmeTxt,
      rawSizeBytes: readmeTxt.length,
    },
  ];

  if (config.includeAdminEditor) {
    const packedAdminJs = packJs(generateWordPressAdminEditorJs(config));
    const packedAdminCss = packCss(generateWordPressAdminEditorCss(config));
    files.push(
      {
        path: `${slug}/assets/js/prosliders-admin-editor.js`,
        language: 'javascript',
        description: 'Embedded WP Admin drag-and-drop visual editor with rAF interaction throttling, Static Overlay, wp.media picker, and .ss3 uploader',
        content: packedAdminJs.content,
        rawSizeBytes: packedAdminJs.rawSizeBytes,
      },
      {
        path: `${slug}/assets/css/prosliders-admin-editor.css`,
        language: 'css',
        description: 'Scoped WordPress Admin visual editor styles with full-screen mode',
        content: packedAdminCss.content,
        rawSizeBytes: packedAdminCss.rawSizeBytes,
      }
    );
  }

  if (config.includeGutenbergBlock) {
    const packedBlockJs = packJs(gutenbergJs);
    const packedBlockCss = packCss(gutenbergEditorCss);
    files.push(
      {
        path: `${slug}/assets/js/prosliders-block.js`,
        language: 'javascript',
        description: 'Gutenberg block with live interactive preview, toolbar, inspector, and inserter card',
        content: packedBlockJs.content,
        rawSizeBytes: packedBlockJs.rawSizeBytes,
      },
      {
        path: `${slug}/assets/css/prosliders-block-editor.css`,
        language: 'css',
        description: 'Scoped Gutenberg block editor live preview styles',
        content: packedBlockCss.content,
        rawSizeBytes: packedBlockCss.rawSizeBytes,
      }
    );
  }

  if (config.includeSS3Importer) {
    files.push({
      path: `${slug}/includes/class-ss3-importer.php`,
      language: 'php',
      description: 'Native PHP ZipArchive Smart Slider 3 (.ss3) upload & archive importer',
      content: ss3ImporterPhp,
      rawSizeBytes: ss3ImporterPhp.length,
    });
  }

  if (config.includeDynamicGenerator) {
    files.push({
      path: `${slug}/includes/class-dynamic-generator.php`,
      language: 'php',
      description: 'WP_Query & WooCommerce dynamic slide generator',
      content: dynamicGenPhp,
      rawSizeBytes: dynamicGenPhp.length,
    });
  }

  if (config.includeAutoUpdater !== false) {
    const updaterPhp = generateWordPressPluginUpdaterPhp(config, slug);
    files.push({
      path: `${slug}/includes/class-plugin-updater.php`,
      language: 'php',
      description: 'Native WordPress 6.7+ Google Drive & GitHub Releases auto-updater with Update URI, Auto-Updates support, and SHA-256 package verification',
      content: updaterPhp,
      rawSizeBytes: updaterPhp.length,
    });
  }

  return files;
}

export async function buildWordPressPluginZipBytes(
  projects: SliderProject[],
  config: WordPressPluginConfig = DEFAULT_WP_PLUGIN_CONFIG
): Promise<Uint8Array> {
  const { default: JSZip } = await import('jszip');
  const zip = new JSZip();
  const files = generateWordPressPluginFiles(projects, config);
  for (const file of files) {
    zip.file(file.path, file.content);
  }
  return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
}
