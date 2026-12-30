const Range = ({ id, name, value, setValue, opts, helpId }) => {
	const min = '' !== (opts.min ?? '') ? opts.min : '0';
	const max = '' !== (opts.max ?? '') ? opts.max : '100';
	const step = '' !== (opts.step ?? '') ? opts.step : '1';
	const shown = `${opts.prefix || ''}${value}${opts.suffix || ''}`;
	const percent = ((Number(value) - Number(min)) / ((Number(max) - Number(min)) || 1)) * 100;

	return <div className={`b-blocks-input-field b-blocks-input-field-range${opts.showValue ? ` value-${opts.showValue}` : ''}`}>
		{'above' === opts.showValue && <output className='b-blocks-input-field-range-value' htmlFor={id}>{shown}</output>}
		<input
			id={id} name={name} type='range' min={min} max={max} step={step} value={value}
			onChange={(e) => setValue(e.target.value)}
			{...(helpId ? { 'aria-describedby': helpId } : {})}
		/>
		{'bubble' === opts.showValue && <output className='b-blocks-input-field-range-bubble' htmlFor={id} style={{ insetInlineStart: `${percent}%` }}>{shown}</output>}
	</div>;
};
export default Range;
