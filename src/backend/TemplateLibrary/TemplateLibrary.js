import { __ } from '@wordpress/i18n';

import BPLTemplateLibrary from '../../../../bpl-tools/TemplateLibrary';
import { pluginIcon } from '../../utils/icons';
import './TemplateLibrary.scss';

// The shared bpl-tools library; the endpoints it calls are in includes/Templates/Templates.php.
const TemplateLibrary = () => <BPLTemplateLibrary
	prefix='bblocks'
	// The class marks this plugin's library (TemplateLibrary.scss); other bPlugins plugins use the same modal.
	logo={<span className='bBlocksTemplateLibraryLogo'>{pluginIcon}</span>}
	buttonLabel={__('Template Library', 'b-blocks')}
	modalTitle={__('Templates Library', 'b-blocks')}
	types={['pages', 'patterns']}
	pricingUrl={window.bBlocksTemplateLibrary?.pricingUrl}
	ajaxActionMain='bblocks_templates_main'
	ajaxActionTemplates='bblocks_templates'
	ajaxActionImport='bblocks_template_import'
	ajaxActionCounts='bblocks_template_counts'
	nonce={window.bBlocksTemplateLibrary?.nonce}
	// Nothing is requested from the template server until an administrator connects (includes/EnqueueScripts.php).
	consent={{
		granted: window.bBlocksTemplateLibrary?.granted,
		canGrant: window.bBlocksTemplateLibrary?.canGrant,
		ajaxAction: 'bblocks_template_consent',
		host: 'templates.bplugins.com',
		termsUrl: 'https://bplugins.com/terms-of-service/',
		privacyUrl: 'https://bplugins.com/privacy-policy/',
		// The free plugin never reports imports or favorites (Templates.php can_track() needs Freemius), so the
		// Connect screen does not list them.
		tracking: false
	}}
/>;

export default TemplateLibrary;