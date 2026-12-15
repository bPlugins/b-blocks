import { PanelBody, TextControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { legacyTypes, ruleDefaults, ruleLabels, typeRules } from '../../../../utils/options';

const ValidationMessage = ({ attributes, setAttributes, updateObj }) => {
  const { validation, inputField, fieldMessages = {}, typeOptions = {} } = attributes;
  const { type } = inputField;
  const { errorMessage } = validation;
  const invalidField = ['email']
  const isLegacy = legacyTypes.includes(type);
  const opts = typeOptions?.[type] || {};

  // Messages of the newer rules: only those whose rule is in use for this field.
  const inUse = {
    minLength: '' !== (opts.minLength ?? ''), maxLength: '' !== (opts.maxLength ?? ''), pattern: !!opts.pattern,
    match: !!opts.confirmOf, domain: !!(opts.allowedDomains || opts.blockedDomains), step: '' !== (opts.step ?? ''),
    // A range always has limits (0 and 100 when empty); dates use a limit mode; number and time a value.
    min: 'range' === type || (['date', 'datetime'].includes(type) ? !!opts.minMode : '' !== (opts.min ?? '')),
    max: 'range' === type || (['date', 'datetime'].includes(type) ? !!opts.maxMode : '' !== (opts.max ?? '')),
    minSelect: '' !== (opts.minSelect ?? ''), maxSelect: '' !== (opts.maxSelect ?? '') && ('select' !== type || !!opts.multiple),
    invalid: true // URL: the address format is always checked
  };
  const rules = (typeRules[type] || []).filter((r) => inUse[r]);

  if ('hidden' === type) return null;

  return <PanelBody title={__('Validation Message', 'b-blocks')} className='bPlPanelBody' initialOpen={false}>

    {isLegacy && <TextControl label={__('Missing Message', 'b-blocks')} value={errorMessage[type]?.missing ?? errorMessage.text?.missing} onChange={val => updateObj('validation', val, 'errorMessage', type, 'missing')} />}

    {
      isLegacy && invalidField.includes(type) && <TextControl label={__('Invalid Message', 'b-blocks')} value={errorMessage[type].invalid} onChange={val => updateObj('validation', val, 'errorMessage', type, 'invalid')} />
    }

    {!isLegacy && 'range' !== type && <TextControl label={__('Missing Message', 'b-blocks')} value={fieldMessages.missing || ''} placeholder={ruleDefaults.missing} onChange={val => setAttributes({ fieldMessages: { ...fieldMessages, missing: val } })} />}

    {rules.map((rule) => <TextControl key={rule} label={ruleLabels[rule]} value={fieldMessages[rule] || ''} placeholder={ruleDefaults[rule]} onChange={val => setAttributes({ fieldMessages: { ...fieldMessages, [rule]: val } })} help={ruleDefaults[rule].includes('%s') ? /* translators: "%s" is literal text the author can type in a message; keep it as %s. */ __('%s is replaced with the limit.', 'b-blocks') : ''} />)}

    </PanelBody>
};

export default ValidationMessage;
