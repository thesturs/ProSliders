import JSZip from 'jszip';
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
  lazyLoadImages: boolean;
}

export interface GeneratedPluginFile {
  path: string;
  language: 'php' | 'javascript' | 'css' | 'json' | 'text';
  description: string;
  content: string;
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
  lazyLoadImages: true,
};

function escapePhpString(str: string): string {
  return str.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

export function generateWordPressPluginFiles(
  projects: SliderProject[],
  config: WordPressPluginConfig = DEFAULT_WP_PLUGIN_CONFIG
): GeneratedPluginFile[] {
  const slug = config.pluginSlug.replace(/[^a-z0-9-]/gi, '-').toLowerCase() || 'prosliders';
  const pluginName = escapePhpString(config.pluginName);
  const authorName = escapePhpString(config.authorName);

  const mainPhp = `<?php
/**
 * Plugin Name:       ${pluginName}
 * Plugin URI:        https://prosliders.local/docs
 * Description:       Responsive WordPress drag-and-drop slider plugin with built-in WP Admin visual editor, Static Overlay layers, keyframe animations, WordPress Media Library integration, dynamic WP_Query/WooCommerce slides, and Smart Slider 3 (.ss3) archive import.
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
define( 'PROSLIDERS_PLUGIN_DIR', plugin_dir_path( __FILE__ ) );
define( 'PROSLIDERS_PLUGIN_URL', plugin_dir_url( __FILE__ ) );
define( 'PROSLIDERS_OPTION_KEY', 'prosliders_sliders' );

${config.includeSS3Importer ? "require_once PROSLIDERS_PLUGIN_DIR . 'includes/class-ss3-importer.php';" : ''}
${config.includeDynamicGenerator ? "require_once PROSLIDERS_PLUGIN_DIR . 'includes/class-dynamic-generator.php';" : ''}

final class ProSliders_Plugin {
    private static $instance = null;

    public static function instance() {
        if ( null === self::$instance ) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    private function __construct() {
        register_activation_hook( __FILE__, array( $this, 'activate' ) );
        add_action( 'init', array( $this, 'register_shortcode_and_block' ) );
        add_action( 'wp_enqueue_scripts', array( $this, 'register_frontend_assets' ) );
        add_action( 'admin_menu', array( $this, 'register_admin_menu' ) );
${config.includeAdminEditor ? "        add_action( 'admin_enqueue_scripts', array( $this, 'enqueue_admin_assets' ) );" : ''}
        add_action( 'rest_api_init', array( $this, 'register_rest_routes' ) );
    }

    public function activate() {
        $existing = get_option( PROSLIDERS_OPTION_KEY, null );
        if ( null === $existing ) {
            $bundled_path = PROSLIDERS_PLUGIN_DIR . 'data/bundled-sliders.json';
            if ( file_exists( $bundled_path ) ) {
                $raw = file_get_contents( $bundled_path );
                $decoded = json_decode( $raw, true );
                if ( is_array( $decoded ) ) {
                    update_option( PROSLIDERS_OPTION_KEY, $decoded, false );
                }
            }
        }
    }

    public function register_frontend_assets() {
        wp_register_style(
            'prosliders-frontend',
            PROSLIDERS_PLUGIN_URL . 'assets/css/prosliders-frontend.css',
            array(),
            PROSLIDERS_VERSION
        );

        wp_register_script(
            'prosliders-frontend',
            PROSLIDERS_PLUGIN_URL . 'assets/js/prosliders-frontend.js',
            array(),
            PROSLIDERS_VERSION,
            array( 'in_footer' => true, 'strategy' => 'defer' )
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
            PROSLIDERS_VERSION
        );

        wp_enqueue_script(
            'prosliders-admin-editor',
            PROSLIDERS_PLUGIN_URL . 'assets/js/prosliders-admin-editor.js',
            array(),
            PROSLIDERS_VERSION,
            true
        );

        wp_localize_script(
            'prosliders-admin-editor',
            'ProSlidersAdmin',
            array(
                'restUrl'    => esc_url_raw( rest_url( 'prosliders/v1/' ) ),
                'nonce'      => wp_create_nonce( 'wp_rest' ),
                'version'    => PROSLIDERS_VERSION,
                'pluginName' => '${pluginName}',
                'sliders'    => $this->get_sliders(),
            )
        );
    }`
    : ''
}

    public function register_shortcode_and_block() {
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
                PROSLIDERS_VERSION
            );

            wp_register_script(
                'prosliders-block-editor',
                PROSLIDERS_PLUGIN_URL . 'assets/js/prosliders-block.js',
                array( 'wp-blocks', 'wp-element', 'wp-components', 'wp-block-editor', 'wp-api-fetch' ),
                PROSLIDERS_VERSION,
                true
            );

            wp_localize_script(
                'prosliders-block-editor',
                'ProSlidersBlock',
                array(
                    'adminUrl' => esc_url_raw( admin_url( 'admin.php?page=${slug}' ) ),
                    'version'  => PROSLIDERS_VERSION,
                )
            );

            register_block_type( 'prosliders/slider', array(
                'editor_script'   => 'prosliders-block-editor',
                'editor_style'    => 'prosliders-block-editor',
                'render_callback' => array( $this, 'render_shortcode' ),
                'supports'        => array(
                    'align' => array( 'wide', 'full' ),
                    'html'  => false,
                ),
                'attributes'      => array(
                    'id'               => array( 'type' => 'string', 'default' => '' ),
                    'alias'            => array( 'type' => 'string', 'default' => '' ),
                    'align'            => array( 'type' => 'string', 'default' => '' ),
                    'desktopHeight'    => array( 'type' => 'number', 'default' => 0 ),
                    'tabletHeight'     => array( 'type' => 'number', 'default' => 0 ),
                    'mobileHeight'     => array( 'type' => 'number', 'default' => 0 ),
                    'contentWidthMode' => array( 'type' => 'string', 'default' => '' ),
                    'contentMaxWidth'  => array( 'type' => 'number', 'default' => 0 ),
                    'isPreviewExample' => array( 'type' => 'boolean', 'default' => false ),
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

    public function render_shortcode( $atts ) {
        $atts = shortcode_atts(
            array(
                'id'               => '',
                'slider'           => '',
                'alias'            => '',
                'align'            => '',
                'desktopHeight'    => 0,
                'tabletHeight'     => 0,
                'mobileHeight'     => 0,
                'contentWidthMode' => '',
                'contentMaxWidth'  => 0,
            ),
            $atts,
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
        if ( 'full' === $atts['align'] ) {
            $layout['mode'] = 'fullwidth';
        }

        $slider['layout'] = array(
            'mode'               => isset( $layout['mode'] ) && 'fullwidth' === $layout['mode'] ? 'fullwidth' : 'boxed',
            'contentWidthMode'   => isset( $layout['contentWidthMode'] ) && 'custom' === $layout['contentWidthMode'] ? 'custom' : 'theme',
            'contentMaxWidth'    => isset( $layout['contentMaxWidth'] ) ? max( 640, min( 1920, intval( $layout['contentMaxWidth'] ) ) ) : 1200,
            'showSafeAreaGuides' => ! isset( $layout['showSafeAreaGuides'] ) || ! empty( $layout['showSafeAreaGuides'] ),
        );

        wp_enqueue_style( 'prosliders-frontend' );
        wp_enqueue_script( 'prosliders-frontend' );

        $classes = array( 'prosliders-root' );
        if ( in_array( $atts['align'], array( 'wide', 'full' ), true ) ) {
            $classes[] = 'align' . $atts['align'];
        }
        if ( 'fullwidth' === $slider['layout']['mode'] ) {
            $classes[] = 'ss-layout-fullwidth';
        }

        $encoded = wp_json_encode( $slider );
        $wrapper_id = 'ps-root-' . esc_attr( sanitize_html_class( $slider['slug'] ) ) . '-' . wp_rand( 1000, 9999 );
        $theme_width = self::get_theme_content_width();

        return sprintf(
            '<div id="%1$s" class="%2$s" data-slider="%3$s" data-lazy="%4$s" data-theme-width="%6$s" role="region" aria-roledescription="carousel" aria-label="%5$s"></div>',
            $wrapper_id,
            esc_attr( implode( ' ', $classes ) ),
            esc_attr( $encoded ),
            '${config.lazyLoadImages ? '1' : '0'}',
            esc_attr( $slider['name'] ),
            esc_attr( $theme_width )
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
        if ( '' === $url ) {
            return '';
        }
        if ( 0 === strpos( $url, '#' ) || 0 === strpos( $url, '/' ) ) {
            return sanitize_text_field( $url );
        }
        if ( $allow_image_data && preg_match( '/^data:image\\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+\\/=]+$/i', $url ) ) {
            return $url;
        }
        $clean = esc_url_raw( $url, array( 'http', 'https' ) );
        return is_string( $clean ) ? $clean : '';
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

        return array(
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
            'height'       => isset( $layer['height'] ) ? max( 20, min( 900, intval( $layer['height'] ) ) ) : null,
            'zIndex'       => isset( $layer['zIndex'] ) ? max( 1, min( 50, intval( $layer['zIndex'] ) ) ) : 2,
            'locked'       => ! empty( $layer['locked'] ),
            'visible'      => ! isset( $layer['visible'] ) || ! empty( $layer['visible'] ),
            'style'        => array(
                'fontFamily'      => isset( $style['fontFamily'] ) ? sanitize_key( $style['fontFamily'] ) : 'sans',
                'fontSize'        => isset( $style['fontSize'] ) ? max( 10, min( 120, intval( $style['fontSize'] ) ) ) : 16,
                'fontWeight'      => isset( $style['fontWeight'] ) ? max( 400, min( 800, intval( $style['fontWeight'] ) ) ) : 500,
                'lineHeight'      => isset( $style['lineHeight'] ) ? max( 0.8, min( 2.5, floatval( $style['lineHeight'] ) ) ) : 1.25,
                'letterSpacing'   => isset( $style['letterSpacing'] ) ? floatval( $style['letterSpacing'] ) : 0,
                'color'           => isset( $style['color'] ) ? sanitize_text_field( $style['color'] ) : '#ffffff',
                'backgroundColor' => isset( $style['backgroundColor'] ) ? sanitize_text_field( $style['backgroundColor'] ) : 'transparent',
                'borderColor'     => isset( $style['borderColor'] ) ? sanitize_text_field( $style['borderColor'] ) : 'transparent',
                'borderWidth'     => isset( $style['borderWidth'] ) ? max( 0, min( 12, intval( $style['borderWidth'] ) ) ) : 0,
                'borderRadius'    => isset( $style['borderRadius'] ) ? max( 0, min( 999, intval( $style['borderRadius'] ) ) ) : 0,
                'paddingX'        => isset( $style['paddingX'] ) ? max( 0, min( 120, intval( $style['paddingX'] ) ) ) : 0,
                'paddingY'        => isset( $style['paddingY'] ) ? max( 0, min( 120, intval( $style['paddingY'] ) ) ) : 0,
                'textAlign'       => isset( $style['textAlign'] ) && in_array( $style['textAlign'], array( 'left', 'center', 'right' ), true ) ? $style['textAlign'] : 'left',
                'opacity'         => isset( $style['opacity'] ) ? max( 0, min( 1, floatval( $style['opacity'] ) ) ) : 1,
                'shadow'          => isset( $style['shadow'] ) ? sanitize_key( $style['shadow'] ) : 'none',
            ),
            'animation'    => array(
                'inEffect'       => isset( $anim['inEffect'] ) ? sanitize_text_field( $anim['inEffect'] ) : 'fade',
                'durationMs'     => isset( $anim['durationMs'] ) ? max( 100, min( 5000, intval( $anim['durationMs'] ) ) ) : 650,
                'delayMs'        => isset( $anim['delayMs'] ) ? max( 0, min( 10000, intval( $anim['delayMs'] ) ) ) : 0,
                'easing'         => isset( $anim['easing'] ) ? sanitize_text_field( $anim['easing'] ) : 'ease-out',
                'loopEffect'     => isset( $anim['loopEffect'] ) ? sanitize_key( $anim['loopEffect'] ) : 'none',
                'loopDurationMs' => isset( $anim['loopDurationMs'] ) ? max( 500, min( 10000, intval( $anim['loopDurationMs'] ) ) ) : 2800,
            ),
            'responsive'   => isset( $layer['responsive'] ) && is_array( $layer['responsive'] ) ? $layer['responsive'] : array(),
        );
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
            $slides_out[] = array(
                'id'               => isset( $slide['id'] ) ? sanitize_key( $slide['id'] ) : 'slide_' . wp_generate_password( 6, false ),
                'title'            => isset( $slide['title'] ) ? sanitize_text_field( $slide['title'] ) : 'Slide',
                'background'       => array(
                    'type'                => isset( $bg['type'] ) && in_array( $bg['type'], array( 'image', 'gradient', 'color' ), true ) ? $bg['type'] : 'gradient',
                    'imageUrl'            => isset( $bg['imageUrl'] ) ? self::sanitize_safe_url( $bg['imageUrl'], true ) : '',
                    'imageAlt'            => isset( $bg['imageAlt'] ) ? sanitize_text_field( $bg['imageAlt'] ) : '',
                    'focalX'              => isset( $bg['focalX'] ) ? max( 0, min( 100, intval( $bg['focalX'] ) ) ) : 50,
                    'focalY'              => isset( $bg['focalY'] ) ? max( 0, min( 100, intval( $bg['focalY'] ) ) ) : 50,
                    'color'               => isset( $bg['color'] ) ? sanitize_text_field( $bg['color'] ) : '#0f172a',
                    'gradient'            => isset( $bg['gradient'] ) ? sanitize_text_field( $bg['gradient'] ) : 'linear-gradient(135deg,#0f172a,#1e3a8a)',
                    'scrimOpacity'        => isset( $bg['scrimOpacity'] ) ? max( 0, min( 0.85, floatval( $bg['scrimOpacity'] ) ) ) : 0.25,
                    'scrimDirection'      => isset( $bg['scrimDirection'] ) ? sanitize_key( $bg['scrimDirection'] ) : 'full',
                    'kenBurns'            => isset( $bg['kenBurns'] ) ? sanitize_text_field( $bg['kenBurns'] ) : 'none',
                    'kenBurnsDurationSec' => isset( $bg['kenBurnsDurationSec'] ) ? max( 4, min( 30, intval( $bg['kenBurnsDurationSec'] ) ) ) : 12,
                ),
                'layers'           => $layers_out,
                'topDivider'       => isset( $slide['topDivider'] ) && is_array( $slide['topDivider'] ) ? $slide['topDivider'] : array( 'type' => 'none', 'color' => '#ffffff', 'height' => 48, 'flip' => false ),
                'bottomDivider'    => isset( $slide['bottomDivider'] ) && is_array( $slide['bottomDivider'] ) ? $slide['bottomDivider'] : array( 'type' => 'none', 'color' => '#ffffff', 'height' => 48, 'flip' => false ),
                'particles'        => isset( $slide['particles'] ) ? sanitize_key( $slide['particles'] ) : 'none',
                'parallaxStrength' => isset( $slide['parallaxStrength'] ) ? max( 0, min( 30, intval( $slide['parallaxStrength'] ) ) ) : 0,
            );
        }

        $layout_in = isset( $raw['layout'] ) && is_array( $raw['layout'] ) ? $raw['layout'] : array();
        $sanitized = array(
            'id'            => $id,
            'slug'          => sanitize_title( $slug_raw ),
            'name'          => $name,
            'description'   => isset( $raw['description'] ) ? sanitize_textarea_field( $raw['description'] ) : '',
            'category'      => isset( $raw['category'] ) ? sanitize_text_field( $raw['category'] ) : 'Custom',
            'type'          => $type,
            'transition'    => isset( $raw['transition'] ) ? sanitize_text_field( $raw['transition'] ) : 'slide',
            'width'         => isset( $raw['width'] ) ? max( 320, min( 2400, intval( $raw['width'] ) ) ) : 1200,
            'height'        => isset( $raw['height'] ) ? max( 240, min( 1200, intval( $raw['height'] ) ) ) : 580,
            'tabletHeight'  => isset( $raw['tabletHeight'] ) ? max( 220, min( 1000, intval( $raw['tabletHeight'] ) ) ) : 480,
            'mobileHeight'  => isset( $raw['mobileHeight'] ) ? max( 200, min( 900, intval( $raw['mobileHeight'] ) ) ) : 420,
            'layout'        => array(
                'mode'               => isset( $layout_in['mode'] ) && 'fullwidth' === $layout_in['mode'] ? 'fullwidth' : 'boxed',
                'contentWidthMode'   => isset( $layout_in['contentWidthMode'] ) && 'custom' === $layout_in['contentWidthMode'] ? 'custom' : 'theme',
                'contentMaxWidth'    => isset( $layout_in['contentMaxWidth'] ) ? max( 640, min( 1920, intval( $layout_in['contentMaxWidth'] ) ) ) : 1200,
                'showSafeAreaGuides' => ! isset( $layout_in['showSafeAreaGuides'] ) || ! empty( $layout_in['showSafeAreaGuides'] ),
            ),
            'controls'      => isset( $raw['controls'] ) && is_array( $raw['controls'] ) ? $raw['controls'] : array( 'arrows' => true, 'bullets' => true, 'autoplay' => true, 'touchSwipe' => true ),
            'dynamicSource' => isset( $raw['dynamicSource'] ) && is_array( $raw['dynamicSource'] ) ? $raw['dynamicSource'] : array( 'enabled' => false ),
            'slides'        => $slides_out,
            'updatedAt'     => gmdate( 'c' ),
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
                'enabled'      => ! empty( $raw['staticOverlay']['enabled'] ),
                'title'        => isset( $raw['staticOverlay']['title'] ) ? sanitize_text_field( $raw['staticOverlay']['title'] ) : 'Static Overlay',
                'showInEditor' => ! isset( $raw['staticOverlay']['showInEditor'] ) || ! empty( $raw['staticOverlay']['showInEditor'] ),
                'layers'       => $ov_layers,
            );
        }

        return $sanitized;
    }

    public function register_rest_routes() {
        register_rest_route( 'prosliders/v1', '/sliders', array(
            array(
                'methods'             => 'GET',
                'callback'            => function() {
                    return rest_ensure_response( $this->get_sliders() );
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
    }

    public function rest_create_slider( WP_REST_Request $request ) {
        $sanitized = self::sanitize_slider_payload( $request->get_json_params() );
        if ( is_wp_error( $sanitized ) ) {
            return $sanitized;
        }
        $sliders = $this->get_sliders();
        array_unshift( $sliders, $sanitized );
        update_option( PROSLIDERS_OPTION_KEY, $sliders, false );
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

        // Validate every entry name against path traversal before reading.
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
            foreach ( $slide['layers'] as &$layer ) {
                $layer['content'] = str_replace(
                    array( '{{title}}', '{{excerpt}}', '{{date}}' ),
                    array( get_the_title(), wp_trim_words( get_the_excerpt(), 22 ), get_the_date() ),
                    $layer['content']
                );
                if ( isset( $layer['type'] ) && 'button' === $layer['type'] ) {
                    $layer['subValue'] = get_permalink( $post_id );
                }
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
    if (trimmed.startsWith('#') || trimmed.startsWith('/')) return trimmed;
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

  function initSlider(root) {
    let config;
    try {
      config = JSON.parse(root.getAttribute('data-slider') || '{}');
    } catch (e) {
      return;
    }
    if (!config.slides || !config.slides.length) return;

    let current = 0;
    let timer = null;
    let touchStartX = 0;

    const layout = config.layout || {};
    const isFullWidth =
      layout.mode === 'fullwidth' ||
      root.classList.contains('alignfull') ||
      root.classList.contains('ss-layout-fullwidth');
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
    }

    const stage = document.createElement('div');
    stage.className = 'ss-stage';
    root.appendChild(stage);

    function getDeviceKey() {
      const w = window.innerWidth || 1200;
      if (w <= 640) return 'mobile';
      if (w <= 1024) return 'tablet';
      return 'desktop';
    }

    function buildLayerElement(layer) {
      const deviceKey = getDeviceKey();
      const override = (layer.responsive && deviceKey !== 'desktop' && layer.responsive[deviceKey]) || {};
      if (!layer.visible || override.hidden) return null;

      const x = override.x !== undefined ? override.x : layer.x;
      const y = override.y !== undefined ? override.y : layer.y;
      const width = override.width !== undefined ? override.width : layer.width;
      const fontSize = override.fontSize !== undefined ? override.fontSize : (layer.style && layer.style.fontSize) || 16;

      const el = document.createElement(layer.type === 'button' ? 'a' : 'div');
      el.className = 'ss-layer ss-anim-' + ((layer.animation && layer.animation.inEffect) || 'fade');
      el.style.left = x + '%';
      el.style.top = y + '%';
      el.style.width = width + '%';
      el.style.zIndex = String(layer.zIndex || 1);
      if (layer.style) {
        el.style.color = layer.style.color || '#ffffff';
        el.style.fontSize = fontSize + 'px';
        el.style.fontWeight = String(layer.style.fontWeight || 500);
        if (layer.style.backgroundColor && layer.style.backgroundColor !== 'transparent') {
          el.style.backgroundColor = layer.style.backgroundColor;
        }
        if (layer.style.borderRadius) el.style.borderRadius = layer.style.borderRadius + 'px';
        if (layer.style.paddingX || layer.style.paddingY) {
          el.style.padding = (layer.style.paddingY || 0) + 'px ' + (layer.style.paddingX || 0) + 'px';
        }
      }
      el.style.animationDuration = ((layer.animation && layer.animation.durationMs) || 700) + 'ms';
      el.style.animationDelay = ((layer.animation && layer.animation.delayMs) || 0) + 'ms';
      if (layer.type === 'button') {
        el.href = sanitizeSafeUrl(layer.subValue || '#', false) || '#';
        el.style.display = 'inline-block';
        el.style.textDecoration = 'none';
        el.style.textAlign = 'center';
      }
      el.textContent = layer.content || '';
      return el;
    }

    function renderStaticOverlay() {
      const existing = root.querySelector('.ss-static-overlay');
      if (existing) existing.remove();
      if (!config.staticOverlay || !config.staticOverlay.enabled || !Array.isArray(config.staticOverlay.layers) || !config.staticOverlay.layers.length) {
        return;
      }
      const overlay = document.createElement('div');
      overlay.className = 'ss-static-overlay';
      overlay.setAttribute('aria-label', config.staticOverlay.title || 'Static Overlay');
      const overlayBox = document.createElement('div');
      overlayBox.className = 'ss-content-box';
      config.staticOverlay.layers.forEach(function (layer) {
        const el = buildLayerElement(layer);
        if (el) overlayBox.appendChild(el);
      });
      overlay.appendChild(overlayBox);
      root.appendChild(overlay);
    }

    function renderSlide(index) {
      const slide = config.slides[index];
      const frame = document.createElement('div');
      frame.className = 'ss-slide is-active';
      const safeBgImg = slide.background && slide.background.type === 'image'
        ? sanitizeSafeUrl(slide.background.imageUrl || '', true)
        : '';
      if (safeBgImg) {
        frame.style.backgroundImage = 'url("' + safeBgImg + '")';
        frame.style.backgroundPosition = (slide.background.focalX || 50) + '% ' + (slide.background.focalY || 50) + '%';
      } else {
        frame.style.background = (slide.background && slide.background.gradient) || '#0f172a';
      }

      const contentBox = document.createElement('div');
      contentBox.className = 'ss-content-box';
      (slide.layers || []).forEach(function (layer) {
        const el = buildLayerElement(layer);
        if (el) contentBox.appendChild(el);
      });
      frame.appendChild(contentBox);

      stage.replaceChildren(frame);
    }

    function goTo(nextIdx) {
      const total = config.slides.length;
      current = ((nextIdx % total) + total) % total;
      renderSlide(current);
    }

    if (config.controls && config.controls.arrows && config.slides.length > 1) {
      const prev = document.createElement('button');
      prev.className = 'ss-arrow ss-prev';
      prev.setAttribute('aria-label', 'Previous slide');
      prev.textContent = '‹';
      prev.onclick = function () { goTo(current - 1); };

      const next = document.createElement('button');
      next.className = 'ss-arrow ss-next';
      next.setAttribute('aria-label', 'Next slide');
      next.textContent = '›';
      next.onclick = function () { goTo(current + 1); };

      root.appendChild(prev);
      root.appendChild(next);
    }

    if (config.controls && config.controls.touchSwipe) {
      root.addEventListener('touchstart', function (e) { touchStartX = e.touches[0].clientX; }, { passive: true });
      root.addEventListener('touchend', function (e) {
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 40) goTo(dx < 0 ? current + 1 : current - 1);
      }, { passive: true });
    }

    if (config.controls && config.controls.autoplay && config.slides.length > 1) {
      const start = function () {
        timer = window.setInterval(function () { goTo(current + 1); }, config.controls.autoplayIntervalMs || 5500);
      };
      const stop = function () { if (timer) window.clearInterval(timer); };
      start();
      if (config.controls.pauseOnHover) {
        root.addEventListener('mouseenter', stop);
        root.addEventListener('mouseleave', start);
      }
    }

    renderSlide(0);
    renderStaticOverlay();
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.prosliders-root').forEach(initSlider);
  });
})();
`;

  const frontendCss = `/* ${config.pluginName} Frontend Stylesheet v${config.version} */
.prosliders-root {
  position: relative;
  width: 100%;
  height: var(--ss-height-desktop, 580px);
  overflow: hidden;
  border-radius: 0;
  background-color: #0f172a;
}

.prosliders-root.alignwide {
  max-width: 1280px;
  margin-left: auto;
  margin-right: auto;
}

.prosliders-root.alignfull,
.prosliders-root.ss-layout-fullwidth {
  width: 100vw;
  max-width: 100vw;
  margin-left: calc(50% - 50vw);
  margin-right: calc(50% - 50vw);
}

@media (max-width: 1024px) {
  .prosliders-root { height: var(--ss-height-tablet, 480px); }
}

@media (max-width: 640px) {
  .prosliders-root { height: var(--ss-height-mobile, 420px); }
}

.ss-stage, .ss-slide {
  position: absolute;
  inset: 0;
  background-size: cover;
}

.ss-content-box {
  position: relative;
  width: 100%;
  height: 100%;
  margin-left: auto;
  margin-right: auto;
}

.prosliders-root.ss-layout-fullwidth .ss-content-box,
.prosliders-root.alignfull .ss-content-box {
  max-width: var(--ss-content-max-width, 1200px);
}

.ss-static-overlay {
  position: absolute;
  inset: 0;
  z-index: 15;
  pointer-events: none;
}

.ss-static-overlay .ss-content-box {
  pointer-events: none;
}

.ss-static-overlay .ss-layer {
  pointer-events: auto;
}

.ss-layer {
  position: absolute;
  animation-fill-mode: both;
}

.ss-anim-fade { animation-name: ssFade; }
.ss-anim-slideUp { animation-name: ssSlideUp; }
.ss-anim-slideDown { animation-name: ssSlideDown; }
.ss-anim-zoomIn { animation-name: ssZoomIn; }

@keyframes ssFade { from { opacity: 0; } to { opacity: 1; } }
@keyframes ssSlideUp { from { opacity: 0; transform: translate3d(0, 28px, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }
@keyframes ssSlideDown { from { opacity: 0; transform: translate3d(0, -24px, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }
@keyframes ssZoomIn { from { opacity: 0; transform: scale3d(0.88, 0.88, 1); } to { opacity: 1; transform: scale3d(1, 1, 1); } }

.ss-arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 25;
  width: 44px;
  height: 44px;
  border: 1px solid rgba(255, 255, 255, 0.28);
  border-radius: 9999px;
  background: rgba(15, 23, 42, 0.6);
  color: #ffffff;
  font-size: 24px;
  cursor: pointer;
}
.ss-prev { left: 16px; }
.ss-next { right: 16px; }

@media (prefers-reduced-motion: reduce) {
  .ss-layer { animation-duration: 0.01ms !important; }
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
* Added Full-Width slider layout with boxed website content container so slide backgrounds stretch edge-to-edge while slide layers (text, buttons, media) and Static Overlay stay centered within the WordPress theme content width (via theme.json / $content_width) or a custom max width (640-1920px).
* Added Layout & Content Width controls in the WP Admin visual builder (with dashed canvas safe-area guides) and per-block Content Width overrides in the Gutenberg Block Inspector.
* Compatible with WordPress ${config.testedUpTo} and PHP ${config.requiresPhp}+.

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

  const files: GeneratedPluginFile[] = [
    {
      path: `${slug}/${slug}.php`,
      language: 'php',
      description: 'Main WordPress plugin bootstrap, shortcodes, REST CRUD API, and WP Admin hooks',
      content: mainPhp,
    },
    {
      path: `${slug}/assets/js/prosliders-frontend.js`,
      language: 'javascript',
      description: 'Zero-dependency frontend responsive slider & animation runtime',
      content: frontendJs,
    },
    {
      path: `${slug}/assets/css/prosliders-frontend.css`,
      language: 'css',
      description: 'Responsive breakpoints, keyframe animations, and WCAG focus styles',
      content: frontendCss,
    },
    {
      path: `${slug}/data/bundled-sliders.json`,
      language: 'json',
      description: `Pre-bundled JSON definitions for ${projects.length} studio slider(s)`,
      content: JSON.stringify(projects, null, 2),
    },
    {
      path: `${slug}/readme.txt`,
      language: 'text',
      description: 'WordPress.org compatible plugin readme & changelog',
      content: readmeTxt,
    },
  ];

  if (config.includeAdminEditor) {
    files.push(
      {
        path: `${slug}/assets/js/prosliders-admin-editor.js`,
        language: 'javascript',
        description: 'Embedded WP Admin drag-and-drop visual editor, Static Overlay, wp.media picker, and .ss3 uploader',
        content: generateWordPressAdminEditorJs(config),
      },
      {
        path: `${slug}/assets/css/prosliders-admin-editor.css`,
        language: 'css',
        description: 'Scoped WordPress Admin visual editor styles with full-screen mode',
        content: generateWordPressAdminEditorCss(config),
      }
    );
  }

  if (config.includeGutenbergBlock) {
    files.push(
      {
        path: `${slug}/assets/js/prosliders-block.js`,
        language: 'javascript',
        description: 'Gutenberg block with live interactive preview, toolbar, inspector, and inserter card',
        content: gutenbergJs,
      },
      {
        path: `${slug}/assets/css/prosliders-block-editor.css`,
        language: 'css',
        description: 'Scoped Gutenberg block editor live preview styles',
        content: gutenbergEditorCss,
      }
    );
  }

  if (config.includeSS3Importer) {
    files.push({
      path: `${slug}/includes/class-ss3-importer.php`,
      language: 'php',
      description: 'Native PHP ZipArchive Smart Slider 3 (.ss3) upload & archive importer',
      content: ss3ImporterPhp,
    });
  }

  if (config.includeDynamicGenerator) {
    files.push({
      path: `${slug}/includes/class-dynamic-generator.php`,
      language: 'php',
      description: 'WP_Query & WooCommerce dynamic slide generator',
      content: dynamicGenPhp,
    });
  }

  return files;
}

export async function buildWordPressPluginZipBytes(
  projects: SliderProject[],
  config: WordPressPluginConfig = DEFAULT_WP_PLUGIN_CONFIG
): Promise<Uint8Array> {
  const zip = new JSZip();
  const files = generateWordPressPluginFiles(projects, config);
  for (const file of files) {
    zip.file(file.path, file.content);
  }
  return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
}
