import { Flex, GradientPicker, PanelBody, PanelRow, RangeControl, TabPanel, __experimentalUnitControl as UnitControl } from "@wordpress/components";
import { compose } from "@wordpress/compose";
import { withSelect } from "@wordpress/data";
import { __ } from "@wordpress/i18n";

import { BoxControl, BtnGroup, ColorControl, Device, Label, SolidBackground, Typography } from "../../../../../../../bpl-tools/Components";
import { tabController } from '../../../../../../../bpl-tools/utils/functions';
import { bgTypes } from "../../../../../../../bpl-tools/utils/options";
import { aligns, borderRadiusResetValues, leftRightOptions, marginResetValues } from "../../../../utils/options";
import { primaryColor } from '../../../../../../../bpl-tools/utils/data';

const Style = ({ attributes, setAttributes, updateObj, device, gradients }) => {
	const { alignment, icon, heading, subHeading, separator } = attributes;

	return <>
		<PanelBody initialOpen={true} title={__("Wrapper/Container", "b-blocks")} className="bPlPanelBody" >
			<BtnGroup label={<Flex>{__("Alignment", "b-blocks")}<Device /></Flex>} value={alignment[device]} onChange={(value) => updateObj('alignment', value, device)} options={aligns} isIcon={true} />
		</PanelBody>

		<PanelBody className="bPlPanelBody" initialOpen={false} title={__("Heading", "b-blocks")} >
			<Typography className="bPlMB10" value={heading.typography} onChange={(value) => updateObj('heading', value, 'typography')} />
			{["first", "last"].map((part,idx) =><div key={idx}>
					<PanelRow className="bPlMT20">

						<BtnGroup label={('first' === part ? __('First Color Type:', 'b-blocks') : __('Last Color Type:', 'b-blocks'))} value={heading[part].colorType} onChange={(val) => setAttributes({ heading: { ...heading, [part]: { ...heading[part], colorType: val }, }, })} options={bgTypes} size="small" />
					</PanelRow>

					{"gradient" === heading[part].colorType ? (
						<>
							<GradientPicker value={heading[part].gradient} onChange={(val) => setAttributes({ heading: { ...heading, [part]: { ...heading[part], gradient: val }, }, })} gradients={gradients} />
						</>
					) : (
						<ColorControl
							label={'first' === part ? __('First Color:', 'b-blocks') : __('Last Color:', 'b-blocks')}
							value={heading[part].color}
							onChange={(val) =>
								setAttributes({
									heading: {
										...heading,
										[part]: { ...heading[part], color: val },
									},
								})
							}
							defaultColor={"first" === part ? primaryColor : ""}
						/>
					)}
				</div>
			)}
		</PanelBody>

		<PanelBody className="bPlPanelBody" initialOpen={false} title={__("Sub Heading", "b-blocks")} >

			<Typography className="bPlMB10" value={subHeading.typography} onChange={(value) => updateObj('subHeading', value, 'typography')} />

			<ColorControl color={subHeading.color} value={subHeading.color} label={__("Color", "b-blocks")} onChange={(value) => updateObj('subHeading', value, 'color')} />
		</PanelBody>

		{separator.show && <PanelBody className="bPlPanelBody" initialOpen={false} title={__("Separator", "b-blocks")} >
			<PanelRow>
				<Label className="">{__("Alignment:", "b-blocks")}</Label>
				<BtnGroup value={separator.alignment} onChange={(value) => updateObj('separator', value, 'alignment')} options={aligns} isIcon={true} />
			</PanelRow>

			<BoxControl className="bPlMT20" label={__('Margin', 'b-blocks')} resetValues={marginResetValues} values={separator.margin} onChange={(value) => updateObj('separator', value, 'margin')} />

			{separator.type === "line" && <>
				<UnitControl className="bPlMT20" label={__("Distance Between Lines", "b-blocks")} labelPosition="left" min={0} max={1000} step={5} value={separator.distance} onChange={(value) => updateObj('separator', value, 'distance')} />
				<br />

				<TabPanel className="bPlTabPanel mini" activeClass="activeTab" tabs={leftRightOptions} onSelect={tabController} >
					{(tab) => <>
						<UnitControl className='bPlMT10' label={__("Width", "b-blocks")} labelPosition="left" min={0} max={separator[tab.name].width.includes("%") ? 100 : 1000} step={1} value={separator[tab.name].width} onChange={(value) => updateObj('separator', value, tab.name, 'width')} />

						<UnitControl className="bPlMT20" label={__("Height", "b-blocks")} labelPosition="left" min={0} max={separator[tab.name].height.includes("%") ? 100 : 1000} step={1} value={separator[tab.name].height} onChange={(value) => updateObj('separator', value, tab.name, 'height')} />

						<SolidBackground className="bPlMT20" label={__('Color', 'b-blocks')} value={separator[tab.name].color} onChange={(value) => updateObj('separator', value, tab.name, 'color')} />

						<BoxControl className="bPlMT20" label={__("Border Radius", "b-blocks")} values={separator[tab.name].bRadius} resetValues={borderRadiusResetValues} onChange={(value) => updateObj('separator', value, tab.name, 'bRadius')} />
					</>}
				</TabPanel>

			</>}

			{separator.type === "icon" && <>
				<RangeControl className="bPlMT20" value={separator.iconSize} label={__("Icon Size", "b-blocks")} min={0} max={300} step={1} onChange={(value) => updateObj('separator', value, 'iconSize')} />

				<ColorControl label={__('Icon Color', 'b-blocks')} color={separator.iconColor} value={separator.iconColor} onChange={(value) => updateObj('separator', value, 'iconColor')} />
			</>}
		</PanelBody>}

		{icon.show && <PanelBody className="bPlPanelBody" initialOpen={false} title={__("Icon Style", "b-blocks")} >
			<RangeControl label={__("Icon Size", "b-blocks")} value={icon.size} min={10} max={550} onChange={(value) => updateObj('icon', value, 'size')} />

			<ColorControl label={__('Icon Color', 'b-blocks')} color={icon.color} value={icon.color} onChange={(value) => updateObj('icon', value, 'color')} />
		</PanelBody>}
	</>
};
export default compose(
	withSelect((select) => {
		const { gradients } = select('core/block-editor').getSettings();

		return {
			device: select('core/editor')?.getDeviceType?.()?.toLowerCase() || 'desktop',
			gradients: gradients.length > 12 ? gradients.slice(0, 12) : gradients
		};
	})
)(Style);
