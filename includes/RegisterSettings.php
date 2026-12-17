<?php

namespace BBlocks\Inc;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class RegisterSettings
{
	function __construct()
	{
		add_action( 'admin_init', [$this, 'registerSettings'] );
		add_action( 'rest_api_init', [$this, 'registerSettings'] );
	}

	function registerSettings()
	{
		register_setting('bBlocksUtils', 'bBlocksUtils', [
			'show_in_rest' => [
				'name' => 'bBlocksUtils',
				'schema' => ['type' => 'string']
			],
			'type' => 'string',
			'default' => wp_json_encode(['nonce' => wp_create_nonce('bblocks_utils')]),
			'sanitize_callback' => [$this, 'sanitizeUtils']
		]);
	}

	/**
	 * bBlocksUtils only hands the dashboard and editor a fresh nonce: the default above is made on every
	 * request. It is never saved. A saved copy would win over the default and expire within a day, and
	 * the Blocks page and the AJAX calls that send this nonce would then fail. So whatever is sent, the
	 * value stays what it is now (WordPress skips the write when nothing changes), and only the one valid
	 * shape, {"nonce":"<nonce>"}, is ever returned.
	 */
	function sanitizeUtils( $value )
	{
		$current = json_decode( (string) get_option( 'bBlocksUtils' ), true );
		$nonce   = is_array( $current ) && isset( $current['nonce'] ) && is_string( $current['nonce'] ) && preg_match( '/^[a-f0-9]{10}$/', $current['nonce'] ) ? $current['nonce'] : wp_create_nonce( 'bblocks_utils' );

		return wp_json_encode( ['nonce' => $nonce] );
	}
}

new RegisterSettings();
