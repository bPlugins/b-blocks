export const changeLog = [
    {
        version: '2.2.0 - 17 December 2026',
        list: [
            'Changed: Every feature in the free plugin works without a licence. Options that only worked in Pro are removed from the free blocks, and options earlier versions already showed to free users (Slider, Countdown, SVG Draw, Button icon position and Posts layouts) are now fully free. The Posts block can also list Pages and any other public post type.',
            'Removed: Pro-only server code and Integration settings, the unused login and newsletter handlers, the Our Plugins page with its plugin installer, and other unused files from the free plugin.',
            'Added: Settings → Privacy & Data with Load Google Fonts, the Template Library connection and Delete plugin data on uninstall, all off until an administrator turns them on.',
            'Changed: Fonts chosen in a block\'s Typography settings load from Google only after Load Google Fonts is turned on. Until then the bBlocks dashboard shows a notice with a link to the setting.',
            'Changed: The Template Library loads templates from templates.bplugins.com only after an administrator connects it, in the library or in Settings → Privacy & Data, and it never reports imports or favorites. It can be disconnected the same way.',
            'Changed: The Custom Cursor animation is now built into the plugin and no longer uses GSAP.',
            'Changed: Updated the bundled libraries: Chart.js 4.6.3, Swiper 14.5.0, Plyr 3.8.5, model-viewer 4.4.0 (3D Viewer), PDF.js 6.5.438 (Document Library viewer), svg-sanitize 1.1.1, AOS 2.3.4, Animate.css 4.1.1 and Font Awesome 6.7.2. The Video and 3D Viewer blocks no longer load any file from cdn.plyr.io or gstatic.com.',
            'Changed: Image Gallery lightbox now uses PeekBox, a smaller lightbox with no dependencies; Fancybox is removed. Custom CSS that targets `.fancybox__*` must target `.peekbox` now.',
            'Changed: The Freemius SDK is removed, and the Buy buttons open the checkout in a new tab.',
            'Changed: The default images of the Service, Counters, Testimonials, Image Comparison, Lottie Player and 3D Viewer blocks and the dashboard\'s images are now included in the plugin, so they no longer load from other servers.',
            'Improved: The readme\'s External Services section lists every service the plugin can contact, what is sent and when, with links to its terms and privacy policy.',
            'Fixed: WordPress admin files are loaded only when WordPress has not loaded them already.',
            'Changed: People who register through the Form block always get the site\'s default role from Settings → General.',
            'Security: Plugin settings are sanitized when they are saved.',
            'Changed: Performance page caching and HTML optimizations use the WordPress 6.9 output buffer, and are turned off on older WordPress versions. In wp-admin the cache menu\'s script loads only on the bBlocks screens, the post lists and the editor.',
            'Fixed: Every string uses the b-blocks text domain, so all of them can be translated.',
            'Changed: The bBlocks admin menu no longer takes a fixed position near the top of the menu.',
            'Changed: AJAX actions, transients and script and style handles use the bblocks prefix. The old form and product grid action names keep working for this release. Reload any dashboard or editor tab that was open during the update.',
            'Changed: Block CSS and plugin scripts are added through the WordPress style and script queue instead of printed tags. Button and Testimonials styles no longer change the whole page, and smooth scrolling is on only on pages with a Table of Contents.',
            'Changed: The Mailto block opens its own email chooser instead of MailtoUI.',
            'Changed: The Dual Color Heading block has new default heading and separator icons, drawn for the plugin.',
            'Changed: The GIF block searches GIPHY with the administrator\'s own API key from bBlocks → Settings → Integration; the built-in key is removed.',
            'Changed: Activating bBlocks no longer turns bBlocks Pro off. While Pro is active, the free plugin stays idle and says so on the Plugins screen.',
            'Security: Block style values are checked before they are written into the page CSS, and Custom CSS is saved only for users allowed to post unfiltered HTML.',
            'Security: Every PHP file of the plugin stops when it is opened directly.',
            'Security: Form fields are sanitized, News Ticker style values are checked, 3D model and Lottie uploads are checked by their content (other .json files are refused), template import copies images only from the bPlugins Template Library, and rate limits use the visitor\'s own connection address (filter `b_blocks_client_ip`).',
            'Security: Each screen uses its own nonce, AI content is limited to users who can edit posts and to 30 requests per user per hour (filters `bblocks_ai_capability` and `bblocks_ai_hourly_limit`), and QR Code values are encoded.',
            'Security: A form (Contact, Newsletter, Custom or Register) in a post whose author cannot post unfiltered HTML sends email only to the site\'s own addresses (filter `bblocks_form_any_recipient`).',
            'Security: The HTML block\'s code, post titles and excerpts, links typed in block settings, post term links and the Table, Carousel and Media & Text output are cleaned or escaped, the PDF viewer accepts only real toolbar colours, uploads with upper-case extensions are checked by their content too, the Register form, Add to Cart and the page cache read only the request values they use, and login lockouts and Template Library lists no longer store an entry for every value sent.',
            'Fixed: The plugin header names the minimum WordPress (6.7) and PHP (7.4) versions, and the uninstall cleanup is no longer loaded on every page request.',
            'Fixed: The Login and Register forms reset the captcha after a refused attempt, admin links work on sites in a subfolder, the Document Library uses the site\'s date format, the QR Code block holds the site\'s own address until a link is set, template import also copies WebP images, and blocks saved by older versions no longer cause PHP warnings (Social Share, Navigation, Breadcrumb, Services, Posts and Document Library).',
            'Fixed: Post-listing blocks show only public post types, and the Container block no longer breaks the editor with older saved settings. Editors and Authors now see WooCommerce block previews in the editor.',
            'Removed: The promotional campaign banner and sale page.'
        ],
        type: 'update'
    },
    {
        version: '2.1.19 - 3 December 2026',
        list: [
            'Added: Contact, Newsletter, Multi-step (Pro) and Custom forms to the Form block, with ready-made templates.',
            'Added: Form Submissions page in the dashboard to read, search, filter and delete entries, with Forms settings.',
            'Added: New Input Field types: phone, number, textarea, hidden, dropdown, radio, checkboxes, consent, date, time and range.',
            'Added: New Image Gallery Block layouts: Masonry, Justified (Pro), Mosaic, Hexagon (Pro), Carousel, and Slider with thumbnails.'
        ],
        type: 'new'
    },
    {
        version: '2.1.18 - 22 November 2026',
        list: [
            'Added: Advanced Search Block (Pro).',
            'Added: New screenshots.',
            'Fixed: Button Block link options (rel, referrer policy, download file name and tooltip position) now work on the front end.',
            'Fixed: Password-protected Button Block no longer opens its link before the password is entered.',
            'Fixed: Woo Add to Cart Block now shows the variation, quantity and add to cart form for variable products.'
        ],
        type: 'new'
    },
    {
        version: '2.1.17 - 19 November 2026',
        list: [
            'Added: 3D Viewer Block options: poster with show on click, progress bar, loading percentage, auto rotate, rotation speed and delay, camera angle, field of view, interaction hint, animation and variant selection, environment image, HDR skybox, exposure, shadow and AR.',
            'Added: 3D Viewer Block fullscreen, zoom, screenshot and download buttons.',
            'Added: 3D Viewer Block style options: viewer background, progress bar and poster colors, and button color, background, border, radius and shadow.',
            'Security: Sanitized 3D Viewer Block model links.',
            'Added: Document Embed Block (Pro).',
            'Added: Document Library Block.',
            'Added: Promotional campaign banner.'
        ],
        type: 'new'
    },
    {
        version: '2.1.16 - 09 November 2026',
        list: [
            'Added: Performance settings with Caching, Images, Assets, Fonts and Platform options.',
            'Added: Site Scanner in the settings to check the site and turn on suggested fixes.',
            'Added: Container Block Layout options for direction, justify content, align items, wrap, column gap and row gap, per device.',
            'Improved: Container Block width, height and alignment options moved into the new Layout panel.',
            'Fixed: Container Block width on tablet and mobile in the editor now matches the front end.',
            'Security: Sanitized Accordion Block title and content.',
            'Fixed: Accordion Block no longer breaks when its saved settings cannot be read.'
        ],
        type: 'new'
    },
    {
        version: '2.1.15 - 02 November 2026',
        list: [
            'Added: Woo Product Carousel Block (Pro).'
        ],
        type: 'new'
    },
    {
        version: '2.1.14 - 28 October 2026',
        list: [
            'Added: Woo Product Ratings Block.',
            'Added: OpenAI model selection in the API Integrations settings.',
            'Added: OpenAI Max Tokens option to control AI content generation length.',
            'Fixed: AI content generator error in the iframed block editor.',
        ],
        type: 'new'
    },
    {
        version: '2.1.13 - 26 October 2026',
        list: [
            'Added: Woo Product Details Block.'
        ],
        type: 'new'
    },
    {
        version: '2.1.12 - 24 October 2026',
        list: [
            'Added: Woo Product Price Block.'
        ],
        type: 'new'
    },
    {
        version: '2.1.11 - 18 October 2026',
        list: [
            'Added: Woo Product Images Block.'
        ],
        type: 'new'
    },
    {
        version: '2.1.10 - 5 October 2026',
        list: [
            'Added: Add to Cart Button.'
        ],
        type: 'new'
    },
    {
        version: '2.1.9 - 1 October 2026',
        list: [
            'Added: Woo Product Grid Block.'
        ],
        type: 'new'
    },
    {
        version: '2.1.8 - 22 September, 2026',
        list: [
            'Security: Sanitized SVG output.',
            'Security: Sanitized pricing feature titles in the admin dashboard.',
            'Security: Fixed Instagram Feed cache bypass.',
            'Security: Restricted SVG uploads to administrators and added sanitization.',
            'Security: Removed eval() from the HTML code preview.',
            'Improved: Optimized JavaScript build size.',
        ],
        type: 'fix'
    },
    {
        version: '2.1.7 - 22 September, 2026',
        list: [
            'Added: Instagram Feed block.',
            'Added : One Page Navigation Block (Pro).',
            'Added : Advanced Option Motion Effects, Floating Effects and position.',
        ],
        type: 'new'
    },
    {
        version: '2.1.6 - 10 September 2026',
        list: [
            'Added: Code Highlight Block (Pro).'
        ],
        type: 'new'
    },
    {
        version: '2.1.5 - 7 September 2026',
        list: [
            'Added: Infographic Block.'
        ],
        type: 'new'
    },
    {
        version: '2.1.4 - 3 September 2026',
        list: [
            'Fixed: Container Layout issue',
            'Added: Carousel block direction'
        ],
        type: 'fix'
    },
    {
        version: '2.1.3 - 31 August 2026',
        list: [
            'Added: 2 new blocks',
            '> Comparison Table',
            '> Timeline',
        ],
        type: 'new'
    },
    {
        version: '2.1.2 - 24 August 2026',
        list: [
            'Added: 2 new blocks',
            '> Google Map (Pro)'
        ],
        type: 'new'
    },
    {
        version: '2.1.1 - 02 August 2026',
        list: [
            'Added: 4 new blocks',
            '> Hero Section',
            '> File Download Card (Pro)',
            '> Off-Canvas Drawer',
            '> Audio Player'
        ],
        type: 'new'
    },
    {
        version: '2.1.0 - 26 July 2026',
        list: [
            'Added: 10 new blocks',
            '> Media & Text Section',
            '> Expand Content',
            '> Process Steps',
            '> Blockquote',
            '> Divider',
            '> Key Takeaways (Pro)',
            '> Stat Cards (Pro)',
            '> Interactive Checklist',
            '> Article Card (Pro)',
            '> Event Card (Pro)',
        ],
        type: 'new'
    },
    {
        version: '2.0.44 - 18 June 2026',
        list: [
            'Compatible apiVersion 3 Carousel Block.'
        ],
        type: 'fix'
    },
    {
        version: '2.0.43 - 14 June 2026',
        list: [
            'Compatible apiVersion 3 Table of Content, Video Block & Chart Block.',
            'Added: Icon Size, Gap, and Unmarked Color settings to the Star Rating block.',
            'Added: Icon Box Alignment option.',
            'Added: Button Group layout option.',
            'Fixed: Table Block issues.',
            'Added: Flip Box direction option.',
            'Fixed: Column width drag & drop issue.',
        ],
        type: 'update'
    },
    {
        version: '2.0.42 - 08 June 2026',
        list: [
            'Added: Table Block.',
            'Fixed: minor bug.'
        ],
        type: 'new'
    },
    {
        version: '2.0.41 - 16 May 2026',
        list: [
            'Fixed: Minor bug.',
            'Added: Template Library pattern counts & template page counts.',
            'Fixed: Template Library filter style issues.'
        ],
        type: 'fix'
    },
    {
        version: '2.0.40 - 29 Apr 2026',
        list: [
            'Added: WhatsApp Chat Block.'
        ],
        type: 'new'
    },
    {
        version: '2.0.39 - 27 Apr 2026',
        list: [
            'Added: Nested option for Table of Content Block.'
        ],
        type: 'update'
    },
    {
        version: '2.0.38 - 21 Apr 2026',
        list: [
            'Fixed: Text Path Block issues.',
            'Fixed: Accordion Block border width.',
            'Fixed: Breadcrumb Block typography issues.',
            'Fixed: Facebook Page Block SDK.',
            'Fixed: Facebook Embed Block SDK.'
        ],
        type: 'fix'
    },
    {
        version: '2.0.37 - 15 Apr 2026',
        list: [
            'Fixed: Advanced Styles issue for Table of content block.'
        ],
        type: 'fix'
    },
    {
        version: '2.0.36 - 01 Apr 2026',
        list: [
            'Improved: Advanced Tabs Block Migrate frontend dynamic content.'
        ],
        type: 'update'
    },
    {
        version: '2.0.35 - 29 Mar 2026',
        list: [
            'Added: New Dashboard.'
        ],
        type: 'new'
    },
    {
        version: '2.0.34 - 6 Mar 2026',
        list: [
            'Added: Stacked Cards Block (Pro).'
        ],
        type: 'new'
    },
    {
        version: '2.0.33 - 3 Mar 2026',
        list: [
            'Fixed: Carousel Block issues.'
        ],
        type: 'fix'
    },
    {
        version: '2.0.32 - 2 Mar 2026',
        list: [
            'Added: Full Flexbox controls for Row block.'
        ],
        type: 'update'
    },
    {
        version: '2.0.31 - 28 Feb 2026',
        list: [
            'Added: Carousel Block.'
        ],
        type: 'new'
    },
    {
        version: '2.0.30 - 19 Feb 2026',
        list: [
            'Added Advanced Tabs Block',
            'Added Breadcrumb Block',
            'Fixed Cards frontend issues.',
        ],
        type: 'new'
    },
    {
        version: '2.0.29 - 30 Jan 2026',
        list: [
            'Added Toggle Content Block.',
        ],
        type: 'new'
    },
    {
        version: '2.0.28 - 24 Jan 2026',
        list: [
            'Fixed Button Block player autoplay issue.',
        ],
        type: 'fix'
    },
    {
        version: '2.0.27 - 23 Jan 2026',
        list: [
            'Added Text Path Block.',
        ],
        type: 'new'
    },
    {
        version: '2.0.26 - 15 Jan 2026',
        list: [
            'Added Scroll To Top Block.',
            'Fixed Accordion Block issues.',
            'Fixed Container issues.',
            'Added Dual Color Heading alignment option.'
        ],
        type: 'new'
    },
    {
        version: '2.0.25 - 25 Dec 2025',
        list: [
            'Added List Block.',
            'Fixed Template Library issues.'
        ],
        type: 'new'
    },
    {
        version: '2.0.24 - 19 Dec 2025',
        list: [
            'Added Form Block.'
        ],
        type: 'new'
    },
    {
        version: '2.0.23 - 10 Dec 2025',
        list: [
            'Added Facebook Page Block.',
            'Added Facebook Embed Block.',
        ],
        type: 'new'
    },
    {
        version: '2.0.23 - 10 Dec 2025',
        list: [
            'Added Facebook Page Block.',
            'Added Facebook Embed Block.',
        ],
        type: 'new'
    },
    {
        version: '2.0.22 - 4 Dec 2025',
        list: [
            'Added Testimonials Block.',
            'Fixed Slider fade effect autoplay issue.',
        ],
        type: 'new'
    },
    {
        version: '2.0.21 - 2 Dec 2025',
        list: [
            'Added Accordion Block.',
            'Added Skill Bar Block.',
        ],
        type: 'new'
    },
    {
        version: '2.0.20 - 23 Nov 2025',
        list: [
            'Added News Ticker Block.',
            'Added Emoji Stack Separator.',
        ],
        type: 'new'
    },
    {
        version: '2.0.19 - 30 Oct 2025',
        list: [
            'Added Ai Content Generator tool.',
            'Added color option for star rating.',
        ],
        type: 'new'
    },
    {
        version: '2.0.18 - 21 Oct 2025',
        list: [
            'Added Image Scroller Block.'
        ],
        type: 'new'
    },
    {
        version: '2.0.17 - 16 Oct 2025',
        list: [
            'Added option pause on hover for logo slider.',
            'Added Image Hotspot block (Pro).',
            'Fixed slider width issue.',
            'Fixed logo slider radius.'
        ],
        type: 'new'
    },
    {
        version: '2.0.16 - 7 Oct 2025',
        list: [
            'Added Content ticker block.',
            'Fixed logo slider issues.',
            'Add easing option for the logo slider block.'
        ],
        type: 'new'
    },
    {
        version: '2.0.15 - 29 Sep 2025',
        list: [
            'Added Logo Slider block (Pro).',
            'Fixed icon box extra space issue.',
        ],
        type: 'new'
    },
    {
        version: '2.0.14 - 22 Sep 2025',
        list: [
            'Add Animation options for the Advanced Image block.',
        ],
        type: 'new'
    },
    {
        version: '2.0.13 - 21 Sep 2025',
        list: [
            'Added SVG Draw block.',
        ],
        type: 'new'
    },
    {
        version: '2.0.12 - 13 Sep 2025',
        list: [
            'Added Dual color heading block.',
            'Fixed Advanced Image width issue.',
            'Fixed Container Innerblock width issue.',
            'Fixed Row last column width issue.',

        ],
        type: 'new'
    },
    {
        version: '2.0.11 - 7 Sep 2025',
        list: [
            'Added HTML Block.',
            'Added Pricing page in the Dashboard.'
        ],
        type: 'new'
    },
    {
        version: '2.0.10 - 1 Sep 2025',
        list: [
            'Add hover shadow and border-color options for the Button block.',
            'Fixed icon box hover color.',
            'Fixed Cursor canvas pointer-event',
            'Fixed advanced gradient color'
        ],
        type: 'new'
    },
    {
        version: '2.0.9 - 30 Aug 2025',
        list: [
            'Added Table of Content block',
            'Added icon hover option in Team Members.',
            'Added margin for star rating.'
        ],
        type: 'new'
    },
    {
        version: '2.0.8 - 25 Aug 2025',
        list: [
            'Added cursor shape and click effects.',
            'Fixed Flipbox title margin and added ItemsPanel.',
            'Fixed typography controls in Section Heading.',
            'Added image remove/replace option in Image Gallery.',
            'Added autoplay option to Button block.'
        ],
        type: 'new'
    },
    {
        version: '2.0.6 - 6 Aug 2025',
        list: [
            'Fixed issues in the Button Block',
            'Added advanced width and height controls.',
            'Fixed animation duration and delay settings.'
        ],
        type: 'new'
    },
    {
        version: '2.0.5 - 23 Jul 2025',
        list: [
            `added advanced styles to the row and column block.`
        ],
        type: 'new'
    },
    {
        version: '2.0.4 - 21 Jul 2025',
        list: [
            `Fix Button Block popup issue.`
        ],
        type: 'new'
    },
    {
        version: '2.0.3 - 19 Jul 2025',
        list: [
            `Fix Typography issue.`,
            `Update SDK.`
        ],
        type: 'new'
    },
    {
        version: '2.0.2 - 17 Jul 2025',
        list: [
            `Fix Column Issue.`,
            `Change the theme color.`
        ],
        type: 'new'
    },
    {
        version: '2.0.1 - 14 Apr 2025',
        list: [
            `Sanitize input field.`,
            `Fix RichText issue.`
        ],
        type: 'new'
    },
    {
        version: '2.0.0 - 23 Mar 2025',
        list: [
            'Add Advanced Image and Navigation Block.',
            'New Dashboard.'
        ],
        type: 'new'
    },
    {
        version: '1.9.9 - 27 Jan 2025',
        list: [
            'Update SDK.'
        ],
        type: 'new'
    },
    {
        version: '1.9.8 - 23 Nov 2024',
        list: [
            'Fix Templates issue.',
            'Fix 3D Viewer zoom issue.'
        ],
        type: 'new'
    },
    {
        version: '1.9.7 - 20 Nov 2024',
        list: [
            'Improve templates library',
            'Update Container Block'
        ],
        type: 'new'
    },
    {
        version: '1.9.6 - 22 Oct 2024',
        list: [
            'Add Container and Icon Box block'
        ],
        type: 'new'
    }
]