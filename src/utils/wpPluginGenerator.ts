import JSZip from 'jszip';
import {
  SliderProject,
  WP_PLUGIN_VERSION,
  WP_REQUIRES_PHP,
  WP_TESTED_UP_TO,
} from '../types/slider';

export interface WordPressPluginConfig {
  pluginName: string;
  pluginSlug: string;
  authorName: string;
  version: string;
  testedUpTo: string;
  requiresPhp: string;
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
 * Description:       Responsive WordPress drag-and-drop slider plugin with keyframe layer animations, Static Overlay layers, Ken Burns, parallax, shape dividers, dynamic WP_Query/WooCommerce slides, and Smart Slider 3 (.ss3) archive import.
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

    public function register_shortcode_and_block() {
        add_shortcode( 'prosliders', array( $this, 'render_shortcode' ) );
        add_shortcode( 'smartslider3', array( $this, 'render_shortcode' ) ); // Seamless migration alias
${
  config.includeGutenbergBlock
    ? `
        if ( function_exists( 'register_block_type' ) ) {
            wp_register_script(
                'prosliders-block-editor',
                PROSLIDERS_PLUGIN_URL . 'assets/js/prosliders-block.js',
                array( 'wp-blocks', 'wp-element', 'wp-components', 'wp-block-editor', 'wp-api-fetch' ),
                PROSLIDERS_VERSION,
                true
            );

            register_block_type( 'prosliders/slider', array(
                'editor_script'   => 'prosliders-block-editor',
                'render_callback' => array( $this, 'render_shortcode' ),
                'attributes'      => array(
                    'id'    => array( 'type' => 'string', 'default' => '' ),
                    'alias' => array( 'type' => 'string', 'default' => '' ),
                ),
            ) );
        }`
    : ''
}
    }

