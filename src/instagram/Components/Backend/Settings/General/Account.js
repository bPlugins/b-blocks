import { useState } from 'react';
import { __ } from '@wordpress/i18n';
import { Button, PanelBody, __experimentalNumberControl as NumberControl } from '@wordpress/components';

import { Label } from '../../../../../../../bpl-tools/Components';

import { clearFeedCache } from '../../../../utils/fetch';
import { Flex } from '@wordpress/components';

/**
 * The access token is configured globally in Dashboard → Settings → API Integrations.
 * It is never stored in the block attributes or exposed on a published page.
 */

const Account = ({ attributes, updateObj }) => {
	const { source = {} } = attributes;

	const [status, setStatus] = useState('');

	const refresh = () => {
		setStatus('clearing');

		clearFeedCache()
			.then(() => setStatus('cleared'))
			.catch((error) => setStatus(error.message));
	};

	return <PanelBody className='bPlPanelBody' title={__('Account', 'b-blocks')} initialOpen={true}>
		<Flex className='bPlMT10'>
			<Label className=''>{__('Posts To Fetch', 'b-blocks')}</Label>

			<NumberControl value={source.limit} onChange={(val) => updateObj('source', parseInt(val, 10) || 1, 'limit')} min={1} max={100} />
		</Flex>

		<small>{__('How many posts are pulled from Instagram and cached. The grid shows them a page at a time.', 'b-blocks')}</small>

		<Flex className='bPlMT10'>
			<Label className=''>{__('Cache (minutes)', 'b-blocks')}</Label>

			<NumberControl value={source.cacheMinutes} onChange={(val) => updateObj('source', parseInt(val, 10) || 0, 'cacheMinutes')} min={0} max={10080} />
		</Flex>

		<small>{__('How long the feed is kept before it is fetched again. Visitors get a new feed after 5 minutes at the earliest, also when you enter less. Thirty minutes suits most feeds.', 'b-blocks')}</small>

		{window.bBlocksInstagram?.canClear && <Button className='bPlMT10' variant='secondary' onClick={refresh} disabled={'clearing' === status}>
			{'clearing' === status ? __('Clearing…', 'b-blocks') : __('Clear Cached Feed', 'b-blocks')}
		</Button>}

		{'cleared' === status && <small>{__('Cache cleared. Reload the editor to see the new posts.', 'b-blocks')}</small>}
	</PanelBody>;
};

export default Account;