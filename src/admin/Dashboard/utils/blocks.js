import { __ } from '@wordpress/i18n';
import {
    advancedTabsIcon, alertIcon, animationIcon,
    blockquoteIcon, breadcrumbIcon,
    buttonGroupIcon, buttonIcon,
    cardIcon, carouselBlockIcon, chartIcon,
    comparisonTableIcon,
    containerIcon, countdownIcon, countersIcon,
    dividerIcon, dualColorHeadingIcon, emojiStack, expandContentIcon, facebookEmbedIcon, facebookPageIcon,
    featureBoxIcon, flipBoxIcon, formBuilderIcon, galleryIcon, gifIcon,
    heroSectionIcon,
    htmlIcon, iconBoxIcon,
    imageCompareIcon, imageIcon, imageScrollerIcon, infoBoxIcon, infographicIcon, instagramIcon, listIcon, lottieIcon, mailIcon,
    navigationIcon, newsTicker, offCanvasIcon,
    postsIcon, priceListIcon, pricingTableIcon, processStepsIcon,
    qrCodeIcon,
    rowIcon, scrollToTopIcon, sectionHeadingIcon, servicesIcon, shapeDividerIcon, skillBarIcon, sliderIcon, socialShareIcon, starRatingIcon, svgDrawIcon, tableOfContentIcon, tDViewerIcon, teamMembersIcon, telexAccordionIcon, testimonialsIcon, textPathIcon, timelineIcon, toggleContentIcon,
    videoIcon,
    whatsappChatIcon, tableIcon,
    wooProductPriceIcon,
    wooProductDetailsIcon,
    wooProductRatingIcon,
} from '../../../utils/blocksIcon';

import {
    mediaTextSectionIcon,
    interactiveChecklistIcon,
    documentLibraryIcon,
    audioPlayerIcon,
    wooProductGridIcon,
    wooAddToCartIcon,
    wooProductImagesIcon
} from '../../../utils/blocksIcon';

const pluginSlug = 'b-blocks';

const siteURL = 'https://bblockswp.com';
const demoLink = `${siteURL}/blocks`;
const docsURL = `${siteURL}/docs`;

