import { __ } from '@wordpress/i18n';
import { Notice, PanelBody, TextControl, ToggleControl } from '@wordpress/components';
import { ColorControl } from '../../../../../../../bpl-tools/Components';

// Login & Register forms: account options (includes/blocks/form/AuthOptions.php, and AccountPro.php for Pro).
const AccountOptions = ({ attributes, updateObj }) => {
	const { form = {}, loginOptions = {}, registerOptions = {} } = attributes;
	const { forgotPassword = {} } = loginOptions;
	const isLogin = 'login' === form.formType;

	return <PanelBody className='bPlPanelBody' title={__('Account Options', 'b-blocks')} initialOpen={false}>
		{isLogin && <>
			<ToggleControl label={__('Show a Forgot password link', 'b-blocks')} help={__('Above the button. It opens the WordPress lost password screen, which emails a link to set a new password.', 'b-blocks')} checked={!!forgotPassword.show} onChange={(val) => updateObj('loginOptions', val, 'forgotPassword', 'show')} />
			{forgotPassword.show && <>
				<TextControl className='bPlMT10' label={__('Link text', 'b-blocks')} placeholder={__('Forgot password?', 'b-blocks')} value={forgotPassword.text || ''} onChange={(val) => updateObj('loginOptions', val, 'forgotPassword', 'text')} />
				<ColorControl className='bPlMT10' label={__('Link color', 'b-blocks')} value={forgotPassword.color || ''} onChange={(val) => updateObj('loginOptions', val, 'forgotPassword', 'color')} />
			</>}
		</>}

		{!isLogin && <>

			<ToggleControl className='bPlMT10' label={__('Log in after registering', 'b-blocks')} help={ __('The new user is logged in right away; the form then redirects as set in Form Options.', 'b-blocks')}  checked={registerOptions.autoLogin} onChange={(val) => updateObj('registerOptions', val, 'autoLogin')} />

		</>}
		{!isLogin && <Notice className='bPlMT20' status='info' isDismissible={false}>
			{__('Confirm the email address and Approve new accounts are Pro options.', 'b-blocks')}
		</Notice>}
	</PanelBody>;
};
export default AccountOptions;