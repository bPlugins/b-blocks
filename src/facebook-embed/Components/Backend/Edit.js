import { useBlockProps } from '@wordpress/block-editor';
import { Placeholder } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

import Settings from './Settings/Settings';
import Style from '../Common/Style';
import FacebookBackend from './FacebookBackend';
import { updateAttributes } from '../../../../../bpl-tools/utils/functions';
import { useWPAjax } from '../../../../../bpl-tools/hooks';
import { useEffect, useState } from 'react';

const Edit = props => {
	const { attributes, setAttributes, clientId } = props;
	const [facebookKey, setFacebookKey] = useState('');
	const nonce = window.bBlocksGlobal?.nonce;
	const { data, isLoading } = useWPAjax('bblocks_api_keys', { _wpnonce: nonce }, true);

	useEffect(() => { 
		setFacebookKey(data?.facebook?.key)
	},[data,isLoading])

	const updateObj = updateAttributes(attributes, setAttributes);
	return <>
		<Settings {...{ attributes, updateObj, facebookKey }} />

		<div {...useBlockProps()}>
			<Style attributes={attributes} id={`block-${clientId}`} />
			{attributes.facebook?.url?.[attributes.facebook?.type || 'post'] ? <FacebookBackend attributes={attributes} facebookKey={facebookKey} /> : <Placeholder label={__('Facebook Embed', 'b-blocks')} instructions={__('Enter the address of a Facebook post or video in the block settings.', 'b-blocks')} />}
		</div>
	</>;
}
export default Edit;