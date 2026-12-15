import { useEffect, useState } from 'react';
import { __ } from '@wordpress/i18n';
import apiFetch from '@wordpress/api-fetch';
import { Button, Notice, Spinner, TextControl, ToggleControl, __experimentalNumberControl as NumberControl } from '@wordpress/components';

import './style.scss';

// Settings → Forms: sender of notification emails, entry retention, IP storage (includes/blocks/form/Entries.php).
const Forms = () => {
	const [settings, setSettings] = useState(null);
	const [notice, setNotice] = useState(null);
	const [saving, setSaving] = useState(false);

	useEffect(() => {
		apiFetch({ path: '/b-blocks/v1/form-settings' })
			.then(setSettings)
			.catch((e) => setNotice({ status: 'error', text: e?.message || __('Could not load the form settings.', 'b-blocks') }));
	}, []);

	const set = (key, value) => setSettings((s) => ({ ...s, [key]: value }));

	const save = () => {
		setSaving(true);
		apiFetch({ path: '/b-blocks/v1/form-settings', method: 'POST', data: settings })
			.then((res) => { setSettings(res); setNotice({ status: 'success', text: __('Settings saved.', 'b-blocks') }); })
			.catch((e) => setNotice({ status: 'error', text: e?.message || __('Could not save the settings.', 'b-blocks') }))
			.finally(() => setSaving(false));
	};

	if (!settings) {
		return <div className='bBlocksFormsSettings'>{notice ? <Notice status={notice.status} isDismissible={false}>{notice.text}</Notice> : <Spinner />}</div>;
	}

	return <div className='bBlocksFormsSettings'>
		<h3 className='bBlocksFormsSettings__title'>{__('Forms', 'b-blocks')}</h3>
		<p className='bBlocksFormsSettings__intro'>{__('Settings for Contact forms made with the Form block. Submissions are listed in Entries.', 'b-blocks')}</p>

		{notice && <Notice status={notice.status} onRemove={() => setNotice(null)}>{notice.text}</Notice>}

		<div className='bBlocksFormsSettings__group'>
			<h4>{__('Notification emails', 'b-blocks')}</h4>
			<TextControl __nextHasNoMarginBottom __next40pxDefaultSize label={__('From name', 'b-blocks')} help={__('Used only when a From address is set below.', 'b-blocks')} value={settings.fromName} onChange={(v) => set('fromName', v)} />
			<TextControl __nextHasNoMarginBottom __next40pxDefaultSize type='email' label={__('From address', 'b-blocks')} help={__('Leave empty to use the WordPress default or your SMTP plugin. Use an address on your own domain so the emails are not marked as spam.', 'b-blocks')} value={settings.fromEmail} onChange={(v) => set('fromEmail', v)} />
		</div>

		<div className='bBlocksFormsSettings__group'>
			<h4>{__('Entries and privacy', 'b-blocks')}</h4>
			<NumberControl __next40pxDefaultSize label={__('Delete entries after (days)', 'b-blocks')} help={__('0 keeps entries until you delete them. Older entries are removed once a day.', 'b-blocks')} min={0} max={3650} value={settings.retentionDays} onChange={(v) => set('retentionDays', v ?? '0')} />
			<ToggleControl __nextHasNoMarginBottom label={__('Store IP address and browser', 'b-blocks')} help={__('Saved with each new entry. Mention this in your privacy policy if you turn it on.', 'b-blocks')} checked={settings.storeIp} onChange={(v) => set('storeIp', v)} />
		</div>

		<div>
			<Button variant='primary' isBusy={saving} disabled={saving} onClick={save}>{__('Save Settings', 'b-blocks')}</Button>
		</div>
	</div>;
};
export default Forms;
