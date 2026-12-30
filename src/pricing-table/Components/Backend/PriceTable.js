import { useEffect, useRef } from 'react';
import { __ } from '@wordpress/i18n';
import { RichText } from '@wordpress/block-editor';

import { sanitizeURL } from '../../../../../bpl-tools/utils/common';

import PriceFeatures from '../Common/PriceFeatures';
import oldClass from '../../../utils/oldClass';

const PriceTable = ({ priceTable, index, className, activeIndex, setActiveIndex, updatePriceTable }) => {
	const { name, price, priceCurrency, period, link, linkLabel, features } = priceTable;

	const isBasic = className.includes('basic');
	const isStandard = className.includes('standard');
	const isUltimate = className.includes('ultimate');

	const priceItem = useRef(null);
	const priceAmountWrap = useRef(null);

	useEffect(() => {
		if (isUltimate) {
			const widthOfPriceWrap = priceItem?.current?.clientHeight / 100 * 82;

			priceAmountWrap.current.style.width = `${widthOfPriceWrap}px`;
			priceAmountWrap.current.style.top = `${widthOfPriceWrap / 2}px`;
			priceAmountWrap.current.style.left = `${-widthOfPriceWrap / 2 + 60}px`;
		}
	}, [className, priceItem, priceAmountWrap]);

	const priceAmountEl = <span className={`bBlocksPricingTableAmount${oldClass('priceAmount')}`}>{priceCurrency}{price}</span>;
	const pricePeriodEl = <RichText className={`bBlocksPricingTablePeriod${oldClass('pricePeriod')}`} tagName='span' value={period} onChange={val => updatePriceTable('period', val)} placeholder={__('Period', 'b-blocks')} inlineToolbar />;

	return <div key={index} onClick={() => setActiveIndex(index)} className={`${index === activeIndex ? 'bPlNowEditing' : ''}`} id={`priceItem-${index}`}>
		<div className={`bBlocksPricingTableItem${oldClass('priceItem')}`} ref={priceItem}>
			<RichText className={`bBlocksPricingTableName${oldClass('priceName')}`} tagName='h3' value={name} onChange={val => updatePriceTable('name', val)} placeholder={__('Plan Name', 'b-blocks')} inlineToolbar />

			{isStandard || isUltimate ? <div className={`bBlocksPricingTableAmountWrap${oldClass('priceAmountWrap')}`} ref={priceAmountWrap}>{priceAmountEl}{period ? ` / ` : ''}{pricePeriodEl}</div> : ''}

			<PriceFeatures features={features} />

			{!isStandard && !isUltimate ? <div className={`bBlocksPricingTableAmountWrap${oldClass('priceAmountWrap')}`}>{priceAmountEl}</div> : ''}
			{!isBasic && <br />}

			{linkLabel && <RichText className={`bBlocksPricingTableLink${oldClass('priceLink')}`} tagName='a' value={linkLabel} href={sanitizeURL(link)} onChange={val => updatePriceTable('linkLabel', val)} placeholder={__('Link Label', 'b-blocks')} inlineToolbar />}
		</div>
	</div>;
}
export default PriceTable;