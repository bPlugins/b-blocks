import { PanelBody, RangeControl, SelectControl, TabPanel, __experimentalUnitControl as UnitControl, __experimentalToggleGroupControl as ToggleGroupControl, __experimentalToggleGroupControlOptionIcon as ToggleGroupControlOptionIcon, Flex } from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';

import { ColorControl, Device, IconLibrary, Label } from '../../../../../../../bpl-tools/Components';
import { ShadowControl } from '../../../../../../../bpl-tools/Components/Deprecated';
import { animationOptions, hAnimationOptions, iterationOptions } from '../../../../utils/options';
import { normalHoverTabs } from '../../../../../utils/options';
import { CenterIcon, LeftIcon, RightIcon } from '../../../../utils/icon';

const General = (props) => {
	const { attributes, setAttributes, updateObj, device } = props;
	const { icon, wrapper, animation } = attributes;
	const { svg, size, color, shadow, hover } = icon;
	const { width, height, alignment = {} } = wrapper;
	return <>
		<PanelBody className='bPlPanelBody' title={__('Icon', 'b-blocks')} initialOpen={true}>
			<IconLibrary value={svg} onChange={val => setAttributes({ icon: { ...icon, svg: val } })} />

			<Flex className='bPlMT20'>
				<Label className='flex2 bPlMB0'>{__('Size', 'b-blocks')}</Label>
				<UnitControl className='flex1' labelPosition='left' value={size} onChange={val => setAttributes({ icon: { ...icon, size: val } })} />
			</Flex>

			<Flex className="bPlMT10" gap={5}>
				<Flex gap={2} className='flex1'><Label className='bPlMB0'>{__('Alignment', 'b-blocks')}</Label><Device /></Flex>
				<ToggleGroupControl className='flex1' __next40pxDefaultSize __nextHasNoMarginBottom isBlock value={alignment?.[device]} onChange={(val) => updateObj('wrapper', val, 'alignment', device)} isDeselectable>
					<ToggleGroupControlOptionIcon label="Left" value="flex-start" icon={LeftIcon} />
					<ToggleGroupControlOptionIcon label="Center" value="center" icon={CenterIcon} />
					<ToggleGroupControlOptionIcon label="Right" value="flex-end" icon={RightIcon} />
				</ToggleGroupControl>
			</Flex>

			<TabPanel className='bPlTabPanel mini bPlMT20' activeClass='activeTab' tabs={normalHoverTabs}>
				{
					tab => <>
						{tab.name === 'normal' && <>
							<ColorControl className='bPlMT20' label={__('Color', 'b-blocks')} value={color} onChange={val => setAttributes({ icon: { ...icon, color: val } })} />

							<ShadowControl className='bPlMT20' label={__('Shadow', 'b-blocks')} value={shadow} onChange={val => setAttributes({ icon: { ...icon, shadow: val } })} type='text' />
						</>}
						{tab.name === 'hover' && <>
							<ColorControl className='bPlMT20' label={__('Color', 'b-blocks')} value={hover?.color} onChange={val => updateObj('icon', val, 'hover', 'color')} />

							<ShadowControl className='bPlMT20' label={__('Shadow', 'b-blocks')} value={hover?.shadow} onChange={val => updateObj('icon', val, 'hover', 'shadow')} type='text' />
						</>}
					</>
				}
			</TabPanel>

		</PanelBody>

		<PanelBody className='bPlPanelBody' title={__('Wrapper / Box', 'b-blocks')} initialOpen={false}>
			<small>{/* translators: %s: icon size, for example 30px */ sprintf(__('Minimum width and height must be greater then %s', 'b-blocks'), size)}</small>

			<UnitControl className='bPlMT15' label={__('Width', 'b-blocks')} labelPosition='left' value={width} onChange={val => setAttributes({ wrapper: { ...wrapper, width: val } })} />

			<UnitControl className='bPlMT20' label={__('Height', 'b-blocks')} labelPosition='left' value={height} onChange={val => setAttributes({ wrapper: { ...wrapper, height: val } })} />
		</PanelBody>

		<PanelBody className='bPlPanelBody' title={__('Animation', 'b-blocks')} initialOpen={false}>

			<TabPanel className='bPlTabPanel mini' activeClass='activeTab' tabs={normalHoverTabs}>
				{
					tab => <>
						{tab.name === 'normal' && <>
							<SelectControl className='bPlMT10' labelPosition='edge' label={__('Animation', 'b-blocks')} options={animationOptions} value={animation.type} onChange={val => updateObj('animation', val, 'type')} />

							<SelectControl className='bPlMT10' labelPosition='edge' label={__('Animation Iteration', 'b-blocks')} options={iterationOptions} value={animation.iteration} onChange={val => updateObj('animation', val, 'iteration')} />

							{animation.iteration == 'number' && <RangeControl className='bPlMT10' label={__('Iteration Count', 'b-blocks')} min={0} max={10} step={1} value={animation.iterationCount} onChange={val => updateObj('animation', val, 'iterationCount')} />}

							<RangeControl className='bPlMT10' label={__('Duration (ms)', 'b-blocks')} min={0} max={20000} step={50} value={animation.duration} onChange={val => updateObj('animation', val, 'duration')} />

							<RangeControl className='bPlMT10' label={__('Delay (ms)', 'b-blocks')} min={0} max={20000} step={50} value={animation.delay} onChange={val => updateObj('animation', val, 'delay')} />
						</>}
						{tab.name === 'hover' && <>
							<SelectControl className='bPlMT10' labelPosition='edge' label={__('Animation', 'b-blocks')} options={hAnimationOptions} value={animation.hover.type} onChange={val => updateObj('animation', val, 'hover', 'type')} />

							<SelectControl className='bPlMT10' labelPosition='edge' label={__('Animation Iteration', 'b-blocks')} options={iterationOptions} value={animation.hover.iteration} onChange={val => updateObj('animation', val, 'hover', 'iteration')} />

							{animation.hover.iteration === 'number' && <RangeControl className='bPlMT10' label={__('Iteration Count', 'b-blocks')} min={0} max={10} step={1} value={animation.hover.iterationCount} onChange={val => updateObj('animation', val, 'hover', 'iterationCount')} />}

							<RangeControl className='bPlMT10' label={__('Duration (ms)', 'b-blocks')} min={0} max={20000} step={50} value={animation.hover.duration} onChange={val => updateObj('animation', val, 'hover', 'duration')} />

							<RangeControl className='bPlMT10' label={__('Delay (ms)', 'b-blocks')} min={0} max={20000} step={50} value={animation.hover.delay} onChange={val => updateObj('animation', val, 'hover', 'delay')} />
						</>}
					</>
				}
			</TabPanel>

		</PanelBody>

		{/* <PanelBody className='bPlPanelBody' title={__('Link', 'b-blocks')} initialOpen={true}>

			<TextControl label={__('Wrapper Link', 'b-blocks')} value={wrapper?.wrapperLink?.url} onChange={val => updateObj('wrapper', val, 'wrapperLink', 'url')} placeholder={__('https://example.com', 'b-blocks')} />

			<ToggleControl className='bPlMT10' checked={wrapper?.wrapperLink?.openInNewTab} value={wrapper?.wrapperLink?.openInNewTab} onChange={val => updateObj('wrapper', val, 'wrapperLink', 'openInNewTab')} label={__('Open In New Tab', 'b-blocks')} />

			<ToggleControl className='bPlMT10' checked={wrapper?.wrapperLink?.nofollow} value={wrapper?.wrapperLink?.nofollow} onChange={val => updateObj('wrapper', val, 'wrapperLink', 'nofollow')} label={__('No Follow', 'b-blocks')} />

		</PanelBody> */}

	</>
}
export default General;