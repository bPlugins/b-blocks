import { useState } from 'react';
import { useBlockProps } from '@wordpress/block-editor';
import { produce } from 'immer';

import Settings from './Settings/Settings';
import Style from '../Common/Style';
import { prefix } from '../../utils/data';
import PriceTable from './PriceTable';
import oldClass from '../../../utils/oldClass';

const Edit = props => {
	const { attributes, setAttributes, clientId } = props;
	const { pricingTables, columns } = attributes;
	const blockProps = useBlockProps();
	const { className } = blockProps;

	const [activeIndex, setActiveIndex] = useState(0);

	const updatePriceTable = (type, val, otherIndex = false, otherType = false) => {
		const newPricingTable = produce(pricingTables, draft => {
			if (false !== otherIndex && otherType) {
				draft[activeIndex][type][otherIndex][otherType] = val;
			} else {
				draft[activeIndex][type] = val;
			}
		});
		setAttributes({ pricingTables: newPricingTable });
	}

	const isStandard = className.includes('standard');
	const isUltimate = className.includes('ultimate');

	return <>
		<Settings attributes={attributes} setAttributes={setAttributes} updatePriceTable={updatePriceTable} activeIndex={activeIndex} setActiveIndex={setActiveIndex} />

		<div {...blockProps} className={`${className} ${!isStandard && !isUltimate ? 'is-style-basic' : ''}`}>
			<Style attributes={attributes} id={`block-${clientId}`} isStandard={isStandard} />

			<div className={`${prefix} bBlocksColumns-${columns.desktop} bBlocksColumnsTablet-${columns.tablet} bBlocksColumnsMobile-${columns.mobile}${oldClass(`columns-${columns.desktop} columns-tablet-${columns.tablet} columns-mobile-${columns.mobile}`)}`}>
				{pricingTables?.map((priceTable, index) => <PriceTable key={index} {...{ priceTable, index, className, activeIndex, setActiveIndex, updatePriceTable }} />)}
			</div>
		</div>
	</>;
};
export default Edit;