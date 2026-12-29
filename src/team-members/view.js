import { createRoot } from 'react-dom/client';

import { sanitizeHTML, sanitizeURL } from '../../../bpl-tools/utils/common';

import './style.scss';
import Style from './Components/Common/Style';
import { prefix } from './utils/data';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(Boolean(window.bBlocksGoogleFonts));

document.addEventListener('DOMContentLoaded', () => {
	const teamEls = document.querySelectorAll('.wp-block-b-blocks-team-members[data-attributes]');
	teamEls.forEach(teamEl => {
		const attributes = JSON.parse(teamEl.dataset.attributes);
		const { members = [], columns, layout, isLinkNewTab, isTitle, isSep, isBio, isSocial } = attributes;
		const { desktop, tablet, mobile } = columns || {};

		// The items' ids (#teamMember-0…): a page can hold several of these blocks, so only the first one keeps the short ids.
		const itemId = teamEl === teamEls[0] ? 'teamMember' : `${teamEl.id}-teamMember`;

		createRoot(teamEl).render(<>
			<Style attributes={attributes} id={teamEl.id} itemId={itemId} />

			<div className={`${prefix} ${prefix}-${layout || 'vertical'} ${layout || 'vertical'} columns-${desktop} columns-tablet-${tablet} columns-mobile-${mobile}`}>
				{members.map((item, index) => {
					const { photo, name, title, bio, social = [] } = item;

					return <div key={index} className='bBlocksTeamMembersItem teamMember' id={`${itemId}-${index}`}>
						{photo?.url && <img className='bBlocksTeamMembersPhoto memberPhoto' src={photo.url} alt={photo?.alt} />}

						<div className='bBlocksTeamMembersDetails memberDetails'>
							{name && <h4 className='bBlocksTeamMembersName memberName' dangerouslySetInnerHTML={{ __html: sanitizeHTML(name) }} />}
							{isTitle && title && <p className='bBlocksTeamMembersTitle memberTitle' dangerouslySetInnerHTML={{ __html: sanitizeHTML(title) }} />}
							{isSep && <span className='bBlocksTeamMembersSeparator memberSeparator' />}
							{isBio && bio && <p className='bBlocksTeamMembersBio memberBio' dangerouslySetInnerHTML={{ __html: sanitizeHTML(bio) }} />}

							{isSocial && <ul className='bBlocksTeamMembersSocial memberSocial'>
								{social?.map((socialItem, socialIndex) => {
									const { link, icon } = socialItem;

									return <li key={socialIndex} className={`bBlocksTeamMembersIcon icon icon-${index}-${socialIndex}`}>
										<a href={sanitizeURL(link)} target={isLinkNewTab ? '_blank' : '_self'} rel="noreferrer">
											<i className={icon?.class} />
										</a>
									</li>;
								})}
							</ul>}
						</div>
					</div>;
				})}
			</div>
		</>);

		teamEl?.removeAttribute('data-attributes');
	});
});