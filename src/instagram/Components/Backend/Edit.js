import { useEffect, useState } from 'react';
import { useBlockProps } from '@wordpress/block-editor';
import { useSelect, withSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';

import { Notice } from '../../../../../bpl-tools/Components';
import { updateAttributes } from '../../../../../bpl-tools/utils/functions';

import { apiSettingsPage } from '../../../utils/data';
import { getAccount } from '../../utils/fetch';
import Instagram from '../Common/Instagram';
import Style from '../Common/Style';
import Settings from './Settings/Settings';

const Edit = (props) => {
	const { attributes, setAttributes, clientId } = props;
	const { blockId } = attributes;

	const updateObj = updateAttributes(attributes, setAttributes);

	// Yes or no for everyone who can edit posts, never the token. No notice until the answer is here.
	const [hasToken, setHasToken] = useState(true);

	useEffect(() => {
		getAccount().then((data) => setHasToken(!!data?.hasToken)).catch(() => {});
	}, []);

	// Derived from clientId, so a duplicated block gets a fresh id instead of
	// sharing the original's scoped CSS. render.php builds the frontend id from it.
	const uniqueId = clientId.slice(0, 12);

	// Kept as saved (rewriting it on every load marked the post as changed); a new one only when it is empty or a
	// duplicated block carries the same one.
	const isTaken = useSelect(select => {
		const { getBlocksByName, getBlockAttributes } = select('core/block-editor');
		return !!blockId && getBlocksByName('b-blocks/instagram').some(id => id !== clientId && getBlockAttributes(id)?.blockId === blockId);
	}, [blockId, clientId]);

	useEffect(() => {
		(!blockId || isTaken) && setAttributes({ blockId: uniqueId });
	}, [blockId, isTaken, uniqueId]);

	// The editor id is not ours to choose: useBlockProps applies its own after
	// spreading, dropping anything passed in.
	const id = `block-${clientId}`;

	const blockProps = useBlockProps();

	return <>
		<Settings {...{ ...props, updateObj }} />

		<div {...blockProps}>

			<Style attributes={attributes} id={id} isBackend={true} />

			{!hasToken && (
				<Notice status='warning' isIcon={false} className='bPlMB10'>
					{__('Add your Instagram Access Token in ', 'b-blocks')}
					<a href={apiSettingsPage} target='_blank' rel='noopener noreferrer'>{__('Dashboard → Settings → API Integrations', 'b-blocks')}</a>
					{__(' to load your feed.', 'b-blocks')}
				</Notice>
			)}

			<div>
				<Instagram attributes={attributes} id={id} isBackend={true} />
			</div>

		</div>
	</>;
};

export default withSelect((select) => {
	return {
		device: select('core/editor')?.getDeviceType?.()?.toLowerCase() || 'desktop'
	};
})(Edit);