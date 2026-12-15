import { sanitizeHtml } from '../../../../utils/sanitizeHtml';

// A single checkbox that must never start checked (GDPR). The text may hold links, bold and italic.
const Consent = ({ id, name, value, setValue, attributes, opts, helpId }) => {
	const { label = {}, options = {} } = attributes;
	// The block's default label (English) shows translated.
	const text = opts.text || ('Input Field Label' === label.text ? (window.bBlocksFormText?.fieldLabel || label.text) : label.text) || '';

	return <label className='b-blocks-input-field-choice b-blocks-input-field-consent' htmlFor={id}>
		<input
			id={id} type='checkbox' name={name} value='yes'
			checked={'yes' === value} onChange={(e) => setValue(e.target.checked ? 'yes' : '')}
			{...(helpId ? { 'aria-describedby': helpId } : {})}
		/>
		<span className='b-blocks-input-field-choice-label'>
			<span dangerouslySetInnerHTML={{ __html: sanitizeHtml(text) }} />
			{options.isRequired && options.isShowRequiredIcon && <span className='b-blocks-input-field-required'> *</span>}
		</span>
	</label>;
};
export default Consent;
