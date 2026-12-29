<?php
namespace BBlocks\Inc\Templates;

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly
}

class Image {
	private $already_imported_ids = array();

    private static $instance = null;

    public function __construct() {
    }

	// The servers a template's own files are on.
	private static function hosts() {
		return [ 'templates.bplugins.com', 'forum.bplugins.com', strtolower( (string) wp_parse_url( apply_filters( 'b_blocks_templates_api_base', 'https://templates.bplugins.com' ), PHP_URL_HOST ) ) ];
	}

	/**
	 * Some templates use files kept on other sites (image hosts, test sites). Nothing may load from there: an image
	 * becomes this plugin's placeholder, a Lottie file its demo animation, a video's address is emptied (the Video block
	 * then asks for a video), and a stylesheet's @import is removed. The address is replaced as text, so a block's
	 * settings and its saved HTML still match.
	 */
	public static function without_outside_files( $content ) {
		$hosts = self::hosts();
		// Old templates name the template server with http://, which only redirects to https://.
		$content = preg_replace( '#\bhttp:((?:\\\\?/){2}(?:templates|forum)\.bplugins\.com\b)#i', 'https:$1', (string) $content );

		return self::replace_files( $content, static function ( $host ) use ( $hosts ) {
			return ! in_array( $host, $hosts, true );
		} );
	}

	/**
	 * The last step of an import, after the images were copied to the Media Library: nothing may stay on the template
	 * server either (its demo videos, an image that could not be copied, every image when the user may not upload).
	 * Links to that server, to bPlugins' own pages and to the demo sites a template was made on become "#".
	 */
	public static function without_template_server( $content ) {
		// A site that runs the library itself keeps its own files.
		$hosts   = array_diff( self::hosts(), [ strtolower( (string) wp_parse_url( home_url(), PHP_URL_HOST ) ) ] );
		$content = self::replace_files( $content, static function ( $host ) use ( $hosts ) {
			return in_array( $host, $hosts, true );
		} );
		$quote   = '(?:["\']|\\\\?&quot;|\\\\u002[27])';

		return (string) preg_replace_callback(
			"#((?:href|data-id)={$quote}|\"[a-z]*(?:link|url)\":\")(https?:(?:[^\s\"'<>()\\\\]|\\\\u0026|\\\\u002d|\\\\/)+)#i",
			static function ( $m ) use ( $hosts ) {
				$parts = wp_parse_url( str_replace( [ '\\/', '\u0026', '\u002d' ], [ '/', '&', '-' ], $m[2] ) );
				$host  = strtolower( $parts['host'] ?? '' );
				$demo  = in_array( $host, $hosts, true )
					|| preg_match( '#(?:^|\.)(?:bplugins\.(?:com|net)|pixellyo\.com|vercel\.app|tastewp\.com|local|localhost)$#', $host )
					|| preg_match( '#^/(?:company/|@)?b_?plugins#i', $parts['path'] ?? '' );
				return $demo && strtolower( (string) wp_parse_url( home_url(), PHP_URL_HOST ) ) !== $host ? $m[1] . '#' : $m[0];
			},
			$content
		);
	}

