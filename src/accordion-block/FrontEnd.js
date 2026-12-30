import { useEffect, useRef } from 'react';
import { sanitizeHtml } from '../utils/sanitizeHtml';
import oldClass from '../utils/oldClass';

const FrontEnd = ({ attributes }) => {
    const { items, theme, customStyles } = attributes;
    const accordionRef = useRef(null);

    const getInlineStyles = () => {
        if (theme !== 'custom') return {};

        return {
            '--bBlocks-accordion-header-bg': customStyles.headerBgColor,
            '--bBlocks-accordion-header-text': customStyles.headerTextColor,
            '--bBlocks-accordion-content-bg': customStyles.contentBgColor,
            '--bBlocks-accordion-content-text': customStyles.contentTextColor,
            '--bBlocks-accordion-border-color': customStyles.borderColor,
            '--bBlocks-accordion-borderWidth': `${customStyles.borderWidth}px`,
            '--bBlocks-accordion-borderRadius': `${customStyles.borderRadius}px`,
            '--bBlocks-accordion-headerPadding': `${customStyles.headerPadding}px`,
            '--bBlocks-accordion-content-padding': `${customStyles.contentPadding}px`,
            '--bBlocks-accordion-header-font-size': `${customStyles.headerFontSize}px`,
            '--bBlocks-accordion-content-font-size': `${customStyles.contentFontSize}px`,
            '--bBlocks-accordion-icon-color': customStyles.iconColor,
            '--bBlocks-accordion-animation-speed': `${customStyles.animationSpeed}ms`
        };
    };

    useEffect(() => {
        const root = accordionRef.current;
        if (!root) return;

        const getItems = () => Array.from(root.querySelectorAll('[data-accordion-item]'));
        const closeItem = (item) => {
            const toggle = item.querySelector('[data-accordion-toggle]');
            const content = item.querySelector('[data-accordion-content]');
            const icon = toggle?.querySelector('.b-blocks-accordion-icon');

            if (!toggle || !content) return;

            item.classList.remove('is-open');
            content.style.maxHeight = '0';
            toggle.setAttribute('aria-expanded', 'false');
            if (icon) icon.textContent = '+';
        };

        const openItem = (item) => {
            const toggle = item.querySelector('[data-accordion-toggle]');
            const content = item.querySelector('[data-accordion-content]');
            const icon = toggle?.querySelector('.b-blocks-accordion-icon');

            if (!toggle || !content) return;

            item.classList.add('is-open');
            content.style.maxHeight = 'unset';
            toggle.setAttribute('aria-expanded', 'true');
            if (icon) icon.textContent = '−';
        };


        // The first item starts open: its sign and aria-expanded say so too.
        getItems().forEach((item, index) => 0 === index ? openItem(item) : closeItem(item));

        const onClick = (e) => {
            const toggle = e.target.closest('[data-accordion-toggle]');
            if (!toggle || !root.contains(toggle)) return;

            const item = toggle.closest('[data-accordion-item]');
            if (!item) return;

            const isOpen = item.classList.contains('is-open');

            if (isOpen) {
                closeItem(item);
                return;
            }

            getItems().forEach((it) => {
                if (it !== item) closeItem(it);
            });
            openItem(item);
        };

        let resizeTimer;
        const onResize = () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                const open = root.querySelector('[data-accordion-item].is-open');
                if (!open) return;
                const content = open.querySelector('[data-accordion-content]');
                if (content) content.style.maxHeight = 'unset';
            }, 200);
        };

        root.addEventListener('click', onClick);
        window.addEventListener('resize', onResize);

        return () => {
            root.removeEventListener('click', onClick);
            window.removeEventListener('resize', onResize);
            clearTimeout(resizeTimer);
        };
    }, [accordionRef]);

    return <div ref={accordionRef} {...{
        className: `b-blocks-accordion b-blocks-accordion-theme-${theme}${oldClass(`accordion-block accordion-theme-${theme}`)}`,
        style: getInlineStyles()
    }}>
        <div className={`b-blocks-accordion-items${oldClass('accordion-items')}`}>
            {items.map((item, index) => (
                <div key={index} className={`b-blocks-accordion-item${oldClass('accordion-item')}`} data-accordion-item>
                    <button
                        className={`b-blocks-accordion-header${oldClass('accordion-header')}`}
                        data-accordion-toggle
                        type="button"
                        aria-expanded="false"
                    >
                        <span
                            dangerouslySetInnerHTML={{ __html: sanitizeHtml( item.title ) }}
                            className={`b-blocks-accordion-title${oldClass('accordion-title')}`}
                        />
                        <span className={`b-blocks-accordion-icon${oldClass('accordion-icon')}`} aria-hidden="true">+</span>
                    </button>
                    <div className={`b-blocks-accordion-content${oldClass('accordion-content')}`} data-accordion-content>
                        <div className={`b-blocks-accordion-text${oldClass('accordion-text')}`}>
                            <div
                                dangerouslySetInnerHTML={{ __html: sanitizeHtml( item.content ) }}
                            />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    </div>;
};

export default FrontEnd;