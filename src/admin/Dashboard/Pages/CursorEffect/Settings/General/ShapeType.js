import { __ } from '@wordpress/i18n';
import { Flex, RangeControl, SelectControl } from '@wordpress/components';

import { Label } from '../../../../../../../../bpl-tools/Components';
import { updateData } from '../../../../../../../../bpl-tools/utils/functions';

import { cursorOptions } from '../../utils/options';

const ShapeType = ({ value, onChange }) => {
  return (
    <>
      <Flex align='center'>
        <Label className=''>{__('Select Shape Type', 'b-blocks')}</Label>
        <SelectControl className='bPlMT10' label="" labelPosition='edge' options={cursorOptions} value={value?.type} onChange={(val) => onChange(updateData(value, val, 'type'))} />
      </Flex>

      {value?.type === "follow" && <>
        <RangeControl label={__('Cursor Duration', 'b-blocks')} value={value?.follow?.duration >= 0 ? value?.follow?.duration : 0.6} defaultValue={0.6} resetFallbackValue={0.6} min={0} max={5} step={0.1} onChange={(val) => onChange(updateData(value, val, 'follow', 'duration'))} />

        <RangeControl label={__('Inner Cursor Duration', 'b-blocks')} value={value?.follow?.innerDuration >= 0 ? value?.follow?.innerDuration : 0.1} defaultValue={0.1} resetFallbackValue={0.1} min={0} max={5} step={0.1} onChange={(val) => onChange(updateData(value, val, 'follow', 'innerDuration'))} />
      </>}

      {
        value?.type === "blob" && <>

          <SelectControl label={__('Blob Type', 'b-blocks')} labelPosition='edge' value={value?.blob?.blobType || 'circle'} onChange={(val) => onChange(updateData(value, val, 'blob', 'blobType'))} options={[{ label: __('Circle', 'b-blocks'), value: 'circle' }, { label: __('Square', 'b-blocks'), value: 'square' }]} />
        </>
      }

      {value?.type === "dot" && <>
        <RangeControl label={__('Cursor Duration', 'b-blocks')} value={value?.dot?.duration >= 0 ? value?.dot?.duration : 0.1} defaultValue={0.1} resetFallbackValue={0.1} min={0} max={5} step={0.1} onChange={(val) => onChange(updateData(value, val, 'dot', 'duration'))} />
      </>}

      {
        value?.type === "elastic" && <>
          <RangeControl label={__('Cursor Duration', 'b-blocks')} value={value?.elastic?.duration >= 0 ? value?.elastic?.duration : 0.5} defaultValue={0.5} resetFallbackValue={0.5} min={0} max={5} step={0.1} onChange={(val) => onChange(updateData(value, val, 'elastic', 'duration'))} />

          <RangeControl label={__('Inner Cursor Duration', 'b-blocks')} value={value?.elastic?.innerDuration >= 0 ? value?.elastic?.innerDuration : 0.1} defaultValue={0.1} resetFallbackValue={0.1} min={0} max={5} step={0.1} onChange={(val) => onChange(updateData(value, val, 'elastic', 'innerDuration'))} />
        </>
      }
    </>
  );
};

export default ShapeType;
