import { InspectorControls } from '@wordpress/block-editor';
import { TabPanel } from '@wordpress/components';

import Advanced from '../../../../../../bpl-tools/Advanced/Free';
import { tabController } from '../../../../../../bpl-tools/utils/functions';
import { updateData } from '../../../../../../bpl-tools/utils/functions';

import { allTabs } from '../../../../utils/options';
import General from './General/General';
import Style from './Style/Style';

const Settings = (props) => {
	const { attributes, setAttributes } = props;
	const { advanced } = attributes;

	const updateObj = (object, val, ...props) => {
		setAttributes({ [object]: updateData(attributes[object], val, ...props) });
	}

	return <>
		<InspectorControls>
			<TabPanel className='bPlTabPanel' activeClass='activeTab' tabs={allTabs} onSelect={tabController}>
				{(tab) => <>
					{'general' === tab.name && <General {...props} updateObj={updateObj} />}

					{'style' === tab.name && <Style {...props} updateObj={updateObj} />}

					{'advanced' === tab.name && <Advanced advanced={advanced} onChange={(advanced) => setAttributes({ advanced })} enabled={{
						dimension: ['padding', 'margin'],
						background: ['normal', 'hover', 'overlay'],
						borderShadow: ['normal', 'hover', 'border', 'shadow'],
						visibility: ['zIndex', 'overflow'],
						responsive: true,
						css: true
					}} />}
				</>}
			</TabPanel>
		</InspectorControls>

	</>
};
export default Settings;