export default [
    {
        title: __('Layout Blocks', 'b-blocks'),
        children: [
            {
                name: `${pluginSlug}/container`,
                title: __('Container', 'b-blocks'),
                icon: containerIcon,
                demo: `${demoLink}/container`,
                docs: ``,
                status: 'published',
                required: true
            },
            {
                name: `${pluginSlug}/row`,
                title: __('Row', 'b-blocks'),
                icon: rowIcon,
                demo: `${demoLink}/row-columns/`,
                docs: `${docsURL}/row-block/`,
                status: 'published',
                required: true
            },
            {
                name: `${pluginSlug}/hero-section`,
                title: __('Hero Section', 'b-blocks'),
                icon: heroSectionIcon,
                demo: ``,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/media-text-section`,
                title: __('Media & Text Section', 'b-blocks'),
                icon: mediaTextSectionIcon,
                demo: ``,
                docs: ``,
                status: 'published'
            }
        ]
    },
    {
        title: __('Content Blocks', 'b-blocks'),
        children: [
            {
                name: `${pluginSlug}/accordion-block`,
                title: __('Accordion Block', 'b-blocks'),
                icon: telexAccordionIcon,
                demo: `${demoLink}/accordion-block/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/section-heading`,
                title: __('Section Heading', 'b-blocks'),
                icon: sectionHeadingIcon,
                demo: `${demoLink}/section-heading/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/dual-color-heading`,
                title: __('Dual Color Heading', 'b-blocks'),
                icon: dualColorHeadingIcon,
                demo: `${demoLink}/dual-color-heading/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/animated-text`,
                title: __('Animated Text', 'b-blocks'),
                icon: animationIcon,
                demo: `${demoLink}/animated-text/`,
                docs: `${docsURL}/animated-text-block/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/button`,
                title: __('Button', 'b-blocks'),
                icon: buttonIcon,
                demo: `${demoLink}/button/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/button-group`,
                title: __('Button Group', 'b-blocks'),
                icon: buttonGroupIcon,
                demo: `${demoLink}/button-group/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/text-path`,
                title: __('Text Path', 'b-blocks'),
                icon: textPathIcon,
                demo: `${demoLink}/text-path/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/feature-boxes`,
                title: __('Feature Boxes', 'b-blocks'),
                icon: featureBoxIcon,
                demo: `${demoLink}/feature-boxes/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/advanced-tabs`,
                title: __('Advanced Tabs', 'b-blocks'),
                icon: advancedTabsIcon,
                demo: `${demoLink}/advanced-tabs/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/flip-boxes`,
                title: __('Flip Boxes', 'b-blocks'),
                icon: flipBoxIcon,
                demo: `${demoLink}/flip-box/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/qr-code`,
                title: __('Qr Code', 'b-blocks'),
                icon: qrCodeIcon,
                demo: `${demoLink}/qr-code/`,
                docs: `${docsURL}/qr-code-block/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/cards`,
                title: __('Cards', 'b-blocks'),
                icon: cardIcon,
                demo: `${demoLink}/cards/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/carousel`,
                title: __('Carousel', 'b-blocks'),
                icon: carouselBlockIcon,
                demo: `${demoLink}/carousel/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/slider`,
                title: __('Slider', 'b-blocks'),
                icon: sliderIcon,
                demo: `${demoLink}/slider/`,
                docs: `${docsURL}/slider-block/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/testimonials`,
                title: __('Testimonials', 'b-blocks'),
                icon: testimonialsIcon,
                demo: `${demoLink}/testimonial/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/toggle-content`,
                title: __('Toggle Content', 'b-blocks'),
                icon: toggleContentIcon,
                demo: `${demoLink}/toggle-content/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/expand-content`,
                title: __('Expand Content', 'b-blocks'),
                icon: expandContentIcon,
                demo: ``,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/off-canvas`,
                title: __('Off-Canvas Drawer', 'b-blocks'),
                icon: offCanvasIcon,
                demo: ``,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/process-steps`,
                title: __('Process Steps', 'b-blocks'),
                icon: processStepsIcon,
                demo: ``,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/infographic`,
                title: __('Infographic', 'b-blocks'),
                icon: infographicIcon,
                demo: `https://bblockswp.com/blocks/infographic-block`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/team-members`,
                title: __('Team Members', 'b-blocks'),
                icon: teamMembersIcon,
                demo: `${demoLink}/team-member/`,
                docs: `${docsURL}/team-block/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/table-of-content`,
                title: __('Table Of Content', 'b-blocks'),
                icon: tableOfContentIcon,
                demo: `${demoLink}/table-of-content/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/timeline`,
                title: __('Timeline', 'b-blocks'),
                icon: timelineIcon,
                demo: ``,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/list`,
                title: __('List', 'b-blocks'),
                icon: listIcon,
                demo: `${demoLink}/list/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/alert`,
                title: __('Alert', 'b-blocks'),
                icon: alertIcon,
                demo: `${demoLink}/alert/`,
                docs: `${docsURL}/alert-block/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/blockquote`,
                title: __('Blockquote', 'b-blocks'),
                icon: blockquoteIcon,
                demo: ``,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/divider`,
                title: __('Divider', 'b-blocks'),
                icon: dividerIcon,
                demo: ``,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/interactive-checklist`,
                title: __('Interactive Checklist', 'b-blocks'),
                icon: interactiveChecklistIcon,
                demo: ``,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/document-library`,
                title: __('Document Library', 'b-blocks'),
                icon: documentLibraryIcon,
                demo: ``,
                docs: ``,
                status: 'published',
                badge: 'NEW'
            },
        ]
    },
    {
        title: __('Creative Blocks', 'b-blocks'),
        children: [
            {
                name: `${pluginSlug}/advanced-image`,
                title: __('Advanced Image', 'b-blocks'),
                icon: imageIcon,
                demo: `${demoLink}/advanced-image`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/td-viewer`,
                title: __('3D Viewer', 'b-blocks'),
                icon: tDViewerIcon,
                demo: `${demoLink}/3d-viewer/`,
                docs: `${docsURL}/3d-viewer-block/`,
                status: 'published',
            },
            {
                name: `${pluginSlug}/image-gallery`,
                title: __('Image Gallery', 'b-blocks'),
                icon: galleryIcon,
                demo: `${demoLink}/image-gallery/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/navigation`,
                title: __('bBlocks Navigation', 'b-blocks'),
                icon: navigationIcon,
                demo: `${demoLink}/bblocks-navigation/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/scroll-to-top`,
                title: __('Scroll To Top', 'b-blocks'),
                icon: scrollToTopIcon,
                demo: `${demoLink}/scroll-to-top/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/video`,
                title: __('Video', 'b-blocks'),
                icon: videoIcon,
                demo: `${demoLink}/video/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/image-comparison`,
                title: __('Image Comparison', 'b-blocks'),
                icon: imageCompareIcon,
                demo: `${demoLink}/image-comparison/`,
                docs: `${docsURL}/image-comparison-block/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/gif`,
                title: __('Gif Image', 'b-blocks'),
                icon: gifIcon,
                demo: `${demoLink}/gift-image/`,
                docs: `${docsURL}/gif-block/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/svg-draw`,
                title: __('Svg Draw', 'b-blocks'),
                icon: svgDrawIcon,
                demo: `${demoLink}/svg-draw/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/image-scroller`,
                title: __('Image Scroller', 'b-blocks'),
                icon: imageScrollerIcon,
                demo: `${demoLink}/image-scroller/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/lottie-player`,
                title: __('Lottie Player', 'b-blocks'),
                icon: lottieIcon,
                demo: `${demoLink}/lottie-player/`,
                docs: `${docsURL}/lottie-player-block/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/info-box`,
                title: __('Info Box', 'b-blocks'),
                icon: infoBoxIcon,
                demo: `${demoLink}/info-box/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/countdown`,
                title: __('Countdown Timer', 'b-blocks'),
                icon: countdownIcon,
                demo: `${demoLink}/countdown/`,
                docs: `${docsURL}/countdown-block/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/counters`,
                title: __('Counters', 'b-blocks'),
                icon: countersIcon,
                demo: `${demoLink}/counters/`,
                docs: `${docsURL}/counters-block/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/emoji-stack-separator`,
                title: __('Emoji Stack Separator', 'b-blocks'),
                icon: emojiStack,
                demo: `${demoLink}/emoji-stack-separator/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/icon-box`,
                title: __('Icon Box', 'b-blocks'),
                icon: iconBoxIcon,
                demo: `${demoLink}/icon-box/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/skill-bar`,
                title: __('Skill Bar', 'b-blocks'),
                icon: skillBarIcon,
                demo: `${demoLink}/skill-bar/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/shape-divider`,
                title: __('Shape Divider', 'b-blocks'),
                icon: shapeDividerIcon,
                demo: `${demoLink}/shape-divider/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/audio-player`,
                title: __('Audio Player', 'b-blocks'),
                icon: audioPlayerIcon,
                demo: `https://bblockswp.com/blocks/audio-player/`,
                docs: ``,
                status: 'published'
            },
        ]
    },
    {
        title: __('Dynamic Blocks', 'b-blocks'),
        children: [
            {
                name: `${pluginSlug}/breadcrumb`,
                title: __('Breadcrumb', 'b-blocks'),
                icon: breadcrumbIcon,
                demo: `${demoLink}/breadcrumb/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/table`,
                title: __('Table', 'b-blocks'),
                icon: tableIcon,
                status: 'published'
            },
            {
                name: `${pluginSlug}/chart`,
                title: __('Chart', 'b-blocks'),
                icon: chartIcon,
                demo: `${demoLink}/chart/`,
                docs: `${docsURL}/chart-block/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/news-ticker`,
                title: __('News Ticker', 'b-blocks'),
                icon: newsTicker,
                demo: `${demoLink}/news-ticker`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/posts`,
                title: __('Posts', 'b-blocks'),
                icon: postsIcon,
                demo: `${demoLink}/posts`,
                docs: `${docsURL}/posts-block/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/html`,
                title: __('HTML', 'b-blocks'),
                icon: htmlIcon,
                demo: `${demoLink}/html`,
                docs: ``,
                status: 'published'
            }
        ]
    },
    {
        title: __('Form Blocks', 'b-blocks'),
        children: [
            {
                name: `${pluginSlug}/form-builder`,
                title: __('Form', 'b-blocks'),
                icon: formBuilderIcon,
                demo: `${demoLink}/form`,
                docs: ``,
                status: 'published'
            }
        ]
    },
    {
        title: __('Marketing Blocks', 'b-blocks'),
        children: [
            {
                name: `${pluginSlug}/pricing-table`,
                title: __('Pricing Table', 'b-blocks'),
                icon: pricingTableIcon,
                demo: `${demoLink}/pricing-table/`,
                docs: `${docsURL}/pricing-table-block/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/price-lists`,
                title: __('Price Lists', 'b-blocks'),
                icon: priceListIcon,
                demo: `${demoLink}/price-lists/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/services`,
                title: __('Services', 'b-blocks'),
                icon: servicesIcon,
                demo: `${demoLink}/services/`,
                docs: `${docsURL}/services-section-block/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/mailto`,
                title: __('Mail To', 'b-blocks'),
                icon: mailIcon,
                demo: `${demoLink}/mail-to/`,
                docs: `${docsURL}/mail-to-block/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/star-rating`,
                title: __('Star Rating', 'b-blocks'),
                icon: starRatingIcon,
                demo: `${demoLink}/star-rating`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/comparison-table`,
                title: __('Comparison Table', 'b-blocks'),
                icon: comparisonTableIcon,
                demo: `https://bblockswp.com/blocks/comparison-table/`,
                docs: ``,
                status: 'published'
            }
        ]
    },
    {
        title: __('Social Blocks', 'b-blocks'),
        children: [
            {
                name: `${pluginSlug}/whatsapp-chat`,
                title: __('WhatsApp Chat', 'b-blocks'),
                icon: whatsappChatIcon,
                demo: ``,
                docs: ``,
                status: 'published',
            },
            {
                name: `${pluginSlug}/instagram`,
                title: __('Instagram Feed', 'b-blocks'),
                icon: instagramIcon,
                demo: ``,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/facebook-embed`,
                title: __('Facebook Embed', 'b-blocks'),
                icon: facebookEmbedIcon,
                demo: `${demoLink}/facebook-embed`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/facebook-page`,
                title: __('Facebook Page', 'b-blocks'),
                icon: facebookPageIcon,
                demo: `${demoLink}/facebook-page`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/social-share`,
                title: __('Social Share', 'b-blocks'),
                icon: socialShareIcon,
                demo: `${demoLink}/social-share/`,
                docs: `${docsURL}/social-share-block/`,
                status: 'published'
            }
        ]
    },
    {
        title: __('WooCommerce Blocks', 'b-blocks'),
        children: [
            {
                name: `${pluginSlug}/woo-product-grid`,
                title: __('Woo Product Grid', 'b-blocks'),
                icon: wooProductGridIcon,
                demo: `https://bblockswp.com/blocks/woo-product-grid/`,
                docs: ``,
                status: 'published',
                badge: 'NEW'
            },
            {
                name: `${pluginSlug}/woo-add-to-cart`,
                title: __('Add to Cart Button', 'b-blocks'),
                icon: wooAddToCartIcon,
                demo: ``,
                docs: ``,
                status: 'published',
                badge: 'NEW'
            },
            {
                name: `${pluginSlug}/woo-product-images`,
                title: __('Woo Product Images', 'b-blocks'),
                icon: wooProductImagesIcon,
                demo: ``,
                docs: ``,
                status: 'published',
                badge: 'NEW'
            },
            {
                name: `${pluginSlug}/woo-product-price`,
                title: __('Woo Product Price', 'b-blocks'),
                icon: wooProductPriceIcon,
                demo: ``,
                docs: ``,
                status: 'published',
                badge: 'NEW'
            },
            {
                name: `${pluginSlug}/woo-product-details`,
                title: __('Woo Product Details', 'b-blocks'),
                icon: wooProductDetailsIcon,
                demo: ``,
                docs: ``,
                status: 'published',
                badge: 'NEW'
            },
            {
                name: `${pluginSlug}/woo-product-rating`,
                title: __('Woo Product Rating', 'b-blocks'),
                icon: wooProductRatingIcon,
                demo: ``,
                docs: ``,
                status: 'published',
                badge: 'NEW'
            },
        ]
    }
];

