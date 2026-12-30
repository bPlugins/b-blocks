import { RangeControl } from "@wordpress/components";
import { __ } from "@wordpress/i18n";
import { updateData } from "../../../../../../../../bpl-tools/utils/functions";
import { BButtonGroup, ColorControl, SolidBackground } from "../../../../../../../../bpl-tools/Components";

import { useState } from "react";


const ShapeStyle = ({ value, onChange }) => {

  const [followTab, setFollowTab] = useState('follow');

  return  <>
      {
        value?.type === 'follow' && <>
          <RangeControl label={__('Cursor Size', 'b-blocks')} labelPosition="edge" value={parseInt(value?.follow?.size) >= 0 ? parseInt(value?.follow?.size) : 40} onChange={val => onChange(updateData(value, val + "px", 'follow', 'size'))} />
          <BButtonGroup label='' value={followTab} onChange={setFollowTab} options={[
            { value: 'follow', label: __("Follow Cursor", 'b-blocks') },
            { value: 'inner', label: __("Inner Cursor", 'b-blocks') }
          ]} />

                {followTab === "follow" && <>

                  <SolidBackground label={__('Cursor Color', 'b-blocks')} value={value?.follow?.followBg ?? "#f59f0b94"} onChange={val => onChange(updateData(value, val, 'follow', 'followBg'))} />

                  <ColorControl label={__('Border Color', 'b-blocks')} value={value?.follow?.followBorderColor ?? "#f59f0b94"} onChange={val => onChange(updateData(value, val, 'follow', 'followBorderColor'))} />

                  <RangeControl label={__('Border Width', 'b-blocks')} value={parseInt(value?.follow?.followBorderWidth) >= 0 ? parseInt(value?.follow?.followBorderWidth) : 1} defaultValue={1} resetFallbackValue={1} min={0} max={10} step={1} onChange={(val) => onChange(updateData(value, val + "px", 'follow', 'followBorderWidth'))} />

                </>}
                {
                  followTab === "inner" && <>
                    <SolidBackground label={__('Cursor Color', 'b-blocks')} value={value?.follow?.innerBg ?? "#f974167c"} onChange={val => onChange(updateData(value, val, 'follow', 'innerBg'))} />

                    <ColorControl label={__('Border Color', 'b-blocks')} value={value?.follow?.innerBorderColor ?? "#f974167c"} onChange={val => onChange(updateData(value, val, 'follow', 'innerBorderColor'))} />

                    <RangeControl label={__('Border Width', 'b-blocks')} value={parseInt(value?.follow?.innerBorderWidth) >= 0 ? parseInt(value?.follow?.innerBorderWidth) : 1} defaultValue={1} resetFallbackValue={1} min={0} max={10} step={1} onChange={(val) => onChange(updateData(value, val + "px", 'follow', 'innerBorderWidth'))} />

                  </>
                }

        </>
      }

      {
        value?.type === 'blob' && <>
          <RangeControl label={__('Blob Size', 'b-blocks')} value={parseInt(value?.blob?.blobSize) >= 0 ? parseInt(value?.blob?.blobSize) : 125} onChange={val => onChange(updateData(value, val, 'blob', 'blobSize'))} min={0} max={600} step={1} />

          <ColorControl label={__('Blob Color', 'b-blocks')} value={value?.blob?.fillColor ?? '#00f0ff'} onChange={val => onChange(updateData(value, val, 'blob', 'fillColor'))} />

        </>
      }

      {
        value?.type === 'dot' && <>
          <RangeControl label={__('Cursor Size', 'b-blocks')} value={Number(value?.dot?.size) >= 0 ? Number(value?.dot?.size) : 12} onChange={val => onChange(updateData(value, val, 'dot', 'size'))} min={0} max={30} step={1} />

          <SolidBackground label={__('Cursor Color', 'b-blocks')} value={value?.dot?.color ?? '#3B82F6'} onChange={val => onChange(updateData(value, val, 'dot', 'color'))} />
        </>
      }

      {
        value?.type === 'elastic' && <>
          <RangeControl label={__('Cursor Size', 'b-blocks')} value={parseInt(value?.elastic?.size) >= 0 ? parseInt(value?.elastic?.size) : 40} onChange={val => onChange(updateData(value, val, 'elastic', 'size'))} min={0} max={150} step={1} />

          <ColorControl label={__('Cursor Color', 'b-blocks')} value={value?.elastic?.color ?? '#EF4444'} onChange={val => onChange(updateData(value, val, 'elastic', 'color'))} />

          <RangeControl label={__('Border Width', 'b-blocks')} value={parseInt(value?.elastic?.borderWidth) >= 0 ? parseInt(value?.elastic?.borderWidth) : 2} onChange={val => onChange(updateData(value, val + "px", 'elastic', 'borderWidth'))} min={1} max={10} step={1} />

        </>
      }
    </>
};

export default ShapeStyle;