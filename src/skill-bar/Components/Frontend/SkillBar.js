import { useEffect, useRef, useState } from 'react';

import oldClass from '../../../utils/oldClass';

const circumference = 2 * Math.PI * 45;

const SkillBar = ({ attributes, isBackend = false, selectedSkillIndex, setSelectedSkillIndex }) => {
	const { skills = [], theme, template, columns } = attributes;

	const skillBarRef = useRef(null);
	const [isVisible, setIsVisible] = useState(isBackend);

	// On the page the bars fill when the block scrolls into view.
	useEffect(() => {
		if (isBackend) return;

		const observer = new IntersectionObserver(entries => {
			if (entries.some(entry => entry.isIntersecting)) {
				setIsVisible(true);
				observer.disconnect();
			}
		}, { threshold: 0.2, rootMargin: '0px 0px -50px 0px' });

		observer.observe(skillBarRef.current);

		return () => observer.disconnect();
	}, [isBackend]);

	return <div ref={skillBarRef} className={`bBlocksSkillBar bBlocksSkillBarTheme-${theme} bBlocksSkillBarTemplate-${template} bBlocksSkillBarColumns-${columns}${oldClass(`skill-bar-block theme-${theme} template-${template} columns-${columns}`)}`}>
		<div className='b-blocks-skill-bar-skills-grid'>
			{skills.map((skill, index) => {
				const { title, percentage } = skill;
				const filled = isVisible ? parseInt(percentage, 10) || 0 : 0;

				const selectProps = isBackend ? {
					role: 'button',
					tabIndex: 0,
					onClick: () => setSelectedSkillIndex(index),
					onKeyDown: e => ['Enter', ' '].includes(e.key) && setSelectedSkillIndex(index)
				} : {};

				return <div key={index} className={`b-blocks-skill-bar-skill-item${isBackend && index === selectedSkillIndex ? ' is-selected' : ''}`} {...selectProps}>
					<div className={`bBlocksSkillBarHeader${oldClass('skill-header')}`}>
						<span className={`bBlocksSkillBarTitle${oldClass('skill-title')}`}>{title}</span>
						<span className={`bBlocksSkillBarPercentage${oldClass('skill-percentage')}`}>{percentage}%</span>
					</div>

					{'circular' === template ? <div className={`bBlocksSkillBarCircular${oldClass('skill-circular')}`}>
						<svg viewBox='0 0 100 100'>
							<circle className={`bBlocksSkillBarCircularBg${oldClass('skill-circular-bg')}`} cx='50' cy='50' r='45' fill='none' stroke='#e0e0e0' strokeWidth='10' />
							<circle className='b-blocks-skill-bar-skill-circular-progress' cx='50' cy='50' r='45' fill='none' strokeWidth='10' strokeDasharray={circumference} style={{ strokeDashoffset: circumference * (1 - filled / 100) }} />
						</svg>
						<div className='b-blocks-skill-bar-skill-circular-text'>{percentage}%</div>
					</div> : <div className={`bBlocksSkillBarWrapper${oldClass('skill-bar-wrapper')}`}>
						<div className={`bBlocksSkillBarBg${oldClass('skill-bar-bg')}`}>
							<div className='b-blocks-skill-bar-skill-bar-fill' style={{ width: `${filled}%` }} />
						</div>
					</div>}
				</div>;
			})}
		</div>
	</div>;
};
export default SkillBar;
