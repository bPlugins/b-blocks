<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$id = wp_unique_id('bBlocksToggleContent-');

// A setting saved as something else than text gives the block's default.
$label_left  = is_string( $attributes['label']['left'] ?? null ) ? $attributes['label']['left'] : '';
$label_right = is_string( $attributes['label']['right'] ?? null ) ? $attributes['label']['right'] : '';
$switch_type = is_string( $attributes['toggle']['switchType'] ?? null ) ? $attributes['toggle']['switchType'] : 'rounded';

?>
<div
	<?php echo get_block_wrapper_attributes(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() escapes its output. ?>
	id="<?php echo esc_attr($id); ?>"
	data-attributes="<?php echo esc_attr(BBlocks\Inc\Sanitize::json($attributes)); ?>"
>
	<div class="b-blocks-toggle-content__wrapper is-a">
		<div class="b-blocks-toggle-content__head">
			<div class="b-blocks-toggle-content-switch__wrapper">
				<span
					class="b-blocks-toggle-content__label b-blocks-toggle-content__label--left"
					data-toggle-target="a"
				>
					<?php echo wp_kses_post($label_left); ?>
				</span>

				<div
					class="b-blocks-toggle-content__switch b-blocks-toggle-content-switch-<?php echo esc_attr($switch_type); ?>"
					aria-label="<?php echo esc_attr__('Toggle content', 'b-blocks'); ?>"
					data-toggle-switch
				>
					<div class="b-blocks-toggle-content__knob"></div>
				</div>

				<span
					class="b-blocks-toggle-content__label b-blocks-toggle-content__label--right "
					data-toggle-target="b"
				>
					<?php echo wp_kses_post($label_right); ?>
				</span>
			</div>
		</div>

		<div class="b-blocks-toggle-content__content">
				<?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- the two panels, already rendered and escaped by core. ?>
		</div>
	</div>
</div>
