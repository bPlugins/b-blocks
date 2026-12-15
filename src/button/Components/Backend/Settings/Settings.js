import { __ } from '@wordpress/i18n';
import { AlignmentToolbar, BlockControls, InspectorControls } from '@wordpress/block-editor';
import { PanelBody, PanelRow, RangeControl, SelectControl, TabPanel, TextControl, TextareaControl, ToggleControl } from '@wordpress/components';

import { BtnGroup, ColorsControl, HelpPanel, IconControl, InlineDetailMediaUpload, Label, ShadowControl, Typography } from '../../../../../../bpl-tools/Components';
import { BorderControl, SpaceControl } from '../../../../../../bpl-tools/Components/Deprecated';

import { tabController } from '../../../../../../bpl-tools/utils/functions';
import { primaryColor, secondaryColor } from '../../../../../../bpl-tools/utils/data';
import { normalHoverTabs } from '../../../../../../bpl-tools/utils/options';

import { buttonDocs, pluginSlug } from '../../../../utils/data';
import { animationTypes, buttonSizes, buttonTypes, tabs, xPositions } from '../../../utils/options';
import { Notice } from '@wordpress/components';

const Settings = ({ attributes, setAttributes }) => {
	const { text, url, tooltip, target, isDownload,  isUpIcon, icon, upIcon, iconPos = 'left', type, isFullWidth, size, animationType, animationDuration, addID, addCSS, alignment, typography, colors, hovColors, padding, border, shadow, buttonHover } = attributes;


	return <>
		<InspectorControls>
			<HelpPanel slug={pluginSlug} docsLink={buttonDocs} />
			<TabPanel className='bPlTabPanel' activeClass='activeTab' tabs={tabs} onSelect={tabController}>{tab => <>
				{'general' === tab.name && <>

					<PanelBody className='bPlPanelBody' title={__('Button', 'b-blocks')}>
						<PanelRow>
							<Label className=''>{__('Text:', 'b-blocks')}</Label>
							<TextControl value={text} onChange={val => setAttributes({ text: val })} />
						</PanelRow>

						<Label>{__('URL:', 'b-blocks')}</Label>
						<TextControl value={url} onChange={val => setAttributes({ url: val })} />

						<ToggleControl className='mt20' label={__('Open link in new tab', 'b-blocks')} checked={'_blank' === target} onChange={val => setAttributes({ target: val ? '_blank' : '_self' })} />

						<ToggleControl className='mt20' label={__('Download Button', 'b-blocks')} checked={isDownload} onChange={val => setAttributes({ isDownload: val })} />

						<Notice className='mt20' status='info' isDismissible={false}>
							{__('Security, URL Relation and URL Referrer Policy are Pro options.', 'b-blocks')}
						</Notice>
					</PanelBody>


					<PanelBody className='bPlPanelBody' title={__('Elements', 'b-blocks')} initialOpen={false}>
						<ToggleControl label={__('Upload Icon?', 'b-blocks')} checked={isUpIcon} onChange={val => setAttributes({ isUpIcon: val })} />

						{isUpIcon ?
							<InlineDetailMediaUpload value={upIcon} types={['image']} onChange={val => setAttributes({ upIcon: val })} placeholder={__('Enter Icon URL', 'b-blocks')} /> :
							<IconControl value={icon} onChange={val => setAttributes({ icon: val })} defaults={{ class: 'fa fa-paper-plane' }} isSize={false} isColor={false} />}

						<SelectControl className='mt10' label={__('Icon Position:', 'b-blocks')} labelPosition='left' value={iconPos} onChange={val => setAttributes({ iconPos: val })} options={xPositions} />

						<Label>{__('Tooltip Text:', 'b-blocks')}</Label>
						<TextControl value={tooltip} onChange={val => setAttributes({ tooltip: val })} />
						<small>{__('If you want to add tooltip on button, type text rather then leave empty.', 'b-blocks')}</small>


						<Notice className='mt20' status='info' isDismissible={false}>
							{__('Tooltip Position, Hide On Desktop, Hide On Tablet and Hide On Mobile are Pro options.', 'b-blocks')}
						</Notice>
					</PanelBody>


					<PanelBody className='bPlPanelBody' title={__('Design', 'b-blocks')} initialOpen={false}>
						<ToggleControl label={__('Button Full Width?', 'b-blocks')} checked={isFullWidth} onChange={val => setAttributes({ isFullWidth: val })} />

						<PanelRow>
							<Label className=''>{__('Button Size:', 'b-blocks')}</Label>

							<SelectControl value={size} onChange={val => {
								setAttributes({ size: val });

								'small' === val && setAttributes({
									typography: { ...typography, fontSize: 12 },
									padding: { ...padding, vertical: '8px', horizontal: '16px' }
								});
								'medium' === val && setAttributes({
									typography: { ...typography, fontSize: 16 },
									padding: { ...padding, vertical: '12px', horizontal: '24px' }
								});
								'large' === val && setAttributes({
									typography: { ...typography, fontSize: 20 },
									padding: { ...padding, vertical: '14px', horizontal: '30px' }
								});
								'x-large' === val && setAttributes({
									typography: { ...typography, fontSize: 22 },
									padding: { ...padding, vertical: '16px', horizontal: '46px' }
								});
							}} options={buttonSizes} />
						</PanelRow>

						<PanelRow className='mt20'>
							<Label className=''>{__('Button Type:', 'b-blocks')}</Label>

							<BtnGroup value={type} onChange={val => {
								setAttributes({ type: val });
								'flat' === val && setAttributes({ shadow: [] });
								'3d' === val && setAttributes({
									shadow: [
										{ hOffset: '-5px', vOffset: '6px', blur: '2px', spreed: '0px', color: '#0006', isInset: false },
										{ hOffset: '3px', vOffset: '-3px', blur: '0px', spreed: '2px', color: '#341b7e', isInset: true }
									]
								});
							}} isTextIcon={true} options={buttonTypes} />
						</PanelRow>
					</PanelBody>


					<PanelBody className='bPlPanelBody' title={__('Animation', 'b-blocks')} initialOpen={false}>
						<PanelRow>
							<Label className=''>{__('Type:', 'b-blocks')}</Label>
							<SelectControl value={animationType} onChange={val => setAttributes({ animationType: val })} options={animationTypes} />
						</PanelRow>

						<Label>{__('Duration (Speed) (s):', 'b-blocks')}</Label>
						<RangeControl value={animationDuration} onChange={val => setAttributes({ animationDuration: val })} min={0} max={3} step={0.05} />
						<small>{__('Animation duration of speed in seconds', 'b-blocks')}</small>
					</PanelBody>


					<PanelBody className='bPlPanelBody' title={__('Additional', 'b-blocks')} initialOpen={false}>
						<PanelRow>
							<Label className=''>{__('ID:', 'b-blocks')}</Label>
							<TextControl value={addID} onChange={val => setAttributes({ addID: val })} placeholder={__('Enter additional ID', 'b-blocks')} />
						</PanelRow>

						<Label>{__('CSS:', 'b-blocks')}</Label>
						<TextareaControl value={addCSS} onChange={val => setAttributes({ addCSS: val })} placeholder={__('Enter additional CSS', 'b-blocks')} disabled={!window.bBlocksGlobal?.canUnfilteredHtml} help={!window.bBlocksGlobal?.canUnfilteredHtml && __('Only administrators and editors can add custom CSS.', 'b-blocks')} />
					</PanelBody>
				</>}


				{'popup' === tab.name && <PanelBody className='bPlPanelBody' title={__('Options', 'b-blocks')}>
					<Notice className='mt20' status='info' isDismissible={false}>
						{__('Content Type, Image and Title/Caption are Pro options.', 'b-blocks')}
					</Notice>
				</PanelBody>}


				{'style' === tab.name && <>
					<PanelBody className='bPlPanelBody' title={__('Button', 'b-blocks')}>
						<Typography value={typography} onChange={val => setAttributes({ typography: val })} defaults={{ fontSize: { desktop: 18, tablet: 17, mobile: 16 }, textDecoration: 'none' }} />

						<TabPanel className='bPlTabPanel mini' activeClass='activeTab' tabs={normalHoverTabs} onSelect={tabController}>
							{tab => <>
								{'normal' === tab.name && <>
									<ColorsControl value={colors} onChange={val => setAttributes({ colors: val })} defaults={{ color: '#fff', bg: primaryColor }} />

									<SpaceControl className='mt20' label={__('Padding:', 'b-blocks')} value={padding} onChange={val => setAttributes({ padding: val })} defaults={{ vertical: '10px', horizontal: '20px' }} />

									<BorderControl className='mt20' value={border} onChange={val => setAttributes({ border: val })} defaults={{ radius: '5px' }} />

									<ShadowControl label={__('Shadow:', 'b-blocks')} value={shadow?.shadow || shadow} onChange={val => setAttributes({ shadow: val })} />
								</>}
								{'hover' === tab.name && <>

									<ColorsControl label={__('Colors:', 'b-blocks')} value={hovColors} onChange={val => setAttributes({ hovColors: val })} defaults={{ color: '#fff', bg: secondaryColor }} />

									<SpaceControl className='mt20' label={__('Padding:', 'b-blocks')} value={buttonHover?.padding || {}} onChange={val => setAttributes({ buttonHover: { ...buttonHover, padding: val } })} />

									<BorderControl className='mt20' value={buttonHover?.border} onChange={val => setAttributes({ buttonHover: { border: val } })} defaults={{ radius: '5px' }} />

									<ShadowControl label={__('Shadow:', 'b-blocks')} value={buttonHover?.shadow || []} onChange={val => setAttributes({ buttonHover: { ...buttonHover, shadow: val } })} />
								</>}
							</>}
						</TabPanel>

					</PanelBody>
				</>}
			</>}</TabPanel>
		</InspectorControls>

		<BlockControls>
			<AlignmentToolbar value={alignment} onChange={val => setAttributes({ alignment: val })} describedBy={__('Button Alignment', 'b-blocks')} alignmentControls={[
				{ title: __('Button in left', 'b-blocks'), align: 'left', icon: 'align-left' },
				{ title: __('Button in center', 'b-blocks'), align: 'center', icon: 'align-center' },
				{ title: __('Button in right', 'b-blocks'), align: 'right', icon: 'align-right' }
			]} />
		</BlockControls>
	</>;
};
export default Settings;