import { useEffect, useRef } from 'react';
import ace from 'ace-builds/src-noconflict/ace';

import 'ace-builds/src-noconflict/ext-language_tools';
import 'ace-builds/src-noconflict/theme-monokai';

/**
 * The Ace code editor, without react-ace (it needs prop-types, which is no longer maintained). It takes react-ace's
 * props: webpack.config.js also gives it to bpl-tools' CustomCodeEditor, which imports react-ace.
 * Import the mode in the file that uses it: import 'ace-builds/src-noconflict/mode-css';
 */
const AceEditor = ({ mode, value, onChange, onBlur, height = '300px', width = '100%', fontSize = 14, wrapEnabled = false, setOptions = {} }) => {
	const elRef = useRef(null);
	const editorRef = useRef(null);
	const isSettingRef = useRef(false);
	const onChangeRef = useRef(onChange);
	onChangeRef.current = onChange;
	const onBlurRef = useRef(onBlur);
	onBlurRef.current = onBlur;

	useEffect(() => {
		const editor = ace.edit(elRef.current);
		editorRef.current = editor;

		// Before the mode: a mode starts its worker, a separate file, as soon as it is set.
		editor.session.setUseWorker(false);
		editor.session.setMode(`ace/mode/${mode}`);
		editor.setTheme('ace/theme/monokai');
		editor.container.style.lineHeight = '19px';
		editor.setOptions({ fontSize: `${fontSize}px`, showPrintMargin: true, showGutter: true, showLineNumbers: true, highlightActiveLine: true, tabSize: 2, ...setOptions });
		editor.session.setValue(value || '');
		editor.navigateFileEnd();
		editor.on('change', () => isSettingRef.current || onChangeRef.current?.(editor.getValue()));
		editor.on('blur', () => onBlurRef.current?.());
		editor.resize();

		return () => {
			editor.destroy();
			editorRef.current = null;
		};
	}, []);

	useEffect(() => {
		editorRef.current?.session.setUseWrapMode(wrapEnabled);
	}, [wrapEnabled]);

	useEffect(() => {
		editorRef.current?.resize();
	}, [height, width]);

	// A value from outside (undo, another block selected) shows without counting as an edit.
	useEffect(() => {
		const editor = editorRef.current;
		if ('string' !== typeof value || !editor || editor.getValue() === value) return;

		const selection = editor.session.selection.toJSON();
		isSettingRef.current = true;
		editor.setValue(value, 1);
		editor.session.selection.fromJSON(selection);
		isSettingRef.current = false;
	}, [value]);

	return <div ref={elRef} style={{ width, height }} />;
};
export default AceEditor;
