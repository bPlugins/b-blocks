import { Flex, PanelBody, PanelRow, SelectControl, __experimentalToggleGroupControl as ToggleGroupControl, __experimentalToggleGroupControlOptionIcon as ToggleGroupControlOptionIcon, __experimentalUnitControl as UnitControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { Device, Label } from '../../../../../../../bpl-tools/Components';
import { AlignCenterIcon, AlignEndIcon, AlignStartIcon, AlignStretchIcon, arrowDownIcon, arrowLeftIcon, arrowRightIcon, arrowUpIcon, FlexCenterIcon, FlexEndIcon, FlexStartIcon, NoWrapIcon, SpaceAroundIcon, SpaceBetweenIcon, SpaceEvenlyIcon, WrapIcon, WrapReverseIcon } from '../../../../utils/icon';
import { emUnit, pxUnit, vhUnit } from '../../../../../../../bpl-tools/utils/options';

const Layout = (props) => {
    const { attributes, setAttributes, updateObj, device } = props;
    const { layout, heightType, columnGap, height } = attributes;

    const rotateVal = (layout[device]?.direction === 'column' || layout[device]?.direction === 'column-reverse') ? { style: { rotate: '90deg' } } : {}

    const heightTypes = [
        { label: __('Auto', 'b-blocks'), value: 'auto' },
        { label: __('Window Height (100%)', 'b-blocks'), value: 'window' },
        { label: __('Custom', 'b-blocks'), value: 'custom' }
    ];

    const columnVal = ['column', 'column-reverse'];
    return <PanelBody className='bPlPanelBody' title={__('Layout', 'b-blocks')} initialOpen={true}>

        <PanelRow className='bPlMT20'>
            <Label className=''>{__('Height:', 'b-blocks')}</Label>
            <SelectControl value={heightType} onChange={val => {
                setAttributes({ heightType: val, height: 'window' === val ? '100vh' : 'auto' === val ? 'auto' : 'initial' })
            }} options={heightTypes} />
        </PanelRow>

        {'custom' === heightType && <UnitControl className='bPlMT10' label={__('Min Height:', 'b-blocks')} labelPosition='left' value={height} onChange={val => setAttributes({ height: val })} units={[pxUnit(), emUnit(), vhUnit()]} />}

        {/* Flex */}
        {layout.type === 'flex' && <>
            <Label className='flex1 bPlMT10'>{<Flex justify='flex-start' gap={0}>{__('Direction', 'b-blocks')} <Device /></Flex>}</Label>
            <ToggleGroupControl className='flex1' size='small' style={{ padding: '2px' }} __next40pxDefaultSize __nextHasNoMarginBottom isBlock isDeselectable value={layout[device]?.direction} onChange={(val) => updateObj('layout', val, device, 'direction')}>

                <ToggleGroupControlOptionIcon label={__('Row', 'b-blocks')} value="row" icon={arrowRightIcon} />
                <ToggleGroupControlOptionIcon label={__('Column', 'b-blocks')} value="column" icon={arrowDownIcon} />
                <ToggleGroupControlOptionIcon label={__('Row Reverse', 'b-blocks')} value="row-reverse" icon={arrowLeftIcon} />
                <ToggleGroupControlOptionIcon label={__('Column Reverse', 'b-blocks')} value="column-reverse" icon={arrowUpIcon} />

            </ToggleGroupControl>

            <Label><Flex>{__('Justify Content', 'b-blocks')} <Device /></Flex></Label>
            <ToggleGroupControl className='flex1' size='small' style={{ padding: '2px' }} __next40pxDefaultSize __nextHasNoMarginBottom isBlock isDeselectable value={layout[device]?.justify} onChange={(val) => updateObj('layout', val, device, 'justify')}>

                <ToggleGroupControlOptionIcon label={__('Start', 'b-blocks')} value="flex-start" icon={<FlexStartIcon {...rotateVal} />} />
                <ToggleGroupControlOptionIcon label={__('Center', 'b-blocks')} value="center" icon={<FlexCenterIcon {...rotateVal} />} />
                <ToggleGroupControlOptionIcon label={__('End', 'b-blocks')} value="flex-end" icon={<FlexEndIcon {...rotateVal} />} />
                <ToggleGroupControlOptionIcon label={__('Space Between', 'b-blocks')} value="space-between" icon={<SpaceBetweenIcon {...rotateVal} />} />
                <ToggleGroupControlOptionIcon label={__('Space Around', 'b-blocks')} value="space-around" icon={<SpaceAroundIcon {...rotateVal} />} />
                <ToggleGroupControlOptionIcon label={__('Space Evenly', 'b-blocks')} value="space-evenly" icon={<SpaceEvenlyIcon {...rotateVal} />} />

            </ToggleGroupControl>

            <Label className='flex1 bPlMT10'>{<Flex justify='flex-start' gap={0}>{__('Align Items', 'b-blocks')} <Device /></Flex>}</Label>
            <ToggleGroupControl className='flex1' size='small' style={{ padding: '2px' }} __next40pxDefaultSize __nextHasNoMarginBottom isBlock isDeselectable value={layout[device]?.alignItems} onChange={(val) => updateObj('layout', val, device, 'alignItems')}>

                <ToggleGroupControlOptionIcon label={__('Start', 'b-blocks')} value="flex-start" icon={<AlignStartIcon style={{ rotate: layout[device]?.direction === 'column' || layout[device]?.direction === 'column-reverse' ? '-90deg' : '0deg' }} />} />
                <ToggleGroupControlOptionIcon label={__('Center', 'b-blocks')} value="center" icon={<AlignCenterIcon style={{ rotate: layout[device]?.direction === 'column' || layout[device]?.direction === 'column-reverse' ? '-90deg' : '0deg' }} />} />
                <ToggleGroupControlOptionIcon label={__('End', 'b-blocks')} value="flex-end" icon={<AlignEndIcon style={{ rotate: layout[device]?.direction === 'column' || layout[device]?.direction === 'column-reverse' ? '-90deg' : '0deg' }} />} />
                <ToggleGroupControlOptionIcon label={__('Stretch', 'b-blocks')} value="stretch" icon={<AlignStretchIcon style={{ rotate: layout[device]?.direction === 'column' || layout[device]?.direction === 'column-reverse' ? '-90deg' : '0deg' }} />} />

            </ToggleGroupControl>

            {!columnVal.includes(layout[device]?.direction) &&
                <Flex align="center" className="bPlMT10">
                    <Label className='flex1'>{<Flex gap={0}>{__('Wrap', 'b-blocks')} <Device /></Flex>}</Label>
                    <ToggleGroupControl className='flex1' style={{ padding: '2px' }} __next40pxDefaultSize __nextHasNoMarginBottom isBlock isDeselectable value={layout[device]?.wrap} onChange={(val) => updateObj('layout', val, device, 'wrap')}>

                        <ToggleGroupControlOptionIcon label={__('No Wrap', 'b-blocks')} value="nowrap" icon={<NoWrapIcon />} />
                        <ToggleGroupControlOptionIcon label={__('Wrap', 'b-blocks')} value="wrap" icon={<WrapIcon />} />
                        <ToggleGroupControlOptionIcon label={__('Wrap Reverse', 'b-blocks')} value="wrap-reverse" icon={<WrapReverseIcon />} />

                    </ToggleGroupControl>
                </Flex>}
            <Flex className="bPlMT10">
                <Label className='bPlMB0 flex2'>{<Flex gap={5} justify='flex-start'>{__('Gap:', 'b-blocks')}<Device /></Flex>}</Label>
                {device === 'desktop' && <UnitControl className='flex1' labelPosition='left' value={columnGap} onChange={val => setAttributes({ columnGap: val })} units={[pxUnit()]} />}
                {
                    device !== 'desktop' && <UnitControl className='flex1' labelPosition='left' value={layout[device]?.columnGap} onChange={val => updateObj('layout', val, device, 'columnGap')} units={[pxUnit()]} />
                }
            </Flex>
            {
                (layout[device]?.wrap !== 'nowrap' && layout[device]?.wrap !== '') && <>
                    <Label><Flex>{__('Align Content', 'b-blocks')} <Device /></Flex></Label>
                    <ToggleGroupControl className='flex1' size='small' style={{ padding: '2px' }} __next40pxDefaultSize __nextHasNoMarginBottom isBlock isDeselectable value={layout[device]?.alignContent} onChange={(val) => updateObj('layout', val, device, 'alignContent')}>

                        <ToggleGroupControlOptionIcon label={__('Start', 'b-blocks')} value="flex-start" icon={<FlexStartIcon {...rotateVal} />} />
                        <ToggleGroupControlOptionIcon label={__('Center', 'b-blocks')} value="center" icon={<FlexCenterIcon {...rotateVal} />} />
                        <ToggleGroupControlOptionIcon label={__('End', 'b-blocks')} value="flex-end" icon={<FlexEndIcon {...rotateVal} />} />
                        <ToggleGroupControlOptionIcon label={__('Space Between', 'b-blocks')} value="space-between" icon={<SpaceBetweenIcon {...rotateVal} />} />
                        <ToggleGroupControlOptionIcon label={__('Space Around', 'b-blocks')} value="space-around" icon={<SpaceAroundIcon {...rotateVal} />} />
                        <ToggleGroupControlOptionIcon label={__('Space Evenly', 'b-blocks')} value="space-evenly" icon={<SpaceEvenlyIcon {...rotateVal} />} />

                    </ToggleGroupControl>
                </>
            }
        </>}

    </PanelBody>
};

export default Layout;