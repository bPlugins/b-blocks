const Textarea = ({ id, name, value, setValue, opts, readOnly, helpId, placeholder }) => {
	const max = parseInt(opts.maxLength, 10) || 0;

	const onChange = (e) => {
		setValue(e.target.value);
		if (opts.autoGrow) {
			e.target.style.height = 'auto';
			e.target.style.height = `${e.target.scrollHeight}px`;
		}
	};

	return <div className='b-blocks-input-field'>
		<textarea
			id={id} name={name} value={value} onChange={onChange}
			rows={parseInt(opts.rows, 10) || 4}
			{...(placeholder ? { placeholder } : {})}
			{...(readOnly ? { readOnly: true } : {})}
			{...(helpId ? { 'aria-describedby': helpId } : {})}
			style={opts.resize ? { resize: opts.resize } : undefined}
		/>
		{opts.counter && <span className='b-blocks-input-field-counter' aria-live='polite'>{max ? `${value.length}/${max}` : value.length}</span>}
	</div>;
};
export default Textarea;
