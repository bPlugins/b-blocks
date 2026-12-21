<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class BBlocksFormHelper {

  	/**
	 * A saved Form block and its fields. Form blocks are found like Contact & Lead forms
	 * (BBlocksFormContactHandler::find_form): the page the form was sent from ($page_id), the post the editor
	 * saved it in ($post_id), synced patterns and template parts they reference, then the theme's templates.
	 * 'block' is the block as parse_blocks() returns it.
	 */
  	public static function get_form_data( $post_id, $block_id, $block_name, $page_id = 0 ) {
		if ( 'b-blocks/form-builder' === $block_name && class_exists( 'BBlocksFormContactHandler' ) && BBlocksFormContactHandler::$instance && preg_match( '/^[A-Za-z0-9_-]{1,64}$/', (string) $block_id ) ) {
			$block = BBlocksFormContactHandler::$instance->find_form( (string) $block_id, [ absint( $page_id ), absint( $post_id ) ] );
			return $block ? [
				'attributes'  => $block['attrs'] ?? [],
				'innerBlocks' => self::get_inner_blocks( $block['innerBlocks'] ?? [] ),
				'block'       => $block,
			] : [];
		}
		if(!is_numeric($post_id)){
			return [];
		}
		$post_id = intval($post_id);
		$post_content = get_post_field( 'post_content', $post_id );
		if ( ! is_null( $post_content ) ) {
			$blocks = parse_blocks( $post_content );
			if ( is_array( $blocks ) ) {
				return self::get_attributes( $block_id, $block_name, $blocks );
			}
			return [];
		}
		return [];
	}

	public static function get_attributes( $block_id, $block_name, $blocks ) {
		foreach ( $blocks as $block ) {

			if ( ( $block['attrs']['formId'] ?? '' ) === $block_id && ( $block['blockName'] ?? '' ) === $block_name ) {
				return [
					'attributes' => isset($block['attrs']) ? $block['attrs'] : [],
					'innerBlocks'      => isset($block['innerBlocks']) ? self::get_inner_blocks( $block['innerBlocks'] ) : [],
				];
			}

			if ( !isset( $block['innerBlocks'] ) ) {
				return [];
			}

			if (is_array( $block['innerBlocks'] ) && count( $block['innerBlocks'] ) > 0) {
				$data = self::get_attributes(
					$block_id,
					$block_name,
					$block['innerBlocks']
				);
				if ( ! empty( $data ) ) {
					return $data;
				}
			}

			if (isset( $block['blockName'] ) && $block['blockName'] === 'core/template-part' && ! empty( $block['attrs']['slug'] ) ) {
				$part_slug = $block['attrs']['theme'] . '//' . $block['attrs']['slug'];
				$data = self::get_form_data( $part_slug, $block_id, $block_name );
				if ( ! empty( $data ) ) {
					return $data;
				}
			}
		}
		return [];
	}

	public static function get_inner_blocks( $inner_blocks ) {
		return array_map(function ( $inner_block ) {
			$block_data = [
				'blockName' => $inner_block['blockName'],
				'attributes' => $inner_block['attrs'],
			];
			if ( isset($inner_block['innerBlocks']) && count($inner_block['innerBlocks']) > 0 ) {
				$block_data['innerBlocks'] = self::get_inner_blocks( $inner_block['innerBlocks'] );
			}
			return $block_data;
		}, $inner_blocks);
	}

  	/**
	 * The rules of the form's password field (the one named "password", else the first password field), at any
	 * depth (fields can sit in a Row), with the block's defaults filled in.
	 */
  	public static function get_password_requirements( $blocks ) {
		$found = null;
		$walk  = function ( $list ) use ( &$walk, &$found ) {
			foreach ( $list as $block ) {
				if ( 'b-blocks/input-field' === ( $block['blockName'] ?? '' ) && 'password' === ( $block['attributes']['inputField']['type'] ?? '' ) ) {
					if ( null === $found || 'password' === ( $block['attributes']['inputField']['name'] ?? '' ) ) {
						$found = $block['attributes'];
					}
				}
				if ( ! empty( $block['innerBlocks'] ) ) {
					$walk( $block['innerBlocks'] );
				}
			}
		};
		$walk( $blocks );
		if ( null === $found ) {
			return [];
		}
		$registry = WP_Block_Type_Registry::get_instance()->get_registered( 'b-blocks/input-field' );
		$found    = $registry ? $registry->prepare_attributes_for_render( $found ) : $found;
		return $found['password']['options'] ?? [];
	}
	
}