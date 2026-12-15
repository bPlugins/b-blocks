// Texts shown in the browser, translated by PHP (RegisterBlocks.php formText(), printed as
// window.bBlocksFormText on the page and in the editor): no @wordpress/i18n here. English is the fallback.
const text = {
	other: 'Other',
	...(window.bBlocksFormText || {})
};

// Radio buttons and checkbox groups. Layout per device comes from typeOptions[type].layout (Style.js).
const Choices = ({ id, name, type, value, setValue, attributes, opts, otherText = '', setOtherText = () => {} }) => {
	const { choices = [] } = attributes;
	const isCheckbox = 'checkbox' === type;
	const selected = isCheckbox ? (Array.isArray(value) ? value : []) : value;
	const otherOn = !isCheckbox && opts.other;

	const toggle = (v, checked) => {
		if (!isCheckbox) return setValue(v);
		setValue(checked ? [...selected, v] : selected.filter((x) => x !== v));
	};

	const option = (v, text, i) => {
		const checked = isCheckbox ? selected.includes(v) : selected === v;
		return <label key={i} className={`b-blocks-input-field-choice${checked ? ' is-checked' : ''}`} htmlFor={`${id}-${i}`}>
			<input
				id={`${id}-${i}`} type={type} name={isCheckbox ? `${name}[]` : name} value={v}
				checked={checked} onChange={(e) => toggle(v, e.target.checked)}
			/>
			<span className='b-blocks-input-field-choice-label'>{text}</span>
		</label>;
	};

	return <div className={`b-blocks-input-field-choices${opts.buttonStyle ? ' is-button-style' : ''}`}>
		{choices.map((c, i) => option(String(c.value), c.label, i))}
		{otherOn && option('__other', opts.otherLabel || text.other, choices.length)}
		{otherOn && '__other' === selected && <div className='b-blocks-input-field'>
			<input type='text' name={`${name}__other`} value={otherText} onChange={(e) => setOtherText(e.target.value)} aria-label={opts.otherLabel || text.other} />
		</div>}
	</div>;
};
export default Choices;
