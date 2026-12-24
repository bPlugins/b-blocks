import { Flex, PanelBody, TextControl, ToggleControl } from "@wordpress/components";
import { __ } from "@wordpress/i18n";
import { Label } from '../../../../../../../bpl-tools/Components';
import { leadFormTypes } from '../../../../../input-field/utils/options';
const ButtonContent = ({ attributes, updateObj }) => {
    const { button, form } = attributes;
    const navigation = button?.navigation || {};
    const isContact = leadFormTypes.includes(form?.formType);



    return <PanelBody className="bPlPanelBody" initialOpen={false} title={__("Button", "b-blocks")}>
        <Label className="bPlMT0 bPlMB10">
            <strong>{__("Submit Button", "b-blocks")}</strong>
        </Label>
        <TextControl label={__("Button Text", "b-blocks")} value={button.button.text} onChange={(value) => updateObj('button', value, 'button', 'text')} />
        {!isContact && <>
        <hr />
        <ToggleControl label={__('Enable Navigation', 'b-blocks')} checked={navigation.isNavigation} value={navigation.isNavigation} onChange={(value) => updateObj('button', value, 'navigation', 'isNavigation')} />
        { 
            navigation.isNavigation && <>
                <Label className="bPlMT10 bPlMB10">
                    <strong>{__('Navigate Button', 'b-blocks')}</strong>
                </Label>
                <Flex align="normal" gap={3}>
                    <TextControl label={__("Text", "b-blocks")} value={navigation.first?.text ?? ""} onChange={(value) => updateObj('button', value, 'navigation', 'first', 'text')} />

                    <div>
                        <TextControl className="bPlMB0" label={__("Link text", "b-blocks")} value={navigation.second?.text ?? ""} onChange={(value) => updateObj('button', value, 'navigation', 'second', 'text')} />
                        <small>{__("Second option is linkable", "b-blocks")}</small>
                    </div>
                </Flex>
                <TextControl label={"login" === form?.formType ? __("Register page URL", "b-blocks") : __("Sign In URL", "b-blocks")} help={"login" === form?.formType ? __("Empty: the WordPress registration page.", "b-blocks") : __("Empty: the WordPress login page.", "b-blocks")} value={navigation.second?.url ?? ""} placeholder={`${window.location.origin}/login`} onChange={(value) => updateObj('button', value, 'navigation', 'second', 'url')} />
            </>
        }
        </>}
        
    </PanelBody>
};

export default ButtonContent;
