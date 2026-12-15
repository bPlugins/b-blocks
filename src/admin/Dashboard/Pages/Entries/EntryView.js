import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { __ } from '@wordpress/i18n';
import apiFetch from '@wordpress/api-fetch';
import { Button, Notice, Spinner } from '@wordpress/components';

const API = '/b-blocks/v1/form-entries';

// One entry. Opening it marks it read on the server.
const EntryView = ({ id, onChanged }) => {
	const navigate = useNavigate();
	const [entry, setEntry] = useState(null);
	const [error, setError] = useState('');

	useEffect(() => {
		apiFetch({ path: `${API}/${id}` })
			.then((res) => { setEntry(res); onChanged(); })
			.catch((e) => setError(e?.message || __('Could not load this entry.', 'b-blocks')));
	}, [id]);

	// A failed request shows its error and stays on the entry.
	const markUnread = async () => {
		try {
			await apiFetch({ path: `${API}/${id}`, method: 'POST', data: { read: false } });
		} catch (e) {
			setError(e?.message || __('This entry could not be updated.', 'b-blocks'));
			return;
		}
		onChanged();
		navigate('/entries');
	};

	const remove = async () => {
		if (!window.confirm(__('Delete this entry? This cannot be undone.', 'b-blocks'))) return;
		try {
			await apiFetch({ path: `${API}/delete`, method: 'POST', data: { ids: [Number(id)] } });
		} catch (e) {
			setError(e?.message || __('This entry could not be deleted.', 'b-blocks'));
			return;
		}
		onChanged();
		navigate('/entries');
	};

	const show = (field) => {
		if (Array.isArray(field.value)) return field.value.join(', ');
		// Consent: the answer and, when given, the text the visitor agreed to.
		if ('consent' === field.type) return 'yes' === field.value ? `${__('Yes', 'b-blocks')}${field.consentText ? ` — “${field.consentText}”` : ''}` : __('No', 'b-blocks');
		return String(field.value ?? '');
	};

	return <div className='bBlocksEntry'>
		<Link className='bBlocksEntry__back' to='/entries'>← {__('All entries', 'b-blocks')}</Link>

		{error && <Notice status='error' isDismissible={false}>{error}</Notice>}
		{!entry && !error && <Spinner />}

		{entry && <>
			<div className='bBlocksEntries__head'>
				<div>
					<h2 className='bBlocksEntries__title'>{entry.formName}</h2>
					<p className='bBlocksEntries__sub'>
						{entry.date}
						{entry.pageUrl && <> · <a href={entry.pageUrl} target='_blank' rel='noreferrer'>{entry.pageTitle || entry.pageUrl}</a></>}
						{entry.user && <> · {entry.user}</>}
					</p>
				</div>
				<div className='bBlocksEntry__actions'>
					{entry.replyTo && <a className='components-button is-primary' href={`mailto:${entry.replyTo}`}>{__('Reply by email', 'b-blocks')}</a>}
					<Button variant='secondary' onClick={markUnread}>{__('Mark as unread', 'b-blocks')}</Button>
					<Button variant='secondary' isDestructive onClick={remove}>{__('Delete', 'b-blocks')}</Button>
				</div>
			</div>

			{'failed' === entry.mail && <Notice status='warning' isDismissible={false}>{__('The notification email for this entry could not be sent. Check the email settings of your site (an SMTP plugin is recommended).', 'b-blocks')}</Notice>}

			<dl className='bBlocksEntry__fields'>
				{entry.fields.map((field, i) => <div key={i} className='bBlocksEntry__field'>
					<dt>{field.label}</dt>
					<dd>{field.downloads?.length
						? <ul className='bBlocksEntry__files'>{field.downloads.map((file, j) => <li key={j}><a href={file.url}>{file.name}</a> <span>({file.size})</span></li>)}</ul>
						: (show(field) || '—')}</dd>
				</div>)}
				{entry.ip && <div className='bBlocksEntry__field isMeta'><dt>{__('IP address', 'b-blocks')}</dt><dd>{entry.ip}</dd></div>}
				{entry.userAgent && <div className='bBlocksEntry__field isMeta'><dt>{__('Browser', 'b-blocks')}</dt><dd>{entry.userAgent}</dd></div>}
				{entry.list && <div className='bBlocksEntry__field isMeta'><dt>{__('Email list', 'b-blocks')}</dt><dd>{{ subscribed: __('Subscribed', 'b-blocks'), pending: __('Waiting for confirmation (double opt-in)', 'b-blocks'), unsubscribed: __('Unsubscribed earlier, not added again', 'b-blocks'), updated: __('Already a contact: added to the list', 'b-blocks') }[entry.list] || entry.list}</dd></div>}
			</dl>
		</>
		}
	</div>;
};
export default EntryView;
