<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

require_once B_BLOCKS_DIR_PATH . 'includes/blocks/form/Helper.php';
require_once B_BLOCKS_DIR_PATH . 'includes/blocks/form/Sanitizer.php';
class BBlocksFormHandler{
	function __construct(){
		add_action('wp_ajax_nopriv_bblocks_form_submit', [$this, 'b_form_submit']);
		// The old action name, for pages cached with the form script of 2.1.x: remove in a later release (AuthGuard.php keeps the same pair).
		add_action('wp_ajax_nopriv_b_form_submit', [$this, 'b_form_submit']);
	}

	function b_form_submit(){

    // verify nonce
		if ( ! isset( $_POST['_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['_nonce'] ) ), 'bblocks_form_auth' ) ) {
			wp_send_json_error([ 'message' => __( 'Something went wrong.', 'b-blocks' ) ]);
		}
    // sanitize field data and validate and create wp user_error

    // $userEmail = $this->sanitize_array($_POST['userEmail']) ?? null;
		// $adminEmail = $this->sanitize_array($_POST['adminEmail']) ?? null;

		$payload = [
			'username' => sanitize_text_field( wp_unslash( $_POST['username'] ?? '' ) ),
			'email' => sanitize_email( wp_unslash( $_POST['email'] ?? '' ) ),
			// A password is used exactly as typed, never sanitized, as wp-login.php does: changing it would make it
			// differ from the one the user sets or types elsewhere. It is only hashed (wp_create_user, wp_signon).
			'password' => is_string( $_POST['password'] ?? null ) ? wp_unslash( $_POST['password'] ) : '', // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized
			'first_name' => sanitize_text_field( wp_unslash( $_POST['first_name'] ?? '' ) ),
			'last_name' => sanitize_text_field( wp_unslash( $_POST['last_name'] ?? '' ) ),
			'user_url' => esc_url_raw( wp_unslash( $_POST['user_url'] ?? '' ) ),
			'current_post_id' => absint( $_POST['current_post_id'] ?? 0 ),
			'formId' => sanitize_text_field( wp_unslash( $_POST['formId'] ?? '' ) ),
			// The page the form is shown on (render.php): with current_post_id, where the form is looked for.
			'page_id' => absint( $_POST['page_id'] ?? 0 ),
			'rememberme' => sanitize_text_field( wp_unslash( $_POST['rememberme'] ?? '' ) ),
		];

		$form_type = sanitize_text_field( wp_unslash( $_POST['type'] ?? '' ) );

		if($form_type === 'register'){
			return $this->register_user($payload);
		}

		if($form_type === 'login'){
			return $this->login_user($payload);
		}

		if($form_type === 'logout'){
			return $this->logout_user();
		}

		wp_send_json_error([
				'message' => __( 'Something went wrong.', 'b-blocks' )
			]);
	}

	function sanitize_array($array){
		if(!is_array($array)){
			return [];
		}

		foreach($array as $key => $value){
			if(strpos($key, 'secret_key') !== false && strlen($value) == 32){
				$value = sanitize_text_field(str_replace('<', '&lt;', $value) ); 
				$value = sanitize_text_field($value);
				$array[$key] = str_replace(['&lt;', '&gt;', '&amp;'], [ '<', '>', '&'], $value);
			}else {
				if(is_array($value)){
					$array[$key] = $this->sanitize_array($value);
				}else {
					$array[$key] =$value == 'true' ? true : ($value == 'false' ? false :  sanitize_text_field($value));
				}
			}
		}
		return $array;
	}


	function register_user($payload){

		if ( !get_option( 'users_can_register' ) ) {
			wp_send_json_error([
				'message' => __( 'User registration is turned off. Turn it on to allow user registration.', 'b-blocks' )
			]);
		}

		// Found on its page, in the post the editor saved it in, in synced patterns and template parts, or in the
		// theme's templates (Helper::get_form_data).
		$block_data = BBlocksFormHelper::get_form_data( $payload['current_post_id'], $payload['formId'], 'b-blocks/form-builder', $payload['page_id'] );

		if ( ( $block_data['attributes']['form']['formType'] ?? '' ) !== 'register' ) {
			wp_send_json_error([
				'message' => __( 'Something went wrong.', 'b-blocks' )
			]);
		}

		
	// 	$this->send_user_email($user_mail, $payload);
	// 	$this->send_admin_email($admin_mail, $payload);

	//  wp_send_json_success([
	// 		'message' => __( 'User registered successfully.', 'b-blocks' )
	// 	]);

		$error = $this->validate_registration_data($payload, BBlocksFormHelper::get_password_requirements($block_data['innerBlocks']));
		if($error){
			wp_send_json_error([
				'message' => $error
			]);
		}

		// Terms and Conditions: required on the server too when the form shows the checkbox.
		if ( ! empty( $block_data['attributes']['termsConditions']['show'] ) && empty( $_POST['bb_terms'] ) ) {
			wp_send_json_error( [ 'message' => __( 'Please accept the terms and conditions.', 'b-blocks' ), 'errorCode' => 'bb_terms' ] );
		}

		// Every field of the form is checked like a Contact & Lead form's field (required, length, pattern, choices,
		// consent, dates, email domains, confirm email) before the account
		// exists. Passwords are never returned, so they are never stored.
		// check_fields() reads only the fields this saved form has, each by its name, and sanitizes and validates
		// each one by its field type (ContactHandler::check_field()); everything else sent is ignored.
		$checked = BBlocksFormContactHandler::$instance && ! empty( $block_data['block'] )
			? BBlocksFormContactHandler::$instance->check_fields( $block_data['block'], $_POST, [ 'postId' => $payload['current_post_id'], 'pageId' => $payload['page_id'] ], true ) // phpcs:ignore WordPress.Security.ValidatedSanitizedInput -- check_fields() reads only this form's own field names, each unslashed and sanitized by its field type.
			: [ 'values' => [], 'errors' => [] ];
		if ( $checked['errors'] ) {
			wp_send_json_error( [ 'message' => reset( $checked['errors'] ), 'errors' => $checked['errors'], 'errorCode' => 'bb_fields' ] );
		}
		// WordPress hashes the password slashed, as wp-login.php and the REST API send it, so the same password
		// works on every login screen. wp_create_user() slashes the username and email itself.
		$user_id = wp_create_user( $payload['username'], wp_slash( $payload['password'] ), $payload['email'] );

		if ( is_wp_error( $user_id ) ) {
			wp_send_json_error( $user_id->get_error_message() );
		}

		// New users always get the site's New User Default Role (Settings > General), as with WordPress's own
		// registration. The form cannot choose a role: its old "New User Role" setting is ignored.
		( new \WP_User( $user_id ) )->set_role( get_option( 'default_role' ) );

    if( $user_id ){ // sent mail after create account
				// wp_update_user() expects slashed data and unslashes it itself.
				wp_update_user( wp_slash( [
					'ID' => $user_id,
					'first_name' => $payload['first_name'],
					'last_name' => $payload['last_name'],
					'user_url' => $payload['user_url']
				] ) );
		}

		// The other fields of the form, as checked above: hidden fields keep their saved or server value, passwords
		// are never stored, lists are kept as text (they are mail tags too, RegisterMail.php).
		$reserved_keys = [ 'username', 'email', 'password', 'confirm_password', 'first_name', 'last_name', 'user_url' ];
		foreach ( $checked['values'] as $name => $field ) {
			if ( in_array( $name, $reserved_keys, true ) ) {
				continue;
			}
			update_user_meta( $user_id, 'bblocks_' . $name, is_array( $field['value'] ) ? implode( ', ', $field['value'] ) : $field['value'] );
		}

		$user_data = get_userdata($user_id);

		// wp_set_current_user( $user_id );
		// wp_set_auth_cookie( $user_id );

		// $user_mail= $block_data['attributes']['emailOptions']['user'] ?? null;
		// $admin_mail= $block_data['attributes']['emailOptions']['admin'] ?? null;

		// $this->send_user_email($user_mail, $payload);
		// $this->send_admin_email($admin_mail, $payload);

		// After a successful registration (emails, auto-login, verification, approval hook in here).
		do_action( 'b_blocks_form_registered', $user_id, $payload, $block_data['attributes'] ?? [] );

		wp_send_json_success( [ 'message' => __( 'User registered successfully.', 'b-blocks' ) ] );
		
	}

	function login_user($payload){
		$block_data = BBlocksFormHelper::get_form_data( $payload['current_post_id'], $payload['formId'], 'b-blocks/form-builder', $payload['page_id'] );

		

		$username = $payload['username'];
		$email = $payload['email'];
		$password = $payload['password'];
		$remember = isset( $payload['rememberme'] ) && $payload['rememberme'] === 'on';

		if($email && !$username){
			$username = $email;
		}

		// Slashed, as wp-login.php sends it (see register_user()).
		$user_password = wp_slash( $password );
		// Accounts this form created before 2.2.0 have the password after sanitize_text_field() (tags, line
		// breaks, extra spaces and %xx codes taken out). When the typed one does not match but that form does,
		// sign in with that, so those accounts keep working. Checked here, so a failed try is counted once.
		if ( sanitize_text_field( $user_password ) !== $user_password ) {
			$user = get_user_by( is_email( $username ) ? 'email' : 'login', $username );
			if ( $user && ! wp_check_password( $user_password, $user->user_pass, $user->ID ) && wp_check_password( sanitize_text_field( $user_password ), $user->user_pass, $user->ID ) ) {
				$user_password = sanitize_text_field( $user_password );
			}
		}

		$secure_cookie = is_ssl();
		$user_signon = wp_signon( array(
			'user_login' => $username,
			'user_password' => $user_password,
			'remember'      => $remember,
		), $secure_cookie );

		if ( is_wp_error( $user_signon ) ) {
			wp_send_json_error( [ 'message' => $user_signon->get_error_message(),'errorCode'=>$user_signon->get_error_code()] );
		}

		wp_set_current_user( $user_signon->ID );
		
		wp_send_json_success([
			'message'      => __( 'You have logged in successfully.', 'b-blocks' ),
		]);
	}	

	function logout_user(){
		
	}

	private function validate_registration_data( $payload, $passwordRequirements ) {
		if ( empty( $payload['username'] ) || ! validate_username( $payload['username'] ) ) {
			return __( 'Invalid username.', 'b-blocks' );
		} elseif ( username_exists( $payload['username'] ) ) {
			return __( 'Username already exists.', 'b-blocks' );
		}

		if ( empty( $payload['email'] ) || ! is_email( $payload['email'] ) ) {
			return __( 'Invalid email address.', 'b-blocks' );
		} elseif ( email_exists( $payload['email'] ) ) {
			return __( 'Email already exists.', 'b-blocks' );
		}

		if ( empty( $payload['password'] ) ) {
			return __( 'Password is required.', 'b-blocks' );
		}

		if( ! empty( $passwordRequirements['isWeek'] ) ){
			return null;
		}

		if( ! empty( $passwordRequirements['isLowerCase'] ) ){
			if ( empty( $payload['password'] ) || ! preg_match( '/[a-z]/', $payload['password'] ) ) {
				return __( 'Password must contain at least one lowercase letter.', 'b-blocks' );
			}
		}
		if( ! empty( $passwordRequirements['isNumber'] ) ){
			if ( empty( $payload['password'] ) || ! preg_match( '/[0-9]/', $payload['password'] ) ) {
				return __( 'Password must contain at least one number.', 'b-blocks' );
			}
		}
		if( ! empty( $passwordRequirements['isSpecialChar'] ) ){
			if ( empty( $payload['password'] ) || ! preg_match( '/[^a-zA-Z0-9]/', $payload['password'] ) ) {
				return __( 'Password must contain at least one special character.', 'b-blocks' );
			}
		}
		if( ! empty( $passwordRequirements['isUpperCase'] ) ){
			if ( empty( $payload['password'] ) || ! preg_match( '/[A-Z]/', $payload['password'] ) ) {
				return __( 'Password must contain at least one uppercase letter.', 'b-blocks' );
			}
		}
		if( ! empty( $passwordRequirements['minLength'] ) ){
			if ( empty( $payload['password'] ) || strlen( $payload['password'] ) < $passwordRequirements['minLength'] ) {
				/* translators: %d: minimum password length. */
				return sprintf( __( 'Password must be at least %d characters.', 'b-blocks' ), (int) $passwordRequirements['minLength'] );
			}
		}

		return null;
	}

	private function get_custom_fields( $form_data ) {
		$reserved_keys = [ 'username', 'email', 'password', 'confirm_password', 'first_name', 'last_name', 'user_url', 'current_post_id', 'block_id', 'security', 'action' ];
		return array_diff_key( $form_data, array_flip( $reserved_keys ) );
	}

	function send_user_email($user_email,$payload){
		if(!$user_email){
			return;
		}

		$template = $this->processEmailTemplate($user_email['mail']['message'], $payload);

		$headers[] =  'Content-Type: text/html; charset=UTF-8';
		
		$sent = wp_mail($payload['email'], $user_email['subject'], $template, $headers);
		
		if(!$sent){
			add_action('wp_mail_failed', function ($error) {
				error_log('Failed to send email to user - ' . $error->get_error_message());
			});
		}
	}
	function send_admin_email($admin_email,$payload){
		if(!$admin_email){
			return;
		}
		$template = $this->processEmailTemplate($admin_email['mail']['message'], $payload);
		
		$headers[] =  'Content-Type: text/html; charset=UTF-8';
		
		$sent = wp_mail($admin_email['email'], $admin_email['subject'], $template, $headers);
		
		if(!$sent){
			add_action('wp_mail_failed', function ($error) {
				error_log('Failed to send email to admin - ' . $error->get_error_message());
			});
		}
	}


	function processEmailTemplate($template,$data)
	{
			$processedTemplate = $template;

			foreach ($data as $key => $value) {
					$placeholder = '[' . $key . ']';
					$value = isset($value) ? (string)$value : '';

					$escapedPlaceholder = preg_quote($placeholder, '/');
					$regex = '/' . $escapedPlaceholder . '/g'; 
					$processedTemplate = preg_replace('/' . $escapedPlaceholder . '/', $value, $processedTemplate);
			}

			return $processedTemplate;
	}


}

new BBlocksFormHandler();
