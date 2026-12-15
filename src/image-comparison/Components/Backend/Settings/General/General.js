import { __experimentalInputControl as InputControl, PanelBody, TabPanel, TextControl, ToggleControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

import { BtnGroup, HelpPanel, InlineDetailMediaUpload } from '../../../../../../../bpl-tools/Components';
import { ChangeImageData } from '../../../../../../../bpl-tools/Components/Deprecated';
import { tabController } from '../../../../../../../bpl-tools/utils/functions';

import { beforeAfterImgTab, orientationOptions } from '../../../../utils/options';
import { Notice } from '@wordpress/components';
const General = ({ attributes, setAttributes, updateObj }) => {
	const { beforeImg, afterImg, orientation, isSwap, isLabel, label, beforeLabel, afterLabel, isCap, cap } = attributes;

	return <>
		<HelpPanel slug='before-after-image-compare' docsLink='https://bblockswp.com/docs/image-compare' />

		<PanelBody className='bPlPanelBody' title={__('Image Comparison', 'b-blocks')} initialOpen={true}>

			<BtnGroup className='mb10' label={__('Orientation', 'b-blocks')} options={orientationOptions} value={orientation} onChange={val => updateObj('orientation', val)} isIcon={true} />

			<TabPanel className='bPlTabPanel small mt20' activeClass='activeTab' tabs={beforeAfterImgTab} onSelect={tabController}>{tab => <>
				{'before-img' == tab.name && <>
					<InlineDetailMediaUpload className='mt10' value={beforeImg} onChange={val => updateObj('beforeImg', val)} placeholder={__('Enter Image URL', 'b-blocks')} />

					<ChangeImageData className='mt20' value={beforeImg} onChange={val => updateObj('beforeImg', val)} />
				</>}

				{'after-img' == tab.name && <>
					<InlineDetailMediaUpload className='mt10' value={afterImg} onChange={val => updateObj('afterImg', val)} placeholder={__('Enter Image URL', 'b-blocks')} />

					<ChangeImageData className='mt20' value={afterImg} onChange={val => updateObj('afterImg', val)} />
				</>}
			</>}</TabPanel>

			<ToggleControl className='mt20' label={__('Swap Images', 'b-blocks')} checked={isSwap} onChange={val => setAttributes({ isSwap: val, beforeImg: { ...afterImg }, afterImg: { ...beforeImg } })} />

			<Notice className='mt20' status='info' isDismissible={false}>
				{__('Theme: Slider is a Pro option.', 'b-blocks')}
			</Notice>
		</PanelBody>

		<PanelBody className='bPlPanelBody' title={__('Labels', 'b-blocks')} initialOpen={false}>
			<ToggleControl label={__('Show Labels', 'b-blocks')} checked={isLabel} onChange={val => updateObj('isLabel', val)} />

			{isLabel && <>
				<ToggleControl label={__('Show labels on hover', 'b-blocks')} checked={label.isShowHover} onChange={val => updateObj('label', val, 'isShowHover')} />
				
				<TextControl label={__('Before Label', 'b-blocks')} value={beforeLabel} onChange={val => updateObj('beforeLabel', val)} placeholder={__('Before image label', 'b-blocks')} />

					<TextControl label={__('After Label', 'b-blocks')} value={afterLabel} onChange={val => updateObj('afterLabel', val)} placeholder={__('After image label', 'b-blocks')} />
			</>}
			<Notice className='mt20' status='info' isDismissible={false}>
				{__('Label Position is a Pro option.', 'b-blocks')}
			</Notice>
		</PanelBody>

		<PanelBody className='bPlPanelBody' title={__('Caption', 'b-blocks')} initialOpen={false}>
			<ToggleControl label={__('Show Caption', 'b-blocks')} checked={isCap} onChange={val => updateObj('isCap', val)} />

			{isCap && <InputControl className='mt10' labelPosition='edge' label={__('Caption', 'b-blocks')} value={cap} onChange={val => updateObj("cap", val)} />}

		</PanelBody>

		<PanelBody className='bPlPanelBody' title={__('Options', 'b-blocks')} initialOpen={false}>

			<Notice className='mt20' status='info' isDismissible={false}>
				{__('Default Offset, Move Slider On Click, Move Slider On Mouse Over, Auto Slide, Auto Slide Speed and Stop Slider On Mouse Over are Pro options.', 'b-blocks')}
			</Notice>

		</PanelBody>

		<PanelBody className='bPlPanelBody' title={__('Presets', 'b-blocks')} initialOpen={false}>

			<Notice className='mt20' status='info' isDismissible={false}>
				{__('Rectangle Stroke, Circle Small, Circle Big, Circle Outline, Circle Outline Line None, Capsule Fill, Capsule Stroke, Capsule Tiny Fill Big, Capsule Tiny Stroke Big, Capsule Tiny Fill Small and Capsule Tiny Stroke Small are Pro options.', 'b-blocks')}
			</Notice>

		</PanelBody>
	</>
};

export default General;