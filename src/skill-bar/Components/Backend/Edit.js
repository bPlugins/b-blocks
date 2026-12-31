import { useState } from 'react';
import { __ } from '@wordpress/i18n';
import { useBlockProps, BlockControls } from '@wordpress/block-editor';
import { Button, ToolbarGroup, ToolbarButton } from '@wordpress/components';
import { plus } from '@wordpress/icons';

import Settings from './Settings/Settings';
import Style from '../Common/Style';
import SkillBar from '../Frontend/SkillBar';

const Edit = ({ attributes, setAttributes, clientId }) => {
	const { skills = [] } = attributes;

	const [selectedIndex, setSelectedSkillIndex] = useState(0);
	// Undo can take away the skill that was selected.
	const selectedSkillIndex = Math.max(0, Math.min(selectedIndex, skills.length - 1));

	const addSkill = () => {
		setAttributes({ skills: [...skills, { title: 'New Skill', percentage: 50, color: '#0073aa' }] });
		setSelectedSkillIndex(skills.length);
	};

	const removeSkill = index => setAttributes({ skills: skills.filter((_, i) => i !== index) });

	const updateSkill = (index, field, value) => setAttributes({ skills: skills.map((skill, i) => i === index ? { ...skill, [field]: value } : skill) });

	return <>
		<BlockControls>
			<ToolbarGroup>
				<ToolbarButton icon={plus} label={__('Add Skill', 'b-blocks')} onClick={addSkill} />
			</ToolbarGroup>
		</BlockControls>

		<Settings {...{ attributes, setAttributes, selectedSkillIndex, setSelectedSkillIndex, updateSkill, removeSkill }} />

		<div {...useBlockProps()}>
			<div>
				<Style attributes={attributes} id={`block-${clientId}`} />

				<SkillBar isBackend {...{ attributes, selectedSkillIndex, setSelectedSkillIndex }} />

				<div className='b-blocks-skill-bar-skill-bar-actions'>
					<Button variant='secondary' onClick={addSkill} icon={plus}>
						{__('Add Skill', 'b-blocks')}
					</Button>
				</div>
			</div>
		</div>
	</>;
};
export default Edit;
