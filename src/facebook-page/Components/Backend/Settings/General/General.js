import { PanelBody, RangeControl, TextControl, ToggleControl } from "@wordpress/components";
import { __ } from "@wordpress/i18n";

import { BtnGroup, HelpPanel, Label, SelectTokenField } from "../../../../../../../bpl-tools/Components";
import { Notice } from '@wordpress/components';
import { pageAlignOptions } from '../../../../utils/options';

const General = (props) => {
    const { attributes, updateObj } = props;
    const { facebook } = attributes;

    return <>
        <HelpPanel slug="b-blocks" docsLink="https://bblockswp.com/docs/" />

        <PanelBody className="bPlPanelBody" title={__("Items", "b-blocks")}>

            {!window.bBlocksGlobal?.hasFacebookApp && <Notice className='bPlMB10' status='warning' isDismissible={false}>
                {__('Set your Facebook App ID in the', 'b-blocks')}{' '}
                <a href={`${window.bBlocksGlobal?.adminUrl || ''}admin.php?page=b-blocks#/settings/integration`} target="_blank" rel="noopener noreferrer"><em>{__('Settings', 'b-blocks')}</em></a>{' '}
                {__('to use this block.', 'b-blocks')}
            </Notice>}

            <TextControl label={__("Link", "b-blocks")} value={facebook.link} onChange={(value) => updateObj('facebook', value, "link")} />

            <Label>{__("Layout", "b-blocks")}</Label>
            <SelectTokenField value={facebook.layout} options={[{ label: __('Timeline', 'b-blocks'), value: "timeline" }, { label: __('Events', 'b-blocks'), value: "events" }, { label: __('Messages', 'b-blocks'), value: "messages" }]} onChange={(value) => updateObj('facebook', value, 'layout')} />

            <ToggleControl className='bPlMT10' label={__("Small Header", "b-blocks")} checked={facebook.smallHeader} value={facebook.smallHeader} onChange={(value) => updateObj('facebook', value, "smallHeader")} />

            <ToggleControl className='bPlMT10' label={__("Cover Photo", "b-blocks")} checked={facebook.coverPhoto} value={facebook.coverPhoto} onChange={(value) => updateObj('facebook', value, "coverPhoto")} />

            <ToggleControl className='bPlMT10' label={__("Profile Photos", "b-blocks")} checked={facebook.profilePhotos} value={facebook.profilePhotos} onChange={(value) => updateObj('facebook', value, "profilePhotos")} />

            <RangeControl className='bPlMT10' label={__("Width", "b-blocks")} value={facebook.width} onChange={(value) => updateObj('facebook', value, "width")} min={0} max={1000} />

            <RangeControl className='bPlMT10' label={__("Height", "b-blocks")} value={facebook.height} onChange={(value) => updateObj('facebook', value, "height")} min={0} max={1000} />

            <BtnGroup className='bPlMT10' value={facebook.align} isIcon={true} label={__('Alignment', 'b-blocks')} options={pageAlignOptions} onChange={value => updateObj('facebook', value, 'align')} />
        </PanelBody>
    </>
};
export default General;
