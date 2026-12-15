import { useEffect, useState } from 'react';
import { __, sprintf } from '@wordpress/i18n';
import apiFetch from '@wordpress/api-fetch';
import { Button, Flex, Notice, PanelBody, SelectControl, Spinner, TextControl, TextareaControl, ToggleControl } from '@wordpress/components';
import { useSelect } from '@wordpress/data';

// Email-list service.
const providers = { mailchimp: { label: 'Mailchimp', pro: false, list: __('Audience', 'b-blocks') } };

// Relative to the editor, which always runs in wp-admin/ (also when WordPress is in a subfolder).
const settingsUrl = (section) => `admin.php?page=b-blocks#/settings/integration/${section}`;

// Settings of Contact & Lead forms: email notification, success message and redirect.
// The server reads these from the saved block; nothing here is ever taken from the visitor.
const LeadSettings = ({ attributes, updateObj, setAttributes, clientId }) => {
	const { formActions = {}, formSuccess = {}, formSpam = {} } = attributes;
	const { email = {}, redirect = {}, list = {} } = formActions;
	const provider = providers[list.provider] ? list.provider : '';

	const captcha = formSpam.captcha || 'none';

	// Which keys are set in Settings → Integration, and the Mailchimp audiences.
	const [status, setStatus] = useState(null);
	const [lists, setLists] = useState(null);
	const [listError, setListError] = useState('');
	useEffect(() => {
		apiFetch({ path: '/b-blocks/v1/form-integrations' }).then(setStatus).catch(() => setStatus({}));
	}, []);
	const loadLists = (refresh = false) => {
		setLists(null);
		setListError('');
		apiFetch({ path: `/b-blocks/v1/form-lists?provider=${provider}${refresh ? '&refresh=1' : ''}` })
			.then(setLists)
			.catch((e) => { setLists([]); setListError(e?.message || __('Could not load the audiences.', 'b-blocks')); });
	};
	useEffect(() => {
		if (provider && status?.[provider]) loadLists();
	}, [provider, status?.[provider]]);
	const setList = (key, val) => updateObj('formActions', val, 'list', key);

	// Field names of this form, offered as [tags] for the subject and body.
	const fieldNames = useSelect((select) => {
		const { getClientIdsOfDescendants, getBlockAttributes, getBlockName } = select('core/block-editor');
		return getClientIdsOfDescendants([clientId])
			.filter((id) => 'b-blocks/input-field' === getBlockName(id))
			.map((id) => getBlockAttributes(id)?.inputField?.name)
			.filter(Boolean).join('|');
	}, [clientId]);
	const tags = [...new Set([...(fieldNames ? fieldNames.split('|') : []), 'all_fields', 'form_title', 'page_url', 'site_name'])];

	const setEmail = (key, val) => updateObj('formActions', val, 'email', key);

	return <>
		<PanelBody className='bPlPanelBody' title={__('Email Notification', 'b-blocks')} initialOpen={false}>
			<ToggleControl label={__('Email each submission', 'b-blocks')} checked={false !== email.enabled} onChange={(val) => setEmail('enabled', val)} />
			{false !== email.enabled && <>
				<TextControl className='mt10' label={__('Send to', 'b-blocks')} help={__('Comma-separated. Empty sends to the site admin email.', 'b-blocks')} value={email.to || ''} onChange={(val) => setEmail('to', val)} />
				<TextControl label={__('CC', 'b-blocks')} value={email.cc || ''} onChange={(val) => setEmail('cc', val)} />
				<TextControl label={__('BCC', 'b-blocks')} value={email.bcc || ''} onChange={(val) => setEmail('bcc', val)} />
				<TextControl label={__('Subject', 'b-blocks')} value={email.subject ?? ''} onChange={(val) => setEmail('subject', val)} />
				<TextareaControl label={__('Message', 'b-blocks')} help={__('HTML is allowed. Click a tag below to add it.', 'b-blocks')} value={email.body ?? ''} onChange={(val) => setEmail('body', val)} rows={6} />
				<Flex wrap gap={1} justify='flex-start'>
					{tags.map((tag) => <Button key={tag} size='small' variant='secondary' onClick={() => setEmail('body', `${email.body ?? ''}[${tag}]`)}>{`[${tag}]`}</Button>)}
				</Flex>
				<p className='mt10'><small>{__('The reply-to address is the first email field of the form.', 'b-blocks')}</small></p>
			</>}
		</PanelBody>

		<PanelBody className='bPlPanelBody' title={__('After Submit', 'b-blocks')} initialOpen={false}>
			<ToggleControl label={__('Save entries', 'b-blocks')} help={__('Keep every submission in bBlocks → Entries.', 'b-blocks')} checked={false !== formActions.saveEntry} onChange={(val) => updateObj('formActions', val, 'saveEntry')} />
			<TextareaControl label={__('Success message', 'b-blocks')} value={formSuccess.message ?? ''} onChange={(val) => setAttributes({ formSuccess: { ...formSuccess, message: val } })} rows={3} />
			<ToggleControl className='mt10' label={__('Redirect after submit', 'b-blocks')} checked={!!redirect.enabled} onChange={(val) => updateObj('formActions', val, 'redirect', 'enabled')} />
			{redirect.enabled && <TextControl label={__('Redirect URL', 'b-blocks')} type='url' value={redirect.url || ''} placeholder='https://' onChange={(val) => updateObj('formActions', val, 'redirect', 'url')} />}
		</PanelBody>

		<PanelBody className='bPlPanelBody' title={__('Email List', 'b-blocks')} initialOpen={false}>
			<SelectControl label={__('Add the visitor to', 'b-blocks')} value={list.provider || ''} onChange={(val) => setList('provider', val)} options={[
				{ label: __('No email list', 'b-blocks'), value: '' },
				...Object.entries(providers).map(([value, p]) => ({ label: `${p.label} `, value }))
			]} />
			{provider && <>
				{status && !status[provider] && <Notice status='warning' isDismissible={false}>
					{`${__('Mailchimp: add the API key first.', 'b-blocks')}`} {status.canManage && <a href={settingsUrl(provider)} target='_blank' rel='noreferrer'>{__('Open Settings → Integration', 'b-blocks')}</a>}
				</Notice>}
				{status?.[provider] && <>
					{null === lists ? <Spinner /> : <>
						{lists.length > 0 && <SelectControl label={providers[provider].list} value={list.listId || ''} onChange={(val) => setList('listId', val)} options={[{ label: __('Choose one', 'b-blocks'), value: '' }, ...lists.map((l) => ({ label: l.name, value: l.id }))]} />}
						{listError && <Notice status='error' isDismissible={false}>{listError}</Notice>}
						{(0 === lists.length || listError) && <TextControl label={`${providers[provider].list} ID`} value={list.listId || ''} onChange={(val) => setList('listId', val)} />}
						<Button variant='link' onClick={() => loadLists(true)}>{__('Reload the list', 'b-blocks')}</Button>
					</>}
				</>}

				<ToggleControl className='mt10' label={__('Only if the consent box is ticked', 'b-blocks')} help={__('With a Consent field in the form, people who leave it unticked are not added.', 'b-blocks')} checked={false !== list.onlyIfConsent} onChange={(val) => setList('onlyIfConsent', val)} />
				<p><small>{__('The first Email field is used, and a field named name, first_name or last_name fills the name.', 'b-blocks')}</small></p>
			</>}
		</PanelBody>

		<PanelBody className='bPlPanelBody' title={`${__('Auto-reply', 'b-blocks')}`} initialOpen={false}>
			<Notice className='mt20' status='info' isDismissible={false}>
				{__('Send an auto-reply, Subject and Message are Pro options.', 'b-blocks')}
			</Notice>
		</PanelBody>

		<PanelBody className='bPlPanelBody' title={`${__('Webhook', 'b-blocks')}`} initialOpen={false}>
			<Notice className='mt20' status='info' isDismissible={false}>
				{__('Send each submission to a URL, Webhook URL and Signing secret are Pro options.', 'b-blocks')}
			</Notice>
		</PanelBody>

		<PanelBody className='bPlPanelBody' title={__('Spam Protection', 'b-blocks')} initialOpen={false}>
			<p><small>{__('A hidden trap field, a minimum fill time and a per-visitor limit always protect this form.', 'b-blocks')}</small></p>
			<SelectControl label={__('Extra check', 'b-blocks')} value={captcha} onChange={(val) => setAttributes({ formSpam: { ...formSpam, captcha: val } })} options={[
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
		</PanelBody>
	</>;
};
export default LeadSettings;
