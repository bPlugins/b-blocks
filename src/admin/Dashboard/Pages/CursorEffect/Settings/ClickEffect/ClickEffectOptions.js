import { cursorEffectsOptions } from '../../utils/options';
import { SelectControl } from '@wordpress/components';

const ClickEffectOptions = ({ value, onChange }) => {
  return <>

    <SelectControl className='bPlMT10' label="Effect Type" labelPosition='edge' value={value?.type} onChange={(val) => onChange({ ...value, type: val })} options={cursorEffectsOptions} />
    </>
};

export default ClickEffectOptions;