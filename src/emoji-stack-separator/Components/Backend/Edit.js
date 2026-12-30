import { useBlockProps } from '@wordpress/block-editor';
import EmojiStackSeparator from '../Common/EmojiStackSeparator';
import Settings from './Settings/Settings';
import Style from '../Common/Style';

const Edit = (props) => {
    const { attributes, clientId } = props;
const { align } = attributes;

    const blockProps = useBlockProps( {
        className: align ? `align${ align }` : '',
    } );

    return <>
            <Settings {...props} />
            <Style attributes={attributes} id={`block-${clientId}`} />
            <div {...blockProps}>
                <EmojiStackSeparator attributes={attributes} />
            </div>
        </>
}
export default Edit