import { __, sprintf } from '@wordpress/i18n';
import { InspectorControls } from '@wordpress/block-editor';
import { PanelBody, RangeControl, SelectControl, TextControl, ColorPicker, Button } from '@wordpress/components';

const Settings = ({ attributes, setAttributes, selectedSkillIndex, setSelectedSkillIndex, updateSkill, removeSkill }) => {
	const { skills = [], theme, template, columns, customBackgroundColor, customTitleColor, customPercentageColor, customBarProgressColor, customBarRemainingColor } = attributes;

	const isCustomizable = 'customizable' === theme;

	return <InspectorControls>
		<PanelBody title={__('Theme & Layout', 'b-blocks')}>
			<SelectControl
				label={__('Theme', 'b-blocks')}
				value={theme}
				options={[
					{ label: __('Modern', 'b-blocks'), value: 'modern' },
					{ label: __('Classic', 'b-blocks'), value: 'classic' },
					{ label: __('Gradient', 'b-blocks'), value: 'gradient' },
					{ label: __('Customizable', 'b-blocks'), value: 'customizable' },
				]}
				onChange={(value) => setAttributes({ theme: value })}
			/>
			<SelectControl
				label={__('Template', 'b-blocks')}
				value={template}
				options={[
					{ label: __('Standard', 'b-blocks'), value: 'standard' },
					{ label: __('Circular', 'b-blocks'), value: 'circular' },
					{ label: __('Striped', 'b-blocks'), value: 'striped' },
				]}
				onChange={(value) => setAttributes({ template: value })}
			/>
			<RangeControl
				label={__('Columns', 'b-blocks')}
				value={columns}
				onChange={(value) => setAttributes({ columns: value })}
				min={1}
				max={4}
			/>
		</PanelBody>

		{isCustomizable && (
			<PanelBody title={__('Customizable Theme Colors', 'b-blocks')} initialOpen={true}>
				<p style={{ marginBottom: '20px', color: '#757575', fontSize: '13px', lineHeight: '1.5' }}>
					{__('Customize all color aspects of your skill bars. These settings only apply when "Customizable" theme is selected.', 'b-blocks')}
				</p>

				<h3 style={{ margin: '20px 0 12px', fontSize: '13px', fontWeight: 600, textTransform: 'uppercase', color: '#1e1e1e' }}>{__('Card Styling', 'b-blocks')}</h3>
				<div style={{ marginBottom: '20px' }}>
					<label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, fontSize: '12px' }}>
						{__('Background Color', 'b-blocks')}
					</label>
					<ColorPicker
						color={customBackgroundColor || '#ffffff'}
						onChange={(value) => setAttributes({ customBackgroundColor: value })}
						enableAlpha
					/>
					{customBackgroundColor && (
						<Button
							isSmall
							variant="secondary"
							style={{ marginTop: '8px' }}
							onClick={() => setAttributes({ customBackgroundColor: '' })}
						>
							{__('Reset', 'b-blocks')}
						</Button>
					)}
				</div>

				<h3 style={{ margin: '24px 0 12px', fontSize: '13px', fontWeight: 600, textTransform: 'uppercase', color: '#1e1e1e' }}>{__('Text Colors', 'b-blocks')}</h3>

				<div style={{ marginBottom: '20px' }}>
					<label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, fontSize: '12px' }}>
						{__('Skill Title Color', 'b-blocks')}
					</label>
					<ColorPicker
						color={customTitleColor || '#333333'}
						onChange={(value) => setAttributes({ customTitleColor: value })}
						enableAlpha
					/>
					{customTitleColor && (
						<Button
							isSmall
							variant="secondary"
							style={{ marginTop: '8px' }}
							onClick={() => setAttributes({ customTitleColor: '' })}
						>
							{__('Reset', 'b-blocks')}
						</Button>
					)}
				</div>

				<div style={{ marginBottom: '20px' }}>
					<label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, fontSize: '12px' }}>
						{__('Percentage Number Color', 'b-blocks')}
					</label>
					<ColorPicker
						color={customPercentageColor || '#666666'}
						onChange={(value) => setAttributes({ customPercentageColor: value })}
						enableAlpha
					/>
					{customPercentageColor && (
						<Button
							isSmall
							variant="secondary"
							style={{ marginTop: '8px' }}
							onClick={() => setAttributes({ customPercentageColor: '' })}
						>
							{__('Reset', 'b-blocks')}
						</Button>
					)}
				</div>

				<h3 style={{ margin: '24px 0 12px', fontSize: '13px', fontWeight: 600, textTransform: 'uppercase', color: '#1e1e1e' }}>{__('Progress Bar Colors', 'b-blocks')}</h3>

				<div style={{ marginBottom: '20px' }}>
					<label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, fontSize: '12px' }}>
						{__('Bar Progress Color', 'b-blocks')}
					</label>
					<ColorPicker
						color={customBarProgressColor || skills[selectedSkillIndex]?.color || '#0073aa'}
						onChange={(value) => setAttributes({ customBarProgressColor: value })}
						enableAlpha
					/>
					{customBarProgressColor && (
						<Button
							isSmall
							variant="secondary"
							style={{ marginTop: '8px' }}
							onClick={() => setAttributes({ customBarProgressColor: '' })}
						>
							{__('Reset', 'b-blocks')}
						</Button>
					)}
				</div>

				<div style={{ marginBottom: '20px' }}>
					<label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, fontSize: '12px' }}>
						{__('Bar Remaining/Background Color', 'b-blocks')}
					</label>
					<ColorPicker
						color={customBarRemainingColor || '#f0f0f0'}
						onChange={(value) => setAttributes({ customBarRemainingColor: value })}
						enableAlpha
					/>
					{customBarRemainingColor && (
						<Button
							isSmall
							variant="secondary"
							style={{ marginTop: '8px' }}
							onClick={() => setAttributes({ customBarRemainingColor: '' })}
						>
							{__('Reset', 'b-blocks')}
						</Button>
					)}
				</div>
			</PanelBody>
		)}

		{skills.length > 0 && (
			<PanelBody
				title={__('Individual Skill Settings', 'b-blocks')}
				initialOpen={false}
			>
				<SelectControl
					label={__('Select Skill', 'b-blocks')}
					value={selectedSkillIndex}
					options={skills.map((skill, index) => ({
						label: skill.title || /* translators: %d: number of the skill */ sprintf(__('Skill %d', 'b-blocks'), index + 1),
						value: index,
					}))}
					onChange={(value) => setSelectedSkillIndex(parseInt(value, 10))}
				/>
				<TextControl
					label={__('Skill Title', 'b-blocks')}
					value={skills[selectedSkillIndex].title}
					onChange={(value) =>
						updateSkill(selectedSkillIndex, 'title', value)
					}
				/>
				<RangeControl
					label={__('Percentage', 'b-blocks')}
					value={skills[selectedSkillIndex].percentage}
					onChange={(value) =>
						updateSkill(selectedSkillIndex, 'percentage', value)
					}
					min={0}
					max={100}
				/>
				{!(isCustomizable && customBarProgressColor) && (
					<div style={{ marginBottom: '16px' }}>
						<label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, fontSize: '12px' }}>
							{__('Progress Bar Color', 'b-blocks')}
						</label>
						<ColorPicker
							color={skills[selectedSkillIndex].color}
							onChange={(value) =>
								updateSkill(selectedSkillIndex, 'color', value)
							}
							enableAlpha
						/>
					</div>
				)}
				{isCustomizable && customBarProgressColor && (
					<p style={{ fontSize: '12px', color: '#757575', fontStyle: 'italic' }}>
						{__('Individual skill colors are overridden by the Customizable theme settings above.', 'b-blocks')}
					</p>
				)}
				{skills.length > 1 && (
					<Button
						isDestructive
						variant="secondary"
						onClick={() => removeSkill(selectedSkillIndex)}
					>
						{__('Remove This Skill', 'b-blocks')}
					</Button>
				)}
			</PanelBody>
		)}
	</InspectorControls>;
};
export default Settings;