	/** Replaces every address of a file on a host $is_remote( $host ) names. */
	private static function replace_files( $content, $is_remote ) {
		// In a block comment, & is written \u0026 and -- as \u002d\u002d; a quote (\u0022) ends the address.
		$url   = '(?:https?:)?(?:\\\\?/){2}[a-z0-9.-]+(?::\d+)?(?:\\\\?/|\?)(?:[^\s"\'<>()\\\\]|\\\\u0026|\\\\u002d|\\\\/)*';
		$quote = '(?:["\']|\\\\?&quot;|\\\\u002[27])';

		$parse = static function ( $address ) use ( $is_remote ) {
			$parts = wp_parse_url( str_replace( [ '\\/', '\u0026', '\u002d' ], [ '/', '&', '-' ], $address ) );
			return empty( $parts['host'] ) || ! $is_remote( strtolower( $parts['host'] ) ) ? null : $parts;
		};
		$image = B_BLOCKS_ASSETS . 'images/template-image.svg';

		$rules = [
			// @import url( "https://…" ); the address itself may hold semicolons.
			"#@import\s+(?:url\(\s*)?{$quote}?($url){$quote}?\s*\)?[^;{}]*;?#i" => static function ( $m ) use ( $parse ) {
				return $parse( $m[1] ) ? '' : $m[0];
			},
			// The video of a Video block (YouTube too: the block plays only video files), or of a background.
			"#((?:<!-- wp:b-blocks/video\s(?:(?!-->).)*?\"source\"|\"video\":\{[^{}]*?\"url\"):\")($url)#is" => static function ( $m ) use ( $parse ) {
				return $parse( $m[2] ) ? $m[1] : $m[0];
			},
			// An image whose address has no file name ending: the src of an <img>, or the "url" of an image setting.
			"#((?:<|\\\\u003c)img\b(?:(?!>|\\\\u003e).)*?\ssrc={$quote}|\"[a-z]*(?:image|img|photo|avatar|logo)[a-z]*\":\{[^{}]*?\"url\":\")($url)#is" => static function ( $m ) use ( $parse, $image ) {
				return $parse( $m[2] ) ? $m[1] . $image : $m[0];
			},
			// Any other address of a picture or an animation file.
			"#$url#i" => static function ( $m ) use ( $parse, $image ) {
				$parts = $parse( $m[0] );
				$type  = $parts ? strtolower( pathinfo( $parts['path'] ?? '', PATHINFO_EXTENSION ) ) : '';
				if ( in_array( $type, [ 'png', 'jpg', 'jpeg', 'gif', 'webp', 'avif', 'svg', 'bmp', 'ico' ], true ) ) {
					return $image;
				}
				return in_array( $type, [ 'json', 'lottie' ], true ) ? B_BLOCKS_ASSETS . 'lottie/bouncing-ball.json' : $m[0];
			},
		];

		foreach ( $rules as $pattern => $replace ) {
			$content = preg_replace_callback( $pattern, $replace, (string) $content );
		}

		// Null when a pattern could not run: no template is better than one that loads from another site.
		return (string) $content;
	}

    public function maybe_import_images( $content ) {
      // Extract all links.
      preg_match_all( '#\bhttps?://[^,\s()<>]+(?:\([\w\d]+\)|([^,[:punct:]\s]|/))#', $content, $match );

      $all_links = array_unique( $match[0] );
      // return $all_links;

      // Not have any link.
      if ( empty( $all_links ) ) {
        return $content;
      }

      $link_mapping = array();
      $image_links  = array();
      $other_links  = array();

      // Only images of the bPlugins Template Library are copied into the Media Library. An image from any other
      // address keeps its link: the posted markup could name any server.
      $allowed_hosts = self::hosts();

      // // Extract normal and image links.
      foreach ( $all_links as $key => $link ) {
        if ( $this->bblocks_is_valid_image( $link ) && in_array( strtolower( (string) wp_parse_url( $link, PHP_URL_HOST ) ), $allowed_hosts, true ) ) {

          // Get all image links.
          // Avoid *-150x, *-300x and *-1024x images.
          if (
            false === strpos( $link, '-150x' ) &&
            false === strpos( $link, '-300x' ) &&
            false === strpos( $link, '-1024x' )
          ) {
            $image_links[] = $link;
          }
        } else {

          // Collect other links.
          $other_links[] = $link;
        }
      }

      // return $image_links;

      // Step 1: Download images.
      if ( ! empty( $image_links ) ) {
        foreach ( $image_links as $key => $image_url ) {
          // Download remote image.
          $image            = array(
            'url' => $image_url,
            'id'  => 0,
          );
          $downloaded_image = $this->import( $image );

          // Old and New image mapping links.
          $link_mapping[ $image_url ] = $downloaded_image['url'];
        }
      }

      // Step 3: Replace mapping links.
      foreach ( $link_mapping as $old_url => $new_url ) {
        $old_url = (string) $old_url;
        $content = str_replace( $old_url, $new_url, $content );

        // Replace the slashed URLs if any exist.
        $old_url = str_replace( '/', '/\\', $old_url );
        $new_url = str_replace( '/', '/\\', $new_url );
        $content = str_replace( $old_url, $new_url, $content );
      }
      return $content;
	}
  
