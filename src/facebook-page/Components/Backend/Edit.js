
import { useBlockProps } from '@wordpress/block-editor';
import { Placeholder } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

import Facebook from '../Common/Facebook';
import Style from '../Common/Style';
import Settings from './Settings/Settings';
import { updateAttributes } from '../../../../../bpl-tools/utils/functions';

const Edit = props => {
    const { attributes, setAttributes, clientId } = props;

    const updateObj = updateAttributes(attributes, setAttributes);

    return  <>
        <Settings {...{ attributes, setAttributes, updateObj }} />

            <div {...useBlockProps()} >
                <Style attributes={attributes} id={`block-${clientId}`} isBackend={true} />
                {attributes.facebook?.link ? <Facebook key={JSON.stringify(attributes.facebook)} attributes={attributes} facebookKey={window.bBlocksGlobal?.facebookAppId} /> : <Placeholder label={__('Facebook Page', 'b-blocks')} instructions={__('Enter the address of a Facebook page in the block settings.', 'b-blocks')} />}
                </div>
        </> 
}
export default Edit;