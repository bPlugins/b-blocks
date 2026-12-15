import { AlignmentToolbar, BlockControls, InspectorControls } from '@wordpress/block-editor';
import { TabPanel } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

import { MediaEditControl } from '../../../../../../bpl-tools/Components';
import { tabController, updateData } from '../../../../../../bpl-tools/utils/functions';

import { generalStyleTabs } from '../../../utils/options';
import General from './General/General';
import Styles from './Styles/Styles';

const Settings = ({ attributes, setAttributes }) => {
    const { alignment, beforeImg, afterImg } = attributes;
    const updateObj = (property, val, ...props) => {
        setAttributes({ [property]: updateData(attributes[property], val, ...props) });
    }

    return <>
        <InspectorControls>

            <TabPanel className='bPlTabPanel' activeClass='activeTab' tabs={generalStyleTabs} onSelect={tabController}>
                {(tab) => <>
                    {tab.name === "general" && <General {...{ attributes, setAttributes, updateObj }} />}
                    {tab.name === "style" && <Styles {...{ attributes, setAttributes, updateObj }} />}
                </>}
            </TabPanel>

        </InspectorControls>

        <BlockControls>
            <MediaEditControl label={__('Edit Before Image:', 'b-blocks')} value={beforeImg} onChange={val => setAttributes({ beforeImg: val })} />
            <MediaEditControl label={__('Edit After Image:', 'b-blocks')} value={afterImg} onChange={val => setAttributes({ afterImg: val })} />

            <AlignmentToolbar value={alignment} onChange={val => setAttributes({ alignment: val })} describedBy={__('Image Comparison Alignment', 'b-blocks')} alignmentControls={[
                { title: __('Image Comparison in left', 'b-blocks'), align: 'left', icon: 'align-left' },
                { title: __('Image Comparison in center', 'b-blocks'), align: 'center', icon: 'align-center' },
                { title: __('Image Comparison in right', 'b-blocks'), align: 'right', icon: 'align-right' }
            ]} />
        </BlockControls>
    </>;
};
export default Settings;