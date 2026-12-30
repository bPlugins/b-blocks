import { Flex, __experimentalInputControl as InputControl, PanelBody, PanelRow, SelectControl, ToggleControl,  __experimentalToggleGroupControl as ToggleGroupControl, __experimentalToggleGroupControlOptionIcon as ToggleGroupControlOptionIcon } from "@wordpress/components";
import { __ } from "@wordpress/i18n";
import { BButtonGroup, IconLibrary, Label, MediaArea, SortableControl, TinyEditor } from "../../../../../../../bpl-tools/Components";

import { updateData } from '../../../../../../../bpl-tools/utils/functions';
import svgIcon from "../../../../../../assets/icons/star-icon.svg";
import headingIconSvg from "../../../../../../assets/icons/heading-icon.svg";
import { htmlTags } from "../../../../utils/options";
import { CenterIcon, JustifyIcon, LeftIcon, RightIcon } from '../../../../utils/icon';

const General = (props) => {
	const { attributes, setAttributes, updateObj } = props;
	const { sortElements, heading, icon, separator, subHeading } = attributes;

	return <>
		<PanelBody className="bPlPanelBody" initialOpen={true} title={__("Elements", "b-blocks")} >
			<SortableControl label={__("Sort Elements:", "b-blocks")} value={sortElements} onChange={(val) => updateObj('sortElements', val)} />
		</PanelBody>

		<PanelBody className="bPlPanelBody" initialOpen={false} title={__("Heading", "b-blocks")} >
			<PanelRow>
				<Label className="">{__("HTML Tag", "b-blocks")}</Label>
				<SelectControl value={heading.tag} onChange={(value) => updateObj('heading', value, 'tag')} options={htmlTags} />
			</PanelRow>

			{["first", "last"].map((part) => (
				<InputControl key={part} className="bPlMT20" label={('first' === part ? __('First Part', 'b-blocks') : __('Last Part', 'b-blocks'))} value={heading[part].text} onChange={(value) => setAttributes({ heading: { ...heading, [part]: { ...heading[part], text: value }, }, })} />
			))}

		<Flex className="bPlMT10">
			<Label className='flex1 bPlMB0'>{__('Alignment', 'b-blocks')}</Label>
			<ToggleGroupControl className='flex1' __next40pxDefaultSize __nextHasNoMarginBottom isBlock value={heading?.align} onChange={(val) => updateObj('heading', val, 'align')} isDeselectable >
					<ToggleGroupControlOptionIcon label={__('Left', 'b-blocks')} value="left" icon={LeftIcon} />
					<ToggleGroupControlOptionIcon label={__('Center', 'b-blocks')} value="center" icon={CenterIcon} />
					<ToggleGroupControlOptionIcon label={__('Right', 'b-blocks')} value="right" icon={RightIcon} />
					<ToggleGroupControlOptionIcon label={__('Justify', 'b-blocks')} value="justify" icon={JustifyIcon} />
			</ToggleGroupControl>
		</Flex>

		</PanelBody>

		<PanelBody className="bPlPanelBody" initialOpen={false} title={__("Separator", "b-blocks")} >
			<ToggleControl label={__("Show Separator", "b-blocks")} checked={separator.show} onChange={(value) => updateObj('separator', value, 'show')} />

			{separator.show && <>
				<PanelRow>
					<Label className="">{__('Type', 'b-blocks')}</Label>
					<SelectControl value={separator.type} options={[{ label: __('Line', 'b-blocks'), value: "line" }, { label: __('Icon', 'b-blocks'), value: "icon" },]} onChange={(value) => updateObj('separator', value, 'type')} />
				</PanelRow>

				{separator.type === "icon" && <>
					<BButtonGroup className='bPlMT10' options={[{ label: __('Library', 'b-blocks'), value: "library" }, { label: __('Upload', 'b-blocks'), value: "upload" },]} value={separator.iconType} label={__("Icon Type", "b-blocks")} onChange={(value) => updateObj('separator', value, 'iconType')} />

					{separator.iconType === "library" && <IconLibrary label={__("Icon Library", "b-blocks")} value={separator.icon.library} onChange={(value) => updateObj('separator', value, 'icon', 'library')} />}

					{separator.iconType === "upload" && <>
						<Label>{__('Icon', 'b-blocks')}</Label>
						<MediaArea
						types={['image/*']}
						value={{url:separator.icon.upload}} default={svgIcon} label={__("Choose Icon", "b-blocks")} className="dual-color-heading-icon" onChange={(value) => updateObj('separator', value?.url, 'icon', 'upload')} />
					</>}
				</>}
			</>}
		</PanelBody>

		<PanelBody className="bPlPanelBody" initialOpen={false} title={__("Sub Heading", "b-blocks")} >
			<TinyEditor height={220} value={subHeading.text} onChange={(value) => setAttributes({ subHeading: { ...subHeading, text: value } })} />
		</PanelBody>

		<PanelBody className="bPlPanelBody" initialOpen={false} title={__("Icon", "b-blocks")} >
			<ToggleControl label={__("Show Icon", "b-blocks")} checked={icon.show} onChange={(value) => setAttributes({ icon: { ...icon, show: value } })}
			/>

			{icon.show && (
				<>
					<BButtonGroup options={[{ label: __('Library', 'b-blocks'), value: "library" }, { label: __('Upload', 'b-blocks'), value: "upload" },]} value={icon.iconType} label={__("Icon Type", "b-blocks")} onChange={(value) => setAttributes({ icon: updateData(icon, value, "iconType"), })} />
					{icon.iconType === "library" && (
						<IconLibrary label={__("Icon Library", "b-blocks")} value={icon.icon.library} onChange={(value) => setAttributes({ icon: updateData(icon, value, "icon", "library"), })} />
					)}
					{icon.iconType === "upload" && (
						<>
							<Label>{__("Icon", "b-blocks")}</Label>
							<MediaArea
							default={headingIconSvg} value={icon.icon.upload} label={__("Choose Icon", "b-blocks")} onChange={(value) => setAttributes({ icon: updateData(icon, value, "icon", "upload"), })} />
						</>
					)}
				</>
			)}
		</PanelBody>
	</>
};
export default General;