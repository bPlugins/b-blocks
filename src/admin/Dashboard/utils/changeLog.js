export const changeLog = [
    {
        version: '2.2.1 - 31 December 2026',
        list: [
            "Security: The Lottie Player no longer plays a file from another site in content of people who may not post unfiltered HTML (Contributors, Authors, and site administrators of a multisite network). The address is removed when they save, and old content of theirs shows no animation. Files of the site itself still play, and the filter bblocks_lottie_hosts allows other hosts.",
            "Security: An animation file can no longer put its own styles on the page through its font names, and expressions (code) are taken out of an animation when someone who may not post unfiltered HTML uploads it. The Lottie Player itself never runs them, and it plays files from http and https addresses only.",
            "Security: The Print button of the Table block prints the table's title and caption as plain text, and the table's header cells can no longer bring their own table settings.",
            "Security: Block settings typed by hand are also removed when they come out of a shortcode of any plugin. Real bBlocks blocks inside a shortcode work as before.",
            "Security: The Emoji Stack Separator and Accordion blocks read their settings only from a real block, so a hand-typed copy can no longer change the styles of the page.",
            "Security: Template Library content is checked until nothing in it changes any more, every setting by itself. A template that bBlocks cannot check is not imported, and the library says so.",
            "Security: A form always sends to your own site, its saved email recipient no longer appears in the page source, and a Register form made by someone who may not post unfiltered HTML sends new users only the standard welcome email. New Login and Register forms start with the limit of 3 registrations per hour turned on; existing forms keep their setting.",
            "Security: SVG files in the Container (shapes), SVG Draw and Dual Color Heading blocks are cleaned before they are drawn on the page, and Infographic colors and sizes are checked before they go into the page CSS. An SVG address on another site shows as a normal picture.",
            "Fixed: Host Google Fonts locally (Settings → Performance → Fonts) now also works for the fonts chosen in bBlocks blocks, which visitors still loaded from Google: your server downloads them once, and until then the text shows the theme's font. Google Fonts named inside a Lottie file are not loaded while it is on. Clear the cache of your cache plugin or host once if you use it.",
            "Fixed: Disable Google Fonts entirely (Settings → Performance → Fonts) now also stops the fonts of bBlocks blocks, on the site and in the editor. A site with it on shows the theme's font in those blocks after the update.",
            "Fixed: Icon Box animations and hover effects play again on sites that started with version 2.2.1.",
            "Fixed: Colors in the newer formats (oklch, oklab, lab, lch, hwb, color, color-mix, light-dark) and gradients that use them now work in the News Ticker and in the Woo Product Price, Woo Product Images, Woo Add to Cart and Woo Product Grid blocks.",
            "Fixed: The Advanced Tabs block opens its first tab when no tab is set as the default, instead of showing no content.",
            "Fixed: The Woo Product Grid leaves out an excluded product also when it is in the list of chosen products.",
            "Fixed: Names with a $ sign followed by &, a quote or a number show correctly in the Document Library and in the texts of the Woo Add to Cart block.",
            "Fixed: With \"Delete plugin data on uninstall\" on, the data stays while another copy of bBlocks is installed, also when several plugins are deleted at once.",
            "Fixed: bBlocks blocks no longer stop with an error on the Appearance → Widgets screen, and an empty Video block can be selected and deleted like any other block.",
            "Fixed: Form Submissions also lists entries saved while a site was back on version 2.1.x, and pages that a cache saved before 2.2.0 show their contact forms, Lottie animations, container shapes and Social Share colors again, without script errors.",
            "Changed: When a second copy of bBlocks is active, the Plugins screen says that one of them is paused.",
            "Changed: The number in \"All Blocks\" on the Blocks screen can be translated together with its text, and unused editor styles are gone.",
            "Changed: The code editors (HTML block, Custom CSS) use Ace directly. react-ace and prop-types are no longer included.",
            "Changed: Entrance animation styles apply only to bBlocks blocks, so they no longer touch a theme's own data-aos elements.",
            "Changed: The effects of the Animated Text block (Animate.css) apply only inside the block, so they no longer touch the same class names of a theme or another plugin. Your own HTML that used them, such as class=\"animated fadeIn\", no longer moves.",
            "Changed: The Template Library code has no purchase button: every template it lists can be imported.",
            "Changed: The Upgrade links on the Account page open bBlocks' own Pricing page. Freemius' pricing page, which loads Google Analytics, can no longer be opened.",
            "Security: The HTML block no longer runs scripts, on* attributes or javascript: links for anyone; CSS, forms and iframes still work for users allowed to post unfiltered HTML. Template Library content is cleaned on import, page scripts accept settings only from real blocks, javascript: addresses in block settings are removed, and the Woo Product Grid no longer shows password-protected products or private taxonomies.",
            "Fixed: Opening a saved post with a Navigation or Table of Contents block no longer marks it as changed, Table of Contents links always reach their heading, and the Navigation block's Open on Click setting works in WordPress 7.",
            "Changed: The QR Code block draws its code in the browser (goQR.me is no longer used), and the Lottie Player runs on lottie-web 5.13 and also opens version 2 .lottie files. An imported template no longer loads anything from another site, templates.bplugins.com included.",
            "Changed: The bBlocks category comes last in the block inserter. The class names and page ids of the blocks have a bBlocks prefix, for example in Container, Testimonials, Slider, Cards, Countdown, Skill Bar, Flip Boxes, Team Members and Pricing Table. Sites that already used bBlocks keep the old names too; new sites get only the new ones (filter: b_blocks_old_class_names).",
            "Changed: Updated Chart.js 4.6.4, Font Awesome 7.3.1, anime.js 5.1.0 and Easy Ticker 3.5.0. Some icons, such as arrows and the close sign, look slightly different.",
            "Fixed: Masonry layouts of the Posts and Testimonials blocks keep their columns and gap.",
            "Fixed: Several Team Members, Flip Boxes, Feature Boxes, Counters, Cards, Price Lists or Pricing Table blocks on one page no longer share ids, so each item keeps its own colors.",
            "Fixed: Table of Contents keeps the bold and italic words of a heading, and the cursor settings no longer cause a PHP notice on the Widgets screen and in the Customizer.",
            "Changed: Two Posts or Form blocks on one page no longer share the same id, and the slider and table styles (Swiper, DataTables) apply only inside bBlocks blocks.",
            "Security: A custom cursor image from another site is removed when the user who saves it may not post unfiltered HTML, and only administrators can clear the Instagram cache.",
            "Security: After the Freemius opt-in is skipped, the addresses of its hidden Pricing and Contact pages open bBlocks' own pages without contacting Freemius.",
            "Fixed: An imported template no longer holds blocks that only bBlocks Pro has, and the Navigation block is no longer offered on the Widgets screen and in the Customizer, where WordPress does not load its own Navigation block.",
            "Security: The Table block cleans its labels, and the rows it gets from a server address, before they go on the page. Image backgrounds and Infographic ids are checked before they go into the page CSS, a cleaned SVG icon can no longer add attributes to the text around it, and the Woo Product Grid sends sold counts only to grids that show them.",
            "Fixed: The Cards block's Description typography and Link settings work, Off-Canvas Drawer is in the dashboard's block list, product grids keep filtering and paging on pages from an old cache, and a post's own cursor shows only on that post's page.",
            "Security: Block settings typed by hand into a footnote or a gallery caption are removed when the page is shown, as they already were in the post content, and an HTML anchor can no longer carry a block's styles to the rest of the page.",
            "Fixed: In WordPress 7, the Divider, Comparison Table, Media & Text Section and Timeline blocks no longer disappear from the page when their HTML anchor starts with a number or has a dot in it.",
            "Fixed: The tablet and phone settings of the Button Group, Table, Table Cell, Scroll To Top and Breadcrumb blocks now work. Values saved earlier start to apply, so check these blocks on small screens after the update.",
            "Fixed: The audio file, title, artist and cover of an Audio Player can be changed after the block is added, and the Button block's hover border keeps the other hover settings.",
            "Fixed: The hover transition of Table Row and Table Body, the Table block's cell border, footer typography and transitions, and the Table of Contents' Max Height now apply on the page.",
            "Changed: The Facebook Page block no longer loads Facebook's script, and the missing-key notices of the Facebook and Instagram blocks are right for every user, not only for administrators.",
            "Changed: The News Ticker settings list the newest 100 posts, with a search for older ones. More editor and dashboard texts can be translated, and a few settings that did nothing (such as the Carousel's Direction) are gone.",
            "Security: The Scroll To Top block's saved position can no longer carry other CSS into the page.",
            "Security: Block settings typed by hand into a synced pattern or a navigation menu are removed when the page is shown, as they already were in the post content.",
            "Fixed: A template import no longer uses another picture of the same file name from the Media Library, and also copies smaller image sizes.",
            "Security: Excerpts in the Posts block go through WordPress' own excerpt filters, so text that a membership plugin hides stays hidden.",
            "Security: The login lockout and rate limit of a Login form apply to the whole site only when an administrator made the form. Any other form counts only its own wrong logins.",
            "Fixed: People whose password is weaker than today's rules can log in with the Login form again.",
            "Fixed: Forms placed in a widget area can be sent.",
            "Fixed: The tablet and phone settings of the Advanced Tabs, Carousel and Media & Text blocks now work, and so do the Cards block's image alignment, Scroll To Top's text hover, the Table block's content transition and the Services block's link hover background.",
            "Fixed: A product grid in random order with Load More or pages no longer shows a product twice or leaves one out: its order changes once a day.",
            "Fixed: An unfinished value in a block's color or size field no longer breaks the styles after it, and one block with an error no longer stops the other blocks of its kind on the page.",
            "Fixed: The custom cursor no longer disappears when its shape draws nothing, and the first item of an Accordion opens with its animation.",
            "Changed: Right-to-left languages get their own block styles again. A left or right side chosen in a block's settings stays as chosen.",
            "Fixed: On right-to-left sites, Animated Text no longer shows English text backwards, Text Path shows its text, and the lines of the Process Steps, List and Testimonials blocks are on the correct side.",
            "Changed: The Audio Player loads the whole file only when a visitor plays it.",
            "Changed: The texts visitors see on the page can be translated in every block, screen reader labels included. A default label, such as \"Show More\", \"Read More\" or \"Days\", is translated too; your own text stays.",
            "Fixed: The width set in the Advanced Image block also applies when it shows the post's featured image.",
            "Changed: After activation, only bBlocks' own page asks about Freemius. The notice on the other admin pages is gone.",
            "Security: Mouse cursor settings typed by hand into a page are removed when it is shown, as other block settings already were. A cursor setting that cannot be read no longer stops the cursor.",
            "Security: The Integration page no longer sends the saved OpenAI, Mailchimp and Instagram keys to the browser. An empty field keeps the saved key, and Remove deletes it.",
            "Security: The styles inside an SVG icon apply only to that icon, not to the rest of the page.",
            "Security: The Breadcrumb block shows the title of a draft or private parent page only to people who may read that page.",
            "Changed: Since 2.2.0, Google Fonts are off until an administrator turns them on in bBlocks → Settings → Privacy & Data. The notice about it now also shows when only the default font of the Posts or Testimonials block is used.",
            "Changed: Since 2.2.0, some blocks no longer come with sample content from other sites: Facebook Embed, Facebook Page, Lottie Player, 3D Viewer and the hover image of Services start empty, and Image Comparison and Testimonials show drawn pictures. A block that still showed the sample needs your own content.",
            "Changed: Since 2.2.0, the links of a Slider open in the same tab unless \"Open link in new tab\" was turned on in that block.",
            "Changed: Icon buttons in the block settings have a name for screen readers and on mouse over, and the names of the devices can be translated.",
            "Fixed: The settings of a Countdown block with a date that cannot be read open again, a Posts block with a wrong height or column value no longer causes a PHP warning, and the same Infographic twice on a page works in both places.",
            "Fixed: When the Template Library cannot be reached, its window shows the error right away and does not wait for every request.",
            "Changed: In the editor, the Form block shows a plain box where the Google reCAPTCHA checkbox will be. Nothing is loaded from Google in the editor any more; the form on the page is the same.",
            "Fixed: The height of an Image Comparison block and the Collapsed Preview Height of an Expand Content block work in every unit they offer. An Image Comparison height saved in em or vw was shown in pixels before, so check that block after the update.",
            "Fixed: Two Expand Content blocks that remember their open state no longer share it, and a cleared Collapsed Preview Height is 200px.",
            "Fixed: Letter spacing below 0 in the Woo Product Price and Woo Product Images blocks, and a sticky Top Offset below 0, also work on the page.",
            "Fixed: The Woo Product Images and Woo Add to Cart blocks show their product on the page when they are inside WooCommerce's Single Product block. Only the editor showed it before.",
            "Fixed: In all blocks, settings that cannot be read stop only that block, not the ones after it.",
            "Changed: Updated Swiper 14.6.0, pdfmake 0.3.17 and DOMPurify 3.5.3. The Form block's type picker can be read on dark themes, and the notices of the Instagram and GIF blocks name the right settings page.",
            "Fixed: On WordPress 6.7, opening the settings of 29 blocks, such as Image Gallery, Audio Player, Form and Comparison Table, no longer stops the block with an error.",
        ]
    },
    {
        version: '2.2.0 - 20 December 2026',
        list: [
            'Changed: Every feature in the free plugin works without a licence. Pro-only blocks and code are removed from the free plugin, and the Template Library lists only templates it can import.',
            'Changed: Nothing contacts an outside server until an administrator opts in (Google Fonts, Template Library, Freemius usage tracking). The readme\'s External Services section lists every service, what is sent and when.',
            'Changed: Updated the bundled libraries (Chart.js 4.6.3, Swiper 14.5.0, Plyr 3.8.5, model-viewer 4.4.0, PDF.js 6.5.438, svg-sanitize 1.1.1, Animate.css 4.1.1, Font Awesome 6.7.2, DataTables 3.1.8). GSAP, dFlip and its old three.js are gone.',
            "Changed: Entrance animations (Button, Advanced → Animation) and Animated Text use bBlocks' own code in place of AOS and textillate.js; saved effects play the same. Free blocks no longer apply saved Motion, Floating, Position, Transform, Mask or video background settings (Pro features).",
            'Changed: Form entries, form fields and request names use the bblocks_ prefix. Entries saved by older versions move to the new names once, on the first page load after the update.',
            'Removed: Fancybox. The Image Gallery lightbox now uses PeekBox (MIT). Custom CSS that targets `.fancybox__*` must target `.peekbox` now.',
            'Changed: Default block images, the 3D Viewer\'s decoders and the video player\'s icons ship with the plugin, so nothing loads from imgur.com, gstatic.com or cdn.plyr.io.',
            'Security: Custom CSS (the old field and Advanced → Custom CSS) is saved and printed only for posts by users allowed to post unfiltered HTML, and block style values (including shadows, overlays, transforms and masks) are checked before they go into the page CSS.',
            'Security: Register forms always give the site\'s default role, Lottie animation files can no longer run script (expressions are off), and a full code review added nonces per screen, escaped output, sanitized input, rate limits and direct-access guards.',
            'Fixed: The shadow settings of WhatsApp Chat and Team Members now apply on the page.',
            'Changed: While bBlocks Pro is active, the free plugin stays idle and its notice on the Plugins screen can be hidden. Activation stays on the Plugins screen, and bBlocks\' Freemius notices show only on bBlocks screens and the Plugins screen.',
            'Changed: Performance features start off on new installs, page caching needs WordPress 6.9 or later, cached headers and footers are used only for logged-out visitors, and the cache now lives in the uploads folder (uploads/b-blocks/cache).',
            'Changed: New Facebook Page and Embed blocks start empty, the WeChat share button shows a QR code drawn in the browser, and the custom cursor loads only on pages that use it.'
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
            'Fixed: Button Block link options (rel, referrer policy, download file name and tooltip position) now work on the front end (Pro).',
            'Fixed: Password-protected Button Block no longer opens its link before the password is entered (Pro).',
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
        version: '2.1.8 - 27 September, 2026',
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
            'Added : Advanced Option Motion Effects, Floating Effects and position (Pro).',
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
            'Fixed Button Block player autoplay issue (Pro).',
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
        version: '2.0.26 - 17 Jan 2026',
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
            'Added option pause on hover for logo slider (Pro).',
            'Added Image Hotspot block (Pro).',
            'Fixed slider width issue.',
            'Fixed logo slider radius (Pro).'
        ],
        type: 'new'
    },
    {
        version: '2.0.16 - 7 Oct 2025',
        list: [
            'Added Content ticker block (Pro).',
            'Fixed logo slider issues (Pro).',
            'Add easing option for the logo slider block (Pro).'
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
            'Added autoplay option to Button block (Pro).'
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
            `Fix Button Block popup issue (Pro).`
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