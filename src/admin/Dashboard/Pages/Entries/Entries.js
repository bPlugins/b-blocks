import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { __, _n, sprintf } from '@wordpress/i18n';
import apiFetch from '@wordpress/api-fetch';
import { addQueryArgs } from '@wordpress/url';
import { Button, Notice, SearchControl, SelectControl, Spinner } from '@wordpress/components';

import EntryView from './EntryView';
import './style.scss';

const API = '/b-blocks/v1/form-entries';

// Contact & Lead form entries (#/entries, #/entries/:id). Data comes from includes/blocks/form/Entries.php.
const Entries = () => {
	const { id } = useParams();
	const navigate = useNavigate();

	const [query, setQuery] = useState({ page: 1, search: '', form: '', status: '' });
	const [searchText, setSearchText] = useState('');
	const [data, setData] = useState(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');
	// The result of an action (a failed mark or delete, a cut export): kept when the list reloads, unlike a load error.
	const [actionNotice, setActionNotice] = useState(null);
	const [selected, setSelected] = useState([]);
	const [busy, setBusy] = useState(false);
	const [reload, setReload] = useState(0);

	// Search waits until typing pauses.
	useEffect(() => {
		const t = setTimeout(() => setQuery((q) => (q.search === searchText ? q : { ...q, search: searchText, page: 1 })), 350);
		return () => clearTimeout(t);
	}, [searchText]);

	useEffect(() => {
		if (id) return;
		setLoading(true);
		apiFetch({ path: addQueryArgs(API, query) })
			.then((res) => {
				// The page is past the end (its last entries were deleted): show the last page instead.
				if (!res.items.length && query.page > 1) {
					setQuery((q) => ({ ...q, page: Math.max(1, res.pages) }));
					return;
				}
				setData(res); setError(''); setSelected((s) => s.filter((x) => res.items.some((i) => i.id === x)));
			})
			.catch((e) => setError(e?.message || __('Could not load the entries.', 'b-blocks')))
			.finally(() => setLoading(false));
	}, [query, reload, id]);

	if (id) {
		return <div className='bBlocksEntries'><EntryView id={id} onChanged={() => setReload((r) => r + 1)} /></div>;
	}

	const set = (key, value) => setQuery((q) => ({ ...q, [key]: value, page: 1 }));
	const items = data?.items || [];
	const allSelected = items.length > 0 && items.every((i) => selected.includes(i.id));

	const markRead = async (ids, read) => {
		setBusy(true); setActionNotice(null);
		await Promise.all(ids.map((entryId) => apiFetch({ path: `${API}/${entryId}`, method: 'POST', data: { read } })))
			.catch((e) => setActionNotice({ status: 'error', text: e?.message || __('Some entries could not be updated.', 'b-blocks') }));
		setBusy(false);
		setReload((r) => r + 1);
	};

	const remove = async (ids) => {
		/* translators: %d: number of entries. */
		if (!window.confirm(sprintf(_n('Delete %d entry? This cannot be undone.', 'Delete %d entries? This cannot be undone.', ids.length, 'b-blocks'), ids.length))) return;
		setBusy(true); setActionNotice(null);
		await apiFetch({ path: `${API}/delete`, method: 'POST', data: { ids } }).catch((e) => setActionNotice({ status: 'error', text: e?.message || __('The entries could not be deleted.', 'b-blocks') }));
		setSelected([]);
		setBusy(false);
		setReload((r) => r + 1);
	};

	return <div className='bBlocksEntries'>
		<div className='bBlocksEntries__head'>
			<div>
				<h2 className='bBlocksEntries__title'>{__('Form Submissions', 'b-blocks')}</h2>
				<p className='bBlocksEntries__sub'>
					{data ? sprintf(
						/* translators: 1: number of entries, 2: number of unread entries. */
						__('%1$s entries, %2$s unread', 'b-blocks'), data.total, data.unread) : ' '}
				</p>
			</div>
		</div>

		<div className='bBlocksEntries__toolbar'>
			<SearchControl __nextHasNoMarginBottom label={__('Search entries', 'b-blocks')} value={searchText} onChange={setSearchText} />
			<SelectControl __nextHasNoMarginBottom __next40pxDefaultSize label={__('Form', 'b-blocks')} hideLabelFromVision value={query.form} onChange={(v) => set('form', v)} options={[
				{ label: __('All forms', 'b-blocks'), value: '' },
				...(data?.forms || []).map((f) => ({ label: `${f.name} (${f.total})`, value: f.id }))
			]} />
			<SelectControl __nextHasNoMarginBottom __next40pxDefaultSize label={__('Status', 'b-blocks')} hideLabelFromVision value={query.status} onChange={(v) => set('status', v)} options={[
				{ label: __('All', 'b-blocks'), value: '' },
				{ label: __('Unread', 'b-blocks'), value: 'unread' },
				{ label: __('Read', 'b-blocks'), value: 'read' }
			]} />
		</div>

		{error && <Notice status='error' onRemove={() => setError('')}>{error}</Notice>}
		{actionNotice && <Notice status={actionNotice.status} onRemove={() => setActionNotice(null)}>{actionNotice.text}</Notice>}

		{selected.length > 0 && <div className='bBlocksEntries__bulk'>
			<span>{sprintf(
				/* translators: %d: number of selected entries. */
				_n('%d selected', '%d selected', selected.length, 'b-blocks'), selected.length)}</span>
			<Button variant='secondary' size='compact' disabled={busy} onClick={() => markRead(selected, true)}>{__('Mark as read', 'b-blocks')}</Button>
			<Button variant='secondary' size='compact' disabled={busy} onClick={() => markRead(selected, false)}>{__('Mark as unread', 'b-blocks')}</Button>
			<Button variant='secondary' size='compact' isDestructive disabled={busy} onClick={() => remove(selected)}>{__('Delete', 'b-blocks')}</Button>
		</div>}

		<div className='bBlocksEntries__table' role='table' aria-busy={loading}>
			<div className='bBlocksEntries__row isHead' role='row'>
				<span role='columnheader' className='bBlocksEntries__check'>
					<input type='checkbox' aria-label={__('Select all', 'b-blocks')} checked={allSelected} onChange={(e) => setSelected(e.target.checked ? items.map((i) => i.id) : [])} />
				</span>
				<span role='columnheader'>{__('Entry', 'b-blocks')}</span>
				<span role='columnheader'>{__('Form', 'b-blocks')}</span>
				<span role='columnheader'>{__('Page', 'b-blocks')}</span>
				<span role='columnheader'>{__('Date', 'b-blocks')}</span>
			</div>

			{loading && !data && <div className='bBlocksEntries__empty'><Spinner /></div>}
			{data && 0 === items.length && <div className='bBlocksEntries__empty'>
				{query.search || query.form || query.status ? __('No entries match these filters.', 'b-blocks') : __('No entries yet. Submissions of Contact forms appear here.', 'b-blocks')}
			</div>}

			{items.map((item) => <div key={item.id} role='row' className={`bBlocksEntries__row${item.read ? '' : ' isUnread'}`}>
				<span role='cell' className='bBlocksEntries__check'>
					<input type='checkbox' aria-label={__('Select entry', 'b-blocks')} checked={selected.includes(item.id)} onChange={(e) => setSelected((s) => (e.target.checked ? [...s, item.id] : s.filter((x) => x !== item.id)))} />
				</span>
				<span role='cell' className='bBlocksEntries__summary'>
					<button type='button' className='bBlocksEntries__open' onClick={() => navigate(`/entries/${item.id}`)}>
						{!item.read && <span className='bBlocksEntries__dot' aria-label={__('Unread', 'b-blocks')} />}
						{item.summary || __('(no text)', 'b-blocks')}
					</button>
					{'failed' === item.mail && <span className='bBlocksEntries__mailFailed'>{__('Email not sent', 'b-blocks')}</span>}
				</span>
				<span role='cell'>{item.formName}</span>
				<span role='cell'>{item.pageUrl ? <a href={item.pageUrl} target='_blank' rel='noreferrer'>{item.pageTitle || item.pageUrl}</a> : '—'}</span>
				<span role='cell' className='bBlocksEntries__date'>{item.date}</span>
			</div>)}
		</div>

		{data?.pages > 1 && <div className='bBlocksEntries__pager'>
			<Button variant='secondary' size='compact' disabled={query.page <= 1 || loading} onClick={() => setQuery((q) => ({ ...q, page: q.page - 1 }))}>{__('Previous', 'b-blocks')}</Button>
			<span>{sprintf(
				/* translators: 1: current page, 2: number of pages. */
				__('Page %1$s of %2$s', 'b-blocks'), query.page, data.pages)}</span>
			<Button variant='secondary' size='compact' disabled={query.page >= data.pages || loading} onClick={() => setQuery((q) => ({ ...q, page: q.page + 1 }))}>{__('Next', 'b-blocks')}</Button>
		</div>}
	</div>;
};
export default Entries;
