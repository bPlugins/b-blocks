/* Override of bpl-tools v3.1.2 TemplateLibrary/index.js. Why: TRL-4 - the free build has no "Get Access" button (pricingUrl), no All / Free / Pro filter and no Pro styles; the Pro parts were removed from Sidebar.js, Templates.js and style.scss. Remove when bpl-tools ships a free build of it. */
import { useState, useEffect, useMemo } from 'react';
import { __ } from '@wordpress/i18n';

import './style.scss';
import Modal from '../../../../bpl-tools/TemplateLibrary/Components/Modal';
import Portal from '../../../../bpl-tools/TemplateLibrary/Components/Portal';
import useTemplatesMain from '../../../../bpl-tools/TemplateLibrary/hooks/useTemplatesMain';
import useTemplates from '../../../../bpl-tools/TemplateLibrary/hooks/useTemplates';
import useAccessCounts from '../../../../bpl-tools/TemplateLibrary/hooks/useAccessCounts';
import useFavorites from '../../../../bpl-tools/TemplateLibrary/hooks/useFavorites';
import useFavoriteTemplates from '../../../../bpl-tools/TemplateLibrary/hooks/useFavoriteTemplates';

/**
 * TemplateLibrary — Generic template library modal system for block plugins.
 *
 * Spread both `buttonConfig` and `ajaxConfig` as props:
 *	<TemplateLibrary {...buttonConfig} {...ajaxConfig} />
 *
 * @param {object}		props
 * @param {string}		props.prefix				- Plugin prefix — drives the favorites option name ({prefix}FavoritesTemplates) and AJAX action ({prefix}_template_favorites)
 * @param {ReactNode}	props.logo					- Logo to display in sevaral areas
 * @param {string}		props.buttonLabel			- Button text label
 * @param {string}		props.modalTitle			- Modal header title (e.g. "Templates Library")
 * @param {string}		props.nonce					- WordPress nonce for AJAX
 * @param {Function}		props.canImport				- (template) => boolean: whether the template can be imported. Default: the plugin's PHP sent its content (original_content). Otherwise it has no button (the free plugin's PHP sends only templates it can import)
 * @param {object}		props.consent				- Makes the library wait for consent before it contacts the template server: { granted, canGrant, ajaxAction, host, termsUrl, privacyUrl, tracking }. `tracking: false` hides the "Templates you import or favorite" row of the Connect screen, for a plugin that never reports them. `ajaxAction` receives { _wpnonce, allow: '1'|'0' } and answers { granted }. Omit to load without asking
 * @param {object}		props.textDomain			- i18n text domain
 * @param {string}		props.ajaxActionMain		- AJAX action for categories (default: 'prefix_templates_main')
 * @param {string}		props.ajaxActionTemplates	- AJAX action for templates (default: 'prefix_templates')
 * @param {string}		props.ajaxActionImport		- AJAX action for import (default: 'prefix_template_import')
 * @param {string}		props.ajaxActionCounts		- AJAX action for counts (default: 'prefix_template_counts')
 * @param {boolean}		props.sendContent			- Whether the import request carries the template's markup (default: true). Set false when the plugin's PHP only reports the import: it then answers without markup and the copy in the browser is inserted
 * @param {string}		props.importButtonLabel		- Button text for import (default: 'Import')
 * @param {array}		props.types			- Array of tab names to display (default: ['patterns', 'pages'])
 */
