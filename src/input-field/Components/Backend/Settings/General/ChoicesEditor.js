import { useState } from 'react';
import { __ } from '@wordpress/i18n';
import { CheckboxControl, TextControl } from '@wordpress/components';

import { ItemsPanel } from '../../../../../../../bpl-tools/Components';

const slug = (text, i) => text.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || `option-${i + 1}`;

// One choice, opened from its row in the list (ItemsPanel passes `multiple` through).
const ItemSettings = ({ attributes, setAttributes, index, multiple }) => {
	const { choices = [] } = attributes;
	const c = choices[index] || {};
	const update = (key, val) => setAttributes({
		choices: choices.map((item, j) => {
			if (j !== index) return 'selected' === key && val && !multiple ? { ...item, selected: false } : item;
			const next = { ...item, [key]: val };
			// The value follows the label until it is edited by hand.
			if ('label' === key && (!item.value || item.value === slug(item.label || '', index))) next.value = slug(val, index);
			return next;
		})
	});

	return <>
		<TextControl __nextHasNoMarginBottom label={__('Label', 'b-blocks')} value={c.label} onChange={(val) => update('label', val)} />
		<TextControl __nextHasNoMarginBottom className='bPlMT10' label={__('Value', 'b-blocks')} value={c.value} onChange={(val) => update('value', val)} />
		<CheckboxControl __nextHasNoMarginBottom className='bPlMT10' label={__('Default', 'b-blocks')} checked={!!c.selected} onChange={(val) => update('selected', val)} />
	</>;
};

// Choices of a dropdown, radio or checkbox field: label, submitted value and default selection.
const ChoicesEditor = ({ attributes, setAttributes, multiple }) => {
	const { choices = [] } = attributes;
	const [activeIndex, setActiveIndex] = useState(0);

	return <div className='bBlocksChoicesEditor'>
		<ItemsPanel
			attributes={attributes}
			setAttributes={setAttributes}
			arrKey='choices'
			design='sortable'
			title='label'
			itemLabel={__('Option', 'b-blocks')}
			newItem={{ label: `${__('Option', 'b-blocks')} ${choices.length + 1}`, value: `option-${choices.length + 1}`, selected: false }}
			ItemSettings={ItemSettings}
			multiple={multiple}
			activeIndex={activeIndex}
			setActiveIndex={setActiveIndex}
			handleCopy={(index) => {
				// The copy is never a second default.
				setAttributes({ choices: [...choices.slice(0, index + 1), { ...choices[index], selected: false }, ...choices.slice(index + 1)] });
				setActiveIndex(index + 1);
			}}
		/>
	</div>;
};
export default ChoicesEditor;
