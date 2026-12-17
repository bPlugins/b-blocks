<?php

namespace BBlocks\Inc;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
class BlocksList
{
	public static function disabled()
	{
		$disabledBlocks = get_option( 'bBlocksDisabledBlocks', [] );
		$disabledBlocks = is_array( $disabledBlocks ) ? $disabledBlocks : [];

		// Add dependent blocks
		if ( in_array( 'b-blocks/row', $disabledBlocks ) && !in_array( 'b-blocks/column', $disabledBlocks ) ) {
			$disabledBlocks[] = 'b-blocks/column';
		}
		if ( in_array( 'b-blocks/services', $disabledBlocks ) && !in_array( 'b-blocks/service', $disabledBlocks ) ) {
			$disabledBlocks[] = 'b-blocks/service';
		}

		return $disabledBlocks;
	}

	public static function all()
	{
		return [
			'alert',
			'advanced-image',
			'animated-text',
			'advanced-tabs',
			'audio-player',
			'blockquote',
			'button',
			'button-group',
			'breadcrumb',
			'cards',
			'chart',
			'column',
			'container',
			'countdown',
			'counters',
			'data-table',
			'table-head',
			'table-body',
			'table-row',
			'table-cell',
			'table-footer',
			'carousel',
			'carousel-slide',
			'comparison-table',
			'divider',
			'document-library',
			'dual-color-heading',
			'emoji-stack-separator',
			'expand-content',
			'facebook-embed',
			'facebook-page',
			'feature-boxes',
			'flip-boxes',
			'gif',
			'form-builder',
			'hero-section',
			'html',
			'icon-box',
			'image-comparison',
			'image-gallery',
			'image-scroller',
			'info-box',
			'infographic',
			'input-field',
			'instagram',
			'interactive-checklist',
			'lottie-player',
			'list',
			'mailto',
			'media-text-section',
			'navigation',
			'news-ticker',
			'off-canvas',
			'posts',
			'price-lists',
			'pricing-table',
			'process-steps',
			'qr-code',
			'row',
			'section-heading',
			'skill-bar',
			'service',
			'services',
			'shape-divider',
			'slider',
			'scroll-to-top',
			'social-share',
			'whatsapp-chat',
			'woo-add-to-cart',
			'woo-product-details',
			'woo-product-grid',
			'woo-product-images',
			'woo-product-price',
			'woo-product-rating',
			'star-rating',
			'svg-draw',
			'table-of-content',
			'td-viewer',
			'team-members',
			'testimonials',
			'timeline',
			'timeline-item',
			'toggle-content',
			'accordion-block',
			'video',
			'text-path'
		];
	}
}