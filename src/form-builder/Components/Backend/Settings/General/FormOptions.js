import { SelectControl } from '@wordpress/components';
import { PanelBody, TextControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { leadFormTypes } from '../../../../../input-field/utils/options';
import { Notice } from '@wordpress/components';

const FormOptions = ({ attributes, setAttributes, handleReplaceForm }) => {
  const { form, formName = '' } = attributes;

 

  return <PanelBody title={__('Form', 'b-blocks')} initialOpen={true} className='bPlPanelBody'>

    <SelectControl label={__('Form Type', 'b-blocks')} labelPosition='edge' options={[...(form.formType ? [] : [{ label: __('Choose…', 'b-blocks'), value: '', disabled: true }]), { label: __('Register', 'b-blocks'), value: 'register' }, { label: __('Login', 'b-blocks'), value: 'login' },
      { label: __('Contact', 'b-blocks'), value: 'contact' }, { label: __('Newsletter', 'b-blocks'), value: 'newsletter' }, { label: __('Custom', 'b-blocks'), value: 'custom' },
       ]} value={form.formType} onChange={value => handleReplaceForm(value)} />

    {leadFormTypes.includes(form.formType) && <TextControl className='bPlMT10' label={__('Form name', 'b-blocks')} help={__('Used in notification emails as [form_title].', 'b-blocks')} placeholder={{ newsletter: __('Newsletter form', 'b-blocks'), custom: __('Custom form', 'b-blocks') }[form.formType] || __('Contact form', 'b-blocks')} value={formName} onChange={value => setAttributes({ formName: value })} />}

    <Notice className='bPlMT20' status='info' isDismissible={false}>
      {__('Form Type: Multi-step is a Pro option.', 'b-blocks')}
    </Notice>
    </PanelBody>
};

export default FormOptions;