import { useEffect, useRef } from 'react';

import { sanitizeHTML, sanitizeURL } from '../../../../../bpl-tools/utils/common';

import PriceFeatures from '../Common/PriceFeatures';
import { prefix } from '../../utils/data';
import oldClass from '../../../utils/oldClass';

const PricingTable = ({ attributes, id, itemId, isBasic, isStandard, isUltimate }) => {
	const { pricingTables, columns } = attributes;

	useEffect(() => {
		const priceFeaturesAll = document.querySelectorAll(`#${id} .bBlocksPricingTableItem .bBlocksPricingTableFeatures`);
		const priceFeaturesHeight = [];

		priceFeaturesAll?.forEach(priceFeatures => {
			priceFeaturesHeight.push(priceFeatures?.clientHeight);
		});

		priceFeaturesAll?.forEach(priceFeatures => {
			priceFeatures.style.height = Math.max(...priceFeaturesHeight) + 'px';
		});
	}, [pricingTables]);

	// Single Price Table
	const PriceTable = ({ priceTable, index }) => {
		const { name, price, priceCurrency, period, link, linkLabel, features } = priceTable;

		const priceTableEl = useRef(null);
		const priceAmountWrapEl = useRef(null);

		useEffect(() => {
			if (isUltimate) {
				const widthOfPriceWrap = priceTableEl?.current?.clientHeight / 100 * 82;

				priceAmountWrapEl.current.style.width = `${widthOfPriceWrap}px`;
				priceAmountWrapEl.current.style.top = `${widthOfPriceWrap / 2}px`;
				priceAmountWrapEl.current.style.left = `${-widthOfPriceWrap / 2 + 60}px`;
			}
		}, []);

		const priceAmountEl = <span className={`bBlocksPricingTableAmount${oldClass('priceAmount')}`}>{priceCurrency}{price}</span>;
		const pricePeriodEl = <span className={`bBlocksPricingTablePeriod${oldClass('pricePeriod')}`} dangerouslySetInnerHTML={{ __html: sanitizeHTML(period) }} />;

		return <div key={index} id={`${itemId}-${index}`}>
			<div className={`bBlocksPricingTableItem${oldClass('priceItem')}`} ref={priceTableEl}>
				<h3 className={`bBlocksPricingTableName${oldClass('priceName')}`} dangerouslySetInnerHTML={{ __html: sanitizeHTML(name) }} />

				{isStandard || isUltimate ? <div className={`bBlocksPricingTableAmountWrap${oldClass('priceAmountWrap')}`} ref={priceAmountWrapEl}>{priceAmountEl}{period ? ` / ` : ''}{pricePeriodEl}</div> : ''}

				<PriceFeatures features={features} />

				{!isStandard && !isUltimate ? <div className={`bBlocksPricingTableAmountWrap${oldClass('priceAmountWrap')}`}>{priceAmountEl}</div> : ''}
				{!isBasic && <br />}

				{linkLabel && <a className={`bBlocksPricingTableLink${oldClass('priceLink')}`} href={sanitizeURL(link)} dangerouslySetInnerHTML={{ __html: sanitizeHTML(linkLabel) }} />}
			</div>
		</div>;
	}

	return <div className={`${prefix} bBlocksColumns-${columns.desktop} bBlocksColumnsTablet-${columns.tablet} bBlocksColumnsMobile-${columns.mobile}${oldClass(`columns-${columns.desktop} columns-tablet-${columns.tablet} columns-mobile-${columns.mobile}`)}`}>
		{pricingTables?.map((priceTable, index) => <PriceTable key={index} priceTable={priceTable} index={index} />)}
	</div>
}
export default PricingTable;