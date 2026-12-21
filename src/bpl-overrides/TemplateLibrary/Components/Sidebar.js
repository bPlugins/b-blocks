/* Override of bpl-tools v3.1.2 TemplateLibrary/Components/Sidebar.js. Why: TRL-4 - no All / Free / Pro filter in the free build. Remove when bpl-tools ships a free build of it. */
/**
	* Sidebar Component
	*
	* @props main (optional): Taxonomy/category data keyed by type (Object)
	* @props mainLoading (optional): Whether category data is loading (Boolean)
	* @props setTemplates (required): Templates list setter (Function)
	* @props type (optional): Active template type ('patterns' or 'pages') (String)
	* @props category (optional): Active category name (String)
	* @props setCategory (required): Category setter (Function)
	* @props access (optional): Active access filter ('all', 'free' or 'pro') (String)
	* @props accessCounts (optional): Precomputed counts by access and category (Object)
	* @props setPageNumber (required): Page number setter (Function)
	* @props setSearch (required): Search query setter (Function)
	* @props consent (optional): Consent settings; adds the service line and Disconnect (Object)
	* @props onConsent (optional): Connects (true) or disconnects (false) (Function)
	*/

import { useMemo } from 'react';
import { __, sprintf } from '@wordpress/i18n';
import { Spinner } from '@wordpress/components';

import SafeHTML from '../../../../../bpl-tools/Components/SafeHTML/SafeHTML';
import { debounce } from '../../../../../bpl-tools/utils/functions';
import { searchIcon } from '../../../../../bpl-tools/utils/icons';

const Sidebar = ({
	main,
	mainLoading,
	setTemplates,
	type,
	category,
	setCategory,
	access,
	accessCounts,
	setPageNumber,
	setSearch,
	sidebarOpen,
	consent,
	onConsent,
	consentBusy
}) => {
	const handleSearch = useMemo(() => debounce((sq) => {
		setSearch(sq);
		setPageNumber(1);
		setTemplates([]);
	}, 600), []);

	const handleInputChange = (e) => handleSearch(e.target.value);

	const { 'patterns-category': patternsCats = [], 'pages-category': pagesCats = [] } = main || {};
	const cats = 'pages' === type ? pagesCats : patternsCats;

	const ac = accessCounts;
	const taxPro = (cats || []).find((c) => c.name === 'pro')?.count ?? 0;

	const contentCats = (cats || []).filter((c) => 'free' !== c.name && 'pro' !== c.name);

	const taxTotal = contentCats.reduce((sum, cat) => sum + (cat.count ?? 0), 0) + taxPro;
	const taxFree = Number.isFinite(taxTotal) ? taxTotal - taxPro : undefined;

	const totalAll = ac ? ac.all : taxTotal;
	const totalFree = ac ? ac.free : taxFree;
	const totalPro = ac ? ac.pro : taxPro;

	const allCount = 'pro' === access ? totalPro : 'free' === access ? totalFree : totalAll;

	const catCount = (name) => {
		if (ac) {
			const c = ac.categories?.[name];
			if (!c) return undefined;
			return 'pro' === access ? c.pro : 'free' === access ? c.free : c.total;
		}
		return 'all' === access ? (cats || []).find((c) => c.name === name)?.count : undefined;
	};

	const categories = [{ label: __('All'), name: 'all' }, ...contentCats];

	const pickCategory = (name) => {
		if (name === category) return; // already active — avoid clearing without a refetch

		setCategory(name);
		setPageNumber(1);
		setTemplates([]);
	};

	const renderCount = (count) => (Number.isFinite(count) && count > 0 ? <span className='catCount'>{count}</span> : null);

	return <aside className={`modalBodySidebar ${sidebarOpen ? 'isOpen' : ''}`}>
		<div className='sidebarSearch'>
			<div onClick={handleInputChange} className='searchIconWrapper'>{searchIcon}</div>

			<input type='text' placeholder={__('Search templates…')} onChange={handleInputChange} />
		</div>

		<div className='sidebarHeading'>{__('Categories')}</div>

		<div className='sidebarCategories'>
			{mainLoading ? <div className='bPlPlaceCenter'>
				<Spinner className='bPlSpinner' />
			</div> :
				categories.map(({ name, label }, i) => {
					const count = renderCount(name === 'all' ? allCount : catCount(name));

					return count && <button
						key={i}
						className={name === category ? 'active' : ''}
						onClick={() => pickCategory(name)}
					>
						{/* Labels come from the template server: rendered as React elements, never as raw HTML */}
						<SafeHTML className='catLabel' html={label} />
						{count}
					</button>
				})}
		</div>

		{consent && <div className='sidebarService'>
			{sprintf(
				/* translators: %s: The template server's host name. */
				__('Templates load from %s.'),
				consent.host || 'templates.bplugins.com'
			)}

			{consent.canGrant && <button disabled={consentBusy} onClick={() => onConsent(false)}>{__('Disconnect')}</button>}
		</div>}
	</aside>
};
export default Sidebar;
