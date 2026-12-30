import { __ } from '@wordpress/i18n';
import { PanelBody, TabPanel } from '@wordpress/components';

import { shapeTabs } from '../../../../utils/options';
import ShapePanel from './ShapePanel';

const Shape = ({ attributes, setAttributes }) => {
	const { shape } = attributes;
	const { top, bottom } = shape;

	return <PanelBody className='bPlPanelBody' title={__('Shape', 'b-blocks')} initialOpen={false}>
		<TabPanel className='bPlTabPanel small' activeClass='activeTab' tabs={shapeTabs}>{tab => <>
			{'top' === tab.name && <ShapePanel
				{...top}
				labelPrefix={__('Top', 'b-blocks')}
				shape={shape}
				attributes={attributes}
				setAttributes={setAttributes}
				name='top'
			/>}


			{'bottom' === tab.name && <ShapePanel
				{...bottom}
				labelPrefix={__('Bottom', 'b-blocks')}
				shape={shape}
				attributes={attributes}
				setAttributes={setAttributes}
				name='bottom'
			/>}
		</>}
		</TabPanel>
	</PanelBody>
}

export default Shape;