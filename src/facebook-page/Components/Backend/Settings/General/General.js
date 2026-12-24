import { PanelBody, RangeControl, TextControl, ToggleControl } from "@wordpress/components";
import { __ } from "@wordpress/i18n";

import { BtnGroup, HelpPanel, Label, SelectTokenField } from "../../../../../../../bpl-tools/Components";
import { Notice } from '@wordpress/components';
import { pageAlignOptions } from '../../../../utils/options';

const General = (props) => {
    const { attributes, updateObj, facebookKey } = props;
    const { facebook } = attributes;

    return <>
        <HelpPanel slug="b-blocks" docsLink="https://bplugins.com/docs/content-slider-block/guides/general" />

        <PanelBody className="bPlPanelBody" title={__("Items", "b-blocks")}>

            {!facebookKey && <Notice className='bPlMB10' status='warning' isDismissible={false}>
                Set your Facebook App ID in the <a href={`${window.bBlocksGlobal?.adminUrl || ''}admin.php?page=b-blocks#/settings/integration`} target="_blank" rel="noopener noreferrer"><em>Settings</em></a> to use this block.
            </Notice>}

            <TextControl label={__("Link", "b-blocks")} value={facebook.link} onChange={(value) => updateObj('facebook', value, "link")} />

            <Label>{__("Layout", "b-blocks")}</Label>
            <SelectTokenField value={facebook.layout} options={[{ label: "Timeline", value: "timeline" }, { label: "Events", value: "events" }, { label: "Messages", value: "messages" }]} onChange={(value) => updateObj('facebook', value, 'layout')} />

            <ToggleControl className='bPlMT10' label={__("Small Header", "b-blocks")} checked={facebook.smallHeader} value={facebook.smallHeader} onChange={(value) => updateObj('facebook', value, "smallHeader")} />

            <ToggleControl className='bPlMT10' label={__("Cover Photo", "b-blocks")} checked={facebook.coverPhoto} value={facebook.coverPhoto} onChange={(value) => updateObj('facebook', value, "coverPhoto")} />

            <ToggleControl className='bPlMT10' label={__("Profile Photos", "b-blocks")} checked={facebook.profilePhotos} value={facebook.profilePhotos} onChange={(value) => updateObj('facebook', value, "profilePhotos")} />

            {/* <ToggleControl className='bPlMT10' label={__("Custom CTA Button", "b-blocks")} checked={facebook.ctaButton} value={facebook.ctaButton} onChange={(value) => updateObj('facebook', value, "ctaButton")} /> */}

            <RangeControl className='bPlMT10' label={__("Width", "b-blocks")} value={facebook.width} onChange={(value) => updateObj('facebook', value, "width")} min={0} max={1000} />

            <RangeControl className='bPlMT10' label={__("Height", "b-blocks")} value={facebook.height} onChange={(value) => updateObj('facebook', value, "height")} min={0} max={1000} />

            <BtnGroup className='bPlMT10' value={facebook.align} isIcon={true} label={__('Alignment', 'b-blocks')} options={pageAlignOptions} onChange={value => updateObj('facebook', value, 'align')} />
        </PanelBody>
    </>
};
export default General;