const TemplateLibrary = ({
	prefix = 'prefix',
	logo,
	buttonLabel,
	modalTitle = __('Templates Library'),
	nonce,
	canImport,
	consent = null,
	ajaxActionMain = 'prefix_templates_main',
	ajaxActionTemplates = 'prefix_templates',
	ajaxActionImport = 'prefix_template_import',
	ajaxActionCounts = 'prefix_template_counts',
	sendContent = true,
	types = ['patterns', 'pages'],
	perPage = 9
}) => {
	const [show, setShow] = useState(false);
	const [type, setType] = useState('patterns');
	const [category, setCategory] = useState('all');
	const [access, setAccess] = useState('all');
	const [pageNumber, setPageNumber] = useState(1);
	const [search, setSearch] = useState('');
	const [templates, setTemplates] = useState([]);

	// Without `consent` the library loads as soon as it opens. With it, nothing is fetched until
	// the site is connected to the template server.
	const [granted, setGranted] = useState(!consent || !!consent.granted);
	const [consentBusy, setConsentBusy] = useState(false);
	const [consentError, setConsentError] = useState('');

	const active = show && granted;

	const isFavorites = 'favorites' === type;

	const effectiveCategory = 'all' !== category ? category : ('pro' === access ? 'pro' : 'all');

	const { main, isLoading: mainLoading } = useTemplatesMain(nonce, type, ajaxActionMain, active);
	const { templates: fTemplates, totalCount, refetchTemplates, isLoading: templatesLoading } = useTemplates(nonce, type, effectiveCategory, pageNumber, search, ajaxActionTemplates, perPage, active && !isFavorites);

	const accessCounts = useAccessCounts(nonce, type, active && !isFavorites, ajaxActionCounts);

	const { favorites, toggleFavorite } = useFavorites(nonce, prefix, active);
	const { favTemplates, isLoading: favLoading } = useFavoriteTemplates(nonce, ajaxActionTemplates, favorites, active && isFavorites);

	// Connects or disconnects the library. The plugin's PHP stores the choice and answers { granted }.
	const onConsent = (allow) => {
		if (!consent?.ajaxAction || consentBusy) return;

		setConsentBusy(true);
		setConsentError('');

		wp.ajax
			.post(consent.ajaxAction, { _wpnonce: nonce, allow: allow ? '1' : '0' })
			.done((res) => {
				setConsentBusy(false);
				setGranted(!!res?.granted);

				if (!res?.granted) {
					setTemplates([]);
					setPageNumber(1);
				}
			})
			.fail((err) => {
				setConsentBusy(false);
				setConsentError('string' === typeof err && err ? err : __('Could not save your choice. Please try again.'));
			});
	};

	// Favorites tab is filtered client-side (category & search); the access
	// filter is applied in the Templates component like everywhere else.
	const favVisible = useMemo(() => favTemplates.filter((item) => {
		if ('all' !== category && 'pro' !== category && !(item.category || []).includes(category)) return false;

		if (search) {
			const q = search.toLowerCase();
			const matches = (item.title || '').toLowerCase().includes(q)
				|| (item.category || []).some((c) => c.toLowerCase().includes(q))
				|| (item.keywords || []).some((k) => k.toLowerCase().includes(q));
			if (!matches) return false;
		}

		return true;
	}), [favTemplates, category, search]);

	// Sidebar counts for the favorites tab, computed from the favorite items.
	const favCounts = useMemo(() => {
		const counts = { all: 0, free: 0, pro: 0, categories: {} };

		favTemplates.forEach((item) => {
			const cats = item.category || [];
			const inProCategory = cats.includes('pro');

			counts.all++;
			counts[inProCategory ? 'pro' : 'free']++;

			cats.forEach((cat) => {
				if ('free' === cat || 'pro' === cat) return;
				counts.categories[cat] = counts.categories[cat] || { total: 0, free: 0, pro: 0 };
				counts.categories[cat].total++;
				counts.categories[cat][inProCategory ? 'pro' : 'free']++;
			});
		});

		return counts;
	}, [favTemplates]);

	// Category list for the favorites sidebar, derived from the favorite items
	// (so it isn't polluted with categories that have no favorites). Labels are
	// reused from the real taxonomy when available, else fall back to the slug.
	const favMain = useMemo(() => {
		const labelOf = {};
		['patterns-category', 'pages-category'].forEach((key) => {
			(main?.[key] || []).forEach((c) => { labelOf[c.name] = c.label; });
		});

		return {
			'patterns-category': Object.keys(favCounts.categories).map((name) => ({
				name,
				label: labelOf[name] || name,
				count: favCounts.categories[name].total
			}))
		};
	}, [favCounts, main]);

	// useTemplates fetches on open by itself; closing resets the filters.
	useEffect(() => {
		if (!show) {
			// Reset all filter state when the modal closes so the next open is clean
			setTemplates([]);
			setPageNumber(1);
			setType(types[0] || 'patterns');
			setCategory('all');
			setAccess('all');
			setSearch('');
		}
	}, [show]);

	useEffect(() => {
		if (pageNumber === 1) {
			setTemplates(fTemplates);
		} else if (fTemplates.length > 0) {
			setTemplates(prev => [...prev, ...fTemplates]);
		}
	}, [fTemplates]);

	return <>
		<button className='bPlTemplatesButton' onClick={() => setShow(true)}>
			{logo}
			{buttonLabel}
		</button>

		<Portal show={show}>
			<Modal {...{
				canImport,
				consent,
				granted,
				onConsent,
				consentBusy,
				consentError,
				logo,
				show,
				setShow,
				main: isFavorites ? favMain : main,
				mainLoading: isFavorites ? false : mainLoading,
				templates: isFavorites ? favVisible : templates,
				setTemplates,
				totalCount,
				templatesLoading: isFavorites ? favLoading : templatesLoading,
				types,
				type,
				refetchTemplates,
				setType,
				category,
				setCategory,
				access,
				setAccess,
				accessCounts: isFavorites ? favCounts : accessCounts,
				pageNumber,
				setPageNumber,
				search,
				setSearch,
				nonce,
				modalTitle,
				ajaxActionImport,
				sendContent,
				perPage,
				favorites,
				toggleFavorite
			}} />
		</Portal>
	</>;
};
export default TemplateLibrary;