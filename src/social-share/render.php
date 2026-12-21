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
		<?php foreach ( $attributes['socials'] ?? [] as $index => $social ) {
			$upIcon = $social['upIcon'] ?? null;
			$icon = $social['icon'] ?? null;
			$isUpIcon = $social['isUpIcon'] ?? null;
			$network = $social['network'] ?? null;
			// An item saved without an icon or an uploaded image (older blocks) shows nothing for it.
			$upIconUrl = $upIcon['url'] ?? '';
			$upIconAlt = $upIcon['alt'] ?? '';
			$iconClass = $icon['class'] ?? '';

			$upIconEl = !empty( $upIconUrl ) ? "<img src='$upIconUrl' alt='$upIconAlt' />" : '';
			$iconEl = !empty( $iconClass ) ? "<i class='$iconClass'></i>" : '';
			$filterIconEl = $isUpIcon ? $upIconEl : $iconEl; ?>

			<li class='icon icon-<?php echo esc_attr( $index ); ?>' data-social='<?php echo esc_attr( $network ); ?>'>
				<?php echo wp_kses_post( $filterIconEl ); ?>
			</li>
		<?php } ?>
	</ul>
</div>