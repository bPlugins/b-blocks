import { PanelBody, TextControl, ToggleControl } from "@wordpress/components";
import { __ } from "@wordpress/i18n";
import { updateData } from "../../../../../../../bpl-tools/utils/functions";

const FormOptionSettings = ({ attributes, setAttributes, updateObj }) => {
    const { formOptions, form } = attributes;
    const { formType } = form;

    return <PanelBody className="bPlPanelBody" title={__("Form Options", "b-blocks")} initialOpen={false}>
        <ToggleControl label={__("Redirect", "b-blocks")} checked={formOptions.isRedirect} value={formOptions.isRedirect} onChange={(val) => setAttributes({ formOptions: updateData(formOptions, val, "isRedirect") })} />

        {formOptions.isRedirect && <>
            {!formOptions.redirectPrevious && <TextControl className='bPlMT10' label={__("Custom Redirect URL", "b-blocks")} value={formOptions.customUrl} placeholder={location} onChange={(value) => updateObj('formOptions', value, 'customUrl')} />}

            <ToggleControl className='bPlMT10' label={__("Redirect to Previous Page", "b-blocks")} checked={formOptions.redirectPrevious} value={formOptions.redirectPrevious} onChange={(value) => updateObj('formOptions', value, 'redirectPrevious')} />
        </>}
        {
            formType === 'register' && <>
                <hr />
                <p className='bPlMT10'>{__('New users get the role set in Settings > General > New User Default Role.', 'b-blocks')}</p>
            </>
        }
    </PanelBody>
};

export default FormOptionSettings;
