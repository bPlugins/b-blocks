import { useBlockProps } from '@wordpress/block-editor';

import Settings from './Settings/Settings';
import Style from '../Common/Style';
import InputField from '../Common/InputField';
import { updateAttributes } from '../../../../../bpl-tools/utils/functions';
import { useDispatch, withSelect } from '@wordpress/data';
import { useEffect } from 'react';
import { legacyTypes } from '../../utils/options';

const Edit = props => {
	const { attributes, setAttributes, clientId, device, context } = props;
	const siblingNames = props.siblingNames ? props.siblingNames.split('|') : [];
	const { earlierSameName = 0, uidTaken = false } = props;
	const { inputField, fieldOptions = {} } = attributes;
	const formType = context?.['b-blocks/form']?.formType || '';

	const updateObj = updateAttributes(attributes, setAttributes);
	// Automatic writes are not persistent: they never become an undo step of their own.
	const { updateBlockAttributes, __unstableMarkNextChangeAsNotPersistent } = useDispatch('core/block-editor');
	// Only this block: with several blocks selected, setAttributes would write to all of them.
	useEffect(() => {
		__unstableMarkNextChangeAsNotPersistent();
		updateBlockAttributes(clientId, { clientId })
	}, [clientId])

	// Variations and templates insert fields with uid 'new'. Such a field gets its real id, and a
	// numbered name when an earlier field of the form already uses its name (several fields inserted
	// at once get different numbers). A field switched to a newer type only gets an id. Saved fields
	// of the original types are never touched, and no saved field is ever renamed.
	useEffect(() => {
		const isNew = 'new' === fieldOptions?.uid;
		if (!isNew && !uidTaken && (fieldOptions?.uid || legacyTypes.includes(inputField?.type))) return;
		let name = inputField?.name || 'field';
		if (isNew && earlierSameName > 0) {
			let n = 1 + earlierSameName;
			while (siblingNames.includes(`${name}_${n}`)) n++;
			name = `${name}_${n}`;
		}
		// Only this block: setAttributes would also write to every other selected block.
		__unstableMarkNextChangeAsNotPersistent();
		updateBlockAttributes(clientId, {
			fieldOptions: { ...fieldOptions, uid: 'f' + Math.random().toString(36).slice(2, 8) },
			...(name !== inputField?.name ? { inputField: { ...inputField, name } } : {})
		});
	}, [inputField?.type, fieldOptions?.uid, uidTaken]);

	return <>
		<Settings {...{ attributes, setAttributes, updateObj, device, formType, siblingNames }} />

		<div {...useBlockProps()}>
			<Style attributes={attributes} id={`block-${clientId}`} />
			<InputField attributes={attributes} isEditor={true} />
		</div>
	</>;
}
export default withSelect( ( select, { clientId } ) => {
	const { getDeviceType } = select('core/editor');
	const { getBlockParentsByBlockName, getClientIdsOfDescendants, getBlockAttributes } = select('core/block-editor');

	// Names of the other fields in the same form (for duplicate warnings and unique names).
	const formId = getBlockParentsByBlockName(clientId, 'b-blocks/form-builder', true)?.[0];
	// Joined into a string so the editor does not re-render this block on every store change.
	const ids = formId ? getClientIdsOfDescendants([formId]).filter((id) => 'b-blocks/input-field' === select('core/block-editor').getBlockName(id)) : [];
	const index = ids.indexOf(clientId);
	const ownName = getBlockAttributes(clientId)?.inputField?.name;
	const names = ids.map((id) => getBlockAttributes(id)?.inputField?.name);
	const siblingNames = names.filter((n, i) => n && i !== index).join('|');
	const earlierSameName = names.slice(0, Math.max(index, 0)).filter((n) => n === ownName).length;
	// A duplicated field carries its original's id: the later copy gets a new one (its name is kept).
	const ownUid = getBlockAttributes(clientId)?.fieldOptions?.uid;
	const uidTaken = !!ownUid && 'new' !== ownUid && ids.slice(0, Math.max(index, 0)).some((id) => getBlockAttributes(id)?.fieldOptions?.uid === ownUid);

	return {
		device: getDeviceType()?.toLowerCase(),
		siblingNames,
		earlierSameName,
		uidTaken
	};
} )( Edit );
