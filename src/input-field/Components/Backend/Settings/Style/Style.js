import { __ } from '@wordpress/i18n';
import { Notice } from '@wordpress/components';
import ErrorStyles from "./ErrorStyles";
import FieldStyles from "./FieldStyles";
import IconStyles from "./IconStyles";
import LabelStyles from "./LabelStyles";
import PasswordStyles from "./PasswordStyles";
import ExtraStyles from "./ExtraStyles";

const Style = (props) => {
    const { attributes } = props;
    const { inputField, typeOptions } = attributes;
    const { type } = inputField;

    // A hidden field draws nothing on the page.
    if ('hidden' === type) return <Notice status='info' isDismissible={false} className='bPlMT10'>{__('A hidden field is not shown on the page, so it has no styles.', 'b-blocks')}</Notice>;

    // Field Styles and Error Input style a text box. Consent and checkboxes have none;
    // radio buttons only have the "Other" text box.
    const hasInput = !['consent', 'checkbox'].includes(type) && !('radio' === type && !typeOptions?.radio?.other);

    return <>
        {hasInput && <FieldStyles {...props} />}
        {'consent' !== type && <LabelStyles {...props} />}
        {['text', 'email', 'password', 'url'].includes(type) && <IconStyles {...props} />}
        {type === 'password' &&<PasswordStyles {...props} />}
        <ExtraStyles {...props} />
        <ErrorStyles {...props} hasInput={hasInput} />
    </>
}
export default Style;
