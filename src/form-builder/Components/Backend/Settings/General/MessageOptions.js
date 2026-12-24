import { ToggleControl } from '@wordpress/components';
import { PanelBody, TextControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { leadFormTypes } from '../../../../../input-field/utils/options';

const MessageOptions = ({ attributes, updateObj }) => {
  const { message } = attributes;
  return <PanelBody title={__('Message', 'b-blocks')} initialOpen={false} className='bPlPanelBody'>
    <ToggleControl label={__('Show Demo Success message', 'b-blocks')} value={message.isShowDemoSuccess} checked={message.isShowDemoSuccess} onChange={val => updateObj('message', val,'isShowDemoSuccess')} />
    <ToggleControl className='bPlMT10' label={__('Show Demo Error message', 'b-blocks')} value={message.isShowDemoError} checked={message.isShowDemoError} onChange={val => updateObj('message', val, 'isShowDemoError')} />
    {!leadFormTypes.includes(attributes.form?.formType) && <>
    <div className='bPlMT10'><strong>{__('Success', 'b-blocks')}</strong></div>
    <TextControl label={__('Success Message', 'b-blocks')} value={message.success.successFulRegistration} onChange={value => updateObj('message', value, 'success', 'successFulRegistration')} />
    </>}
    
    <p className='bPlMT10 bPlMB0'><strong>{__('Error', 'b-blocks')}</strong></p>
    
    <TextControl label={__('Default Message', 'b-blocks')} value={message.error.default} onChange={value => updateObj('message', value, 'error', 'default')} />
    </PanelBody>
};

export default MessageOptions;