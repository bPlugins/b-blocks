
import { useState } from 'react';
import { __ } from '@wordpress/i18n';
import { InspectorControls, BlockControls } from '@wordpress/block-editor';
import { PanelBody, PanelRow, TabPanel, TextControl, SelectControl, RangeControl, __experimentalUnitControl as UnitControl, __experimentalNumberControl as NumberControl, Dashicon, ToolbarGroup, ToolbarButton, __experimentalBoxControl as BoxControl, ToggleControl } from '@wordpress/components';
import { produce } from 'immer';

// Settings Components
import { Label, ColorControl, Typography, } from '../../../../../../bpl-tools/Components';
import { BDevice, BorderControl, ShadowControl } from '../../../../../../bpl-tools/Components/Deprecated';

import { tabController } from '../../../../../../bpl-tools/utils/functions';
import { emUnit, perUnit, pxUnit } from '../../../../../../bpl-tools/utils/options';

import { checkTheme } from '../../.././utils/functions';
import { layoutOpt, generalStyleTabs, themeOpt } from './../../../utils/options';
import General from './General/General';

const Settings = (props) => {
    const { attributes, setAttributes, setActiveIndex } = props
    const { columns, columnGap, rowGap, layout, theme, items, elements, background, padding, shadow, border, image, imgBorder, nameTypo, nameColor, degTypo, degColor, textTypo, textColor, starIconColor, textLength, grid2Bg, grid2Padding, slider } = attributes;

    const [device, setDevice] = useState('desktop');
    const { autoPlay, mouseWheel, navigation } = slider;

    const addItem = () => {
        setAttributes({
            items: [...items, {
                img: {
                    url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'%3E%3Crect width='400' height='400' fill='%23e4e9f0'/%3E%3Ccircle cx='200' cy='158' r='74' fill='%23a3afbf'/%3E%3Cpath d='M52 400c0-88 66-148 148-148s148 60 148 148z' fill='%23a3afbf'/%3E%3C/svg%3E"
                },
                name: "John Doe",
                deg: "Developer",
                reviewText: "It is a long-established fact that a reader will be distracted by the readable content of a page when looking at its layout",
                rating: 4
            }]
        });
        setActiveIndex(items.length);
    }



    // update object 
    const updateObject = (attr, key, val) => {
        const newAttr = { ...attributes[attr] };
        newAttr[key] = val;
        setAttributes({ [attr]: newAttr })
    }

    return <>
        <InspectorControls>
            <TabPanel className='bPlTabPanel' activeClass='activeTab' tabs={generalStyleTabs} onSelect={tabController}>{tab => <>
                {'general' === tab.name && <>
                    <General {...props} />

                    <PanelBody className='bPlPanelBody' title={__('Elements', 'b-blocks')} initialOpen={false}>
                        <ToggleControl className='bPlMT10' label={__('Image', 'b-blocks')} labelPosition='left' checked={elements?.img} onChange={val => updateObject('elements', 'img', val)} />

                        <ToggleControl className='bPlMT10' label={__('Name', 'b-blocks')} labelPosition='left' checked={elements?.name} onChange={val => updateObject('elements', 'name', val)} />

                        <ToggleControl className='bPlMT10' label={__('Designation', 'b-blocks')} labelPosition='left' checked={elements?.deg} onChange={val => updateObject('elements', 'deg', val)} />

                        <ToggleControl className='bPlMT10' label={__('Review Text', 'b-blocks')} labelPosition='left' checked={elements?.reviewText} onChange={val => updateObject('elements', 'reviewText', val)} />

                        <ToggleControl className='bPlMT10' label={__('Rating', 'b-blocks')} labelPosition='left' checked={elements?.icon} onChange={val => updateObject('elements', 'icon', val)} />

                        <ToggleControl className='bPlMT10' label={__('Expanded Button', 'b-blocks')} labelPosition='left' checked={elements?.expandBtn} onChange={val => updateObject('elements', 'expandBtn', val)} />
                    </PanelBody>

                    {elements?.expandBtn && <PanelBody className='bPlPanelBody' title={__('Button', 'b-blocks')} initialOpen={false}>
                        <TextControl className='' label={__('Expand Text', 'b-blocks')} value={elements?.expandText} onChange={val => updateObject('elements', 'expandText', val)} />

                        <TextControl className='' label={__('Collapse Text', 'b-blocks')} value={elements?.collapseText} onChange={val => updateObject('elements', 'collapseText', val)} />
                    </PanelBody>}


                    <PanelBody className='bPlPanelBody' title={__('Layout', 'b-blocks')} initialOpen={false}>
                        <PanelRow>
                            <Label className="bPlMT0 bPlMB0">{__('Layout:', 'b-blocks')}</Label>
                            <SelectControl value={layout} onChange={val => setAttributes({ layout: val })} options={layoutOpt} />
                        </PanelRow>

                        <PanelRow>
                            <Label className="bPlMT0 bPlMB0">{__('Theme:', 'b-blocks')}</Label>
                            <SelectControl value={theme}
                                onChange={val =>
                                    setAttributes({ theme: val, ...checkTheme(val, border) })}
                                options={themeOpt} />
                        </PanelRow>

                        <PanelRow>
                            <Label mt='0'>{__('Columns:', 'b-blocks')}</Label>
                            <BDevice device={device} onChange={val => setDevice(val)} />
                        </PanelRow>

                        <RangeControl value={columns[device]} onChange={val => { setAttributes({ columns: { ...columns, [device]: val } }) }} min={1} max={6} step={1} beforeIcon='grid-view' />

                        <UnitControl className='bPlMT20' label={__('Column Gap:', 'b-blocks')} labelPosition='left' value={columnGap} onChange={val => setAttributes({ columnGap: val })} units={[pxUnit(30), perUnit(3), emUnit(2)]} isResetValueOnUnitChange={true} />

                        {layout !== "slider" && <UnitControl className='bPlMT20' label={__('Row Gap:', 'b-blocks')} labelPosition='left' value={rowGap} onChange={val => setAttributes({ rowGap: val })} units={[pxUnit(40), perUnit(3), emUnit(2.5)]} isResetValueOnUnitChange={true} />}

                    </PanelBody>

                    {layout === 'slider' && <PanelBody className='bPlPanelBody' title={__('Slider', 'b-blocks')} initialOpen={false}>
                        {/* <PanelRow>
							<Label className="bPlMT0 bPlMB0">{__('Height', 'b-blocks')}</Label>
							<NumberControl value={height} onChange={val => updateObject('slider', 'height', val)} />
						</PanelRow> */}

                        <ToggleControl className='bPlMT10' label={__('AutoPlay', 'b-blocks')} labelPosition='left' checked={autoPlay} onChange={val => updateObject('slider', 'autoPlay', val)} />

                        <ToggleControl className='bPlMT10' label={__('MouseWheel', 'b-blocks')} labelPosition='left' checked={mouseWheel} onChange={val => updateObject('slider', 'mouseWheel', val)} />

                        <ToggleControl className='bPlMT10' label={__('Navigation', 'b-blocks')} labelPosition='left' checked={navigation} onChange={val => updateObject('slider', 'navigation', val)} />
                    </PanelBody>}
                </>}

                {'style' === tab.name && <>
                    <PanelBody className='bPlPanelBody' title={__('Card', 'b-blocks')} initialOpen={false} >

                        <ColorControl className="bPlMB10" label={__('Background Color', 'b-blocks')} value={background} onChange={val => setAttributes({ background: val })} />

                        <BoxControl label={__('Padding', 'b-blocks')} values={padding} onChange={val => setAttributes({ padding: val })} resetValues={{ top: "5px", right: "10px", bottom: "5px", left: "10px" }} units={[pxUnit(3), emUnit(2)]} />

                        <BorderControl className='' label={__('Border', 'b-blocks')} value={border}
                            onChange={(val) => setAttributes({ border: val })} />

                        <ShadowControl label={__('Shadow:', 'b-blocks')} value={shadow} onChange={val => setAttributes({ shadow: val })} produce={produce} />
                    </PanelBody>

                    <PanelBody className='bPlPanelBody' title={__('Image', 'b-blocks')} initialOpen={false} >
                        <PanelRow>
                            <NumberControl className='bPlMT10' label={__('Width:', 'b-blocks')} labelPosition='left' value={image?.width} onChange={val => updateObject('image', 'width', val)} />

                            <NumberControl className='bPlMT10' label={__('Height:', 'b-blocks')} labelPosition='left' value={image?.height} onChange={val => updateObject('image', 'height', val)} />
                        </PanelRow>
                        <BorderControl className='' label={__('Border', 'b-blocks')} value={imgBorder}
                            onChange={(val) => setAttributes({ imgBorder: val })} />
                    </PanelBody>

                    <PanelBody className='bPlPanelBody' title={__('Name', 'b-blocks')} initialOpen={false} >
                        <Typography className='bPlMT10' label={__('Typography', 'b-blocks')} value={nameTypo} onChange={val => setAttributes({ nameTypo: val })} produce={produce} />

                        <ColorControl className="bPlMB10" label={__('Color', 'b-blocks')} value={nameColor} onChange={val => setAttributes({ nameColor: val })} />
                    </PanelBody>

                    <PanelBody className='bPlPanelBody' title={__('Designation', 'b-blocks')} initialOpen={false} >
                        <Typography className='bPlMT10' label={__('Typography', 'b-blocks')} value={degTypo} onChange={val => setAttributes({ degTypo: val })} produce={produce} />

                        <ColorControl className="bPlMB10" label={__('Color', 'b-blocks')} value={degColor} onChange={val => setAttributes({ degColor: val })} />
                    </PanelBody>

                    <PanelBody className='bPlPanelBody' title={__('Review Text', 'b-blocks')} initialOpen={false} >
                        <Typography className='bPlMT10' label={__('Typography', 'b-blocks')} value={textTypo} onChange={val => setAttributes({ textTypo: val })} produce={produce} />

                        <ColorControl className="bPlMB10" label={__('Color', 'b-blocks')} value={textColor} onChange={val => setAttributes({ textColor: val })} />

                        <ColorControl className="bPlMB10" label={__('Rating Icon Color', 'b-blocks')} value={starIconColor} onChange={val => setAttributes({ starIconColor: val })} />

                        <RangeControl label={__('Excerpt length', 'b-blocks')} labelPosition='left' value={textLength} onChange={(val) => { setAttributes({ textLength: val }) }} min={10} max={1000} step={1} beforeIcon='grid-view' />
                    </PanelBody>

                    {(layout === 'theme_2' || layout === 'masonry') &&
                        <PanelBody className='bPlPanelBody' title={__('Top', 'b-blocks')} initialOpen={false} >

                            <ColorControl className="bPlMB10" label={__('Background Color', 'b-blocks')} value={grid2Bg} onChange={val => setAttributes({ grid2Bg: val })} />

                            <BoxControl label={__('Padding', 'b-blocks')} values={grid2Padding} onChange={val => setAttributes({ grid2Padding: val })} resetValues={{ top: "10px", right: "10px", bottom: "10px", left: "10px" }} units={[pxUnit(3), emUnit(2)]} />
                        </PanelBody>
                    }
                </>}
            </>}</TabPanel>
        </InspectorControls>

        <BlockControls>
            <ToolbarGroup className='bPlToolbar'>
                <ToolbarButton label={__('Add New Item', 'b-blocks')} onClick={addItem}><Dashicon icon='plus' size={23} /></ToolbarButton>
            </ToolbarGroup>
        </BlockControls>
    </>;
};
export default Settings;