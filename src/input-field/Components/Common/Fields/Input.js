import { dateLimit } from '../../hooks/useTypeValidate';

// Single-line inputs: phone, number, date, time, date & time.
const Input = ({ id, name, type, value, setValue, opts, readOnly, helpId, placeholder, autocomplete, today = '' }) => {
	const htmlType = 'datetime' === type ? 'datetime-local' : type;
	const limits = {};

	if ('number' === type) {
		if ('' !== (opts.min ?? '')) limits.min = opts.min;
		if ('' !== (opts.max ?? '')) limits.max = opts.max;
		if ('' !== (opts.step ?? '')) limits.step = opts.step;
	}
	if ('date' === type || 'datetime' === type) {
		const withTime = 'datetime' === type;
		const min = dateLimit(opts, 'min', withTime, today), max = dateLimit(opts, 'max', withTime, today);
		if (min) limits.min = min;
		if (max) limits.max = max;
	}
	if ('time' === type) {
		if (opts.min) limits.min = opts.min;
		if (opts.max) limits.max = opts.max;
		if (opts.step) limits.step = Number(opts.step) * 60; // minutes in the editor, seconds in HTML
	}

	const hasAffix = 'number' === type && (opts.prefix || opts.suffix);

	return <div className={`b-blocks-input-field${hasAffix ? ' b-blocks-input-field-has-affix' : ''}`}>
		{hasAffix && opts.prefix && <span className='b-blocks-input-field-affix b-blocks-input-field-prefix'>{opts.prefix}</span>}
		<input
			id={id} name={name} type={htmlType} value={value}
			onChange={(e) => setValue(e.target.value)}
			{...(placeholder && ['tel', 'number'].includes(type) ? { placeholder } : {})}
			{...(autocomplete ? { autoComplete: autocomplete } : {})}
			{...(readOnly ? { readOnly: true } : {})}
			{...(helpId ? { 'aria-describedby': helpId } : {})}
			{...('tel' === type ? { inputMode: 'tel' } : {})}
			{...limits}
		/>
		{hasAffix && opts.suffix && <span className='b-blocks-input-field-affix b-blocks-input-field-suffix'>{opts.suffix}</span>}
	</div>;
};
export default Input;
