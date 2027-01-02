import { __, sprintf } from '@wordpress/i18n';
import { HashRouter, Navigate, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import Layout from './Layout/Layout';
import Pricing from '../../../../bpl-tools/Admin/Pricing';
import FeatureCompare from '../../../../bpl-tools/Admin/FeatureCompare';
import Blocks from '../../../../bpl-tools/Admin/Blocks';

import Welcome from '../../../../bpl-tools/Admin/Welcome';
import BlocksCard from '../../../../bpl-tools/Admin/Blocks/Card';
import { overviewBlocks } from './utils/blocks';
import {
	pricingInfo,
	productInfo,
} from './utils/data';
import Settings from './Pages/Settings/Settings';
import CursorEffect from './Pages/CursorEffect/CursorEffect';
import { useEffect, useState } from 'react';
import { useWPAjax } from '../../../../bpl-tools/hooks';
import blocks from './utils/blocks';
import ScrollToTop from './Parts/ScrollToTop';
import ProBlocksNotice from './Parts/ProBlocksNotice';
import Entries from './Pages/Entries/Entries';

const dataFetched = new CustomEvent('dataFetched');

const Dashboard = (props) => {
	const { freemius, info } = props
	const [disableBlockName, setDisableBlockName] = useState([]);
	const [status, setStatus] = useState('');
	const { data = null, refetch, saveData, isLoading, error } = useWPAjax('bBlocksDisabledBlocks', { _wpnonce: info?.blocksNonce }, false);

	useEffect(() => {
		refetch()
	}, []);

	useEffect(() => {
		if (!isLoading && data) {
			setDisableBlockName(data || []);
			window.dispatchEvent(dataFetched);
		}
	}, [data, isLoading, error]);

	const totalBlocksCount = blocks.reduce((acc, b) => acc + (
		Array.isArray(b.children)
			? b.children.filter(child => 'published' === child.status || !child.status).length
			: ('published' === b.status || !b.status ? 1 : 0)
	), 0);

	const handleCheckboxChange = (blockName) => {
		setStatus('loading');
		setDisableBlockName(blockName);

		try {
			saveData({ data: JSON.stringify(blockName) });
			setStatus('success');
		} catch (error) {
			setStatus('error');
		}

		const time = setTimeout(() => setStatus(''), 300);
		return () => clearTimeout(time);
	};

	return <HashRouter>
		<ScrollToTop />
		<Toaster position='bottom-center' />

		<Routes>
			<Route path='/' element={<Layout {...props} />}>

				<Route index element={<Navigate to='welcome' replace />} />

				{/* bpl-tools' Welcome (no Pro ad panel, WordPress.org guideline 5), then the blocks overview. */}
				<Route path='welcome' element={<>
					<Welcome {...props} description={props?.tagline} />

					<div className='bBlocksExtraRow'>
						<BlocksCard {...props} allBlocks={overviewBlocks} seeAllLink='#/blocks' visibleCount={9} disabledBlocks={disableBlockName} status={status} onChange={handleCheckboxChange} />
					</div>
				</>} />

				<Route path='blocks' element={<>
					<ProBlocksNotice />

					<Blocks {...props} pageTitle={sprintf(/* translators: %d: number of blocks */ __('All Blocks (%d)', 'b-blocks'), totalBlocksCount)} allBlocks={blocks} disabledBlocks={disableBlockName} status={status} onChange={handleCheckboxChange} />
				</>} />

				<Route path='cursor' element={<CursorEffect info={info} />} />

				<Route path='settings/:tab?/:section?' element={<Settings info={info} />} />

				<Route path='entries/:id?' element={<Entries />} />

				<Route
					path="feature-comparison"
					element={<FeatureCompare plans={["free", "pro"]} {...props} product={productInfo} ctaBanner={{ description: __('bBlocks Pro adds 15 blocks, more options for the free blocks and more templates.', 'b-blocks') }} />}
				/>

				<Route path='pricing' element={<Pricing {...props} pricingInfo={pricingInfo} freemius={freemius} options={{}} product={productInfo} />} />


			</Route>

			<Route path='*' element={<Navigate to='/welcome' replace />} />

		</Routes>
	</HashRouter>
};
export default Dashboard;