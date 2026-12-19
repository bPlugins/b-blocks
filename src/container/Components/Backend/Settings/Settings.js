import { InspectorControls } from '@wordpress/block-editor';
import { TabPanel } from '@wordpress/components';

import Advanced from '../../../../../../bpl-tools/Advanced/Free';

import { generalStyleTabs } from '../../../../utils/options';
// import Content from './General/Content';
// import ItemsLayout from './General/ItemsLayout';
import Wrapper from './General/Wrapper';
import Shape from './General/Shape';
import { enabledAdvOptions } from '../../../utils/options';
import Layout from './General/Layout';

const Settings = (props) => {
	const { attributes, setAttributes, id } = props;
	const { advanced } = attributes;

	return <>
		<InspectorControls>
			<TabPanel className='bPlTabPanel bPlRemPrev' activeClass='activeTab' tabs={generalStyleTabs}>{tab => <>
				{'general' === tab.name && <>
					<Wrapper {...props} />

					{/* <Content {...props} />
					<ItemsLayout {...props} /> */}
					<Layout {...props} />
					<Shape {...props} />
				</>}


				{'style' === tab.name && <>
					<Advanced advanced={advanced} onChange={val => setAttributes({ advanced: val })} id={id} enabled={enabledAdvOptions} />
				</>}
			</>}</TabPanel>
		</InspectorControls>
	</>
};

export default Settings;