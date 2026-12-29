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
        title: 'Layout Blocks',
        children: [
            {
                name: `${pluginSlug}/container`,
                title: 'Container',
                icon: containerIcon,
                demo: `${demoLink}/container`,
                docs: ``,
                status: 'published',
                required: true
            },
            {
                name: `${pluginSlug}/row`,
                title: 'Row',
                icon: rowIcon,
                demo: `${demoLink}/row-columns/`,
                docs: `${docsURL}/row-block/`,
                status: 'published',
                required: true
            },
            {
                name: `${pluginSlug}/hero-section`,
                title: 'Hero Section',
                icon: heroSectionIcon,
                demo: ``,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/media-text-section`,
                title: 'Media & Text Section',
                icon: mediaTextSectionIcon,
                demo: ``,
                docs: ``,
                status: 'published'
            }
        ]
    },
    {
        title: 'Content Blocks',
        children: [
            {
                name: `${pluginSlug}/accordion-block`,
                title: 'Accordion Block',
                icon: telexAccordionIcon,
                demo: `${demoLink}/accordion-block/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/section-heading`,
                title: 'Section Heading',
                icon: sectionHeadingIcon,
                demo: `${demoLink}/section-heading/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/dual-color-heading`,
                title: 'Dual Color Heading',
                icon: dualColorHeadingIcon,
                demo: `${demoLink}/dual-color-heading/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/animated-text`,
                title: 'Animated Text',
                icon: animationIcon,
                demo: `${demoLink}/animated-text/`,
                docs: `${docsURL}/animated-text-block/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/button`,
                title: 'Button',
                icon: buttonIcon,
                demo: `${demoLink}/button/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/button-group`,
                title: 'Button Group',
                icon: buttonGroupIcon,
                demo: `${demoLink}/button-group/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/text-path`,
                title: 'Text Path',
                icon: textPathIcon,
                demo: `${demoLink}/text-path/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/feature-boxes`,
                title: 'Feature Boxes',
                icon: featureBoxIcon,
                demo: `${demoLink}/feature-boxes/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/advanced-tabs`,
                title: 'Advanced Tabs',
                icon: advancedTabsIcon,
                demo: `${demoLink}/advanced-tabs/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/flip-boxes`,
                title: 'Flip Boxes',
                icon: flipBoxIcon,
                demo: `${demoLink}/flip-box/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/qr-code`,
                title: 'Qr Code',
                icon: qrCodeIcon,
                demo: `${demoLink}/qr-code/`,
                docs: `${docsURL}/qr-code-block/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/cards`,
                title: 'Cards',
                icon: cardIcon,
                demo: `${demoLink}/cards/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/carousel`,
                title: 'Carousel',
                icon: carouselBlockIcon,
                demo: `${demoLink}/carousel/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/slider`,
                title: 'Slider',
                icon: sliderIcon,
                demo: `${demoLink}/slider/`,
                docs: `${docsURL}/slider-block/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/testimonials`,
                title: 'Testimonials',
                icon: testimonialsIcon,
                demo: `${demoLink}/testimonial/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/toggle-content`,
                title: 'Toggle Content',
                icon: toggleContentIcon,
                demo: `${demoLink}/toggle-content/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/expand-content`,
                title: 'Expand Content',
                icon: expandContentIcon,
                demo: ``,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/off-canvas`,
                title: 'Off-Canvas Drawer',
                icon: offCanvasIcon,
                demo: ``,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/process-steps`,
                title: 'Process Steps',
                icon: processStepsIcon,
                demo: ``,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/infographic`,
                title: 'Infographic',
                icon: infographicIcon,
                demo: `https://bblockswp.com/blocks/infographic-block`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/team-members`,
                title: 'Team Members',
                icon: teamMembersIcon,
                demo: `${demoLink}/team-member/`,
                docs: `${docsURL}/team-block/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/table-of-content`,
                title: 'Table Of Content',
                icon: tableOfContentIcon,
                demo: `${demoLink}/table-of-content/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/timeline`,
                title: 'Timeline',
                icon: timelineIcon,
                demo: ``,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/list`,
                title: 'List',
                icon: listIcon,
                demo: `${demoLink}/list/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/alert`,
                title: 'Alert',
                icon: alertIcon,
                demo: `${demoLink}/alert/`,
                docs: `${docsURL}/alert-block/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/blockquote`,
                title: 'Blockquote',
                icon: blockquoteIcon,
                demo: ``,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/divider`,
                title: 'Divider',
                icon: dividerIcon,
                demo: ``,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/interactive-checklist`,
                title: 'Interactive Checklist',
                icon: interactiveChecklistIcon,
                demo: ``,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/document-library`,
                title: 'Document Library',
                icon: documentLibraryIcon,
                demo: ``,
                docs: ``,
                status: 'published',
                badge: 'NEW'
            },
        ]
    },
    {
        title: 'Creative Blocks',
        children: [
            {
                name: `${pluginSlug}/advanced-image`,
                title: 'Advanced Image',
                icon: imageIcon,
                demo: `${demoLink}/advanced-image`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/td-viewer`,
                title: '3D Viewer',
                icon: tDViewerIcon,
                demo: `${demoLink}/3d-viewer/`,
                docs: `${docsURL}/3d-viewer-block/`,
                status: 'published',
            },
            {
                name: `${pluginSlug}/image-gallery`,
                title: 'Image Gallery',
                icon: galleryIcon,
                demo: `${demoLink}/image-gallery/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/navigation`,
                title: 'bBlocks Navigation',
                icon: navigationIcon,
                demo: `${demoLink}/bblocks-navigation/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/scroll-to-top`,
                title: 'Scroll To Top',
                icon: scrollToTopIcon,
                demo: `${demoLink}/scroll-to-top/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/video`,
                title: 'Video',
                icon: videoIcon,
                demo: `${demoLink}/video/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/image-comparison`,
                title: 'Image Comparison',
                icon: imageCompareIcon,
                demo: `${demoLink}/image-comparison/`,
                docs: `${docsURL}/image-comparison-block/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/gif`,
                title: 'Gif Image',
                icon: gifIcon,
                demo: `${demoLink}/gift-image/`,
                docs: `${docsURL}/gif-block/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/svg-draw`,
                title: 'Svg Draw',
                icon: svgDrawIcon,
                demo: `${demoLink}/svg-draw/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/image-scroller`,
                title: 'Image Scroller',
                icon: imageScrollerIcon,
                demo: `${demoLink}/image-scroller/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/lottie-player`,
                title: 'Lottie Player',
                icon: lottieIcon,
                demo: `${demoLink}/lottie-player/`,
                docs: `${docsURL}/lottie-player-block/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/info-box`,
                title: 'Info Box',
                icon: infoBoxIcon,
                demo: `${demoLink}/info-box/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/countdown`,
                title: 'Countdown Timer',
                icon: countdownIcon,
                demo: `${demoLink}/countdown/`,
                docs: `${docsURL}/countdown-block/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/counters`,
                title: 'Counters',
                icon: countersIcon,
                demo: `${demoLink}/counters/`,
                docs: `${docsURL}/counters-block/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/emoji-stack-separator`,
                title: 'Emoji Stack Separator',
                icon: emojiStack,
                demo: `${demoLink}/emoji-stack-separator/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/icon-box`,
                title: 'Icon Box',
                icon: iconBoxIcon,
                demo: `${demoLink}/icon-box/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/skill-bar`,
                title: 'Skill Bar',
                icon: skillBarIcon,
                demo: `${demoLink}/skill-bar/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/shape-divider`,
                title: 'Shape Divider',
                icon: shapeDividerIcon,
                demo: `${demoLink}/shape-divider/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/audio-player`,
                title: 'Audio Player',
                icon: audioPlayerIcon,
                demo: `https://bblockswp.com/blocks/audio-player/`,
                docs: ``,
                status: 'published'
            },
        ]
    },
    {
        title: 'Dynamic Blocks',
        children: [
            {
                name: `${pluginSlug}/breadcrumb`,
                title: 'Breadcrumb',
                icon: breadcrumbIcon,
                demo: `${demoLink}/breadcrumb/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/table`,
                title: 'Table',
                icon: tableIcon,
                status: 'published'
            },
            {
                name: `${pluginSlug}/chart`,
                title: 'Chart',
                icon: chartIcon,
                demo: `${demoLink}/chart/`,
                docs: `${docsURL}/chart-block/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/news-ticker`,
                title: 'News Ticker',
                icon: newsTicker,
                demo: `${demoLink}/news-ticker`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/posts`,
                title: 'Posts',
                icon: postsIcon,
                demo: `${demoLink}/posts`,
                docs: `${docsURL}/posts-block/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/html`,
                title: 'HTML',
                icon: htmlIcon,
                demo: `${demoLink}/html`,
                docs: ``,
                status: 'published'
            }
        ]
    },
    {
        title: 'Form Blocks',
        children: [
            {
                name: `${pluginSlug}/form-builder`,
                title: 'Form',
                icon: formBuilderIcon,
                demo: `${demoLink}/form`,
                docs: ``,
                status: 'published'
            }
        ]
    },
    {
        title: 'Marketing Blocks',
        children: [
            {
                name: `${pluginSlug}/pricing-table`,
                title: 'Pricing Table',
                icon: pricingTableIcon,
                demo: `${demoLink}/pricing-table/`,
                docs: `${docsURL}/pricing-table-block/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/price-lists`,
                title: 'Price Lists',
                icon: priceListIcon,
                demo: `${demoLink}/price-lists/`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/services`,
                title: 'Services',
                icon: servicesIcon,
                demo: `${demoLink}/services/`,
                docs: `${docsURL}/services-section-block/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/mailto`,
                title: 'Mail To',
                icon: mailIcon,
                demo: `${demoLink}/mail-to/`,
                docs: `${docsURL}/mail-to-block/`,
                status: 'published'
            },
            {
                name: `${pluginSlug}/star-rating`,
                title: 'Star Rating',
                icon: starRatingIcon,
                demo: `${demoLink}/star-rating`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/comparison-table`,
                title: 'Comparison Table',
                icon: comparisonTableIcon,
                demo: `https://bblockswp.com/blocks/comparison-table/`,
                docs: ``,
                status: 'published'
            }
        ]
    },
    {
        title: 'Social Blocks',
        children: [
            {
                name: `${pluginSlug}/whatsapp-chat`,
                title: 'WhatsApp Chat',
                icon: whatsappChatIcon,
                demo: ``,
                docs: ``,
                status: 'published',
            },
            {
                name: `${pluginSlug}/instagram`,
                title: 'Instagram Feed',
                icon: instagramIcon,
                demo: ``,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/facebook-embed`,
                title: 'Facebook Embed',
                icon: facebookEmbedIcon,
                demo: `${demoLink}/facebook-embed`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/facebook-page`,
                title: 'Facebook Page',
                icon: facebookPageIcon,
                demo: `${demoLink}/facebook-page`,
                docs: ``,
                status: 'published'
            },
            {
                name: `${pluginSlug}/social-share`,
                title: 'Social Share',
                icon: socialShareIcon,
                demo: `${demoLink}/social-share/`,
                docs: `${docsURL}/social-share-block/`,
                status: 'published'
            }
        ]
    },
    {
        title: 'WooCommerce Blocks',
        children: [
            {
                name: `${pluginSlug}/woo-product-grid`,
                title: 'Woo Product Grid',
                icon: wooProductGridIcon,
                demo: `https://bblockswp.com/blocks/woo-product-grid/`,
                docs: ``,
                status: 'published',
                badge: 'NEW'
            },
            {
                name: `${pluginSlug}/woo-add-to-cart`,
                title: 'Add to Cart Button',
                icon: wooAddToCartIcon,
                demo: ``,
                docs: ``,
                status: 'published',
                badge: 'NEW'
            },
            {
                name: `${pluginSlug}/woo-product-images`,
                title: 'Woo Product Images',
                icon: wooProductImagesIcon,
                demo: ``,
                docs: ``,
                status: 'published',
                badge: 'NEW'
            },
            {
                name: `${pluginSlug}/woo-product-price`,
                title: 'Woo Product Price',
                icon: wooProductPriceIcon,
                demo: ``,
                docs: ``,
                status: 'published',
                badge: 'NEW'
            },
            {
                name: `${pluginSlug}/woo-product-details`,
                title: 'Woo Product Details',
                icon: wooProductDetailsIcon,
                demo: ``,
                docs: ``,
                status: 'published',
                badge: 'NEW'
            },
            {
                name: `${pluginSlug}/woo-product-rating`,
                title: 'Woo Product Rating',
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
        title: 'Container',
        icon: containerIcon,
        demo: `${demoLink}/container`,
        docs: ``,
        status: 'published'
    },
    {
        name: `${pluginSlug}/row`,
        title: 'Row',
        icon: rowIcon,
        demo: `${demoLink}/row-columns/`,
        docs: `${docsURL}/row-block/`,
        status: 'published'
    },
    {
        name: `${pluginSlug}/td-viewer`,
        title: '3D Viewer',
        icon: tDViewerIcon,
        demo: `${demoLink}/3d-viewer/`,
        docs: `${docsURL}/3d-viewer-block/`,
        status: 'published'
    },
    {
        name: `${pluginSlug}/advanced-image`,
        title: 'Advanced Image',
        icon: imageIcon,
        demo: `${demoLink}/advanced-image`,
        docs: ``,
        status: 'published'
    },
    {
        name: `${pluginSlug}/alert`,
        title: 'Alert',
        icon: alertIcon,
        demo: `${demoLink}/alert/`,
        docs: `${docsURL}/alert-block/`,
        status: 'published'
    },
    {
        name: `${pluginSlug}/animated-text`,
        title: 'Animated Text',
        icon: animationIcon,
        demo: `${demoLink}/animated-text/`,
        docs: `${docsURL}/animated-text-block/`,
        status: 'published'
    },
    {
        name: `${pluginSlug}/accordion-block`,
        title: 'Accordion Block',
        icon: telexAccordionIcon,
        demo: `${demoLink}/accordion-block/`,
        // docs: `${docsURL}/animated-text-block/`,
        status: 'published'
    },
    {
        name: `${pluginSlug}/advanced-tabs`,
        title: 'Advanced Tabs',
        icon: advancedTabsIcon,
        demo: `${demoLink}/advanced-tabs/`,
        status: 'published'
    },
    {
        name: `${pluginSlug}/breadcrumb`,
        title: 'Breadcrumb',
        icon: breadcrumbIcon,
        demo: `${demoLink}/breadcrumb/`,
        status: 'published'
    },
    {
        name: `${pluginSlug}/button`,
        title: 'Button',
        icon: buttonIcon,
        demo: `${demoLink}/button/`,
        docs: ``,
        status: 'published'
    },
    {
        name: `${pluginSlug}/button-group`,
        title: 'Button Group',
        icon: buttonGroupIcon,
        demo: `${demoLink}/button-group/`,
        docs: ``,
        status: 'published'
    },
]