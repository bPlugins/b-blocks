import General from './General/General';
import Style from './Style/Style';
import { InspectorControls } from '@wordpress/block-editor';
import { TabPanel } from '@wordpress/components';
import { tabController } from '../../../../../../bpl-tools/utils/functions';
import Advanced from '../../../../../../bpl-tools/Advanced/Free';
import { allTabs } from '../../../../utils/options';
const Settings = (props) => {
    const { attributes, setAttributes } = props;
    const { advanced } = attributes;
    return <>
        <InspectorControls>
            <TabPanel className="bPlTabPanel" activeClass="activeTab" initialTabName='general' tabs={allTabs} onSelect={tabController} >
                {(tab) => <>
                    {"general" === tab.name && <>
                        <General {...props} />
                    </>}

                    {"style" === tab.name && <>
                        <Style {...props} />
                    </>}

                    {"advanced" === tab.name && <>
                        <Advanced advanced={advanced} onChange={val => setAttributes({ advanced: val })} />
                    </>}

                </>}
            </TabPanel>
        </InspectorControls>
    </>
};

export default Settings;