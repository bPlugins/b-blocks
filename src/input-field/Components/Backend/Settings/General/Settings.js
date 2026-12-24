import { PanelBody, ToggleControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { legacyTypes } from '../../../../utils/options';

const Settings = (props) => {
  const { attributes, updateObj } = props;
  const { options, inputField } = attributes;
  const type = inputField?.type;
  const { isLabel, isRequired, isIcon, isShowRequiredIcon } = options;

  if ('hidden' === type) return null;

  return <PanelBody title={__('Settings', 'b-blocks')} className='bPlPanelBody' initialOpen={false}>
            {'consent' !== type && <ToggleControl label={__('Show Label', 'b-blocks')} value={isLabel} checked={isLabel} onChange={val => { updateObj('options', val, 'isLabel') }} />}
            {/* A range slider always holds a value, so "required" could never fail: not offered. */}
            {'range' !== type && <ToggleControl className='bPlMT10' label={__('Field Required', 'b-blocks')} value={isRequired} checked={isRequired} onChange={val => { updateObj('options', val, 'isRequired') }} />}
            {isRequired && 'range' !== type && <ToggleControl className='bPlMT10' label={__('Show Required Icon', 'b-blocks')} value={isShowRequiredIcon} checked={isShowRequiredIcon} onChange={val => { updateObj('options', val, 'isShowRequiredIcon') }} />}
            {legacyTypes.includes(type) && <ToggleControl className='bPlMT10' label={__('Show Icon', 'b-blocks')} value={isIcon} checked={isIcon} onChange={val => { updateObj('options', val, 'isIcon') }} />}
    </PanelBody>
};

export default Settings;