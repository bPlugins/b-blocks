<?php

namespace BBlocks\Inc;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class UploadFileTypes
{
	function __construct() {
		// Late, so the list already holds what other plugins allow (see $othersAllowJson).
		add_filter( 'upload_mimes', [$this, 'uploadMimes'], 99 );
		add_filter( 'wp_check_filetype_and_ext', [$this, 'wpCheckFiletypeAndExt'], 10, 5 );
		add_action( 'wp_ajax_b-blocks-enable-svg-mime-type', [$this, 'enableSvgMimeType'] );
		add_filter( 'wp_handle_upload_prefilter', [$this, 'sanitizeSvgUpload'] );
		// The REST API (POST /wp/v2/media with the file as the request body) and media_handle_sideload() use this one.
		add_filter( 'wp_handle_sideload_prefilter', [$this, 'sanitizeSvgUpload'] );
		add_filter( 'wp_handle_upload_prefilter', [$this, 'cleanLottieUpload'] );
		add_filter( 'wp_handle_sideload_prefilter', [$this, 'cleanLottieUpload'] );
		if ( defined( 'XMLRPC_REQUEST' ) && XMLRPC_REQUEST ) {
			add_filter( 'wp_upload_bits', [$this, 'checkLottieBits'] );
		}
	}

	/** True when another plugin already allows .json uploads: then its rules decide about JSON that is not Lottie. */
	private $othersAllowJson = false;

	private function svgTransientKey() {
		return 'b_blocks_svg_' . get_current_user_id();
	}
	//Allow some additional file types for upload
	function uploadMimes($mimes) {
		$this->othersAllowJson = isset( $mimes['json'] );
		$mimes['glb'] = 'model/gltf-binary'; // 3D Viewer
		$mimes['gltf'] = 'model/gltf+json'; // 3D Viewer (text glTF)
		$mimes['json'] = $mimes['json'] ?? 'application/json'; // Lottie Player
		$mimes['lottie'] = 'application/json'; // Lottie Player
		if (current_user_can('manage_options') && get_transient($this->svgTransientKey()) === 'true') {
			$mimes['svg'] = 'image/svg+xml';
		}
		return $mimes;
	}

	function wpCheckFiletypeAndExt($data, $file, $filename, $mimes, $real_mime = null) {

		$f_sp = explode('.', $filename);
		$f_exp_count = count($f_sp);

		if ($f_exp_count <= 1) {
			return $data;
		} else {
			$f_name = $f_sp[0];
			// WordPress matches extensions in any case (.JSON is allowed like .json): compare in lower case.
			$ext = strtolower( $f_sp[$f_exp_count - 1] );
		}

		if ( ! in_array( $ext, [ 'glb', 'gltf', 'json', 'lottie' ], true ) ) {
			return $data;
		}

		// The caller gave its own list of file types and this one is not on it (a form that takes images only): it stays refused.
		if ( is_array( $mimes ) && ! array_filter( array_keys( $mimes ), static function ( $types ) use ( $ext ) {
			return in_array( $ext, explode( '|', strtolower( (string) $types ) ), true );
		} ) ) {
			return $data;
		}

		// The name alone proves nothing: the file must be what its extension says. A binary 3D model starts with
		// "glTF", a glTF text model is JSON with asset.version, a Lottie animation is JSON with "v" and "layers",
		// and a .lottie file is a ZIP archive. Anything else is refused, like a type WordPress does not allow.
		$content = is_string( $file ) && is_file( $file ) && is_readable( $file ) ? (string) file_get_contents( $file ) : ''; // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- the uploaded file in the temp folder.
		$json    = in_array( $ext, [ 'gltf', 'json' ], true ) ? json_decode( $content, true ) : null;
		if (
			( 'glb' === $ext && 'glTF' === substr( $content, 0, 4 ) ) ||
			( 'gltf' === $ext && isset( $json['asset']['version'] ) ) ||
			( 'json' === $ext && isset( $json['v'], $json['layers'] ) && is_array( $json['layers'] ) ) ||
			( 'lottie' === $ext && "PK\x03\x04" === substr( $content, 0, 4 ) )
		) {
			// 3D Viewer picks models by model/gltf-binary and model/gltf+json, Lottie Player animations by application/json.
			$type = 'glb' === $ext ? 'model/gltf-binary' : ( 'gltf' === $ext ? 'model/gltf+json' : 'application/json' );
			$proper_filename = '';
			return compact('ext', 'type', 'proper_filename');
		}

		// JSON that is not a Lottie animation: refused only when bBlocks alone allows .json; when another plugin allows
		// it too, that plugin's check stands.
		if ( 'json' === $ext && $this->othersAllowJson ) {
			return $data;
		}

		return [ 'ext' => false, 'type' => false, 'proper_filename' => false ];
	}

