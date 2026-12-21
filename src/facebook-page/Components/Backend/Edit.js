
import { useBlockProps } from '@wordpress/block-editor';
import { Placeholder } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

import Facebook from '../Common/Facebook';
import Style from '../Common/Style';
import Settings from './Settings/Settings';
import { updateAttributes } from '../../../../../bpl-tools/utils/functions';
import { useEffect, useState } from 'react';
import { useWPAjax } from '../../../../../bpl-tools/hooks';

const Edit = props => {
    const { attributes, setAttributes, clientId } = props;

    const [facebookKey, setFacebookKey] = useState('');
    const nonce = window.bBlocksGlobal?.nonce;
    const { data, isLoading } = useWPAjax('bblocks_api_keys', { _wpnonce: nonce }, true);

    const updateObj = updateAttributes(attributes, setAttributes);
    useEffect(() => {
        setFacebookKey(data?.facebook?.key)
    },[data,isLoading])

    return  <>
        <Settings {...{ attributes, setAttributes, updateObj, facebookKey }} />

            <div {...useBlockProps()} >
                <Style attributes={attributes} id={`block-${clientId}`} isBackend={true} />
                {attributes.facebook?.link ? <Facebook key={JSON.stringify(attributes.facebook)} attributes={attributes} facebookKey={facebookKey} /> : <Placeholder label={__('Facebook Page', 'b-blocks')} instructions={__('Enter the address of a Facebook page in the block settings.', 'b-blocks')} />}
                </div>
        </> 
}
export default Edit;