import { __ } from '@wordpress/i18n';

import BPLTemplateLibrary from '../../../../bpl-tools/TemplateLibrary';
import { pluginIcon } from '../../utils/icons';
import './TemplateLibrary.scss';

// The shared bpl-tools library without Pro parts: webpack.config.js leaves the Pro styles and the link to a pricing
// page out of the build. The endpoints it calls are in includes/Templates/Templates.php, which sends no Pro templates.
const TemplateLibrary = () => <BPLTemplateLibrary
	prefix='bblocks'
	// The class marks this plugin's library (TemplateLibrary.scss); other bPlugins plugins use the same modal.
	logo={<span className='bBlocksTemplateLibraryLogo'>{pluginIcon}</span>}
	buttonLabel={__('Template Library', 'b-blocks')}
	modalTitle={__('Templates Library', 'b-blocks')}
	types={['pages', 'patterns']}
	ajaxActionMain='bblocks_templates_main'
	ajaxActionTemplates='bblocks_templates'
	ajaxActionImport='bblocks_template_import'
	ajaxActionCounts='bblocks_template_counts'
	// The import sends only the template's ID: the PHP reads the markup from the library itself.
	sendContent={false}
	// So every template has the Import button, also one listed without its content.
	canImport={() => true}
	nonce={window.bBlocksTemplateLibrary?.nonce}
	// Nothing is requested from the template server until an administrator connects (includes/EnqueueScripts.php).
	consent={{
		granted: window.bBlocksTemplateLibrary?.granted,
		canGrant: window.bBlocksTemplateLibrary?.canGrant,
		ajaxAction: 'bblocks_template_consent',
		host: 'templates.bplugins.com',
		termsUrl: 'https://bplugins.com/terms-of-service/',
		privacyUrl: 'https://bplugins.com/privacy-policy/',
		// The plugin never reports imports or favorites, so the Connect screen does not list them.
		tracking: false
	}}
/>;

export default TemplateLibrary;