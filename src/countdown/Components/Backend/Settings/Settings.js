import { __ } from '@wordpress/i18n';
import { AlignmentToolbar, BlockControls, InspectorControls } from '@wordpress/block-editor';
import { Button, PanelBody, ToggleControl, __experimentalUnitControl as UnitControl, DateTimePicker, SelectControl, PanelRow, TabPanel, RangeControl } from '@wordpress/components';

import { Label, Background, ColorControl, Typography, HelpPanel } from '../../../../../../bpl-tools/Components';
import { BorderControl, SpaceControl, ShadowControl } from '../../../../../../bpl-tools/Components/Deprecated';
import { tabController } from '../../../../../../bpl-tools/utils/functions';
import { pxUnit, perUnit, emUnit, remUnit } from '../../../../../../bpl-tools/utils/options';
import { gradient, primaryColor } from '../../../../../../bpl-tools/utils/data';

import { pluginSlug, countdownDocs } from '../../../../utils/data';
import { generalStyleTabs, flexPos } from '../../../../utils/options';
import { layouts, sepTypes } from '../../../utils/options';
import { Notice } from '@wordpress/components';

const Settings = ({ attributes, setAttributes }) => {
	const { destDate, layout, isResponsive, boxIsInline, boxPosition, isLabels, isDays, isHours, isMinutes, isSeconds, prefixText = '', suffixButtonText = '', width, background, padding, shadow, alignment, boxBG, boxWidth, boxHeight, boxSpace, boxBorder, boxShadow, digitTypo, digitColor, labelTypo, labelColor, isDaysSingleStyle = false, daysBG, daysDigitColor, daysLabelColor, isHoursSingleStyle = false, hoursBG, hoursDigitColor, hoursLabelColor, isMinutesSingleStyle = false, minutesBG, minutesDigitColor, minutesLabelColor, isSecondsSingleStyle = false, secondsBG, secondsDigitColor, secondsLabelColor, isSep, sepType, sepSize, sepColor } = attributes;

	return <>
		<InspectorControls>
			<HelpPanel slug={pluginSlug} docsLink={countdownDocs} />
			<TabPanel className='bPlTabPanel' activeClass='activeTab' tabs={generalStyleTabs} onSelect={() => tabController()}>{tab => <>
				{'general' == tab.name && <>

					<PanelBody className='bPlPanelBody' title={__('Countdown Settings', 'b-blocks')}>
						<Label className='mb5'>{__('Destination Date:', 'b-blocks')}</Label>
						<DateTimePicker currentDate={destDate} onChange={val => setAttributes({ destDate: val })} is12Hour={true} />
					</PanelBody>


					<PanelBody className='bPlPanelBody' title={__('Layout Settings', 'b-blocks')} initialOpen={false}>
						<PanelRow>
							<Label className=''>{__('Layout:', 'b-blocks')}</Label>
							<SelectControl value={layout} onChange={val => {
								setAttributes({ layout: val });
								'default' === val && setAttributes({
									boxIsInline: false,
									background: { type: 'solid', color: '#0000' },
									shadow: { hOffset: '0px', vOffset: '0px', color: '#0000' },
									boxBG: { type: 'gradient', color: primaryColor, gradient },
									boxSpace: '30px',
									boxBorder: { width: '0px', type: 'solid', color: '#0000', radius: '5%' },
									digitColor: '#fff',
									labelColor: '#fff',
									isSep: false,
									sepColor: primaryColor
								});
								'layout1' === val && setAttributes({
									boxIsInline: false,
									background: { type: 'gradient', gradient },
									shadow: { hOffset: '5px', vOffset: '5px', color: primaryColor },
									boxBG: { type: 'solid', color: '#0000' },
									boxSpace: '0px',
									boxBorder: { width: '0px', type: 'solid', color: '#0000', radius: '5%' },
									digitColor: '#fff',
									labelColor: '#fff',
									isSep: true,
									sepColor: '#fff'
								});
								'layout2' === val && setAttributes({
									boxIsInline: false,
									background: { type: 'solid', color: '#0000' },
									shadow: { hOffset: '0px', vOffset: '0px', color: '#0000' },
									boxBG: { type: 'solid', color: '#0000' },
									boxSpace: '30px',
									boxBorder: { width: '2px', type: 'solid', color: primaryColor, radius: '5%' },
									digitColor: primaryColor,
									labelColor: primaryColor,
									isSep: true,
									sepColor: primaryColor
								});
								'layout3' === val && setAttributes({
									boxIsInline: true,
									background: { type: 'solid', color: '#0000' },
									shadow: { hOffset: '0px', vOffset: '8px', blur: '15px', color: primaryColor },
									boxBG: { type: 'solid', color: '#0000' },
									boxSpace: '30px',
									boxBorder: { width: '0px', type: 'solid', color: '#0000', radius: '5%' },
									digitColor: primaryColor,
									labelColor: primaryColor,
									isSep: true,
									sepColor: primaryColor
								});
							}} options={layouts} />
						</PanelRow>

						<ToggleControl className='mt20' label={__('Responsive on Mobile', 'b-blocks')} checked={isResponsive} onChange={val => setAttributes({ isResponsive: val })} />

						<ToggleControl className='mt10' label={__('Box Inline?', 'b-blocks')} checked={boxIsInline} onChange={val => setAttributes({ boxIsInline: val })} />

						<ToggleControl className='mt10' label={__('Show Labels', 'b-blocks')} checked={isLabels} onChange={val => setAttributes({ isLabels: val })} />

						<ToggleControl className='mt10' label={__('Show Days', 'b-blocks')} checked={isDays} onChange={val => setAttributes({ isDays: val })} />

						<ToggleControl className='mt10' label={__('Show Hours', 'b-blocks')} checked={isHours} onChange={val => setAttributes({ isHours: val })} />

						<ToggleControl className='mt10' label={__('Show Minutes', 'b-blocks')} checked={isMinutes} onChange={val => setAttributes({ isMinutes: val })} />

						<ToggleControl className='mt10' label={__('Show Seconds', 'b-blocks')} checked={isSeconds} onChange={val => setAttributes({ isSeconds: val })} />


						<Notice className='mt20' status='info' isDismissible={false}>
							{__('Show expired content on expire, Hide box if value is 0, Hide Countdown on Mobile and Hide Countdown on Tablet are Pro options.', 'b-blocks')}
						</Notice>
					</PanelBody>


					<PanelBody className='bPlPanelBody' title={__('Prefix & Suffix', 'b-blocks')} initialOpen={false}>

						<Notice className='mt20' status='info' isDismissible={false}>
							{__('Prefix Suffix Direction, Prefix Text and Suffix Button Text are Pro options.', 'b-blocks')}
						</Notice>

					</PanelBody>


					<PanelBody className='bPlPanelBody' title={__('Additional', 'b-blocks')} initialOpen={false}>

						<Notice className='mt20' status='info' isDismissible={false}>
							{__('ID, Class and CSS are Pro options.', 'b-blocks')}
						</Notice>

					</PanelBody>
				</>}

				{'style' == tab.name && <>
					<PanelBody className='bPlPanelBody' title={__('Countdown', 'b-blocks')}>
						<UnitControl label={__('Width:', 'b-blocks')} labelPosition='left' value={width} onChange={val => setAttributes({ width: val })} units={[pxUnit(900), perUnit(100), emUnit(56)]} isResetValueOnUnitChange={true} />
						<small>{__('Keep width 0, to auto width.', 'b-blocks')}</small>

						<Background label={__('Background:', 'b-blocks')} value={background} onChange={val => setAttributes({ background: val })} defaults={{ color: '#0000' }} />

						<SpaceControl className='mt20' label={__('Padding:', 'b-blocks')} value={padding} onChange={val => setAttributes({ padding: val })} defaults={{ vertical: '10px', horizontal: '15px' }} />

						<ShadowControl label={__('Shadow:', 'b-blocks')} value={shadow} onChange={val => setAttributes({ shadow: val })} />
					</PanelBody>


					<PanelBody className='bPlPanelBody' title={__('Boxes', 'b-blocks')} initialOpen={false}>
						{['0px', '0%', '0em'].includes(width) ? '' : <PanelRow>
							<Label className=''>{__('Box Position:', 'b-blocks')}</Label>
							<SelectControl value={boxPosition} onChange={val => setAttributes({ boxPosition: val })} options={flexPos} />
						</PanelRow>}

						<Background label={__('Background:', 'b-blocks')} value={boxBG} onChange={val => setAttributes({ boxBG: val })} defaults={{ type: 'gradient', color: primaryColor, gradient }} />

						<UnitControl className='mt20' label={__('Width:', 'b-blocks')} labelPosition='left' value={boxWidth} onChange={val => setAttributes({ boxWidth: val })} units={[pxUnit(170), emUnit(10.5), remUnit(10.5)]} isResetValueOnUnitChange={true} />

						<UnitControl className='mt20' label={__('Height:', 'b-blocks')} labelPosition='left' value={boxHeight} onChange={val => setAttributes({ boxHeight: val })} units={[pxUnit(120), emUnit(7.5), remUnit(7.5)]} isResetValueOnUnitChange={true} />

						<UnitControl className='mt20' label={__('Space Between Boxes:', 'b-blocks')} labelPosition='left' value={boxSpace} onChange={val => setAttributes({ boxSpace: val })} units={[pxUnit(30), emUnit(2), remUnit(2)]} isResetValueOnUnitChange={true} />

						<BorderControl label={__('Border', 'b-blocks')} value={boxBorder} onChange={val => setAttributes({ boxBorder: val })} defaults={{ radius: '5%' }} />

						<ShadowControl label={__('Shadow:', 'b-blocks')} value={boxShadow} onChange={val => setAttributes({ boxShadow: val })} />
					</PanelBody>


					{isDays || isHours || isMinutes || isSeconds ? <PanelBody className='bPlPanelBody' title={__('Content', 'b-blocks')} initialOpen={false}>
						<Typography label={__('Digit Typography:', 'b-blocks')} value={digitTypo} onChange={val => setAttributes({ digitTypo: val })} defaults={{ fontSize: { desktop: 48, tablet: 40, mobile: 32 } }} />

						<ColorControl label={__('Digit Color:', 'b-blocks')} value={digitColor} onChange={val => setAttributes({ digitColor: val })} defaultColor='#fff' />

						{isLabels && <>
							<Typography className='mt20' label={__('Label Typography:', 'b-blocks')} value={labelTypo} onChange={val => setAttributes({ labelTypo: val })} defaults={{ fontSize: { desktop: 18, tablet: 17, mobile: 16 } }} />

							<ColorControl label={__('Label Color:', 'b-blocks')} value={labelColor} onChange={val => setAttributes({ labelColor: val })} defaultColor='#fff' />
						</>}
					</PanelBody> : null}


					{isDays && <PanelBody className='bPlPanelBody' title={__('Days Style', 'b-blocks')} initialOpen={false}>

						<PanelRow>
							<ToggleControl label={__('Enable Single Style', 'b-blocks')} checked={isDaysSingleStyle} onChange={val => setAttributes({ isDaysSingleStyle: val })} />

							<Button className='bPlResetVal' icon='image-rotate' label={__('Reset style according to parent', 'b-blocks')} tooltipPosition='top right' onClick={() => setAttributes({
								daysBG: boxBG,
								daysDigitColor: digitColor,
								daysLabelColor: labelColor
							})} />
						</PanelRow>

						{isDaysSingleStyle && <>
							<Background label={__('Box Background:', 'b-blocks')} value={daysBG} onChange={val => setAttributes({ daysBG: val })} defaults={{ type: 'gradient', color: primaryColor, gradient }} />

							<ColorControl label={__('Digit Color:', 'b-blocks')} value={daysDigitColor} onChange={val => setAttributes({ daysDigitColor: val })} defaultColor='#fff' />

							{isLabels && <ColorControl label={__('Label Color:', 'b-blocks')} value={daysLabelColor} onChange={val => setAttributes({ daysLabelColor: val })} defaultColor='#fff' />}
						</>}
					</PanelBody>}


					{isHours && <PanelBody className='bPlPanelBody' title={__('Hours Style', 'b-blocks')} initialOpen={false}>

						<PanelRow>
							<ToggleControl label={__('Enable Single Style', 'b-blocks')} checked={isHoursSingleStyle} onChange={val => setAttributes({ isHoursSingleStyle: val })} />

							<Button className='bPlResetVal' icon='image-rotate' label={__('Reset style according to parent', 'b-blocks')} tooltipPosition='top right' onClick={() => setAttributes({
								hoursBG: boxBG,
								hoursDigitColor: digitColor,
								hoursLabelColor: labelColor
							})} />
						</PanelRow>

						{isHoursSingleStyle && <>
							<Background label={__('Box Background:', 'b-blocks')} value={hoursBG} onChange={val => setAttributes({ hoursBG: val })} defaults={{ type: 'gradient', color: primaryColor, gradient }} />

							<ColorControl label={__('Digit Color:', 'b-blocks')} value={hoursDigitColor} onChange={val => setAttributes({ hoursDigitColor: val })} defaultColor='#fff' />

							{isLabels && <ColorControl label={__('Label Color:', 'b-blocks')} value={hoursLabelColor} onChange={val => setAttributes({ hoursLabelColor: val })} defaultColor='#fff' />}
						</>}
					</PanelBody>}

					{isMinutes && <PanelBody className='bPlPanelBody' title={__('Minutes Style', 'b-blocks')} initialOpen={false}>

						<PanelRow>
							<ToggleControl label={__('Enable Single Style', 'b-blocks')} checked={isMinutesSingleStyle} onChange={val => setAttributes({ isMinutesSingleStyle: val })} />

							<Button className='bPlResetVal' icon='image-rotate' label={__('Reset style according to parent', 'b-blocks')} tooltipPosition='top right' onClick={() => setAttributes({
								minutesBG: boxBG,
								minutesDigitColor: digitColor,
								minutesLabelColor: labelColor
							})} />
						</PanelRow>

						{isMinutesSingleStyle && <>
							<Background label={__('Box Background:', 'b-blocks')} value={minutesBG} onChange={val => setAttributes({ minutesBG: val })} defaults={{ type: 'gradient', color: primaryColor, gradient }} />

							<ColorControl label={__('Digit Color:', 'b-blocks')} value={minutesDigitColor} onChange={val => setAttributes({ minutesDigitColor: val })} defaultColor='#fff' />

							{isLabels && <ColorControl label={__('Label Color:', 'b-blocks')} value={minutesLabelColor} onChange={val => setAttributes({ minutesLabelColor: val })} defaultColor='#fff' />}
						</>}
					</PanelBody>}

					{isSeconds && <PanelBody className='bPlPanelBody' title={__('Seconds Style', 'b-blocks')} initialOpen={false}>

						<PanelRow>
							<ToggleControl label={__('Enable Single Style', 'b-blocks')} checked={isSecondsSingleStyle} onChange={val => setAttributes({ isSecondsSingleStyle: val })} />

							<Button className='bPlResetVal' icon='image-rotate' label={__('Reset style according to parent', 'b-blocks')} tooltipPosition='top right' onClick={() => setAttributes({
								secondsBG: boxBG,
								secondsDigitColor: digitColor,
								secondsLabelColor: labelColor
							})} />
						</PanelRow>

						{isSecondsSingleStyle && <>
							<Background label={__('Box Background:', 'b-blocks')} value={secondsBG} onChange={val => setAttributes({ secondsBG: val })} defaults={{ type: 'gradient', color: primaryColor, gradient }} />

							<ColorControl label={__('Digit Color:', 'b-blocks')} value={secondsDigitColor} onChange={val => setAttributes({ secondsDigitColor: val })} defaultColor='#fff' />

							{isLabels && <ColorControl label={__('Label Color:', 'b-blocks')} value={secondsLabelColor} onChange={val => setAttributes({ secondsLabelColor: val })} defaultColor='#fff' />}
						</>}
					</PanelBody>}


					<PanelBody className='bPlPanelBody' title={__('Separator', 'b-blocks')} initialOpen={false}>
						<ToggleControl label={__('Show Separator', 'b-blocks')} checked={isSep} onChange={val => setAttributes({ isSep: val })} />

						{isSep && <>
							<PanelRow>
								<Label className=''>{__('Type:', 'b-blocks')}</Label>
								<SelectControl value={sepType} onChange={val => setAttributes({ sepType: val })} options={sepTypes} />
							</PanelRow>

							<Label>{__('Size:', 'b-blocks')}</Label>
							<RangeControl value={sepSize} onChange={val => setAttributes({ sepSize: val })} min={0} max={160} step={1} allowReset={true} resetFallbackValue={48} initialPosition={48} />

							<ColorControl label={__('Color:', 'b-blocks')} value={sepColor} onChange={val => setAttributes({ sepColor: val })} defaultColor={primaryColor} />
						</>}
					</PanelBody>


					{prefixText && <PanelBody className='bPlPanelBody' title={__('Prefix Text', 'b-blocks')} initialOpen={false}>

						<Notice className='mt20' status='info' isDismissible={false}>
							{__('Typography and Color are Pro options.', 'b-blocks')}
						</Notice>

					</PanelBody>}


					{suffixButtonText && <PanelBody className='bPlPanelBody' title={__('Suffix Button', 'b-blocks')} initialOpen={false}>

						<Notice className='mt20' status='info' isDismissible={false}>
							{__('Typography, Colors and Padding are Pro options.', 'b-blocks')}
						</Notice>

					</PanelBody>}


					<PanelBody className='bPlPanelBody' title={__('Dismiss Button', 'b-blocks')} initialOpen={false}>

						<Notice className='mt20' status='info' isDismissible={false}>
							{__('Countdown Dismissible and Color are Pro options.', 'b-blocks')}
						</Notice>

					</PanelBody>
				</>}
			</>}</TabPanel>
		</InspectorControls>


		<BlockControls>
			<AlignmentToolbar value={alignment} onChange={val => setAttributes({ alignment: val })} describedBy={__('Countdown Alignment', 'b-blocks')} alignmentControls={[
				{ title: __('Countdown in left', 'b-blocks'), align: 'flex-start', icon: 'align-left' },
				{ title: __('Countdown in center', 'b-blocks'), align: 'center', icon: 'align-center' },
				{ title: __('Countdown in right', 'b-blocks'), align: 'flex-end', icon: 'align-right' }
			]} />
		</BlockControls>
	</>;
};
export default Settings;