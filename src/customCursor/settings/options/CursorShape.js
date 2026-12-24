import { RangeControl, SelectControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

import { updateData } from '../../../../../bpl-tools/utils/functions';

import { cursorOptions } from '../../utils/options';

const CursorShape = (props) => {
  const { value = {}, onChange } = props;

  return <>
    <SelectControl className='bPlMT10' label={__('Cursor Shape', 'b-blocks')} labelPosition='edge' value={value?.type || ""} onChange={(val) => onChange(updateData(value, val, 'type'))} options={cursorOptions} />
    {value?.type === "follow" && <>
      <RangeControl label={__('Cursor Duration', 'b-blocks')} value={value?.follow?.duration >= 0 ? value?.follow?.duration : 0.6} resetFallbackValue={0.6} min={0} max={5} step={0.1} onChange={(val) => onChange(updateData(value, val, 'follow', 'duration'))} />

      <RangeControl label={__('Inner Cursor Duration', 'b-blocks')} value={value?.follow?.innerDuration >= 0 ? value?.follow?.innerDuration : 0.1} resetFallbackValue={0.1} min={0} max={5} step={0.1} onChange={(val) => onChange(updateData(value, val, 'follow', 'innerDuration'))} />
    </>}

    {
      value?.type === "blob" && <>

        <SelectControl label={__('Blob Type', 'b-blocks')} labelPosition='edge' value={value?.blob?.blobType || 'circle'} onChange={(val) => onChange(updateData(value, val, 'blob', 'blobType'))} options={[{ label: __('Circle', 'b-blocks'), value: 'circle' }, { label: __('Square', 'b-blocks'), value: 'square' }]} />
      </>
    }

    {value?.type === "dot" && <>
      <RangeControl label={__('Cursor Duration', 'b-blocks')} value={value?.dot?.duration >= 0 ? value?.dot?.duration : 0.1} resetFallbackValue={0.1} min={0} max={5} step={0.1} onChange={(val) => onChange(updateData(value, val, 'dot', 'duration'))} />
    </>}

    {
      value?.type === "elastic" && <>
        <RangeControl label={__('Cursor Duration', 'b-blocks')} value={value?.elastic?.duration >= 0 ? value?.elastic?.duration : 0.5} resetFallbackValue={0.5} min={0} max={5} step={0.1} onChange={(val) => onChange(updateData(value, val, 'elastic', 'duration'))} />

        <RangeControl label={__('Inner Cursor Duration', 'b-blocks')} value={value?.elastic?.innerDuration >= 0 ? value?.elastic?.innerDuration : 0.1} resetFallbackValue={0.1} min={0} max={5} step={0.1} onChange={(val) => onChange(updateData(value, val, 'elastic', 'innerDuration'))} />
      </>
    }

  </>
};

export default CursorShape;