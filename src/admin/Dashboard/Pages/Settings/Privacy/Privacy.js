import { useEffect, useState } from 'react';
import { __ } from '@wordpress/i18n';
import apiFetch from '@wordpress/api-fetch';
import { Notice, Spinner } from '@wordpress/components';

import Settings from '../../../../../../../bpl-tools/Admin/Settings';

import './style.scss';

// Settings → Privacy: what bBlocks may load from other servers, and whether deleting the plugin deletes its
// data (includes/Settings.php). Everything is off until an administrator turns it on here. The two privacy
// switches are saved straight away over REST; the Danger Zone (bpl-tools Admin/Settings) saves over admin-ajax.
const Privacy = ({ info = {} }) => {
	const [settings, setSettings] = useState(null);
	const [notice, setNotice] = useState(null);
	const [saving, setSaving] = useState('');

	useEffect(() => {
		apiFetch({ path: '/b-blocks/v1/settings' })
			.then(setSettings)
			.catch((e) => setNotice({ status: 'error', text: e?.message || __('Could not load the settings.', 'b-blocks') }));
	}, []);

	const save = (key, value) => {
		setSaving(key);
		setSettings((s) => ({ ...s, [key]: value }));
		apiFetch({ path: '/b-blocks/v1/settings', method: 'POST', data: { [key]: value } })
			.then((res) => { setSettings(res); setNotice({ status: 'success', text: __('Settings saved.', 'b-blocks') }); })
			.catch((e) => { setSettings((s) => ({ ...s, [key]: !value })); setNotice({ status: 'error', text: e?.message || __('Could not save the settings.', 'b-blocks') }); })
			.finally(() => setSaving(''));
	};

	if (!settings) {
		return <div className='bBlocksPrivacySettings'>{notice ? <Notice status={notice.status} isDismissible={false}>{notice.text}</Notice> : <Spinner />}</div>;
	}

	const cards = [
		{
			key: 'google_fonts',
			title: __('Load Google Fonts', 'b-blocks'),
			text: __('When on, a font chosen in a block\'s Typography settings loads from Google Fonts (fonts.googleapis.com): each visitor\'s browser connects to Google, which receives their IP address. With Performance → Fonts → "Host Google Fonts locally", your server downloads the fonts once and this site serves them itself: then only the block editor loads fonts from Google, not your visitors. When off, nothing is requested from Google and the blocks use the theme\'s fonts.', 'b-blocks'),
			on: __('Google Fonts are ON', 'b-blocks'),
			off: __('Google Fonts are OFF', 'b-blocks'),
			onNote: __('Fonts chosen in blocks are loaded', 'b-blocks'),
			offNote: __('Nothing is loaded from Google', 'b-blocks')
		},
		{
			key: 'template_consent',
			title: __('Connect the Template Library', 'b-blocks'),
			text: __('When on, the editor\'s Template Library loads ready-made templates from templates.bplugins.com, a service run by bPlugins. It receives the plugin\'s name and version, the template type, category and search words. Template thumbnails load in your browser from the same server. Your site address and content are not sent. You can also connect and disconnect inside the library.', 'b-blocks'),
			on: __('Template Library is connected', 'b-blocks'),
			off: __('Template Library is not connected', 'b-blocks'),
			onNote: __('Templates load from templates.bplugins.com', 'b-blocks'),
			offNote: __('Nothing is requested from templates.bplugins.com', 'b-blocks')
		}
	];

	return <div className='bBlocksPrivacySettings'>
		<Settings
			name='bBlocks'
			version={info.version}
			deleteDataOnUninstall={settings.delete_data}
			uninstallNonce={info.uninstallNonce}
			ajaxAction='bblocks_save_uninstall_option'
			cleanupItems={[
				__('Form entries and their uploaded files', 'b-blocks'),
				__('Settings → Forms and every API key saved under Settings → Integration', 'b-blocks'),
				__('Your settings (Privacy & Data, Performance, Site Scanner) and the page cache and font files bBlocks saved', 'b-blocks'),
				__('The blocks you turned off, Custom Cursor, Instagram, the other bBlocks options and the notes bBlocks kept on users and posts', 'b-blocks'),
				__('Template Library favorites and the bBlocks caches', 'b-blocks')
			]}
		>
			{notice && <Notice status={notice.status} onRemove={() => setNotice(null)}>{notice.text}</Notice>}

			{cards.map((card) => <section key={card.key} className='settingsCard'>
				<header className='settingsCardHead'>
					<div>
						<h2>{card.title}</h2>
						<p>{card.text}</p>
					</div>
				</header>

				<footer className='settingsCardFoot'>
					<div className='toggleRow'>
						<label className='settingsToggle'>
							<input type='checkbox' checked={settings[card.key]} onChange={() => save(card.key, !settings[card.key])} disabled={!!saving} aria-label={card.title} />
							<span className='toggleSlider' />
						</label>

						<div className='toggleLabel'>
							<strong>{settings[card.key] ? card.on : card.off}</strong>
							<span>{settings[card.key] ? card.onNote : card.offNote}</span>
						</div>
					</div>

					{card.key === saving && <span className='settingsSaving'>{__('Saving…', 'b-blocks')}</span>}
				</footer>
			</section>)}
		</Settings>
	</div>;
};
export default Privacy;
