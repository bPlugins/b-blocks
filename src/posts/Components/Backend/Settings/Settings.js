import { InspectorControls, BlockControls, AlignmentToolbar } from '@wordpress/block-editor';
import { TabPanel } from '@wordpress/components';
import { produce } from 'immer';

import { tabController } from '../../../../../../bpl-tools/utils/functions';

import General from './General';
import Elements from './Elements';
import Style from './Style';
import { generalStyleTabs } from '../../../utils/options';

const Settings = ({ attributes, setAttributes, posts, taxOfPostType }) => {
	const { contentAlign } = attributes;

	const isPosts = posts?.length;

	const updateObj = (obj, key, val, childKey) => {
		const newObj = produce(attributes[obj], draft => {
			if (childKey) {
				draft[key][childKey] = val;
			} else {
				draft[key] = val;
			}
		});

		setAttributes({ [obj]: newObj });
	}
	const props = {
		attributes,
		setAttributes
	}

	return <>
		<InspectorControls>
			<TabPanel className='bPlTabPanel' activeClass='activeTab' tabs={generalStyleTabs} onSelect={() => tabController()}>{tab => <>
				{'general' === tab.name && <General {...props} />}

				{'elements' === tab.name && <Elements {...props} taxOfPostType={taxOfPostType} updateObj={updateObj} />}

				{'style' === tab.name && isPosts && <Style {...props} />}
			</>}</TabPanel>
		</InspectorControls>


		<BlockControls>
			<AlignmentToolbar value={contentAlign} onChange={val => setAttributes({ contentAlign: val })} />
		</BlockControls>
	</>;
};
export default Settings;