	/**
	 * An animation can carry After Effects expressions, which are JavaScript as text. The Lottie Player never runs them,
	 * but another player on the site may: they are taken out of the file, unless the user may post unfiltered HTML.
	 */
	public function cleanLottieUpload( $file ) {
		$name = isset( $file['name'] ) && is_string( $file['name'] ) ? $file['name'] : '';
		$ext  = strtolower( pathinfo( $name, PATHINFO_EXTENSION ) );
		$tmp  = $file['tmp_name'] ?? '';
		if ( ! empty( $file['error'] ) || ! in_array( $ext, [ 'json', 'lottie' ], true ) || current_user_can( 'unfiltered_html' ) || ! is_string( $tmp ) || ! is_file( $tmp ) ) {
			return $file;
		}

		$isClean = false;
		if ( 'json' === $ext ) {
			$json    = $this->withoutExpressions( (string) file_get_contents( $tmp ) ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- the uploaded file in the temp folder.
			$isClean = '' === $json || ( null !== $json && $this->isSafeTempPath( $tmp ) && false !== file_put_contents( $tmp, $json ) );
		} elseif ( class_exists( 'ZipArchive' ) ) {
			$zip = new \ZipArchive();
			if ( true === $zip->open( $tmp ) ) {
				$isClean = $this->cleanLottieArchive( $zip, $this->isSafeTempPath( $tmp ) );
				$isClean = $zip->close() && $isClean;
			}
		}

		if ( ! $isClean ) {
			$file['error'] = __( 'This animation file could not be read.', 'b-blocks' );
			return $file;
		}

		clearstatcache( true, $tmp );
		$file['size'] = filesize( $tmp );

		return $file;
	}

	/** Takes the expressions out of every animation in an open .lottie archive. False when one can not be read or changed. */
	private function cleanLottieArchive( $zip, $isWritable ) {
		$size  = 0;
		$files = [];
		for ( $i = 0; $i < $zip->numFiles; $i++ ) { // phpcs:ignore WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase -- PHP's own name.
			$entry = $zip->statIndex( $i );
			if ( ! $entry ) {
				return false;
			}
			if ( 'json' !== strtolower( pathinfo( $entry['name'], PATHINFO_EXTENSION ) ) ) {
				continue;
			}

			// A small archive can unpack to gigabytes, and of two files with one name only one would be changed.
			$size += $entry['size'];
			if ( $size > 20 * MB_IN_BYTES || isset( $files[ $entry['name'] ] ) ) {
				return false;
			}

			$files[ $entry['name'] ] = $this->withoutExpressions( (string) $zip->getFromIndex( $i ) );
			if ( null === $files[ $entry['name'] ] ) {
				return false;
			}
		}

		foreach ( array_filter( $files ) as $name => $json ) {
			if ( ! $isWritable || ! $zip->addFromString( (string) $name, $json ) ) {
				return false;
			}
		}

		return true;
	}

	/** The JSON of an animation without its expressions: '' when there is nothing to take out, null when it is no JSON. */
	private function withoutExpressions( $json ) {
		$data = json_decode( (string) preg_replace( '/^\xEF\xBB\xBF/', '', $json ), false, 512, JSON_INVALID_UTF8_SUBSTITUTE );
		if ( null === $data ) {
			return null;
		}

		// JSON that is no animation is left to wpCheckFiletypeAndExt().
		if ( ! is_object( $data ) || ! isset( $data->layers ) || ! $this->dropExpressions( $data ) ) {
			return '';
		}

		return wp_json_encode( $data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_PRESERVE_ZERO_FRACTION ) ?: null;
	}

	private function dropExpressions( $node ) {
		$isDropped = false;
		foreach ( $node as $key => $value ) {
			// Only an expression has a text as "x", or a list with a text, which a player reads as one text. In all other
			// places "x" is a number, a list of numbers or an object.
			$text = '';
			if ( 'x' === $key && is_object( $node ) ) {
				$items = [ $value ];
				array_walk_recursive( $items, function( $item ) use ( &$text ) {
					$text .= is_string( $item ) ? trim( $item ) : '';
				} );
			}

			if ( '' !== $text ) {
				unset( $node->x );
				$isDropped = true;
			} elseif ( is_object( $value ) || is_array( $value ) ) {
				$isDropped = $this->dropExpressions( $value ) || $isDropped;
			}
		}

		return $isDropped;
	}

	/** XML-RPC hands WordPress the content of the file. It can only be refused here: WordPress ignores a changed content. */
	public function checkLottieBits( $upload ) {
		$ext = is_array( $upload ) ? strtolower( pathinfo( (string) $upload['name'], PATHINFO_EXTENSION ) ) : '';
		if ( ! in_array( $ext, [ 'json', 'lottie' ], true ) || current_user_can( 'unfiltered_html' ) ) {
			return $upload;
		}

		$tmp = tempnam( get_temp_dir(), 'bBlocks' );
		if ( ! $tmp || false === file_put_contents( $tmp, $upload['bits'] ) ) {
			return __( 'This animation file could not be read.', 'b-blocks' );
		}

		$file      = $this->cleanLottieUpload( [ 'name' => $upload['name'], 'tmp_name' => $tmp ] );
		$isChanged = file_get_contents( $tmp ) !== $upload['bits']; // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- the uploaded file in the temp folder.
		wp_delete_file( $tmp );

		if ( ! empty( $file['error'] ) ) {
			return $file['error'];
		}

		return $isChanged ? __( 'This animation contains expressions (code). Upload it in the Media Library, where they are removed.', 'b-blocks' ) : $upload;
	}

	public function sanitizeSvgUpload( $file ) {

		if ( ! empty( $file['error'] ) ) {
			return $file;
		}

		$name = isset( $file['name'] ) && is_string( $file['name'] ) ? $file['name'] : '';
		$type = isset( $file['type'] ) && is_string( $file['type'] ) ? $file['type'] : '';

		$ext = strtolower( pathinfo( $name, PATHINFO_EXTENSION ) );
		if ( 'svg' !== $ext && 'svgz' !== $ext && 'image/svg+xml' !== $type ) {
			return $file;
		}

		// Another plugin may allow SVG for more roles: then the file is only cleaned here.
		if ( ! current_user_can( 'manage_options' ) && ! in_array( 'image/svg+xml', get_allowed_mime_types(), true ) ) {
			$file['error'] = __( 'You are not allowed to upload SVG files.', 'b-blocks' );
			return $file;
		}

		$tmp = $file['tmp_name'] ?? '';
		if ( ! is_string( $tmp ) || '' === $tmp || ! is_file( $tmp ) || ! $this->isSafeTempPath( $tmp ) ) {
			$file['error'] = __( 'The uploaded SVG could not be read.', 'b-blocks' );
			return $file;
		}

		$maxBytes = (int) apply_filters( 'b_blocks_svg_max_bytes', 2 * 1024 * 1024 );
		if ( $maxBytes > 0 && (int) filesize( $tmp ) > $maxBytes ) {
			$file['error'] = sprintf( /* translators: %s: largest allowed size, e.g. "2 MB". */ __( 'SVG files must be smaller than %s.', 'b-blocks' ), size_format( $maxBytes ) );
			return $file;
		}

		$dirty = file_get_contents( $tmp );
		if ( false === $dirty || '' === trim( $dirty ) ) {
			$file['error'] = __( 'This SVG file is empty or could not be read.', 'b-blocks' );
			return $file;
		}

		if ( 0 === strncmp( $dirty, "\x1f\x8b", 2 ) ) {
			$file['error'] = __( 'Compressed SVG (.svgz) files cannot be sanitized. Please upload an uncompressed .svg file.', 'b-blocks' );
			return $file;
		}

		$sanitizer = Sanitize::sanitizer();
		if ( ! $sanitizer ) {
			$file['error'] = __( 'SVG uploads are unavailable because the sanitizer is missing.', 'b-blocks' );
			return $file;
		}

		try {
			$clean = $sanitizer->sanitize( $dirty );
		} catch ( \Throwable $e ) {
			$clean = false;
		}

		if ( ! is_string( $clean ) || '' === trim( $clean ) ) {
			$file['error'] = __( 'This SVG file could not be sanitized.', 'b-blocks' );
			return $file;
		}

		if ( ! Sanitize::isSafe( $clean ) ) {
			$file['error'] = __( 'This SVG file could not be sanitized.', 'b-blocks' );
			return $file;
		}

		if ( false === file_put_contents( $tmp, $clean ) ) {
			$file['error'] = __( 'The sanitized SVG could not be saved.', 'b-blocks' );
			return $file;
		}

		do_action( 'b_blocks_svg_sanitized', $sanitizer->getXmlIssues(), $file );

		return $file;
	}

	private function isSafeTempPath( $tmp ) {
		if ( is_uploaded_file( $tmp ) ) {
			return true;
		}

		$real = realpath( $tmp );
		$temp = realpath( get_temp_dir() );

		return $real && $temp && 0 === strpos( $real, rtrim( $temp, '/\\' ) . DIRECTORY_SEPARATOR );
	}

	public function enableSvgMimeType() {
		// bBlocksGlobal.svgNonce (EnqueueScripts.php).
		if (!wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['_wpnonce'] ?? null)), 'bblocks_utils')) {
			wp_send_json_error();
		}

		if (!current_user_can('manage_options')) {
			wp_send_json_error(null, 403);
		}

		set_transient( $this->svgTransientKey(), 'true', 80 );
		wp_send_json_success();
	}
}

new UploadFileTypes();