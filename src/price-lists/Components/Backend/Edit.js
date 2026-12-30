import { __ } from '@wordpress/i18n';
import { useState } from 'react';
import { useBlockProps, RichText } from '@wordpress/block-editor';
import { Spinner } from '@wordpress/components';
import { isBlobURL } from '@wordpress/blob';
import { produce } from 'immer';

import { ImagePlaceholder } from '../../../../../bpl-tools/Components/Deprecated';

import Settings from './Settings/Settings';
import Style from '../Common/Style';
import { prefix } from '../../utils/data';
import oldClass from '../../../utils/oldClass';

const Edit = props => {
	const { attributes, setAttributes, clientId } = props;
	const { products = [], columns, layout, isDesc, isSep } = attributes;

	const [activeIndex, setActiveIndex] = useState(0);

	const updateProduct = (type, val) => {
		const newProducts = produce(products, draft => {
			draft[activeIndex][type] = val;
		});
		setAttributes({ products: newProducts });
	}

	return <>
		<Settings attributes={attributes} setAttributes={setAttributes} updateProduct={updateProduct} activeIndex={activeIndex} setActiveIndex={setActiveIndex} />

		<div {...useBlockProps()}>
			<div>
				<Style attributes={attributes} id={`block-${clientId}`} />

				<div className={`${prefix} ${prefix}-${layout || 'vertical'}${oldClass(layout || 'vertical')} bBlocksColumns-${columns?.desktop} bBlocksColumnsTablet-${columns?.tablet} bBlocksColumnsMobile-${columns?.mobile}${oldClass(`columns-${columns?.desktop} columns-tablet-${columns?.tablet} columns-mobile-${columns?.mobile}`)}`}>
					{products?.map((item, index) => {
						const { img, name, desc, price } = item;

						return <div key={index} onClick={() => setActiveIndex(index)} className={`bBlocksPriceListsItem${oldClass('priceItem')} ${index === activeIndex ? 'bPlNowEditing' : ''}`} id={`priceItem-${index}`}>
							{img?.url ? <>
								<img className={`bBlocksPriceListsImage${oldClass('productImage')} ${img?.id ? `wp-image-${img?.id}` : null}`} src={img?.url} alt={img?.alt} />
								{isBlobURL(img?.url) && <Spinner />}
							</> : <ImagePlaceholder label={__(' Product Image:', 'b-blocks')} value={img} onChange={val => updateProduct('img', val)} />}

							<div className={`bBlocksPriceListsDetails${oldClass('productDetails')}`}>
								<RichText className={`bBlocksPriceListsName${oldClass('productName')}`} tagName='h4' value={name} onChange={val => updateProduct('name', val)} placeholder={__('Product name', 'b-blocks')} inlineToolbar />

								{isDesc && <RichText className={`bBlocksPriceListsDescription${oldClass('productDescription')}`} tagName='p' value={desc} onChange={val => updateProduct('desc', val)} placeholder={__('Description of the product', 'b-blocks')} inlineToolbar />}

								<RichText className={`bBlocksPriceListsPrice${oldClass('productPrice')}`} tagName='span' value={price} onChange={val => updateProduct('price', val)} placeholder={__('$99.99', 'b-blocks')} inlineToolbar />
							</div>

							{isSep && <span className={`bBlocksPriceListsSeparator${oldClass('productSeparator')}`}></span>}
						</div>;
					})}
				</div>
			</div>
		</div>
	</>
};
export default Edit;