    public function get_sliders() {
        $sliders = get_option( PROSLIDERS_OPTION_KEY, array() );
        return is_array( $sliders ) ? $sliders : array();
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

    public function render_shortcode( $atts ) {
        $atts = shortcode_atts(
            array(
                'id'     => '',
                'slider' => '',
                'alias'  => '',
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

        wp_enqueue_style( 'prosliders-frontend' );
        wp_enqueue_script( 'prosliders-frontend' );

        $encoded = wp_json_encode( $slider );
        $wrapper_id = 'ps-root-' . esc_attr( sanitize_html_class( $slider['slug'] ) ) . '-' . wp_rand( 1000, 9999 );

        return sprintf(
            '<div id="%1$s" class="prosliders-root" data-slider="%2$s" data-lazy="%3$s" role="region" aria-roledescription="carousel" aria-label="%4$s"></div>',
            $wrapper_id,
            esc_attr( $encoded ),
            '${config.lazyLoadImages ? '1' : '0'}',
            esc_attr( $slider['name'] )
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
        $sliders = $this->get_sliders();
        echo '<div class="wrap"><h1>${pluginName} <small>v' . esc_html( PROSLIDERS_VERSION ) . '</small></h1>';
        echo '<p>Manage bundled responsive sliders, import Smart Slider 3 (.ss3) archives, or copy shortcodes for Gutenberg, Elementor, and classic pages.</p>';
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
        echo '</tbody></table></div>';
    }

    public function register_rest_routes() {
        register_rest_route( 'prosliders/v1', '/sliders', array(
            'methods'             => 'GET',
            'callback'            => function() {
                return rest_ensure_response( $this->get_sliders() );
            },
            'permission_callback' => function() {
                return current_user_can( 'edit_posts' );
            },
        ) );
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
    public static function import_from_zip( $zip_file_path ) {
        if ( ! class_exists( 'ZipArchive' ) ) {
            return new WP_Error( 'ss3_zip_missing', 'PHP ZipArchive extension is required to import .ss3 files.' );
        }

        $zip = new ZipArchive();
        if ( true !== $zip->open( $zip_file_path ) ) {
            return new WP_Error( 'ss3_open_failed', 'Unable to open the uploaded .ss3 archive.' );
        }

        $raw = $zip->getFromName( 'prosliders-project.json' );
        if ( false === $raw ) {
            $raw = $zip->getFromName( 'data' );
        }
        $zip->close();

        if ( false === $raw ) {
            return new WP_Error( 'ss3_data_missing', 'Archive is missing slider definition JSON.' );
        }

        $decoded = json_decode( $raw, true );
        if ( ! is_array( $decoded ) ) {
            return new WP_Error( 'ss3_invalid_json', 'Slider definition JSON could not be parsed.' );
        }

        $project = isset( $decoded['project'] ) ? $decoded['project'] : self::normalize_legacy_ss3( $decoded );
        $existing = get_option( PROSLIDERS_OPTION_KEY, array() );
        $existing[] = $project;
        update_option( PROSLIDERS_OPTION_KEY, $existing, false );

        return $project;
    }

    private static function normalize_legacy_ss3( $payload ) {
        $title = isset( $payload['slider']['title'] ) ? sanitize_text_field( $payload['slider']['title'] ) : 'Imported SS3 Slider';
        $raw_slides = isset( $payload['slides'] ) && is_array( $payload['slides'] ) ? $payload['slides'] : array();
        $regular_slides = array();
        $static_layers = array();

        foreach ( $raw_slides as $slide ) {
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

  const gutenbergJs = `(function (wp) {
  const { registerBlockType } = wp.blocks;
  const { createElement: el, useEffect, useState } = wp.element;
  const { SelectControl, Placeholder, Spinner } = wp.components;

  registerBlockType('prosliders/slider', {
    title: '${pluginName}',
    icon: 'slides',
    category: 'media',
    attributes: {
      alias: { type: 'string', default: '' },
    },
    edit: function (props) {
      const [sliders, setSliders] = useState([]);
      const [loading, setLoading] = useState(true);

      useEffect(function () {
        wp.apiFetch({ path: '/prosliders/v1/sliders' })
          .then(function (data) {
            setSliders(Array.isArray(data) ? data : []);
            setLoading(false);
          })
          .catch(function () {
            setLoading(false);
          });
      }, []);

      if (loading) {
        return el(Placeholder, { label: '${pluginName}' }, el(Spinner));
      }

      const options = [{ label: 'Select a slider...', value: '' }].concat(
        sliders.map(function (s) {
          return { label: s.name + ' (' + s.slides.length + ' slides)', value: s.slug };
        })
      );

      return el(
        Placeholder,
        { icon: 'slides', label: '${pluginName}', instructions: 'Choose a responsive slider to embed on this page.' },
        el(SelectControl, {
          label: 'Slider',
          value: props.attributes.alias,
          options: options,
          onChange: function (val) {
            props.setAttributes({ alias: val });
          },
        })
      );
    },
    save: function () {
      return null; // Dynamic PHP render callback
    },
  });
})(window.wp);
`;

  const frontendJs = `/**
 * ${config.pluginName} Frontend Runtime v${config.version}
 * Zero-dependency responsive slider, touch swipe, keyboard navigation, and animation engine.
 */
(function () {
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

    root.classList.add('ss-container', 'ss-type-' + (config.type || 'simple'));
    root.style.setProperty('--ss-height-desktop', (config.height || 580) + 'px');
    root.style.setProperty('--ss-height-tablet', (config.tabletHeight || 480) + 'px');
    root.style.setProperty('--ss-height-mobile', (config.mobileHeight || 420) + 'px');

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
        el.href = layer.subValue || '#';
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
      config.staticOverlay.layers.forEach(function (layer) {
        const el = buildLayerElement(layer);
        if (el) overlay.appendChild(el);
      });
      root.appendChild(overlay);
    }

    function renderSlide(index) {
      const slide = config.slides[index];
      stage.innerHTML = '';
      const frame = document.createElement('div');
      frame.className = 'ss-slide is-active';
      if (slide.background && slide.background.type === 'image' && slide.background.imageUrl) {
        frame.style.backgroundImage = 'url(' + slide.background.imageUrl + ')';
        frame.style.backgroundPosition = (slide.background.focalX || 50) + '% ' + (slide.background.focalY || 50) + '%';
      } else {
        frame.style.background = (slide.background && slide.background.gradient) || '#0f172a';
      }

      (slide.layers || []).forEach(function (layer) {
        const el = buildLayerElement(layer);
        if (el) frame.appendChild(el);
      });

      stage.appendChild(frame);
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

.ss-static-overlay {
  position: absolute;
  inset: 0;
  z-index: 15;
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

Responsive WordPress drag-and-drop slider plugin with Static Overlay layers, keyframe animations, Smart Slider 3 (.ss3) archive import, and dynamic post/product slide generation.

== Installation ==
1. Upload '${slug}.zip' via WordPress Admin -> Plugins -> Add New -> Upload Plugin.
2. Activate the plugin.
3. Insert any bundled slider via the Gutenberg 'ProSliders' block or shortcode:
   [prosliders alias="${projects[0]?.slug || 'architectural-hero'}"]

== Changelog ==
= ${config.version} =
* Added persistent Static Overlay rendering with click-through empty space and responsive device overrides.
* Added Smart Slider 3 (.ss3) static slide extraction in PHP importer.
* Compatible with WordPress ${config.testedUpTo} and PHP ${config.requiresPhp}+.
* Includes ${projects.length} bundled responsive slider project(s).

= 1.1.0 =
* Rebranded plugin, Gutenberg block, shortcodes, and REST API namespace to ProSliders.
* Native Smart Slider 3 (.ss3) archive import and shortcode migration alias ([smartslider3]).
`;

  const files: GeneratedPluginFile[] = [
    {
      path: `${slug}/${slug}.php`,
      language: 'php',
      description: 'Main WordPress plugin bootstrap, shortcodes, REST API, and WP Admin UI',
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

  if (config.includeGutenbergBlock) {
    files.push({
      path: `${slug}/assets/js/prosliders-block.js`,
      language: 'javascript',
      description: 'WordPress Gutenberg Block Editor registration',
      content: gutenbergJs,
    });
  }

  if (config.includeSS3Importer) {
    files.push({
      path: `${slug}/includes/class-ss3-importer.php`,
      language: 'php',
      description: 'Native PHP ZipArchive Smart Slider 3 (.ss3) importer',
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
