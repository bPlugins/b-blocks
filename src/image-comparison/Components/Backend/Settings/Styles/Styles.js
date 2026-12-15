import { __ } from '@wordpress/i18n';
import { withSelect } from '@wordpress/data';
import { Flex, PanelBody, __experimentalUnitControl as UnitControl } from '@wordpress/components';

import { ColorsControl, Device, Typography } from '../../../../../../../bpl-tools/Components';
import { SpaceControl } from '../../../../../../../bpl-tools/Components/Deprecated';

import { emUnit, perUnit, pxUnit, vwUnit } from '../../../../../../../bpl-tools/utils/options';
import { Notice } from '@wordpress/components';

const Styles = ({ attributes, updateObj, device }) => {
    const { styles, width, isLabel, labelTypo, labelColors, labelPadding, isCap, capTypo, capColors, capPadding } = attributes;
    const { container } = styles;
    return <>
        <PanelBody title={__("Container", "b-blocks")} className='bPlPanelBody'>
            <UnitControl label={__('Width:', 'b-blocks')} labelPosition='left' value={width} onChange={val => updateObj("width", val)} units={[pxUnit(), perUnit(), emUnit(), vwUnit()]} />

            <UnitControl className='mt10' label={<Flex>{__('Height:', 'b-blocks')}<Device /></Flex>} value={container.height[device]} onChange={val => updateObj("styles", val, "container", "height", device)} units={[pxUnit(), emUnit(), vwUnit()]} />


        </PanelBody>

        {isLabel && <>
            <PanelBody className='bPlPanelBody' title={__('Labels', 'b-blocks')} initialOpen={false}>

                <Typography value={labelTypo} onChange={val => updateObj('labelTypo', val)} defaults={{ fontSize: { desktop: 15, tablet: 15, mobile: 15 } }} />

                <ColorsControl value={labelColors} onChange={val => updateObj('labelColors', val)} defaults={{ color: '#fff', bg: '#00000080' }} />

                <SpaceControl className='mt20' label={__('Padding:', 'b-blocks')} value={labelPadding} onChange={val => updateObj('labelPadding', val)} defaults={{ vertical: '10px', horizontal: '15px' }} />
            </PanelBody>
        </>}

        {isCap && <>
            <PanelBody className='bPlPanelBody' title={__('Caption', 'b-blocks')} initialOpen={false}>

                <Typography value={capTypo} onChange={val => updateObj('capTypo', val)} defaults={{ fontSize: { desktop: 14, tablet: 14, mobile: 14 } }} />

                <ColorsControl value={capColors} onChange={val => updateObj('capColors', val)} defaults={{ color: '#333', bg: '#f4f4f4' }} />

                <SpaceControl className='mt20' label={__('Padding:', 'b-blocks')} value={capPadding} onChange={val => updateObj('capPadding', val)} defaults={{ vertical: '10px', horizontal: '15px' }} />
            </PanelBody>
        </>}
        <PanelBody className='bPlPanelBody' title={__('Divider', 'b-blocks')} initialOpen={false}>

            <Notice className='mt20' status='info' isDismissible={false}>
                {__('Line Size, Line Color, Handler Color and Icon Color are Pro options.', 'b-blocks')}
            </Notice>
            
        </PanelBody>

    </>
};
export default withSelect((select) => {
    const { getDeviceType } = select('core/editor');

    return {
        device: getDeviceType()?.toLowerCase(),
    };
})(Styles);