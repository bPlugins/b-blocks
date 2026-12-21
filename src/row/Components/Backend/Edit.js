import { InnerBlocks, useBlockProps } from '@wordpress/block-editor';
import { Button, Dashicon } from '@wordpress/components';
import { compose } from '@wordpress/compose';
import { withDispatch, withSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import { useEffect } from 'react';

import { tabController, updateAttributes } from '../../../../../bpl-tools/utils/functions';

import { rowPrefix } from '../../utils/data';
import { toFixed, updateChildWidth } from '../../utils/functions';
import { colOptions } from '../../utils/options';
import { style } from '../Common/Style';
import Settings from './Settings/Settings';
import useInnerTemplate from '../../../utils/useInnerTemplate';

let defaultLayout = { desktop: [33.33, 33.33, 33.34], tablet: [50, 50, 50], mobile: [100, 100, 100] };

const Edit = props => {
	const { attributes, setAttributes, clientId, isSelected, innerBlocks, device } = props;
	const { columns } = attributes;

	useEffect(() => tabController(), [isSelected]);

	const updateColumns = type => {
		const newColumns = type === 'add' ? columns + 1 : columns - 1;
		const columnFixedWidth = 6 === newColumns ? 16.66 : toFixed(100 / newColumns);

		setAttributes({ columns: newColumns });

		updateChildWidth(clientId, columnFixedWidth);
	}

	useEffect(() => {
		if (columns < innerBlocks.length) {
			updateColumns('add')
		} else if (columns > innerBlocks.length) {
			updateColumns('delete')
		}
	}, [innerBlocks.length]);

	const generateTemplate = columns => {
		return [...Array(columns)]?.map((data, index) => {
			const width = {
				desktop: defaultLayout.desktop[index],
				tablet: defaultLayout.tablet[index],
				mobile: defaultLayout.mobile[index]
			};
			return ['b-blocks/column', { width }];
		});
	}

	useInnerTemplate(clientId, columns ? generateTemplate(columns) : []);

	const updateObj = updateAttributes(attributes, setAttributes);

	return <>
		<Settings attributes={attributes} setAttributes={setAttributes} updateObj={updateObj} device={device} />

		<div {...useBlockProps()}>
			<style dangerouslySetInnerHTML={{ __html: style(attributes, `block-${clientId}`, true) }} />

			{!columns ? <div className='columnLayoutContainer'>
				<h3><Dashicon icon='layout' /> {__('Select a column layout', 'b-blocks')}</h3>

				<div className='columnLayouts'>
					{colOptions.map((data, index) => <Button key={index} showTooltip label={data.label} tooltipPosition='top' onClick={() => {
						setAttributes({ columns: data.columns });
						defaultLayout = data.layout;
					}}>
						{data.layout?.[device]?.map((d, dIndex) => <i key={dIndex} style={{ width: d + '%' }} />)}
					</Button>)}
				</div>
			</div> :
				<div>
					<div className={`${rowPrefix} has-${columns}-columns ${!isSelected ? 'notSelected' : ''}`}>
						<InnerBlocks allowedBlocks={['b-blocks/column']} renderAppender={() => columns < 12 && isSelected ? <InnerBlocks.DefaultBlockAppender /> : null} />
					</div>
				</div>
			}
		</div>
	</>;
};
export default compose(
	withSelect((select, props) => {
		const { clientId } = props;
		const { getBlocks } = select('core/block-editor');
		const { getDeviceType } = select('core/editor');

		return {
			innerBlocks: getBlocks(clientId),
			device: getDeviceType()?.toLowerCase(),
		};
	}),

	withDispatch((dispatch) => {
		return {
			updateAttributes: (id, args) => dispatch('core/block-editor').updateBlockAttributes(id, args)
		}
	})
)(Edit);