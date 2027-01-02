import { useEffect } from "react";
import { InnerBlocks, useBlockProps } from "@wordpress/block-editor";
import { useSelect, useDispatch, useRegistry, withSelect } from '@wordpress/data';
import { createBlock } from '@wordpress/blocks';
import { __ } from "@wordpress/i18n";

import { updateAttributes } from '../../../../../bpl-tools/utils/functions';
import PreSelectFormSkeleton from "../Common/PreSelectFormSkeleton";
import { MY_TEMPLATE } from "../../utils/templates";
import { isExist } from "../../../../../bpl-tools/utils/common";

import Style from "../Common/Style";
import Settings from "./Settings/Settings";
import BForm from "../Frontend/BForm";
import LeadForm from "../Frontend/LeadForm";
import CaptchaPreview, { AuthCaptchaPreview } from "./CaptchaPreview";
import { leadFormTypes } from "../../../input-field/utils/options";

const Edit = (props) => {
    const { attributes, setAttributes, clientId, device, postId } = props;
    const { form, button, formId, message } = attributes;

    // Automatic writes (clientId, formId) are marked as not persistent: they never become an undo
    // step, so Undo right after inserting a form undoes the insert, not an invisible id write.
    const { replaceInnerBlocks, updateBlockAttributes, __unstableMarkNextChangeAsNotPersistent } = useDispatch('core/block-editor');

    const updateObj = updateAttributes(attributes, setAttributes);
    const registry = useRegistry();

    // updateBlockAttributes, not setAttributes: with several blocks selected (e.g. right after a
    // duplicate) setAttributes would write this block's clientId into all of them.
    // Only once: writing it on every load marked the post as changed.
    useEffect(() => {
        if (attributes.clientId) return;
        __unstableMarkNextChangeAsNotPersistent();
        updateBlockAttributes(clientId, { clientId })
    }, [clientId])

    const childBlocks = useSelect(
        (select) => select('core/block-editor').getBlocks(clientId),
        [clientId]
    );

    // A Multi Step block saved in a form earlier stays (its fields show as one page), but no new one can be added.
    const allowedBlocks = ['b-blocks/input-field', 'b-blocks/row', 'b-blocks/dual-color-heading', 'b-blocks/section-heading', 'b-blocks/icon-box', 'b-blocks/advanced-image', 'core/paragraph', 'b-blocks/container'];
    const handleFormTypeAttr = (type) => {
        // Back from a Contact & Lead type: its button text ("Send Message", "Subscribe") is replaced by
        // the Login/Register default. A text the author typed is kept.
        const leadButtonTexts = [__('Send Message', 'b-blocks'), __('Subscribe', 'b-blocks'), 'Send Message', 'Subscribe'];
        const buttonText = leadButtonTexts.includes(button?.button?.text) ? __('Submit', 'b-blocks') : button?.button?.text;
        // A new Login/Register form (chosen in the picker) starts with the basic spam protection on.
        // Existing forms switching type keep their settings.
        const newAuthSecurity = !form.formType ? { authSecurity: { ...attributes.authSecurity, honeypot: true, timeCheck: true, rateLimit: true, registerLimit: { perHour: 3, ...attributes.authSecurity?.registerLimit, enabled: true } } } : {};
        const login = {
            ...newAuthSecurity,
            form: { ...form, formType: 'login' },
            button: { ...button, button: { ...button.button, text: buttonText }, navigation: { ...button.navigation, first: { ...button.navigation.first, text: __('Not registered yet?', 'b-blocks') }, second: { ...button.navigation.second, text: __('Create an Account', 'b-blocks') } } },
            message: { ...message, success: { ...message.success, successFulRegistration: __('Login completed successfully!', 'b-blocks') } }
        }
        const register = {
            ...newAuthSecurity,
            form: { ...form, formType: 'register' },
            button: { ...button, button: { ...button.button, text: buttonText }, navigation: { ...button.navigation, first: { ...button.navigation.first, text: __('Already have an account?', 'b-blocks') }, second: { ...button.navigation.second, text: __('Sign In', 'b-blocks') } } },
            message: { ...message, success: { ...message.success, successFulRegistration: __('Registration completed successfully!', 'b-blocks') } }
        }
        if (type === 'register') {
            setAttributes(register);
        } else if (type === 'login') {
            setAttributes(login);
        } else if (leadFormTypes.includes(type)) {
            // Sensible starting texts per type; everything stays editable in the sidebar.
            const buttonText = { contact: __('Send Message', 'b-blocks'), newsletter: __('Subscribe', 'b-blocks'), custom: __('Submit', 'b-blocks') }[type];
            const next = { form: { ...form, formType: type }, button: { ...button, button: { ...button.button, text: buttonText } } };
            if ('newsletter' === type) {
                // A sign-up is saved as an entry and sent to the email list; an email per sign-up is off by default.
                next.formSuccess = { ...attributes.formSuccess, message: __('Thanks for subscribing!', 'b-blocks') };
                next.formActions = { ...attributes.formActions, email: { ...attributes.formActions?.email, enabled: false } };
            } else if (__('Thanks for subscribing!', 'b-blocks') === attributes.formSuccess?.message) {
                // Newsletter defaults left from an earlier switch: a Contact or Custom form emails the
                // owner and thanks for the message.
                next.formSuccess = { ...attributes.formSuccess, message: __('Thank you! Your message has been sent.', 'b-blocks') };
                next.formActions = { ...attributes.formActions, email: { ...attributes.formActions?.email, enabled: true } };
            }
            setAttributes(next);
        }
    }


    const handleReplaceForm = (type) => {
        // Every type change loads that type's template and replaces all blocks of the form (fields,
        // headings...): ask first when the form already has some.
        if (form.formType && childBlocks?.length && !window.confirm(__('Changing the form type replaces all fields of this form. Continue?', 'b-blocks'))) {
            return;
        }
        const template = MY_TEMPLATE[type];
        // Template blocks can hold blocks of their own.
        const toBlock = (block) => createBlock(block.name, block.attributes || {}, (block.innerBlocks || []).map(toBlock));
        const newBlocks = template.map(toBlock);

        // The type and its new blocks are one change, so one undo step: one Undo brings back the old type
        // and its blocks together.
        registry.batch(() => {
            handleFormTypeAttr(type)
            replaceInnerBlocks(clientId, newBlocks, false);
        });
    }

    useEffect(() => {
        const generateFormId = 'b_form_' + Math.floor(Math.random() * 1000000000).toString();
        // updateBlockAttributes, not setAttributes: with several new forms selected (e.g. duplicated
        // right after inserting), setAttributes would give all of them this same formId.
        // Also runs when the id becomes empty again (e.g. Undo right after inserting).
        if (!formId && formId === '') {
            __unstableMarkNextChangeAsNotPersistent();
            updateBlockAttributes(clientId, { formId: generateFormId });
        }
        if (isExist(postId) && postId !== attributes.postId) {
            __unstableMarkNextChangeAsNotPersistent();
            setAttributes({ postId });
        }
    }, [postId, formId]);

    // A duplicated Contact & Lead form would share its formId with the original, and the server
    // could then answer with the wrong form's settings: the later copy gets a new id. Login/Register
    // forms and forms inside synced patterns are left alone.
    const isLead = leadFormTypes.includes(form.formType);
    const { hasEarlierTwin, inPattern } = useSelect((select) => {
        const { getBlocksByName, getBlockAttributes, getBlockParentsByBlockName } = select('core/block-editor');
        const ids = getBlocksByName?.('b-blocks/form-builder') || [];
        const index = ids.indexOf(clientId);
        return {
            hasEarlierTwin: !!formId && ids.slice(0, Math.max(index, 0)).some((id) => getBlockAttributes(id)?.formId === formId),
            inPattern: getBlockParentsByBlockName(clientId, 'core/block').length > 0
        };
    }, [clientId, formId]);
    useEffect(() => {
        // updateBlockAttributes, not setAttributes: right after a duplicate every copy is selected, and
        // setAttributes would write the new id into all of them.
        if (isLead && hasEarlierTwin && !inPattern) {
            __unstableMarkNextChangeAsNotPersistent();
            updateBlockAttributes(clientId, { formId: 'b_form_' + Math.floor(Math.random() * 1000000000).toString() });
        }
    }, [isLead, hasEarlierTwin, inPattern]);

    const FormComponent = isLead ? LeadForm : BForm;

    return <>
        <Settings {...{ attributes, setAttributes, updateObj, device, clientId, handleReplaceForm }} />

        <div {...useBlockProps()}>
            {
                <Style attributes={attributes} id={`block-${clientId}`} isBackend={true} />}
            {form.formType === '' && <PreSelectFormSkeleton updateObj={updateObj} clientId={clientId} handleReplaceForm={handleReplaceForm} />}

            {form.formType !== '' && <FormComponent attributes={attributes} isFrontend={false} {...(isLead ? { editorCaptcha: <CaptchaPreview formSpam={attributes.formSpam} /> } : {})}>
                <div className="b-blocks-b-form-child-field-wrapper">
                    <InnerBlocks
                        allowedBlocks={allowedBlocks}
                        templateLock={false}
                        renderAppender={() => childBlocks?.length > 0 ? <InnerBlocks.DefaultBlockAppender /> : <InnerBlocks.ButtonBlockAppender />} />
                </div>
            </FormComponent>}
            {form.formType !== '' && !isLead && <AuthCaptchaPreview formSpam={attributes.formSpam} formType={form.formType} />}
        </div>
    </>
};
export default withSelect((select) => {
    return {
        device: select('core/editor')?.getDeviceType?.()?.toLowerCase() || 'desktop',
        postId: select('core/editor')?.getCurrentPostId?.()
    };
})(Edit);