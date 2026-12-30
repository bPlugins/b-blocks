import { __ } from '@wordpress/i18n';

import { changeLog } from './changeLog'
import { gsIcons } from '../../Components/GettingStartedTabs';

const slug = 'b-blocks';

export const dashboardInfo = (info) => {
    const { version } = info;

    return {
        name: `bBlocks`,
        displayName: `bBlocks - Page Builder Blocks & Patterns Collection`,
        description: __('bBlocks is a Gutenberg addon that powers up your Block editor. It can be used as a WordPress page-building tool, which contains a variety of beautiful blocks. It is optimized for performance and provides you with maximum options to achieve your design goals.', 'b-blocks'),
        slug,
        version,
        info,
        tagline:
            __('Power up the block editor with 75+ lightweight, responsive Gutenberg blocks — no code required.', 'b-blocks'),
        keywordsLabel: __('Popular Blocks', 'b-blocks'),
        keywords: [__('Container', 'b-blocks'), __('Slider', 'b-blocks'), __('Accordion', 'b-blocks'), __('Tabs', 'b-blocks'), __('Countdown', 'b-blocks'), __('Lottie', 'b-blocks'), __('Image Compare', 'b-blocks')],
        gettingStarted: { tabs: [
            {
                key: 'gutenberg',
                label: 'Gutenberg',
                icon: gsIcons.gutenberg,
                steps: [
                    { num: 1, title: __('Open the Block Editor', 'b-blocks'), body: __('Edit any post or page where you want to add a bBlock.', 'b-blocks') },
                    { num: 2, title: __('Insert a Block', 'b-blocks'), body: __('Click <strong>+</strong> (Add block), search for <code>bBlocks</code> or a block name, and insert it.', 'b-blocks') },
                    { num: 3, title: __('Customize Inline', 'b-blocks'), body: __('Tune options from the sidebar — every change previews live in the editor.', 'b-blocks') },
                ],
            },
            {
                key: 'template-library',
                label: __('Template Library', 'b-blocks'),
                icon: gsIcons.shortcode,
                steps: [
                    { num: 1, title: __('Open the Template Library', 'b-blocks'), body: __('In the editor toolbar, click the <strong>Template Library</strong> button to browse ready-made pages and sections. An administrator connects the library the first time.', 'b-blocks') },
                    { num: 2, title: __('Preview & Import', 'b-blocks'), body: __('Preview any page or section template, then click <strong>Import</strong> to add it to your page.', 'b-blocks') },
                    { num: 3, title: __('Make It Yours', 'b-blocks'), body: __('Swap the placeholder text and images for your own content — every block stays fully editable.', 'b-blocks') },
                ],
            },
            {
                key: 'patterns',
                label: __('Patterns', 'b-blocks'),
                icon: gsIcons.theme,
                steps: [
                    { num: 1, title: __('Open the Template Library', 'b-blocks'), body: __('In the editor, click <strong>Template Library</strong> in the top toolbar and switch to the <strong>Patterns</strong> tab. An administrator connects the library the first time.', 'b-blocks') },
                    { num: 2, title: __('Pick a Pattern', 'b-blocks'), body: __('Browse the categories and choose a ready-made section.', 'b-blocks') },
                    { num: 3, title: __('Import & Edit', 'b-blocks'), body: __('Click <strong>Import</strong> to add the pattern, then replace the content with your own.', 'b-blocks') },
                ],
            },
        ] },
        media: {
            // Bundled: the dashboard loads no image from another site.
            logo: `${info?.dirUrl || ''}assets/images/b-blocks-logo.png`,
            thumbnail: `${info?.dirUrl || ''}assets/welcome-banner.svg`,
            // Opened in a new tab from the thumbnail: nothing loads from YouTube until the user goes there.
            video: 'https://www.youtube.com/watch?v=rdPWz1Ekkro'
        },
        pages: {
            org: `https://wordpress.org/plugins/${slug}/`,
            landing: `https://bblockswp.com/`,
            docs: `https://bblockswp.com/docs/`,
            pricing: `https://bblockswp.com/pricing/`,
            featureRequest: `https://bblockswp.com/roadmap-and-ideas/`
        },
        freemius: {
            product_id: 12845,
            plan_id: 21619
        },
        changelogs: changeLog,
        startButton: {
            label: __('Start Now', 'b-blocks'),
            url: `${info?.adminUrl || ''}post-new.php?post_type=page&title=bBlocks&content=<!-- wp:b-blocks/container /-->`
        }
    }
}

export const pricingInfo = {
    pluginId: 12845,
    planId: 21619,
    licenses: [
        1,
        3,
        null
    ],
    button: {
        label: __('Buy Now ➜', 'b-blocks')
    },
    featured: {
        selected: 3, // choose from licenses item
    }
}

// The plans the Pricing and Feature Comparison pages show, copied from
// https://api.bplugins.com/wp-json/bpl/v1/products/12845 on 2026-12-13 (only what the pages read), so the
// free plugin requests nothing. Update it when the plans or prices change; the checkout always shows the real price.
const freeFeatures = [
    { title: __( '75+ Custom Blocks', 'b-blocks' ) },
    { title: __( 'Advanced Block Customization', 'b-blocks' ) },
    { title: __( 'Pre-Designed Layouts & Themes', 'b-blocks' ) },
    { title: __( 'Custom Icon Library', 'b-blocks' ) },
    { title: __( 'Google Fonts Support', 'b-blocks' ) },
    { title: __( 'Performance-Optimized', 'b-blocks' ) },
    { title: __( 'Ready-made Patterns', 'b-blocks' ) },
    { title: __( 'Advanced templates from Template Library', 'b-blocks' ) },
];

export const productInfo = {
    id: 12845,
    plans: [
        { id: '21613', name: 'free', title: __( 'Free', 'b-blocks' ), description: '', pricing: [], features: freeFeatures },
        {
            id: '21619',
            name: 'pro',
            title: __( 'Pro', 'b-blocks' ),
            description: '',
            pricing: [
                { licenses: 1, monthly: 4.99, annual: 49.99, lifetime: 99.99 },
                { licenses: 3, monthly: 8.99, annual: 83.99, lifetime: 259.99 },
                { licenses: null, monthly: 33.99, annual: 323.88, lifetime: 979.99 }
            ],
            features: [
                ...freeFeatures,
                { title: __( '15 Premium Blocks', 'b-blocks' ) },
                { title: __( 'Pro features of Posts Block', 'b-blocks' ) },
                { title: __( 'Pro features of Countdown Block', 'b-blocks' ) },
                { title: __( 'Pro features of Slider Block', 'b-blocks' ) },
                { title: __( 'Pro features of Lottie Player Block', 'b-blocks' ) },
                { title: __( 'Pro features of Button Block', 'b-blocks' ) },
                { title: __( 'Pro features of Cards Block', 'b-blocks' ) },
                { title: __( 'Pro features of Image Comparison Block', 'b-blocks' ) },
                { title: __( 'Premium Templates', 'b-blocks' ) },
            ]
        }
    ]
};
