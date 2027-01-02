<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// Contact & Lead forms are shown to logged-in visitors too; Login and Register keep the sign-out line.
$b_form_type = $attributes['form']['formType'] ?? '';
$b_form_is_lead = in_array( $b_form_type, [ 'contact', 'newsletter', 'custom' ], true );

if (is_user_logged_in() && ! $b_form_is_lead){
  $button = $attributes['button'];
  // Blocks saved before the sign-out text existed: the block's own default text.
  $signout = $button['signout'] ?? ( WP_Block_Type_Registry::get_instance()->get_registered( 'b-blocks/form-builder' )->attributes['button']['default']['signout'] ?? [] );
  // The block's default texts (also the first default, "loggedin") are shown translated.
  if ( in_array( $signout['text']['first'] ?? '', [ 'You are already logged in.', 'You are already loggedin.' ], true ) ) {
    $signout['text']['first'] = __( 'You are already logged in.', 'b-blocks' );
  }
  if ( 'Logout' === ( $signout['text']['second'] ?? '' ) ) {
    $signout['text']['second'] = __( 'Logout', 'b-blocks' );
  }
  ?>
			<div><h3><?php echo esc_html($signout['text']['first'] ?? ''); ?> <a class="bBlocksFormLogout<?php echo esc_attr( \BBlocks\Inc\RegisterBlocks::oldClass( 'lgfr-logoutBtn' ) ); ?>" href="<?php echo esc_url(wp_logout_url(home_url())); ?>"><?php echo esc_html($signout['text']['second'] ?? ''); ?></a></h3></div>
		<?php
}else {
  $id = wp_unique_id( 'bBlocksBForm-' );

  // Contact & Lead forms only. pageId tells the server where to look for this form's saved settings;
  // the REST nonce is printed for logged-in visitors only (their pages are not served from a cache).
  $b_form_lead = $b_form_is_lead ? wp_json_encode( [
    'pageId'  => is_singular() ? get_queried_object_id() : 0,
    // Full URLs per route: with plain permalinks rest_url() is "…?rest_route=…", so the browser
    // must not build them by appending paths or "?…" to a base.
    'tokenUrl'  => esc_url_raw( rest_url( 'b-blocks/v1/form/token' ) ),
    'submitUrl' => esc_url_raw( rest_url( 'b-blocks/v1/form/submit' ) ),
    'nonce'   => is_user_logged_in() ? wp_create_nonce( 'wp_rest' ) : '',
    // Captcha chosen for this form, with its public site key ('' when not set up: no widget).
    'captcha' => [
      'type'    => $attributes['formSpam']['captcha'] ?? 'none',
      'siteKey' => class_exists( 'BBlocksFormIntegrations' ) ? BBlocksFormIntegrations::site_key( $attributes['formSpam']['captcha'] ?? 'none' ) : '',
    ] + ( 'recaptcha_v2' === ( $attributes['formSpam']['captcha'] ?? '' ) && class_exists( 'BBlocksFormIntegrations' ) ? BBlocksFormIntegrations::v2_widget( $attributes['formSpam'] ) : [] ),
  ], JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_QUOT | JSON_HEX_APOS ) : '';
  // Recipients and email-list ids: read on the server only, never printed in the
  // page (the browser does not use them).
  $b_form_attrs = $attributes;
  // The page the form is shown on: Login / Register send it, so the server finds the form wherever it sits
  // (synced pattern, template part, a page without a saved postId).
  $b_form_attrs['pageId'] = is_singular() ? get_queried_object_id() : 0;
  // Addresses are never taken from the saved block. A form of an unknown type runs the Login / Register script too.
  unset( $b_form_attrs['ajaxUrl'], $b_form_attrs['nonceUrl'], $b_form_attrs['homeUrl'], $b_form_attrs['navUrl'] );
  if ( ! $b_form_is_lead ) {
    // Login / Register (BForm.js): where to send, where a fresh nonce comes from (never cached), and home for
    // the redirect after success.
    $b_form_attrs['ajaxUrl']  = admin_url( 'admin-ajax.php' );
    $b_form_attrs['nonceUrl'] = esc_url_raw( rest_url( 'b-blocks/v1/form/token' ) );
    $b_form_attrs['homeUrl']  = home_url( '/' );
    // The navigation link when its URL is empty: Login links to registration, Register to the login page.
    $b_form_attrs['navUrl']   = 'login' === $b_form_type ? wp_registration_url() : wp_login_url();
  }
  // Login and Register too: a form that was a Contact form before still has its recipient saved.
  unset( $b_form_attrs['formActions'] );
  // Login & Register Security panel (AuthGuard.php): its settings stay on the server. The page gets only
  // what the browser needs (data-auth), and only when the honeypot, the time check or a captcha is on.
  // Register email settings (recipients, templates) are read on the server only.
  unset( $b_form_attrs['authSecurity'], $b_form_attrs['loginOptions'], $b_form_attrs['registerOptions'], $b_form_attrs['emailOptions'] );
  $b_form_auth = '';
  if ( in_array( $b_form_type, [ 'login', 'register' ], true ) && class_exists( 'BBlocksFormAuthGuard' ) ) {
    $b_auth_settings = BBlocksFormAuthGuard::settings( $attributes );
    $b_auth_captcha  = $attributes['formSpam']['captcha'] ?? 'none';
    $b_auth_sitekey  = 'none' !== $b_auth_captcha && class_exists( 'BBlocksFormIntegrations' ) ? BBlocksFormIntegrations::site_key( $b_auth_captcha ) : '';
    // Login: the "Forgot password?" link (Account Options, AuthOptions.php).
    $b_auth_forgot = class_exists( 'BBlocksFormAuthOptions' ) ? BBlocksFormAuthOptions::forgot_link( $attributes ) : null;
    if ( $b_auth_settings['honeypot'] || $b_auth_settings['timeCheck'] || '' !== $b_auth_sitekey || $b_auth_forgot ) {
      $b_form_auth = wp_json_encode( [
        'honeypot' => (bool) $b_auth_settings['honeypot'],
        'tokenUrl' => $b_auth_settings['timeCheck'] ? esc_url_raw( rest_url( 'b-blocks/v1/form/token' ) ) : '',
        'captcha'  => [ 'type' => '' !== $b_auth_sitekey ? $b_auth_captcha : 'none', 'siteKey' => $b_auth_sitekey ] + ( 'recaptcha_v2' === $b_auth_captcha && '' !== $b_auth_sitekey ? BBlocksFormIntegrations::v2_widget( $attributes['formSpam'] ) : [] ),
        'forgot'   => $b_auth_forgot,
      ], JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_QUOT | JSON_HEX_APOS );
    }
  }
 // The three JSON attributes below write & < > " ' as \u0026... (JSON_HEX_*): esc_attr() leaves entities such
 // as a typed "&quot;" as they are, and the browser would turn them into a quote that breaks the JSON (the
 // form would not show at all).
 ?>
 <div 
 <?php echo get_block_wrapper_attributes(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() escapes its output. ?> id='<?php echo esc_attr( $id ); ?>' data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $b_form_attrs, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_QUOT | JSON_HEX_APOS ) ); ?>'<?php if ( $b_form_lead ) { echo " data-lead='" . esc_attr( $b_form_lead ) . "'"; } ?><?php if ( $b_form_auth ) { echo " data-auth='" . esc_attr( $b_form_auth ) . "'"; } ?>>

 <div class='bBlocksFormContent'>
   <?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- InnerBlocks pre-rendered content, escaped by core block pipeline. ?>
 </div>
</div>
<?php
}