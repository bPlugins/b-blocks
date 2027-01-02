import { __ } from '@wordpress/i18n';
import { InspectorControls, AlignmentToolbar, BlockControls } from '@wordpress/block-editor';
import { TabPanel, PanelBody, TextControl, ToggleControl, SelectControl, RangeControl, __experimentalUnitControl as UnitControl, Notice } from '@wordpress/components';

import { Label, ColorControl, HelpPanel, InlineMediaUpload } from '../../../../../../bpl-tools/Components';

import { pxUnit, perUnit, emUnit } from '../../../../../../bpl-tools/utils/options';
import { tabController } from '../../../../../../bpl-tools/utils/functions';
import { primaryColor, secondaryColor } from '../../../../../../bpl-tools/utils/data';

import { pluginSlug } from '../../../../utils/data';
import { generalStyleTabs } from '../../../../utils/options';

const Settings = ({ attributes, setAttributes, animationIds = [] }) => {
	const { playerAlign, file, isControls, isAutoplay, isLoop, isHover = false, mode = 'normal', direction = 1, count = 0, speed = 1, intermission = 0, renderer = '', link, isLinkInNewTab = false, width, background, controlsHeight, controlsBG, controlsIconColor, controlsIconHoverColor, controlsIconActiveColor, controlsTrackColor, controlsThumbColor, activeAnimationId = '', isSeeker = true } = attributes;

	const panelBodyIF = {
		className: 'bPlPanelBody',
		initialOpen: false
	}

	return <>
		<InspectorControls>
			<HelpPanel slug={pluginSlug} docsLink='https://bblockswp.com/docs/' />
			<TabPanel className='bPlTabPanel' activeClass='activeTab' tabs={generalStyleTabs} onSelect={tabController}>{tab => <>
				{'general' == tab.name && <>

					<PanelBody className='bPlPanelBody' title={__('Player', 'b-blocks')}>
						<Label className='bPlMB5'>{__('Lottie file url:', 'b-blocks')}</Label>

						<InlineMediaUpload value={file} types={['application/json']} onChange={val => setAttributes({ file: val, activeAnimationId: '' })} placeholder={__('Enter lottie file url', 'b-blocks')} />
						<small>{__('Support only .json or .lottie file!', 'b-blocks')}</small>
						{!window.bBlocksGlobal?.canUnfilteredHtml && <Notice className='bPlMT10' status='info' isDismissible={false}>{__('Your role can use files of this site only. The address of a file on another site is removed when you save, and expressions (code) are removed from an animation when you upload it.', 'b-blocks')}</Notice>}

						<ToggleControl className='bPlMT20' label={__('Show Controls', 'b-blocks')} checked={isControls} onChange={val => setAttributes({ isControls: val })} />

						{isControls && <ToggleControl className='bPlMT10' label={__('Show Seek Bar', 'b-blocks')} checked={isSeeker} onChange={val => setAttributes({ isSeeker: val })} />}

						<ToggleControl className='bPlMT10' label={__('Enable Autoplay', 'b-blocks')} checked={isAutoplay} onChange={val => setAttributes({ isAutoplay: val })} />

						<ToggleControl className='bPlMT10' label={__('Enable Loop', 'b-blocks')} checked={isLoop} onChange={val => setAttributes({ isLoop: val })} />

						<ToggleControl className='bPlMT10' label={__('Enable Hover', 'b-blocks')} checked={isHover} onChange={val => setAttributes({ isHover: val })} help={__('Plays the animation while the pointer is over it.', 'b-blocks')} />

						<SelectControl className='bPlMT20' label={__('Mode:', 'b-blocks')} labelPosition='edge' value={mode} onChange={val => setAttributes({ mode: val })} options={[{ label: __('Normal', 'b-blocks'), value: 'normal' }, { label: __('Bounce', 'b-blocks'), value: 'bounce' }]} />

						<SelectControl className='bPlMT20' label={__('Direction:', 'b-blocks')} labelPosition='edge' value={direction} onChange={val => setAttributes({ direction: parseInt(val) })} options={[{ label: __('Forward', 'b-blocks'), value: 1 }, { label: __('Backward', 'b-blocks'), value: -1 }]} />

						<RangeControl className='bPlMT20' label={__('Count (Set 0 to infinite):', 'b-blocks')} value={count} onChange={val => setAttributes({ count: val })} min={0} max={50} step={1} />

						<RangeControl className='bPlMT20' label={__('Speed:', 'b-blocks')} value={speed} onChange={val => setAttributes({ speed: val })} min={0.01} max={20} step={.01} />

						<RangeControl className='bPlMT20' label={__('Interval (s):', 'b-blocks')} value={intermission} onChange={val => setAttributes({ intermission: val })} min={0} max={20} step={.01} />

						<SelectControl className='bPlMT20' label={__('Renderer:', 'b-blocks')} labelPosition='edge' value={renderer} onChange={val => setAttributes({ renderer: val })} options={[{ label: __('SVG', 'b-blocks'), value: '' }, { label: __('Canvas', 'b-blocks'), value: 'canvas' }]} help={__('Canvas can be faster for large or complex animations.', 'b-blocks')} />

						{1 < animationIds.length && <SelectControl className='bPlMT20' label={__('Animation:', 'b-blocks')} value={activeAnimationId} onChange={val => setAttributes({ activeAnimationId: val })} options={[{ label: __('First', 'b-blocks'), value: '' }, ...animationIds.map(animationId => ({ label: animationId, value: animationId }))]} help={__('This .lottie file holds several animations. Choose the one to play.', 'b-blocks')} />}

						<Label>{__('Link the player:', 'b-blocks')}</Label>
						<TextControl value={link} onChange={val => setAttributes({ link: val })} />
						<small>{__('If you want to link the player, enter the link here. Otherwise, leave as blank.', 'b-blocks')}</small>

						{link && <ToggleControl className='bPlMT20' label={__('Open link in a new tab', 'b-blocks')} checked={isLinkInNewTab} onChange={val => setAttributes({ isLinkInNewTab: val })} />}
					</PanelBody>

				</>}

				{'style' == tab.name && <>
					<PanelBody className='bPlPanelBody' title={__('Player', 'b-blocks')}>
						<UnitControl label={__('Width:', 'b-blocks')} labelPosition='left' value={width} onChange={val => setAttributes({ width: val })} units={[pxUnit(), perUnit(), emUnit()]} />

						<ColorControl label={__('Background Color:', 'b-blocks')} value={background} onChange={val => setAttributes({ background: val })} defaultColor='#0000' />
					</PanelBody>

					{isControls && <PanelBody title={__('Controls', 'b-blocks')}{...panelBodyIF}>
						<UnitControl label={__('Height:', 'b-blocks')} labelPosition='left' value={controlsHeight} onChange={val => setAttributes({ controlsHeight: val })} units={[pxUnit(), perUnit(), emUnit()]} />

						<ColorControl label={__('Background Color:', 'b-blocks')} value={controlsBG} onChange={val => setAttributes({ controlsBG: val })} defaultColor='#0000' />

						<ColorControl label={__('Icons Color:', 'b-blocks')} value={controlsIconColor} onChange={val => setAttributes({ controlsIconColor: val })} defaultColor={primaryColor} />

						<ColorControl label={__('Icons Hover Color:', 'b-blocks')} value={controlsIconHoverColor} onChange={val => setAttributes({ controlsIconHoverColor: val })} defaultColor={secondaryColor} />

						<ColorControl label={__('Icons Active Color:', 'b-blocks')} value={controlsIconActiveColor} onChange={val => setAttributes({ controlsIconActiveColor: val })} defaultColor={secondaryColor} />

						<ColorControl label={__('Track Color:', 'b-blocks')} value={controlsTrackColor} onChange={val => setAttributes({ controlsTrackColor: val })} defaultColor={secondaryColor} />

						<ColorControl label={__('Thumb Color:', 'b-blocks')} value={controlsThumbColor} onChange={val => setAttributes({ controlsThumbColor: val })} defaultColor={primaryColor} />
					</PanelBody>}

				</>}
			</>}</TabPanel>
		</InspectorControls>

		<BlockControls>
			<AlignmentToolbar value={playerAlign} onChange={val => setAttributes({ playerAlign: val })} describedBy={__('Player Alignment', 'b-blocks')} alignmentControls={[
				{ title: __('Player in left', 'b-blocks'), align: 'left', icon: 'align-left' },
				{ title: __('Player in center', 'b-blocks'), align: 'center', icon: 'align-center' },
				{ title: __('Player in right', 'b-blocks'), align: 'right', icon: 'align-right' }
			]} />
		</BlockControls>
	</>;
};
export default Settings;