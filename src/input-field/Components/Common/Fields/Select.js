// Texts shown in the browser, translated by PHP (RegisterBlocks.php formText(), printed as
// window.bBlocksFormText on the page and in the editor): no @wordpress/i18n here. English is the fallback.
const text = {
	select: 'Select…',
	...(window.bBlocksFormText || {})
};

const Select = ({ id, name, value, setValue, attributes, opts, helpId }) => {
	const { choices = [] } = attributes;
	const multiple = !!opts.multiple;

	const onChange = (e) => setValue(multiple ? Array.from(e.target.selectedOptions).map((o) => o.value) : e.target.value);

	return <div className='b-blocks-input-field'>
		<select
			id={id} name={multiple ? `${name}[]` : name} value={value} onChange={onChange} multiple={multiple}
			{...(helpId ? { 'aria-describedby': helpId } : {})}
		>
			{!multiple && <option value=''>{opts.placeholder || text.select}</option>}
			{choices.map((c, i) => <option key={i} value={c.value}>{c.label}</option>)}
		</select>
	</div>;
};
export default Select;
