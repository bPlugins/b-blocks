<?php
/**
 * Document Library block — shared server side: the visitor-facing texts, URL checks, object defaults and
 * the Media Library file of a document. (The Document Embed block, with its download and viewing routes,
 * is in bBlocks Pro.)
 *
 * @package bBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( 'BBlocksDocumentEmbedHandler' ) ) {

	class BBlocksDocumentEmbedHandler {

		/**
		 * Every visitor-facing text of the Document Library's frontend, translated here: the page bundles (view.js)
		 * load React only and make no translation calls. Keys are read as labels.<key> (utils/common.js);
		 * placeholders (%s, %d, %1$s) are filled in JS; plurals give { one, other } — languages with more
		 * plural forms get "other" for every count above one.
		 * Keep in step with the labels.<key> reads in the Frontend components.
		 */
		public static function labels() {
			return [
				'allCategories' => __( 'All Categories', 'b-blocks' ),
				'allHidden' => __( 'Every document is hidden on the page. Turn off Hide on Page for a document in the Documents panel.', 'b-blocks' ),
				'allTypes' => __( 'All Types', 'b-blocks' ),
				'clearSearch' => __( 'Clear search and filter', 'b-blocks' ),
				'close' => __( 'Close', 'b-blocks' ),
				'copied' => __( 'Copied', 'b-blocks' ),
				'copyLinks' => __( 'Copy links', 'b-blocks' ),
				'copyThisList' => __( 'Copy this list:', 'b-blocks' ),
				'documentPages' => __( 'Document pages', 'b-blocks' ),
				'documentViewer' => __( 'Document viewer', 'b-blocks' ),
				'download' => __( 'Download', 'b-blocks' ),
				'featured' => __( 'Featured', 'b-blocks' ),
				'filterByCategory' => __( 'Filter by category', 'b-blocks' ),
				'filterByType' => __( 'Filter by type', 'b-blocks' ),
				'linksCopied' => __( 'Links copied', 'b-blocks' ),
				'loadMore' => __( 'Load more', 'b-blocks' ),
				'newBadge' => __( 'New', 'b-blocks' ),
				'noDocuments' => __( 'No documents added yet.', 'b-blocks' ),
				'noDocumentsFound' => __( 'No documents found.', 'b-blocks' ),
				'openDocument' => __( 'Open the document', 'b-blocks' ),
				'pdfEmpty' => __( 'The PDF file is empty or corrupted (0 bytes).', 'b-blocks' ),
				'pdfError' => __( 'An error occurred while loading the PDF.', 'b-blocks' ),
				'pdfNotFound' => __( 'The PDF file could not be found or the server returned an error.', 'b-blocks' ),
				'previewUnavailable' => __( 'Preview temporarily unavailable.', 'b-blocks' ),
				'privateSite' => __( 'This file can be previewed once the site is on the public internet: the online document viewer cannot reach this site.', 'b-blocks' ),
				'retry' => __( 'Retry', 'b-blocks' ),
				'searchDocuments' => __( 'Search documents', 'b-blocks' ),
				'searchPlaceholder' => __( 'Search documents…', 'b-blocks' ),
				'sortBy' => __( 'Sort By', 'b-blocks' ),
				'sortDateAsc' => __( 'Date (Oldest)', 'b-blocks' ),
				'sortDateDesc' => __( 'Date (Newest)', 'b-blocks' ),
				'sortDocuments' => __( 'Sort documents', 'b-blocks' ),
				'sortNameAsc' => __( 'Name (A → Z)', 'b-blocks' ),
				'sortNameDesc' => __( 'Name (Z → A)', 'b-blocks' ),
				'sortSizeAsc' => __( 'Size (Smallest)', 'b-blocks' ),
				'sortSizeDesc' => __( 'Size (Largest)', 'b-blocks' ),
				'typeArchives' => __( 'Archives', 'b-blocks' ),
				'typeAudio' => __( 'Audio', 'b-blocks' ),
				'typeDocuments' => __( 'Documents', 'b-blocks' ),
				'typeImages' => __( 'Images', 'b-blocks' ),
				'typeOthers' => __( 'Others', 'b-blocks' ),
				'typePdf' => __( 'PDF', 'b-blocks' ),
				'typeVideos' => __( 'Videos', 'b-blocks' ),
				'view' => __( 'View', 'b-blocks' ),
				// translators: 1: a label (such as a type, a button text or a field name), 2: the text it goes with (such as a title, a product name or a value).
				'buttonFor'         => __( '%1$s: %2$s', 'b-blocks' ),
				// translators: %s: the words searched for.
				'noMatch'           => __( 'No documents match “%s”.', 'b-blocks' ),
				// translators: %d: page number.
				'pageNumber'        => __( 'Page %d', 'b-blocks' ),
				// translators: %s: file size, e.g. 2 MB.
				'sizeValue'         => __( 'Size: %s', 'b-blocks' ),
				'documentCount'     => [
					// translators: %d: number of documents.
					'one'   => _n( '%d document', '%d documents', 1, 'b-blocks' ),
					// translators: %d: number of documents.
					'other' => _n( '%d document', '%d documents', 2, 'b-blocks' ),
				],
			];
		}

		/**
		 * Prints the labels once per page, before the block's view script, as window.bBlocksDocumentLabels.
		 *
		 * @param string $handle The block's view script handle.
		 */
		public static function printLabels( $handle ) {
			// Once per page: every Library reads the same window variable, and the inline script runs as the page
			// is parsed, before the deferred view script.
			static $printed = false;
			if ( $printed ) {
				return;
			}
			$printed = true;

			wp_add_inline_script( $handle, 'window.bBlocksDocumentLabels = ' . wp_json_encode( self::labels(), JSON_HEX_TAG | JSON_UNESCAPED_UNICODE ) . ';', 'before' );
		}

		/**
		 * The URL, or '' when its scheme is not one WordPress allows (javascript:, data:, …).
		 * Read the way the browser will: entities decoded, leading controls/spaces skipped,
		 * tabs and newlines ignored.
		 */
		public static function safeUrl( $url ) {
			if ( ! is_string( $url ) || '' === $url ) {
				return '';
			}

			$probe = $url;
			for ( $i = 0; $i < 3; $i++ ) {
				$decoded = html_entity_decode( $probe, ENT_QUOTES | ENT_HTML5, 'UTF-8' );
				if ( $decoded === $probe ) {
					break;
				}
				$probe = $decoded;
			}
			$probe = preg_replace( '/[\t\n\r]/', '', ltrim( $probe, "\x00..\x20" ) );

			if ( preg_match( '/^([a-z][a-z0-9+.\-]*):/i', $probe, $match ) && ! in_array( strtolower( $match[1] ), wp_allowed_protocols(), true ) ) {
				return '';
			}

			return $url;
		}

		/**
		 * Fills in each object attribute's missing keys from its block.json default. prepare_attributes_for_render()
		 * only applies top-level defaults: a saved object replaces its whole default, so keys added to block.json
		 * later would be missing.
		 *
		 * @param array         $attributes Attributes with block.json defaults applied.
		 * @param WP_Block_Type $type       The registered block type.
		 */
		public static function withDefaults( $attributes, $type ) {
			foreach ( $type->attributes as $key => $schema ) {
				$default = $schema['default'] ?? null;
				if ( is_array( $default ) && ! wp_is_numeric_array( $default ) ) {
					$attributes[ $key ] = array_merge( $default, is_array( $attributes[ $key ] ?? null ) ? $attributes[ $key ] : [] );
				}
			}

			return $attributes;
		}

		/**
		 * Trust the attachment over client-saved values: URL, MIME type, name and (unless $withSize is false) size.
		 */
		public static function document( $document, $withSize = true ) {
			$id = absint( $document['id'] ?? 0 );

			if ( $id > 0 && 'attachment' === get_post_type( $id ) ) {
				$url = wp_get_attachment_url( $id );
				if ( is_string( $url ) && '' !== $url ) {
					$document['url'] = $url;
				}

				$mime = get_post_mime_type( $id );
				if ( is_string( $mime ) && '' !== $mime ) {
					$document['mime'] = $mime;
				}

				$path = get_attached_file( $id );
				if ( '' === trim( (string) ( $document['name'] ?? '' ) ) ) {
					$document['name'] = basename( (string) $path );
				}

				if ( $withSize && is_string( $path ) && '' !== $path && file_exists( $path ) ) {
					// The format the Media Library gives the editor (no decimals), so editor and page show the same size.
					$document['size'] = size_format( filesize( $path ) );
				}
			} elseif ( $id > 0 ) {
				// Deleted from the Media Library since the block was saved: its old address is a dead link,
				// so nothing is shown (the editor says so on the block).
				$document['url'] = '';
			}

			$document['url'] = esc_url_raw( self::safeUrl( (string) ( $document['url'] ?? '' ) ) );

			return $document;
		}
	}
}
