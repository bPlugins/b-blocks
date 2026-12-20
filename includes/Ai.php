<?php
namespace BBlocks\Inc;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

    if( !class_exists( 'BBlocksAi' ) ){
	class BBlocksAi{

		public static $_instance = null;

		function __construct(){
			add_action( 'wp_ajax_bblocks_generate_ai_content', [ $this, 'handle_open_ai_generation' ] );
            add_action( 'enqueue_block_editor_assets', [ $this, 'editorContentGenerateAiAssets' ] );
		}

		public static function get_instance(){
			if(self::$_instance === null){
				self::$_instance = new self();
			}
			return self::$_instance;
		
		}

        function editorContentGenerateAiAssets(){

			// Only for users who may use it (see handle_open_ai_generation()).
			if ( ! current_user_can( apply_filters( 'bblocks_ai_capability', 'edit_posts' ) ) ) {
				return;
			}

			wp_enqueue_style( 'b-blocks-ai-generate-content-style', B_BLOCKS_BUILD . 'b-blocks-ai/content-generate-ai.css', ['wp-components','wp-edit-blocks','wp-block-editor'], B_BLOCKS_VERSION );

            wp_enqueue_script('b-blocks-ai-generate-content-script', B_BLOCKS_BUILD . 'b-blocks-ai/content-generate-ai.js',['react', 'wp-util', 'wp-hooks', 'wp-components', 'wp-block-editor', 'wp-compose', 'wp-i18n'],B_BLOCKS_VERSION, true);
			wp_set_script_translations( 'b-blocks-ai-generate-content-script', 'b-blocks', B_BLOCKS_DIR_PATH . 'languages' );
			// Only a flag goes to the editor; the key itself stays on the server
			$api_data = get_option( 'bBlocksApiKeys', [] );
			wp_localize_script( 'b-blocks-ai-generate-content-script', 'bBlocksAiContentGenerator', [
				'ajax_url' => admin_url( 'admin-ajax.php' ),
				'nonce' => wp_create_nonce( 'bblocks_ai' ),
				'hasApiKey' => ! empty( trim( $api_data['openAi']['key'] ?? '' ) )
			] );
            wp_enqueue_script( 'b-blocks-ai-generate-content-script');
        }

		public function test_api_key( $api_key, $model = '' ) {
			if ( empty( $api_key ) ) {
				return [ 'valid' => false, 'message' => __( 'Enter an OpenAI API key first.', 'b-blocks' ) ];
			}

			$model = ! empty( $model ) ? $model : 'gpt-4.1-mini';

			$response = wp_remote_post( 'https://api.openai.com/v1/chat/completions', [
				'timeout' => 10,
				'headers' => [
					'Authorization' => 'Bearer ' . $api_key,
					'Content-Type' => 'application/json'
				],
				'body' => json_encode( [
					'model' => $model,
					'messages' => [
						[
							'role' => 'user',
							'content' => 'Say "hi"'
						]
					],
					// GPT-5 models reject max_tokens; max_completion_tokens works for all
					'max_completion_tokens' => 5
				] )
			] );

			if ( is_wp_error( $response ) ) {
				return [ 'valid' => false, 'message' => sprintf( /* translators: %s: the error WordPress reported */ __( 'Could not connect to OpenAI: %s', 'b-blocks' ), $response->get_error_message() ) ];
			}

			$response_code = wp_remote_retrieve_response_code( $response );
			$data = json_decode( wp_remote_retrieve_body( $response ), true );

			if ( $response_code === 401 ) {
				return [ 'valid' => false, 'message' => __( 'This OpenAI API key is not valid.', 'b-blocks' ) ];
			}
			elseif ( $response_code === 429 ) {
				return [ 'valid' => true, 'message' => __( 'The OpenAI API key is valid (its rate limit is reached for now).', 'b-blocks' ) ];
			} elseif ( $response_code === 200 ) {
				return [ 'valid' => true, 'message' => __( 'The OpenAI API key is valid.', 'b-blocks' ) ];
			}
			else {
				// e.g. a deprecated or unavailable model comes back as 404 with the reason in the body
				$message = $data['error']['message'] ?? sprintf( /* translators: %d: HTTP status code */ __( 'OpenAI API error (HTTP %d).', 'b-blocks' ), $response_code );
				return [ 'valid' => false, 'message' => $message ];
			}
		}

		public function handle_open_ai_generation() {
			// Verify nonce
			if ( ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['nonce'] ?? '' ) ), 'bblocks_ai' ) ) {
				wp_send_json_error( [ 'message' => __( 'The security check failed. Reload the page and try again.', 'b-blocks' ) ] );
				return;
			}

			// Check if user has permissions. Every request is paid for with the site's OpenAI key: the
			// 'bblocks_ai_capability' filter can raise the role (default: anyone who can write posts).
			if ( ! current_user_can( apply_filters( 'bblocks_ai_capability', 'edit_posts' ) ) ) {
				wp_send_json_error( [ 'message' => __( 'You are not allowed to generate AI content.', 'b-blocks' ) ] );
				return;
			}

			// At most this many requests per user an hour (filter 'bblocks_ai_hourly_limit', 0 = no limit).
			$limit_key = 'bblocks_ai_' . get_current_user_id();
			$used      = (int) get_transient( $limit_key );
			$limit     = (int) apply_filters( 'bblocks_ai_hourly_limit', 30 );
			if ( $limit > 0 && $used >= $limit ) {
				wp_send_json_error( [ 'message' => __( 'You have reached the hourly limit for AI content. Please try again later.', 'b-blocks' ) ] );
				return;
			}

			$prompt = sanitize_text_field( wp_unslash( $_POST['prompt'] ?? '' ) );
			
			if ( empty( $prompt ) ) {
				wp_send_json_error( [ 'message' => __( 'Enter a prompt first.', 'b-blocks' ) ] );
				return;
			}

			$length = sanitize_key( wp_unslash( $_POST['length'] ?? 'medium' ) );
			$tone   = sanitize_key( wp_unslash( $_POST['tone'] ?? 'informative' ) );

			$custom_words = absint( wp_unslash( $_POST['customWords'] ?? 0 ) );

			set_transient( $limit_key, $used + 1, HOUR_IN_SECONDS );

			$generated_content = $this->call_ai_service( $prompt, $length, $tone, $custom_words );
			
			if ( is_wp_error( $generated_content ) ) {
				// wp_send_json_success( ['conteddnt' => $generated_content] );
				wp_send_json_error( [ 
					'message' => $generated_content->get_error_message()
				] );
				return;
			}

			wp_send_json_success( [ 
				'content' => $generated_content 
			] );
		}

		private function call_ai_service( $prompt, $length = 'medium', $tone = 'informative', $custom_words = 0 ) {
			$api_data = get_option( 'bBlocksApiKeys', [] );
			$openAi   = isset( $api_data['openAi'] ) && is_array( $api_data['openAi'] ) ? $api_data['openAi'] : [];
			$api_key  = $openAi['key'] ?? '';
			// Same default the dashboard's Max Token field shows
			$max_tokens = absint( $openAi['maxToken'] ?? 0 ) ?: 1500;
			$model    = ! empty( $openAi['model'] ) ? $openAi['model'] : 'gpt-4.1-mini';

			// Check if API key is set
			if ( empty( $api_key ) ) {
				wp_send_json_error( [ 'message' => __( 'No OpenAI API key is set. Add one under bBlocks → Settings → Integration.', 'b-blocks' ) ] );
				// return new WP_Error( 'missing_api_key', 'OpenAI API key is not configured. Please set it in Settings > AI Content Generator.' );
			}

			// Remove strict validation - just check if it's not empty
			if ( empty( trim( $api_key ) )) {
				wp_send_json_error( [ 'message' => __( 'The OpenAI API key is empty. Check it under bBlocks → Settings → Integration.', 'b-blocks' ) ] );
				// return new WP_Error( 'invalid_api_key', 'API key appears to be empty. Please check your settings.' );
			}

			// Keys must match the Length / Tone options in ContentGenerateApi.js
			$lengths = [
				'short'  => '3-8',
				'medium' => '10-15',
				'large'  => '20-30',
				'big'    => '40-60',
			];
			$tones = [ 'informative', 'casual', 'friendly', 'professional', 'inspirational', 'minimal' ];

			// Custom word count is capped at 500, same as the number field's max
			if ( 'custom' === $length && $custom_words ) {
				$words = 'about ' . min( $custom_words, 500 );
			} else {
				$words = $lengths[ $length ] ?? $lengths['medium'];
			}
			$tone  = in_array( $tone, $tones, true ) ? $tone : 'informative';

			$newPrompt = "You are a professional content writer.\n" .
				"Topic: $prompt\n" .
				"Tone: $tone.\n" .
				"Target Audience: Web Readers\n" .
				"Length: $words words.\n" .
				"Output Instructions:\n" .
				"- Provide only the generated content as plain text.\n" .
				"- Do not use headings, bullet points, or surrounding quotes.\n" .
				"- Do not include any meta-text, introductions, or post-generation explanations.\n";

			// max_completion_tokens works for every chat model; GPT-5 models reject max_tokens
			// and only accept the default temperature. Their reasoning tokens count against
			// max_completion_tokens, so keep reasoning low or it can use the whole budget and
			// return empty content. 'low' is the lowest value every GPT-5 model accepts
			// (gpt-5.5 rejects 'minimal').
			$body = [
				'model' => $model,
				'messages' => [
					[
						'role' => 'user',
						'content' => $newPrompt
					]
				],
				'max_completion_tokens' => $max_tokens,
			];
			if ( 0 === strpos( $model, 'gpt-5' ) ) {
				$body['reasoning_effort'] = 'low';
			} else {
				$body['temperature'] = 0.7;
			}

			$response = wp_remote_post( 'https://api.openai.com/v1/chat/completions', [
				'timeout' => 30,
				'headers' => [
					'Authorization' => 'Bearer ' . $api_key,
					'Content-Type' => 'application/json'
				],
				'body' => json_encode( $body )
			] );
			
			if ( is_wp_error( $response ) ) {
				wp_send_json_error( [ 'message' => sprintf( /* translators: %s: the error WordPress reported */ __( 'Could not connect to OpenAI: %s', 'b-blocks' ), $response->get_error_message() ) ] );
				// return new WP_Error( 'api_connection_error', 'Failed to connect to OpenAI API: ' . $response->get_error_message() );
			}
			
			$response_code = wp_remote_retrieve_response_code( $response );
			$response_body = wp_remote_retrieve_body( $response );
			$data = json_decode( $response_body, true );
			
			if ( $response_code === 401 ) {
				wp_send_json_error( [ 'message' => __( 'This OpenAI API key is not valid. Check it under bBlocks → Settings → Integration.', 'b-blocks' ) ] );
				// return new WP_Error( 'invalid_api_key', 'Invalid OpenAI API key. Please check your API key in the plugin settings.' );
			}
			
			if ( $response_code === 429 ) {
				$error_message = __( 'The OpenAI rate limit is reached: your quota is used up or too many requests were sent. Try again later.', 'b-blocks' );
				if ( isset( $data['error']['message'] ) ) {
					$error_message = $data['error']['message'];
				}
				wp_send_json_error( [ 'message' => $error_message ] );
				// return new WP_Error( 'rate_limit', $error_message );
			}
			
			if ( $response_code !== 200 ) {
				$error_message = isset( $data['error']['message'] ) ? $data['error']['message'] : sprintf( /* translators: %d: HTTP status code */ __( 'OpenAI API error (HTTP %d).', 'b-blocks' ), $response_code );
				wp_send_json_error( [ 'message' => $error_message ] );
				// return new \WP_Error( 'api_error', $error_message );
			}
			
			$content = trim( (string) ( $data['choices'][0]['message']['content'] ?? '' ) );

			if ( '' === $content && 'length' === ( $data['choices'][0]['finish_reason'] ?? '' ) ) {
				wp_send_json_error( [ 'message' => __( 'The AI ran out of tokens before writing anything. Increase "Max Token" in the dashboard settings and try again.', 'b-blocks' ) ] );
			}

			if ( '' !== $content ) {
				wp_send_json_success( [ 'content' => $content ] );
				// return trim( $data['choices'][0]['message']['content'] );
			}
			wp_send_json_error( [ 'message' => __( 'OpenAI sent an answer in an unexpected format. Try again.', 'b-blocks' ) ] );
			// return new WP_Error( 'invalid_response', 'Invalid response format from AI service' );
		}
	}
	new BBlocksAi();
}