export const overviewBlocks = [
    {
        name: `${pluginSlug}/container`,
        title: __('Container', 'b-blocks'),
        icon: containerIcon,
        demo: `${demoLink}/container`,
        docs: ``,
        status: 'published'
    },
    {
        name: `${pluginSlug}/row`,
        title: __('Row', 'b-blocks'),
        icon: rowIcon,
        demo: `${demoLink}/row-columns/`,
        docs: `${docsURL}/row-block/`,
        status: 'published'
    },
    {
        name: `${pluginSlug}/td-viewer`,
        title: __('3D Viewer', 'b-blocks'),
        icon: tDViewerIcon,
        demo: `${demoLink}/3d-viewer/`,
        docs: `${docsURL}/3d-viewer-block/`,
        status: 'published'
    },
    {
        name: `${pluginSlug}/advanced-image`,
        title: __('Advanced Image', 'b-blocks'),
        icon: imageIcon,
        demo: `${demoLink}/advanced-image`,
        docs: ``,
        status: 'published'
    },
    {
        name: `${pluginSlug}/alert`,
        title: __('Alert', 'b-blocks'),
        icon: alertIcon,
        demo: `${demoLink}/alert/`,
        docs: `${docsURL}/alert-block/`,
        status: 'published'
    },
    {
        name: `${pluginSlug}/animated-text`,
        title: __('Animated Text', 'b-blocks'),
        icon: animationIcon,
        demo: `${demoLink}/animated-text/`,
        docs: `${docsURL}/animated-text-block/`,
        status: 'published'
    },
    {
        name: `${pluginSlug}/accordion-block`,
        title: __('Accordion Block', 'b-blocks'),
        icon: telexAccordionIcon,
        demo: `${demoLink}/accordion-block/`,
        // docs: `${docsURL}/animated-text-block/`,
        status: 'published'
    },
    {
        name: `${pluginSlug}/advanced-tabs`,
        title: __('Advanced Tabs', 'b-blocks'),
        icon: advancedTabsIcon,
        demo: `${demoLink}/advanced-tabs/`,
        status: 'published'
    },
    {
        name: `${pluginSlug}/breadcrumb`,
        title: __('Breadcrumb', 'b-blocks'),
        icon: breadcrumbIcon,
        demo: `${demoLink}/breadcrumb/`,
        status: 'published'
    },
    {
        name: `${pluginSlug}/button`,
        title: __('Button', 'b-blocks'),
        icon: buttonIcon,
        demo: `${demoLink}/button/`,
        docs: ``,
        status: 'published'
    },
    {
        name: `${pluginSlug}/button-group`,
        title: __('Button Group', 'b-blocks'),
        icon: buttonGroupIcon,
        demo: `${demoLink}/button-group/`,
        docs: ``,
        status: 'published'
    },
]