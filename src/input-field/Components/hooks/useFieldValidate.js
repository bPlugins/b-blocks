import { useEffect, useState } from "react";
import passValidation from "./useStrongPassValidation";

// Texts shown in the browser, translated by PHP (RegisterBlocks.php formText(), printed as
// window.bBlocksFormText): no @wordpress/i18n here. English is the fallback.
const text = {
  passRules: 'Your password needs %s.',
  passLength: 'at least %s characters',
  passNumber: 'a number',
  passUpper: 'an uppercase letter',
  passLower: 'a lowercase letter',
  passSpecial: 'a special character',
  ...(window.bBlocksFormText || {})
};

export const useFieldValidate = (inputValues, type, errorMessage = {}, isRequired, passwordAttr = {}, validation = {}) => { 
  const { options = {} } = passwordAttr;
  const { errorMessage: validationError} = validation;
  const [message, setMessage] = useState('');
  const [isValid, setIsValid] = useState(false);
  // const setValue = (value) => { 
  const pass = passValidation(inputValues, options?.minLength, options?.isUpperCase, options?.isLowerCase, options?.isNumber, options?.isSpecialChar);
  useEffect(() => {
    // Spaces alone are no answer (the server trims too); a password is kept as typed.
    const value = 'password' === type ? (inputValues || '') : String(inputValues ?? '').trim();
    if (!value && isRequired) {
      setMessage(errorMessage[type].missing);
      setIsValid(true);
    } else if (type === 'email') {
      // The rule of WordPress' is_email() on the server: at least 6 characters, the characters it allows before
      // the @, and a domain of two or more parts made of letters, digits and inner hyphens (no empty part, so no "..").
      if (!(value.length >= 6 && /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~.-]+@([A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?$/.test(value))) {
        setMessage(errorMessage.email.invalid);
        setIsValid(true);
        if (!value) {
          // setMessage(errorMessage.email.missing);
          setIsValid(false);
        }
      } else {
        setMessage('');
        setIsValid(false);
      }
    } else if (type === 'password') {
      if (!pass && !options.isWeek) {
        if (options.validationText === 'default') {
          // Only the rules turned on for this field.
          const rules = [
            Number(options.minLength) > 0 && text.passLength.replace('%s', options.minLength),
            options.isNumber && text.passNumber,
            options.isUpperCase && text.passUpper,
            options.isLowerCase && text.passLower,
            options.isSpecialChar && text.passSpecial
          ].filter(Boolean);
          setMessage(text.passRules.replace('%s', rules.join(', ')));
        } else {
          setMessage(validationError.password.customValidation);
        }
        setIsValid(true);
      } else {
        setMessage('');
        setIsValid(false);
      }
    } else {
      setMessage('');
      setIsValid(false);
    }
  }, [pass, isRequired, type, inputValues]);

 
  // }
  return {
    message,
    isValid
  }
}