
import React from 'react';
import { getPassLength } from '../../utils/functions';
import oldClass from '../../../utils/oldClass';

const PasswordStrengthMeter = ({value}) => {
  const length = getPassLength(value);
  const meterCls = () => {
    switch (length) {
      case 1: return `b-blocks-input-field-veryWeakPass${oldClass('veryWeakPass')}`;
      case 2: return `b-blocks-input-field-weakPass${oldClass('weakPass')}`;
      case 3: return `b-blocks-input-field-mediumPass${oldClass('mediumPass')}`;
      case 4: return `b-blocks-input-field-strongPass${oldClass('strongPass')}`;
      default: return '';
    }
  }
  return <div className='b-blocks-input-field-passStrengthMeter-container'>
      <div className={`b-blocks-input-field-passStrengthMeter ${meterCls()}`}></div>
      <div className={`b-blocks-input-field-passStrengthMeter ${length>1 ? meterCls():''}`}></div>
      <div className={`b-blocks-input-field-passStrengthMeter ${length>2 ? meterCls():''}`}></div>
      <div className={`b-blocks-input-field-passStrengthMeter ${length>3 ? meterCls():''}`}></div>
    </div>
};

export default PasswordStrengthMeter;