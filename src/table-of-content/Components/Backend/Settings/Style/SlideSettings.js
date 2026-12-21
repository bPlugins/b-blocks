import { PanelBody, TabPanel } from '@wordpress/components';
import { withSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';

import { ColorControl, Device } from '../../../../../../../bpl-tools/Components';
import { tabController, updateData } from '../../../../../../../bpl-tools/utils/functions';
import { normalHoverTabs } from '../../../../../../../bpl-tools/utils/options';
import { colorOptions } from '../../../../utils/options';

import RangeUnitControl from '../../Panel/RangeUnitControl/RangeUnitControl';

const SlideSettings = ({ attributes, setAttributes, device }) => {
	const { slideTitle, slideList, boxList } = attributes;
	return <>
		<PanelBody className='bPlPanelBody' title={__('Slide', 'b-blocks')} initialOpen={true}>
			<strong style={{ marginBottom: '15px', color: 'gray' }}>Heading</strong>
			<ColorControl
				label={__('Title Color', 'b-blocks')}
				value={slideTitle.titleColor}
				colors={colorOptions}
				onChange={(value) =>
					setAttributes({
						slideTitle: { ...slideTitle, titleColor: value },
					})
				}
			/>
			<ColorControl
				label={__('Bar Color', 'b-blocks')}
				value={slideTitle.slideBarColor}
				colors={colorOptions}
				onChange={(value) =>
					setAttributes({
						slideTitle: { ...slideTitle, slideBarColor: value },
					})
				}
			/>

			<div style={{ marginTop: '10px' }}>
				<div style={{ marginTop: '10px' }} className='bBlocksTocPanelPosition'>
					<Device className='bBlocksTocDevicePosition' style={{ left: '70px' }} />
					<RangeUnitControl
						label={__('Space Top', 'b-blocks')}
						value={slideTitle.space[device]}
						min={0}
						step={1}
						max={slideTitle.space[device].includes('%') ? 100 : 200}
						onChange={(value) =>
							setAttributes({
								slideTitle: updateData(slideTitle, value, 'space', device),
							})
						}
					/>
				</div>

				<div style={{ marginTop: '10px' }} className='bBlocksTocPanelPosition'>
					<Device className='bBlocksTocDevicePosition' style={{ left: '90px' }} />
					<RangeUnitControl
						label={__('Space Bottom', 'b-blocks')}
						value={slideTitle.spaceBottom[device]}
						min={0}
						step={1}
						max={slideTitle.spaceBottom[device].includes('%') ? 100 : 200}
						onChange={(value) =>
							setAttributes({
								slideTitle: updateData(slideTitle, value, 'spaceBottom', device),
							})
						}
					/>
				</div>
			</div>

			<div
				style={{
					marginTop: '10px',
					borderTop: '1px solid #ccc',
					paddingTop: '10px',
				}}
			>
				<strong style={{ marginBottom: '15px', color: 'gray' }}>List Item</strong>
				<div style={{ marginTop: '10px' }} className='bBlocksTocPanelPosition'>
					<Device className='bBlocksTocDevicePosition' style={{ left: '110px' }} />
					<RangeUnitControl
						label={__('List Space Bottom', 'b-blocks')}
						value={slideList.space[device]}
						min={0}
						max={slideList.space[device].includes('%') ? 100 : 200}
						onChange={(value) =>
							setAttributes({
								slideList: updateData(slideList, value, 'space', device),
							})
						}
					/>
				</div>
				<div style={{ marginTop: '10px' }} className='bBlocksTocPanelPosition'>
					<Device className='bBlocksTocDevicePosition' style={{ left: '90px' }} />
					<RangeUnitControl
						label={__('List Font Size', 'b-blocks')}
						value={slideList.fontSize[device]}
						min={0}
						max={slideList.fontSize[device].includes('%') ? 100 : 200}
						onChange={(value) =>
							setAttributes({
								slideList: updateData(slideList, value, 'fontSize', device),
							})
						}
					/>
				</div>
			</div>
			<TabPanel className='bPlTabPanel' activeClass='activeTab' tabs={normalHoverTabs} onSelect={tabController}>
				{
					tab => <>
						{
							tab.name === 'normal' && <>
								<ColorControl
									label={__('Text Color', 'b-blocks')}
									value={boxList.nTxtColor}
									colors={[
										{ name: 'Purple', color: '#9C27B0' },
										{ name: 'Gray', color: '#9E9E9E' },
										{ name: 'Pink', color: '#E91E63' },
										{ name: 'Orange', color: '#F57C00' },
										{ name: 'Lime', color: '#CDDC39' },
										{ name: 'Brown', color: '#795548' },
									]}
									onChange={(value) =>
										setAttributes({
											boxList: updateData(boxList, value, 'nTxtColor'),
										})
									}
								/>
								<ColorControl
									label={__('Bar Color', 'b-blocks')}
									value={boxList.nBarColor}
									defaults='#b0aeb1'
									colors={[
										{ name: 'Purple', color: '#9C27B0' },
										{ name: 'Gray', color: '#9E9E9E' },
										{ name: 'Pink', color: '#E91E63' },
										{ name: 'Orange', color: '#F57C00' },
										{ name: 'Lime', color: '#CDDC39' },
										{ name: 'Brown', color: '#795548' },
									]}
									onChange={(value) =>
										setAttributes({
											boxList: updateData(boxList, value, 'nBarColor'),
										})
									}
								/>
							</>
						}
						{
							tab.name === 'hover' && <>
								<ColorControl
									label={__('Text Color', 'b-blocks')}
									value={boxList.hTxtColor}
									colors={[
										{ name: 'Purple', color: '#9C27B0' },
										{ name: 'Gray', color: '#9E9E9E' },
										{ name: 'Pink', color: '#E91E63' },
										{ name: 'Orange', color: '#F57C00' },
										{ name: 'Lime', color: '#CDDC39' },
										{ name: 'Brown', color: '#795548' },
									]}
									onChange={(value) =>
										setAttributes({
											boxList: updateData(boxList, value, 'hTxtColor'),
										})
									}
								/>
								<ColorControl
									label={__('Bar Color', 'b-blocks')}
									value={boxList.hBarColor}
									defaults='#b0aeb1'
									colors={[
										{ name: 'Purple', color: '#9C27B0' },
										{ name: 'Gray', color: '#9E9E9E' },
										{ name: 'Pink', color: '#E91E63' },
										{ name: 'Orange', color: '#F57C00' },
										{ name: 'Lime', color: '#CDDC39' },
										{ name: 'Brown', color: '#795548' },
									]}
									onChange={(value) =>
										setAttributes({
											boxList: updateData(boxList, value, 'hBarColor'),
										})
									}
								/>
							</>
						}
					</>
				}
			</TabPanel>
		</PanelBody>
	</>
};

export default withSelect((select) => {
	return {
		device: select('core/edit-post').__experimentalGetPreviewDeviceType()?.toLowerCase(),
	};
})(SlideSettings);
