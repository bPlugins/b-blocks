import { useEffect, useState } from 'react';
import { __, sprintf } from '@wordpress/i18n';
import apiFetch from '@wordpress/api-fetch';
import { Notice, PanelBody, SelectControl, TextareaControl, ToggleControl, __experimentalNumberControl as NumberControl } from '@wordpress/components';

// Relative to the editor, which always runs in wp-admin/ (also when WordPress is in a subfolder).
const settingsUrl = (section) => `admin.php?page=b-blocks#/settings/integration/${section}`;

// Login & Register forms: spam and abuse protection. The server checks every option
// (includes/blocks/form/AuthGuard.php); nothing here is trusted from the visitor.
const AuthSecurity = ({ attributes, setAttributes, updateObj }) => {
	const { form = {}, formSpam = {}, authSecurity = {} } = attributes;
	const { lockout = {}, registerLimit = {}, emailDomains = {} } = authSecurity;
	const isLogin = 'login' === form.formType;
	const captcha = formSpam.captcha || 'none';

	// Which captcha keys are set in Settings → Integration.
	const [status, setStatus] = useState(null);
	useEffect(() => {
		apiFetch({ path: '/b-blocks/v1/form-integrations' }).then(setStatus).catch(() => setStatus({}));
	}, []);

	return <PanelBody className='bPlPanelBody' title={__('Security', 'b-blocks')} initialOpen={false}>
		<ToggleControl label={__('Hidden trap field', 'b-blocks')} help={__('A field people never see. Bots that fill it in are refused.', 'b-blocks')} checked={!!authSecurity.honeypot} onChange={(val) => updateObj('authSecurity', val, 'honeypot')} />
		<ToggleControl label={__('Minimum fill time', 'b-blocks')} help={__('Refuses a form sent less than 3 seconds after the page opened.', 'b-blocks')} checked={!!authSecurity.timeCheck} onChange={(val) => updateObj('authSecurity', val, 'timeCheck')} />
		<ToggleControl label={__('Limit requests per visitor', 'b-blocks')} help={isLogin ? __('5 per minute. On a Login form it applies to every bBlocks login on this site.', 'b-blocks') : __('5 per minute.', 'b-blocks')} checked={!!authSecurity.rateLimit} onChange={(val) => updateObj('authSecurity', val, 'rateLimit')} />

		<SelectControl className='bPlMT10' label={__('Extra check', 'b-blocks')} value={captcha} onChange={(val) => setAttributes({ formSpam: { ...formSpam, captcha: val } })} options={[
			{ label: __('None', 'b-blocks'), value: 'none' },
			{ label: __('Cloudflare Turnstile', 'b-blocks'), value: 'turnstile' },
			{ label: __('Google reCAPTCHA v3 (invisible score)', 'b-blocks'), value: 'recaptcha' },
			{ label: __('Google reCAPTCHA v2 (checkbox)', 'b-blocks'), value: 'recaptcha_v2' }
		]} />
		{'recaptcha_v2' === captcha && <>
			<SelectControl label={__('Checkbox theme', 'b-blocks')} value={formSpam.theme || 'light'} onChange={(val) => setAttributes({ formSpam: { ...formSpam, theme: val } })} options={[
				{ label: __('Light', 'b-blocks'), value: 'light' },
				{ label: __('Dark', 'b-blocks'), value: 'dark' }
			]} />
			<SelectControl label={__('Checkbox size', 'b-blocks')} help={__('Forms narrower than the normal checkbox (phones, sidebars) always get the compact one.', 'b-blocks')} value={formSpam.size || 'normal'} onChange={(val) => setAttributes({ formSpam: { ...formSpam, size: val } })} options={[
				{ label: __('Normal', 'b-blocks'), value: 'normal' },
				{ label: __('Compact', 'b-blocks'), value: 'compact' }
			]} />
		</>}
		{'none' !== captcha && status && !status[captcha] && <Notice status='warning' isDismissible={false}>
			{__('Add the site key and secret key first; until then the form is sent without this check.', 'b-blocks')} {status.canManage && <a href={settingsUrl('recaptcha_v2' === captcha ? 'recaptchaV2' : captcha)} target='_blank' rel='noreferrer'>{__('Open Settings → Integration', 'b-blocks')}</a>}
		</Notice>}
		{'none' !== captcha && status?.captchaLastError?.reason && <Notice status='warning' isDismissible={false}>
			{sprintf(
				/* translators: 1: date and time, 2: the reason given by Google or Cloudflare. */
				__('The last check that was refused (%1$s): %2$s', 'b-blocks'), new Date(status.captchaLastError.time * 1000).toLocaleString(), status.captchaLastError.reason)}
		</Notice>}

		{isLogin && <>
			<ToggleControl className='bPlMT10' label={__('Lock out after failed logins', 'b-blocks')} help={__('Counts wrong passwords per visitor and username. It applies to every bBlocks login on this site.', 'b-blocks')} checked={!!lockout.enabled} onChange={(val) => updateObj('authSecurity', val, 'lockout', 'enabled')} />
			{lockout.enabled && <>
				<NumberControl className='bPlMT10' label={__('Failed attempts allowed', 'b-blocks')} labelPosition='edge' min={1} max={50} value={lockout.attempts ?? 5} placeholder='5' onChange={(val) => updateObj('authSecurity', val ?? '', 'lockout', 'attempts')} />
				<NumberControl className='bPlMT10' label={__('Lock time (minutes)', 'b-blocks')} labelPosition='edge' min={1} max={1440} value={lockout.minutes ?? 15} placeholder='15' onChange={(val) => updateObj('authSecurity', val ?? '', 'lockout', 'minutes')} />
			</>}
		</>}

		{!isLogin && <>
			<ToggleControl className='bPlMT10' label={__('Limit new accounts per visitor', 'b-blocks')} checked={!!registerLimit.enabled} onChange={(val) => updateObj('authSecurity', val, 'registerLimit', 'enabled')} />
			{registerLimit.enabled && <NumberControl className='bPlMT10' label={__('Accounts per hour', 'b-blocks')} labelPosition='edge' min={1} max={100} value={registerLimit.perHour ?? 3} placeholder='3' onChange={(val) => updateObj('authSecurity', val ?? '', 'registerLimit', 'perHour')} />}
			<TextareaControl className='bPlMT10' label={__('Allowed email domains', 'b-blocks')} help={__('One per line. Empty allows every domain.', 'b-blocks')} rows={2} value={emailDomains.allowed || ''} onChange={(val) => updateObj('authSecurity', val, 'emailDomains', 'allowed')} />
			<TextareaControl label={__('Blocked email domains', 'b-blocks')} help={__('One per line.', 'b-blocks')} rows={2} value={emailDomains.blocked || ''} onChange={(val) => updateObj('authSecurity', val, 'emailDomains', 'blocked')} />
			<ToggleControl label={__('Block disposable addresses', 'b-blocks')} help={__('Refuses throwaway email services such as Mailinator or YOPmail.', 'b-blocks')} checked={!!emailDomains.disposable} onChange={(val) => updateObj('authSecurity', val, 'emailDomains', 'disposable')} />
		</>}
	</PanelBody>;
};
export default AuthSecurity;
