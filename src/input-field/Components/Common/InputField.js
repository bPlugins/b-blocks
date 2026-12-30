import { useEffect, useRef, useState } from "react";
import { useFieldValidate } from "../hooks/useFieldValidate";
import { useTypeValidate } from "../hooks/useTypeValidate";
import { legacyTypes } from "../../utils/constants";
import Field from "./Fields/Field";
import { ImEye, ImEyeBlocked } from "../../utils/icons";
import PasswordStrengthMeter from "./PasswordStrengthMeter";
import PasswordStrengthMeterText from "./PasswordStrengthMeterText";
import { sanitizeHtml } from '../../../utils/sanitizeHtml';
import oldClass from '../../../utils/oldClass';

// Texts shown in the browser, translated by PHP (RegisterBlocks.php formText(), printed as
// window.bBlocksFormText on the page and in the editor). English is the fallback.
const fieldText = {
	emailInvalid: 'Please enter a valid email address.',
	fieldLabel: 'Input Field Label',
	fieldPlaceholder: 'Placeholder...',
	...(window.bBlocksFormText || {})
};

// The four original types (text, email, password, url). Their markup must stay exactly as it was:
// the newer options (help text, autocomplete, read-only, length/pattern/domain rules) only add
// attributes or elements when they are set.
const LegacyInput = ({ attributes, isEditor = false }) => {
  const [isPassVisible, setIsPassVisible] = useState(false);
  const { inputField, label, styles, options, validation, password } = attributes;
  const { type, value, icon, name } = inputField;
  // The block's English defaults show translated.
  const placeholder = 'Placeholder...' === inputField.placeholder ? fieldText.fieldPlaceholder : inputField.placeholder;
  // Starts from the default value, so a required field that has one is not reported empty.
  const [inputValues, setInputValues] = useState(() => value || '');
  // Editor: a changed Default Value restarts the field (the input below is keyed on it).
  useEffect(() => { setInputValues(value || ''); }, [value]);
  const text = 'Input Field Label' === label.text ? fieldText.fieldLabel : label.text;
  const { label: labelStyles } = styles;
  const { position } = labelStyles;
  const { isLabel, isRequired, isIcon, isShowRequiredIcon } = options;
  const { errorMessage } = validation;
  const { options: passOptions, strengthText } = password

  const {isValid, message} = useFieldValidate(inputValues,type, errorMessage, isRequired, password, validation);
  // The block's default required text (saved in English; also the old "This Field…") is shown translated.
  const fieldMessage = ['This field is required.', 'This Field is required.'].includes(message) ? (fieldText.rules?.missing || message) : message;
  // Editor preview of the Error Styles (Style → Error Styles): the field drawn as after a failed send.
  const demoError = isEditor && !!attributes.isShowDemoError;

  const { fieldOptions = {}, typeOptions = {} } = attributes;
  const { helpText = '', autocomplete = '', readOnly = false, uid = '' } = fieldOptions;
  // Fields inserted by the newer templates/variations have a uid: their id is unique on the page
  // even when several forms use the same name. Saved fields without one keep id={name}.
  const fieldId = uid && 'new' !== uid ? `${uid}-${name}` : name;
  const maxLength = 'text' === type ? parseInt(typeOptions?.text?.maxLength, 10) || 0 : 0;
  const containerRef = useRef(null);
  const extra = useTypeValidate(inputValues, attributes, { extrasOnly: true, fieldRef: containerRef });

  const passVisible = (type) => {
    if (type === 'password') { 
      return isPassVisible ? 'text' : 'password';
    }
    return type;
   }
  //'b-blocks-input-field-error-container'
  return <div ref={containerRef} data-iserror={isValid || extra.hasError} className={`b-blocks-input-field-container b-blocks-label-position-${position}${oldClass(`label-position-${position}`)} b-blocks-input-field-validation-${name}${demoError ? ' b-blocks-input-field-error-container' : ''}`}>
    {(text && isLabel) && <label htmlFor={fieldId} className='b-blocks-input-field-label'>{text} {(isRequired && isShowRequiredIcon) && <span className='b-blocks-input-field-required'>*</span> } </label>}
    <div className='b-blocks-input-field'>
        {(icon && isIcon) && <span className='b-blocks-input-field-icon' dangerouslySetInnerHTML={{ __html: sanitizeHtml( icon ) }}/>}
      <input key={value} onChange={(e) => setInputValues(e.target.value)} type={passVisible(type)} name={name} id={fieldId} placeholder={placeholder} {...(value && { defaultValue: value })} {...(type === 'email' ? { noValidate: true } : {})} {...(type === 'password' ? { autoComplete:"current-password" }:{ })} {...((autocomplete && type !== 'password') ? { autoComplete: autocomplete } : {})} {...(readOnly ? { readOnly: true } : {})} {...(maxLength ? { maxLength } : {})} {...(helpText ? { 'aria-describedby': `${fieldId}-help` } : {})} />

      {(type === 'password' && passOptions.isVisibilityIcon) && (isPassVisible ? <ImEye onClick={() => setIsPassVisible(!isPassVisible)} className='b-blocks-input-field-passVisibilityIcon' /> : <ImEyeBlocked onClick={() => setIsPassVisible(!isPassVisible)} className='b-blocks-input-field-passVisibilityIcon' />)}
    </div>
      {helpText && <span id={`${fieldId}-help`} className='b-blocks-input-field-help' dangerouslySetInnerHTML={{ __html: sanitizeHtml( helpText ) }} />}
      <span className={`b-blocks-input-field-error-message b-blocks-input-field-error-${name}`}>{(isValid ? (fieldMessage || ('email' === type ? fieldText.emailInvalid : '')) : (extra.message || fieldMessage)) || (demoError ? (fieldText.rules?.missing || 'This field is required.') : '')}</span>
    {type === 'password' && (passOptions.isStrengthMeter || passOptions.isStrengthText) && <div className='b-blocks-input-field-passStrength-container'>
        {passOptions.isStrengthMeter && <PasswordStrengthMeter value={inputValues} />}
        {passOptions.isStrengthText && <PasswordStrengthMeterText value={inputValues} validationText={passOptions.passStrengthText} strengthText={strengthText} />}
      </div>}

    </div>
};

// New types (phone, number, textarea, choices, dates, range, hidden, consent) render through Field.
const InputField = ({ attributes, isEditor = false }) => legacyTypes.includes(attributes?.inputField?.type ?? 'text')
  ? <LegacyInput attributes={attributes} isEditor={isEditor} />
  : <Field attributes={attributes} isEditor={isEditor} />;

export default InputField;