	/**
	 * Get Saved Image.
	 *
	 * @since 1.0.0
	 * @param  string $attachment   Attachment Data.
	 * @return string                 Hash string.
	 */
	private function get_saved_image( $attachment ) {

		global $wpdb;

		// 1. Is already imported in Batch Import Process?
		$post_id = $wpdb->get_var( $wpdb->prepare( 'SELECT `post_id` FROM `' . $wpdb->postmeta . '` WHERE `meta_key` IN ( \'_bblocks_template_image_hash\', \'_ast_block_templates_image_hash\' ) AND `meta_value` = %s;', $this->get_hash_image( $attachment['url'] ) ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching

		// 2. Is image already imported though XML?
		if ( empty( $post_id ) ) {

			// Get file name without extension.
			// To check it exist in attachment.
			$filename = basename( $attachment['url'] );

			$post_id = $wpdb->get_var( $wpdb->prepare( "SELECT post_id FROM {$wpdb->postmeta} WHERE meta_key = '_wp_attached_file' AND meta_value LIKE %s", '%/' . $wpdb->esc_like( $filename ) . '%' ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
		}

		if ( $post_id ) {
			$new_attachment               = array(
				'id'  => $post_id,
				'url' => wp_get_attachment_url( $post_id ),
			);
			$this->already_imported_ids[] = $post_id;

			return array(
				'status'     => true,
				'attachment' => $new_attachment,
			);
		}

		return array(
			'status'     => false,
			'attachment' => $attachment,
		);
	}

	/**
	 * Import Image
	 *
	 * @since 1.0.0
	 * @param  array $attachment Attachment array.
	 * @return array              Attachment array.
	 */
	public function import( $attachment ) {

		$saved_image = $this->get_saved_image( $attachment );

		if ( $saved_image['status'] ) {
			return $saved_image['attachment'];
		}

		// Extract the file name and extension from the URL.
		$filename = basename( $attachment['url'] );

		$file_content = wp_remote_retrieve_body(
			wp_safe_remote_get(
				$attachment['url'],
				array(
					'timeout'   => '60',
					// Names only the plugin: WordPress's default User-Agent carries the site address.
					'user-agent' => 'bBlocks/' . B_BLOCKS_VERSION,
					// An image is at most 10 MB, and a redirect is not followed: it could lead off the allowed hosts.
					'limit_response_size' => 10 * MB_IN_BYTES,
					'redirection'         => 0,
				)
			)
		);

		// Empty file content?
		if ( empty( $file_content ) ) {

			return $attachment;
		}

		$upload = wp_upload_bits( $filename, null, $file_content );

		// Keep it only when the file is a real image (its content, not its name).
		if ( ! empty( $upload['error'] ) ) {
			return $attachment;
		}
		if ( ! in_array( wp_get_image_mime( $upload['file'] ), [ 'image/jpeg', 'image/png', 'image/gif', 'image/webp' ], true ) ) {
			wp_delete_file( $upload['file'] );
			return $attachment;
		}


		$post = array(
			'post_title' => $filename,
			'guid'       => $upload['url'],
		);

		$info = wp_check_filetype( $upload['file'] );
		if ( $info ) {
			$post['post_mime_type'] = $info['type'];
		} else {
			// For now just return the origin attachment.
			return $attachment;
		}

		if ( ! function_exists( 'wp_generate_attachment_metadata' ) ) {
			require_once ABSPATH . 'wp-admin/includes/image.php';
		}

		$post_id = wp_insert_attachment( $post, $upload['file'] );
		wp_update_attachment_metadata(
			$post_id,
			wp_generate_attachment_metadata( $post_id, $upload['file'] )
		);
		// Images imported before 2.2.0 carry the hash under _ast_block_templates_image_hash: still found above.
		update_post_meta( $post_id, '_bblocks_template_image_hash', $this->get_hash_image( $attachment['url'] ) );

		$new_attachment = array(
			'id'  => $post_id,
			'url' => $upload['url'],
		);


		$this->already_imported_ids[] = $post_id;

		return $new_attachment;
	}

  public function get_hash_image( $attachment_url ) {
		return sha1( $attachment_url );
	}


  public static function instance() {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}
		return self::$instance;
	}

  public function bblocks_is_valid_image( $link = '' ) {
		return in_array( strtolower( pathinfo( (string) wp_parse_url( $link, PHP_URL_PATH ), PATHINFO_EXTENSION ) ), [ 'jpg', 'jpeg', 'png', 'gif', 'webp' ], true );
	}
}
new Image();