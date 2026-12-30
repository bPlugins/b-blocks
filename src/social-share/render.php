<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$prefix = 'bBlocksSocialShare';
$id = wp_unique_id( "$prefix-" );

?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes( [ 'class' => 'bBlocksFree' ] ); ?> id='<?php echo esc_attr( $id ); ?>'
	data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes ) ); ?>'
>
	<div class='<?php echo esc_attr( $prefix ); ?>Style'></div>

	<ul class='<?php echo esc_attr( $prefix ); ?>'>
		<?php foreach ( isset( $attributes['socials'] ) && is_array( $attributes['socials'] ) ? $attributes['socials'] : [] as $index => $social ) {
			$upIcon = $social['upIcon'] ?? null;
			$icon = $social['icon'] ?? null;
			$isUpIcon = $social['isUpIcon'] ?? null;
			$network = isset( $social['network'] ) && is_string( $social['network'] ) ? $social['network'] : '';
			// An item saved without an icon or an uploaded image (older blocks) shows nothing for it.
			$upIconUrl = $upIcon['url'] ?? '';
			$upIconAlt = isset( $upIcon['alt'] ) && is_string( $upIcon['alt'] ) ? $upIcon['alt'] : '';
			$iconClass = $icon['class'] ?? '';

			$upIconEl = is_string( $upIconUrl ) && $upIconUrl ? "<img src='" . esc_url( $upIconUrl ) . "' alt='" . esc_attr( $upIconAlt ) . "' />" : '';
			$iconEl = is_string( $iconClass ) && $iconClass ? "<i class='" . esc_attr( $iconClass ) . "'></i>" : '';
			$filterIconEl = $isUpIcon ? $upIconEl : $iconEl; ?>

			<li class='<?php echo esc_attr( "{$prefix}Icon {$prefix}Icon-$index" . \BBlocks\Inc\RegisterBlocks::oldClass( "icon icon-$index" ) ); ?>' data-social='<?php echo esc_attr( $network ); ?>'>
				<?php echo wp_kses_post( $filterIconEl ); ?>
			</li>
		<?php } ?>
	</ul>
</div>