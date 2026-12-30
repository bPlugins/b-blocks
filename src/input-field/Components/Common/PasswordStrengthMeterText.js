import { getPassLength } from "../../utils/functions";
import oldClass from '../../../utils/oldClass';

// Default texts, translated by PHP (RegisterBlocks.php formText(), printed as window.bBlocksFormText).
const text = {
  strengthVeryWeak: 'Very Weak',
  strengthWeak: 'Weak Password',
  strengthMedium: 'Medium Password',
  strengthStrong: 'Strong Password',
  ...(window.bBlocksFormText || {})
};

const PasswordStrengthMeterText = ({ value, validationText, strengthText }) => {
  const length = getPassLength(value);
  const strengthKey = ['veryWeak', 'weak', 'medium', 'strong'];
  const defaultText = { veryWeak: text.strengthVeryWeak, weak: text.strengthWeak, medium: text.strengthMedium, strong: text.strengthStrong };

  const textObj = (strength) => {
    const strengthValue = validationText === 'default' ? defaultText : strengthText;
    return strengthValue[strengthKey[strength]];
  }
  
  return length>0 && <div className="b-blocks-input-field-passStrengthMeterText-container">
    <div className={`b-blocks-input-field-passStrengthMeterText b-blocks-input-field-${strengthKey[length-1]}Pass${oldClass(`${strengthKey[length-1]}Pass`)}`}>{textObj(length-1)}</div>
    </div>
};

export default PasswordStrengthMeterText;