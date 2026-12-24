import { Button, Flex, Notice, PanelBody, SelectControl, TextControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { choiceTypes, leadFormTypes, legacyTypes, textLikeTypes, typeGroups } from '../../../../utils/options';
import { IconLibrary, Label } from '../../../../../../../bpl-tools/Components';

const allowedTypes = (formType) => leadFormTypes.includes(formType)
  ? typeGroups.flatMap((g) => g.types.map((t) => t.value)).filter((t) => 'password' !== t)
  : [...legacyTypes, 'tel', 'number', 'textarea', 'select', 'radio', 'consent', 'date', 'time', 'datetime', 'range', 'hidden'];


const FieldSettings = (props) => {
  const { attributes, updateObj, formType = '', siblingNames = [] } = props;
  const { inputField, label, typeOptions } = attributes;
  const { type, placeholder, value, icon, name } = inputField;
  const allowed = allowedTypes(formType);
  const isDuplicate = siblingNames.includes(name);

  const uniqueName = () => {
    let n = 2;
    while (siblingNames.includes(`${name}_${n}`)) n++;
    updateObj('inputField', `${name}_${n}`, 'name');
  };

  return <PanelBody title={__('Field', 'b-blocks')} className='bPlPanelBody' initialOpen={true}>
    <TextControl label={'consent' === type ? __('Label (used when the consent text is empty)', 'b-blocks') : __('Label', 'b-blocks')} value={label.text} onChange={val => { updateObj('label', val, 'text') }} />
    <Flex className='bPlMT10'>
      <Label className='flex1'>{__('Type', 'b-blocks')}</Label>
      <SelectControl className='flex1' labelPosition='edge' value={type} onChange={val => { updateObj('inputField', val, 'type') }}>
        {typeGroups.map((group) => {
          // A saved field keeps showing its own type even where that type is no longer offered.
          const types = group.types.filter((t) => allowed.includes(t.value) || t.value === type);
          return types.length ? <optgroup key={group.label} label={group.label}>
            {types.map((t) => {
              return <option key={t.value} value={t.value}> {t.label} </option>;
            })}
          </optgroup> : null;
        })}
      </SelectControl>
    </Flex>
    {(textLikeTypes.includes(type) || 'textarea' === type) && <TextControl className='bPlMT10' label={__('Placeholder', 'b-blocks')} value={placeholder} onChange={val => { updateObj('inputField', val, 'placeholder') }} />}
    {/* No default for a password (a saved one stays editable); a hidden field uses its Value only with the static source. */}
    {!choiceTypes.includes(type) && !['consent', 'date', 'datetime'].includes(type) && ('password' !== type || !!value) && !('hidden' === type && 'static' !== (typeOptions?.hidden?.source || 'static')) && <TextControl className='bPlMT10' label={'hidden' === type ? __('Value', 'b-blocks') : __('Default Value', 'b-blocks')} value={value} onChange={val => { updateObj('inputField', val, 'value') }} />}
    {legacyTypes.includes(type) && <IconLibrary className='bPlMT10' label={__('Icon', 'b-blocks')} value={icon} onChange={val => { updateObj('inputField', val, 'icon') }} />}
    <TextControl className='bPlMT10' label={__('Input Custom name attribute', 'b-blocks')} value={name} onChange={val => { updateObj('inputField', val, 'name') }} help={__('This is for the name attributes which is used to submit form data, Name must be unique.', 'b-blocks')} />
    {isDuplicate && <Notice status='warning' isDismissible={false}>
      {__('Another field in this form uses the same name, so only one value will be sent.', 'b-blocks')}
      <Button variant='link' onClick={uniqueName}>{__('Generate unique name', 'b-blocks')}</Button>
    </Notice>}
  </PanelBody>
};

export default FieldSettings;
