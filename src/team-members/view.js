import { createRoot } from 'react-dom/client';

import { sanitizeHTML, sanitizeURL } from '../../../bpl-tools/utils/common';

import './style.scss';
import Style from './Components/Common/Style';
import { prefix } from './utils/data';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';
import oldClass from '../utils/oldClass';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(true === window.bBlocksGoogleFonts);

document.addEventListener('DOMContentLoaded', () => {
	const teamEls = document.querySelectorAll('.wp-block-b-blocks-team-members[data-attributes]');
	teamEls.forEach(teamEl => {
		try {
			const attributes = JSON.parse(teamEl.dataset.attributes);
			const { members = [], columns, layout, isLinkNewTab, isTitle, isSep, isBio, isSocial } = attributes;
			const { desktop, tablet, mobile } = columns || {};

			// The items' ids (#teamMember-0…): a page can hold several of these blocks, so the short ids are only for the first one, on a site that had them before 2.2.1.
			const itemId = true === window.bBlocksOldClassNames && teamEl === teamEls[0] ? 'teamMember' : `${teamEl.id}-teamMember`;

			createRoot(teamEl).render(<>
				<Style attributes={attributes} id={teamEl.id} itemId={itemId} />

				<div className={`${prefix} ${prefix}-${layout || 'vertical'}${oldClass(layout || 'vertical')} bBlocksColumns-${desktop} bBlocksColumnsTablet-${tablet} bBlocksColumnsMobile-${mobile}${oldClass(`columns-${desktop} columns-tablet-${tablet} columns-mobile-${mobile}`)}`}>
					{members.map((item, index) => {
						const { photo, name, title, bio, social = [] } = item;

						return <div key={index} className={`bBlocksTeamMembersItem${oldClass('teamMember')}`} id={`${itemId}-${index}`}>
							{photo?.url && <img className={`bBlocksTeamMembersPhoto${oldClass('memberPhoto')}`} src={photo.url} alt={photo?.alt} />}

							<div className={`bBlocksTeamMembersDetails${oldClass('memberDetails')}`}>
								{name && <h4 className={`bBlocksTeamMembersName${oldClass('memberName')}`} dangerouslySetInnerHTML={{ __html: sanitizeHTML(name) }} />}
								{isTitle && title && <p className={`bBlocksTeamMembersTitle${oldClass('memberTitle')}`} dangerouslySetInnerHTML={{ __html: sanitizeHTML(title) }} />}
								{isSep && <span className={`bBlocksTeamMembersSeparator${oldClass('memberSeparator')}`} />}
								{isBio && bio && <p className={`bBlocksTeamMembersBio${oldClass('memberBio')}`} dangerouslySetInnerHTML={{ __html: sanitizeHTML(bio) }} />}

								{isSocial && <ul className={`bBlocksTeamMembersSocial${oldClass('memberSocial')}`}>
									{social?.map((socialItem, socialIndex) => {
										const { link, icon } = socialItem;

										return <li key={socialIndex} className={`bBlocksTeamMembersIcon${oldClass(`icon icon-${index}-${socialIndex}`)}`}>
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
		} catch (e) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(e);
		}
	});
});