import { __ } from '@wordpress/i18n';
import { InspectorControls, AlignmentToolbar, BlockControls } from '@wordpress/block-editor';
import { PanelRow, PanelBody, TextControl, SelectControl } from '@wordpress/components';

import { Label, BtnGroup, ColorsControl, IconControl, Typography, HelpPanel } from '../../../../../../bpl-tools/Components';
import { BorderControl, SpaceControl } from '../../../../../../bpl-tools/Components/Deprecated';
import { primaryColor, secondaryColor } from '../../../../../../bpl-tools/utils/data';

import { pluginSlug, mailToDocs } from '../../../../utils/data';
const mailtoStyles = [
	{ label: __('Default', 'b-blocks'), value: 'default' },
	{ label: __('Style 1', 'b-blocks'), value: 'style1' },
	{ label: __('Style 2', 'b-blocks'), value: 'style2' },
	{ label: __('Style 3', 'b-blocks'), value: 'style3' }
];

const Settings = ({ settings }) => {
	const { attributes: { mailtoAlign, receiverMail, style, btnTypo, btnColors, btnHovColors, btnPadding, btnBorder, icon, iconPosition }, setAttributes } = settings;

	return <>
		<InspectorControls>
			<HelpPanel slug={pluginSlug} docsLink={mailToDocs} />


			<PanelBody className='bPlPanelBody' title={__('Mail Settings', 'b-blocks')}>
				<Label className=''>{__('E-mail Address:', 'b-blocks')}</Label>
				<TextControl value={receiverMail} onChange={val => setAttributes({ receiverMail: val })} placeholder={__('Email Address', 'b-blocks')} />

				<PanelRow className='bPlMT20'>
					<Label className=''>{__('Style:', 'b-blocks')}</Label>
					<SelectControl value={style} onChange={val => {
						setAttributes({ style: val });

						'default' === val && setAttributes({
							btnColors: { color: '#fff', bg: primaryColor, styles: `color: #fff; background: ${primaryColor};` },
							btnHovColors: { color: '#fff', bg: secondaryColor, styles: `color: #fff; background: ${secondaryColor};` },
							iconPosition: 'left'
						});
						'style1' === val && setAttributes({
							btnColors: { color: '#fff', bg: primaryColor, styles: `color: #fff; background: ${primaryColor};` },
							btnHovColors: { color: '#fff', bg: secondaryColor, styles: `color: #fff; background: ${secondaryColor};` },
							iconPosition: 'right'
						});
						'style2' === val && setAttributes({
							btnColors: { color: '#fff', bg: '#57d0ff', styles: 'color: #fff; background: #57d0ff;' },
							btnHovColors: { color: '#fff', bg: '#50e38b', styles: 'color: #fff; background: #50e38b;' },
							iconPosition: 'left'
						});
						'style3' === val && setAttributes({
							btnColors: { color: '#fff', bg: '#57d0ff', styles: 'color: #fff; background: #57d0ff;' },
							btnHovColors: { color: '#fff', bg: '#50e38b', styles: 'color: #fff; background: #50e38b;' },
							iconPosition: 'right'
						});
					}} options={mailtoStyles} />
				</PanelRow>
			</PanelBody>


			<PanelBody className='bPlPanelBody' title={__('Button Settings', 'b-blocks')} initialOpen={false}>
				<Typography value={btnTypo} onChange={val => setAttributes({ btnTypo: val })} defaults={{ fontSize: { desktop: 22, tablet: 20, mobile: 18 }, fontWeight: 600 }} />

				<ColorsControl value={btnColors} onChange={val => setAttributes({ btnColors: val })} defaults={{ color: '#fff', bg: primaryColor }} />

				<ColorsControl label={__('Hover Colors:', 'b-blocks')} value={btnHovColors} onChange={val => setAttributes({ btnHovColors: val })} defaults={{ color: '#fff', bg: secondaryColor }} />

				<SpaceControl className='bPlMT20' label={__('Padding:', 'b-blocks')} value={btnPadding} onChange={val => setAttributes({ btnPadding: val })} defaults={{ vertical: '18px', horizontal: '45px' }} />

				<BorderControl label={__('Border:', 'b-blocks')} value={btnBorder} onChange={val => setAttributes({ btnBorder: val })} defaults={{ radius: '50px' }} />
			</PanelBody>


			<PanelBody className='bPlPanelBody' title={__('Icon Settings', 'b-blocks')} initialOpen={false}>
				<IconControl value={icon} onChange={val => setAttributes({ icon: val })} defaults={{ class: 'fa fa-paper-plane' }} isSize={false} isColor={false} />

				<PanelRow className='bPlMT20'>
					<Label className='bPlMB5'>{__('Position:', 'b-blocks')}</Label>
					<BtnGroup value={iconPosition} onChange={val => setAttributes({ iconPosition: val })} options={[
						{ label: __('Left', 'b-blocks'), value: 'left', icon: 'LEFT' },
						{ label: __('Right', 'b-blocks'), value: 'right', icon: 'RIGHT' }
					]} />
				</PanelRow>
			</PanelBody>
		</InspectorControls>


		<BlockControls>
			<AlignmentToolbar value={mailtoAlign} onChange={val => setAttributes({ mailtoAlign: val })} describedBy={__('Mail Button Alignment', 'b-blocks')} alignmentControls={[
				{ title: __('Mail Button in left', 'b-blocks'), align: 'left', icon: 'align-left' },
				{ title: __('Mail Button in center', 'b-blocks'), align: 'center', icon: 'align-center' },
				{ title: __('Mail Button in right', 'b-blocks'), align: 'right', icon: 'align-right' }
			]} />
		</BlockControls>
	</>;
};
export default Settings;