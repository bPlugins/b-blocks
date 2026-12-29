import { useCallback, useRef } from 'react';

import AceEditor from '../../../../../../utils/AceEditor';
import 'ace-builds/src-noconflict/mode-html';

export const CustomCodeEditor = ({ value, onChange }) => {
	const timeoutRef = useRef(null);

	const debouncedOnChange = useCallback((newVal) => {
		clearTimeout(timeoutRef.current);
		timeoutRef.current = setTimeout(() => onChange(newVal), 600);
	}, [onChange]);

	return <AceEditor
		mode='html'
		value={value}
		onChange={debouncedOnChange}
		fontSize={12}
		setOptions={{ enableBasicAutocompletion: true, enableMobileMenu: true }}
	/>;
};
